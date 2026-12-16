#!/usr/bin/env node
// Headless smoke test: serves the game, loads it in headless Chromium, starts a mission, plays for a few
// seconds (running, jumping, firing) and fails on any uncaught exception or console.error.
// No npm install needed: talks to Chromium over the DevTools protocol with Node's built-in WebSocket.
//
//   node tools/smoke.mjs                 # mission 0, 8 seconds
//   node tools/smoke.mjs --secs 20 --missions all --shot /tmp/shot.png   # missions = PLANETS indexes 0-5, or 'all'
//   node tools/smoke.mjs --eval "S.p.hp"   # print an expression after the run (game globals are reachable)
//   node tools/smoke.mjs --setup "S.call=1"  # run an expression right after each mission starts (repeatable)
//
// Chromium: $CHROME, else Playwright's cached headless shell / Chromium, else Google Chrome.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile, mkdtemp, writeFile, rm} from 'node:fs/promises';
import {existsSync, readdirSync} from 'node:fs';
import {join, extname, dirname, resolve} from 'node:path';
import {tmpdir, homedir} from 'node:os';
import {fileURLToPath} from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2), opt = (k, d) => {const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]};
const SECS = +opt('secs', 8), MISSIONS = opt('missions', '0') === 'all' ? [0, 1, 2, 3, 4, 5] : opt('missions', '0').split(',').map(Number), SHOT = opt('shot'), EVALS = [];
const SETUP = [];
args.forEach((a, i) => {if (a === '--eval') EVALS.push(args[i + 1]); if (a === '--setup') SETUP.push(args[i + 1])});

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const pw = join(homedir(), 'Library/Caches/ms-playwright'), alt = join(homedir(), '.cache/ms-playwright');
  for (const base of [pw, alt]) {
    if (!existsSync(base)) continue;
    for (const d of readdirSync(base).sort().reverse()) {
      for (const p of ['chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-headless-shell-mac-x64/chrome-headless-shell',
        'chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-linux/chrome']) {
        const f = join(base, d, p); if (existsSync(f)) return f;
      }
    }
  }
  for (const f of ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'])
    if (existsSync(f)) return f;
  throw new Error('No Chromium found: set CHROME=/path/to/chrome');
}

const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.png': 'image/png', '.m4a': 'audio/mp4', '.css': 'text/css'};
const server = createServer(async (req, res) => {
  const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
  if (!f.startsWith(ROOT)) {res.writeHead(403); return res.end()}
  try {const b = await readFile(f); res.writeHead(200, {'content-type': MIME[extname(f)] || 'application/octet-stream'}); res.end(b)}
  catch {res.writeHead(404); res.end()}
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const URL_ = `http://127.0.0.1:${server.address().port}/index.html`;

const prof = await mkdtemp(join(tmpdir(), 'bugrun-smoke-'));
const chrome = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run',
  '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--window-size=960,540', 'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']});
const wsUrl = await new Promise((ok, bad) => {
  let buf = ''; const t = setTimeout(() => bad(new Error('Chromium did not start')), 15000);
  chrome.stderr.on('data', d => {buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) {clearTimeout(t); ok(m[1])}});
});

const ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener('open', r, {once: true}));
let id = 0; const pending = new Map(), listeners = [];
ws.addEventListener('message', ev => {const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {const {ok, bad} = pending.get(m.id); pending.delete(m.id); m.error ? bad(new Error(m.error.message)) : ok(m.result)}
  else listeners.forEach(l => l(m))});
const send = (method, params = {}, sessionId) => new Promise((ok, bad) => {const i = ++id; pending.set(i, {ok, bad}); ws.send(JSON.stringify({id: i, method, params, sessionId}))});

