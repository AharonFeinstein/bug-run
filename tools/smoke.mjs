#!/usr/bin/env node
// Headless smoke test: serves the game, loads it in headless Chromium, starts a mission, plays for a few
// seconds (running, jumping, firing) and fails on any uncaught exception or console.error.
// No npm install needed: talks to Chromium over the DevTools protocol with Node's built-in WebSocket.
//
//   node tools/smoke.mjs                 # mission 0, 8 seconds
//   node tools/smoke.mjs --secs 20 --missions all --shot /tmp/shot.png   # missions = PLANETS indexes 0-6 (6 = Experiments), or 'all'
//   node tools/smoke.mjs --eval "S.p.hp"   # print an expression after the run (game globals are reachable)
//   node tools/smoke.mjs --setup "S.call=1"  # run an expression right after each mission starts (repeatable)
//
// Chromium: see tools/browser.mjs.
import {writeFile} from 'node:fs/promises';
import {open, sleep} from './browser.mjs';

const args = process.argv.slice(2), opt = (k, d) => {const i = args.indexOf('--' + k); return i < 0 ? d : args[i + 1]};
const SECS = +opt('secs', 8), MISSIONS = opt('missions', '0') === 'all' ? [0, 1, 2, 3, 4, 5, 6] : opt('missions', '0').split(',').map(Number), SHOT = opt('shot'), EVALS = [];
const SETUP = [];
args.forEach((a, i) => {if (a === '--eval') EVALS.push(args[i + 1]); if (a === '--setup') SETUP.push(args[i + 1])});

const {cmd, ev, errors, warnings, close} = await open();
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

await close();
if (warnings.length) console.log('warnings (network/log, not failing):\n  ' + [...new Set(warnings)].join('\n  '));
if (errors.length) {console.log('FAIL:\n  ' + [...new Set(errors)].join('\n  ')); process.exit(1)}
console.log('OK: no errors');
process.exit(0);
