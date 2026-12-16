#!/usr/bin/env node
// Load-time test: opens the game on a slowed-down CPU and network (roughly a mid-range phone on 4G) and reports
// when the title screen first draws, how long the main thread is blocked, and what was downloaded. Then it
// reloads (service worker active: a repeat visit) and reloads again offline.
//
//   node tools/perf.mjs                  # cpu 4x slower, 150 ms latency, 1.6 Mbit/s
//   node tools/perf.mjs --cpu 6 --mbit 5 --secs 12
import {open, sleep} from './browser.mjs';

const args = process.argv.slice(2), opt = (k, d) => {const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]};
const CPU = +opt('cpu', 4), MBIT = +opt('mbit', 1.6), SECS = +opt('secs', 10);

// Runs in the page before its scripts: first frame time, long tasks, and the game's own performance marks.
const INIT = `window.__P={lt:[]};
const raf=requestAnimationFrame;window.requestAnimationFrame=f=>raf(t=>{if(!__P.frame)__P.frame=performance.now();f(t)});
try{new PerformanceObserver(l=>l.getEntries().forEach(e=>__P.lt.push([e.startTime,e.duration]))).observe({type:'longtask',buffered:true})}catch(e){}
document.fonts&&document.fonts.ready.then(()=>__P.font=performance.now());`;
const REPORT = `JSON.stringify({frame:__P.frame,font:__P.font,lt:__P.lt,marks:performance.getEntriesByType('mark').map(m=>[m.name,m.startTime]),
  sw:!!(navigator.serviceWorker&&navigator.serviceWorker.controller),state:typeof state!=='undefined'?state:null})`;

const b = await open({cpu: CPU, net: {latency: 150, down: MBIT * 1e6 / 8}, init: INIT});
let bytes = {}, from = {};
b.on(m => {
  if (m.method === 'Network.responseReceived') from[m.params.requestId] = [m.params.response.url.replace(b.base, '').split('?')[0], m.params.response.fromServiceWorker ? 'sw' : 'net'];
  if (m.method === 'Network.loadingFinished' && from[m.params.requestId]) {const [u, src] = from[m.params.requestId]; bytes[u] = [(bytes[u]?.[0] || 0) + m.params.encodedDataLength, src]}
});
const ms = v => v == null ? '  -  ' : (Math.round(v) + ' ms').padStart(8);
async function visit(label) {
  await sleep(SECS * 1000);
  const r = JSON.parse(await b.ev(REPORT));
  const lt = r.lt.filter(([s]) => s < SECS * 1000), busy = lt.reduce((a, [, d]) => a + d, 0), last = lt.length ? Math.max(...lt.map(([s, d]) => s + d)) : 0;
  const kb = Object.values(bytes).reduce((a, [n]) => a + n, 0) / 1024;
  console.log(`\n== ${label} (cpu ${CPU}x, ${MBIT} Mbit/s)  service worker: ${r.sw ? 'controlling' : 'not yet'}`);
  console.log(`title screen drawn ${ms(r.frame)}   font ready ${ms(r.font)}   game state: ${r.state}`);
  console.log(`main thread blocked ${ms(busy)} in ${lt.length} long tasks, longest ${ms(Math.max(0, ...lt.map(([, d]) => d)))}, last one ends ${ms(last)}`);
  if (r.marks.length) console.log('marks: ' + r.marks.map(([n, t]) => `${n} ${Math.round(t)} ms`).join(', '));
  console.log(`downloaded ${kb.toFixed(0)} KB: ` + Object.entries(bytes).filter(([, [n]]) => n > 2048).sort((a, c) => c[1][0] - a[1][0])
    .map(([u, [n, src]]) => `${u || 'index'} ${(n / 1024).toFixed(0)}K${src === 'sw' ? '(sw)' : ''}`).join(', '));
  bytes = {}; from = {};
}
await visit('first visit');
await b.cmd('Page.reload', {}); await visit('repeat visit');
await b.cmd('Network.emulateNetworkConditions', {offline: true, latency: 0, downloadThroughput: -1, uploadThroughput: -1});
await b.cmd('Page.reload', {}); await visit('offline');
if (b.errors.length) console.log('\nERRORS:\n  ' + [...new Set(b.errors)].join('\n  '));
await b.close();
process.exit(b.errors.length ? 1 : 0);