const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
const {sessionId: S} = await send('Target.attachToTarget', {targetId, flatten: true});
const cmd = (m, p) => send(m, p, S);
const errors = [], warnings = [];
listeners.push(m => {
  if (m.sessionId !== S) return;
  if (m.method === 'Runtime.exceptionThrown') {const d = m.params.exceptionDetails; errors.push(`uncaught: ${d.exception?.description || d.text} (${d.url || ''}:${d.lineNumber})`)}
  if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert'))
    errors.push('console.error: ' + m.params.args.map(a => a.description || a.value).join(' '));
  if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') warnings.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
});
await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable');
await cmd('Emulation.setDeviceMetricsOverride', {width: 960, height: 540, deviceScaleFactor: 1, mobile: false});
await cmd('Page.navigate', {url: URL_});
const sleep = ms => new Promise(r => setTimeout(r, ms));
const ev = async e => (await cmd('Runtime.evaluate', {expression: e, returnByValue: true})).result.value;
const KEYS = {p: 80, Enter: 13, ' ': 32, ArrowLeft: 37, ArrowRight: 39, f: 70, e: 69, r: 82, v: 86};
const key = async (k, type) => cmd('Input.dispatchKeyEvent', {type, key: k, code: k === ' ' ? 'Space' : k, windowsVirtualKeyCode: KEYS[k] || 0, text: type === 'keyDown' && k.length === 1 ? k : undefined});
const tap = async k => {await key(k, 'keyDown'); await sleep(40); await key(k, 'keyUp')};
await sleep(1500);

// Painted-art check: every BUGART image must have a transparent background and no leftover magenta key colour.
const art = await (await cmd('Runtime.evaluate', {awaitPromise: true, returnByValue: true, expression: `Promise.all(Object.entries(BUGART).map(([k,src])=>new Promise(ok=>{
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);
  const d=g.getImageData(0,0,c.width,c.height).data;let clear=0,mag=0;for(let i=0;i<d.length;i+=4){if(d[i+3]<8)clear++;else if(d[i]>180&&d[i+1]<90&&d[i+2]>180)mag++}
  ok({k,w:im.width,h:im.height,clear,mag})};im.onerror=()=>ok({k,bad:1});im.src=src})))`})).result.value;
for (const a of art) {
  if (a.bad) errors.push(`BUGART.${a.k}: image does not decode`);
  else if (!a.clear) errors.push(`BUGART.${a.k}: no transparent pixels (background not keyed out)`);
  else if (a.mag > 4) errors.push(`BUGART.${a.k}: ${a.mag} magenta pixels left (key colour not removed)`);
}
console.log('art: ' + art.map(a => `${a.k} ${a.w}x${a.h}${a.mag ? ' magenta=' + a.mag : ''}`).join(', '));

for (const mi of MISSIONS) {
  if (await ev(`typeof pick`) === 'function') {await ev(`state!=='title'&&toTitle()`); await sleep(200); await ev(`pick(${mi})`)}
  await tap('Enter'); await sleep(300);
  for (const e of SETUP) console.log(`setup ${e} => ${JSON.stringify(await ev(e))}`);
  console.log(`mission ${mi}: state=${await ev(`typeof state!=='undefined'&&state`)}`);
  await key('f', 'keyDown');
  const t0 = Date.now();
  for (let i = 0; Date.now() - t0 < SECS * 1000; i++) {
    if (i % 3 === 0) await tap(' '); if (i % 17 === 5) await tap('e');
    if (await ev(`typeof state!=='undefined'&&state==='pause'`)) await tap('p');
    await sleep(250);
  }
  await key('f', 'keyUp');
  console.log(`  after ${SECS}s: ` + await ev(`typeof S==='undefined'?'(game globals not reachable)':JSON.stringify({state,hp:S.p&&S.p.hp,dist:Math.round(S.scroll)})`));
}
for (const e of EVALS) console.log(`${e} => ${JSON.stringify(await ev(e))}`);
if (SHOT) {const {data} = await cmd('Page.captureScreenshot', {format: 'png'}); await writeFile(SHOT, Buffer.from(data, 'base64')); console.log('screenshot:', SHOT)}

chrome.kill(); server.close(); ws.close(); await rm(prof, {recursive: true, force: true}).catch(() => {});
if (warnings.length) console.log('warnings (network/log, not failing):\n  ' + [...new Set(warnings)].join('\n  '));
if (errors.length) {console.log('FAIL:\n  ' + [...new Set(errors)].join('\n  ')); process.exit(1)}
console.log('OK: no errors');
process.exit(0);
