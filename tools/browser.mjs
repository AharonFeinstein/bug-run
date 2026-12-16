// Shared by the tools: serves the repo over HTTP and drives headless Chromium over the DevTools protocol
// with Node's built-in WebSocket (no npm install). Chromium: $CHROME, else Playwright's cached headless
// shell / Chromium, else Google Chrome.
import {spawn} from 'node:child_process';
import {createServer} from 'node:http';
import {readFile, mkdtemp, rm} from 'node:fs/promises';
import {existsSync, readdirSync} from 'node:fs';
import {join, extname, dirname, resolve} from 'node:path';
import {tmpdir, homedir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {gzipSync} from 'node:zlib';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const sleep = ms => new Promise(r => setTimeout(r, ms));

function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const base of [join(homedir(), 'Library/Caches/ms-playwright'), join(homedir(), '.cache/ms-playwright')]) {
    if (!existsSync(base)) continue;
    for (const d of readdirSync(base).sort().reverse())
      for (const p of ['chrome-headless-shell-mac-arm64/chrome-headless-shell', 'chrome-headless-shell-mac-x64/chrome-headless-shell',
        'chrome-headless-shell-linux64/chrome-headless-shell', 'chrome-mac/Chromium.app/Contents/MacOS/Chromium', 'chrome-linux/chrome']) {
        const f = join(base, d, p); if (existsSync(f)) return f;
      }
  }
  for (const f of ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'])
    if (existsSync(f)) return f;
  throw new Error('No Chromium found: set CHROME=/path/to/chrome');
}

const MIME = {'.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.m4a': 'audio/mp4', '.css': 'text/css', '.woff2': 'font/woff2'};

// Opens the game in a fresh headless Chromium. Options:
//   cpu: CPU slowdown factor (4-6 is roughly a mid-range phone)   net: {latency ms, down bytes/s}
//   init: JS run in the page before any of its scripts            path: page to open (default index.html)
// Returns {cmd(method, params), ev(expr), errors, warnings, on(fn), close()}; errors collects uncaught
// exceptions and console.error, warnings collects failed network loads and other log errors.
export async function open({cpu = 1, net = null, init = null, path = 'index.html'} = {}) {
  const server = createServer(async (req, res) => {
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), f = join(ROOT, p === '/' ? 'index.html' : p);
    if (!f.startsWith(ROOT)) {res.writeHead(403); return res.end()}
    // gzip text like GitHub Pages does, so download sizes match the real site
    try {let b = await readFile(f); const h = {'content-type': MIME[extname(f)] || 'application/octet-stream'};
      if (/\.(html|js|css|json|webmanifest|svg)$/.test(f) && /gzip/.test(req.headers['accept-encoding'] || '')) {b = gzipSync(b); h['content-encoding'] = 'gzip'}
      res.writeHead(200, h); res.end(b)}
    catch {res.writeHead(404); res.end()}
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const prof = await mkdtemp(join(tmpdir(), 'bugrun-'));
  const chrome = spawn(findChrome(), ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${prof}`, '--no-first-run',
    '--autoplay-policy=no-user-gesture-required', '--mute-audio', '--window-size=960,540', 'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']});
  const wsUrl = await new Promise((ok, bad) => {
    let buf = ''; const t = setTimeout(() => bad(new Error('Chromium did not start')), 15000);
    chrome.stderr.on('data', d => {buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) {clearTimeout(t); ok(m[1])}});
  });
  const ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener('open', r, {once: true}));
  let id = 0; const pending = new Map(), listeners = [];
  ws.addEventListener('message', e => {const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) {const {ok, bad} = pending.get(m.id); pending.delete(m.id); m.error ? bad(new Error(m.error.message)) : ok(m.result)}
    else listeners.forEach(l => l(m))});
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => {const i = ++id; pending.set(i, {ok, bad}); ws.send(JSON.stringify({id: i, method, params, sessionId}))});
  const {targetId} = await send('Target.createTarget', {url: 'about:blank'});
  const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
  const cmd = (m, p) => send(m, p, sessionId);
  const errors = [], warnings = [];
  listeners.push(m => {
    if (m.sessionId !== sessionId) return;
    if (m.method === 'Runtime.exceptionThrown') {const d = m.params.exceptionDetails; errors.push(`uncaught: ${d.exception?.description || d.text} (${d.url || ''}:${d.lineNumber})`)}
    if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'assert'))
      errors.push('console.error: ' + m.params.args.map(a => a.description || a.value).join(' '));
    if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') warnings.push(m.params.entry.text + ' ' + (m.params.entry.url || ''));
  });
  await cmd('Runtime.enable'); await cmd('Log.enable'); await cmd('Page.enable'); await cmd('Network.enable');
  await cmd('Emulation.setDeviceMetricsOverride', {width: 960, height: 540, deviceScaleFactor: 1, mobile: false});
  if (cpu > 1) await cmd('Emulation.setCPUThrottlingRate', {rate: cpu});
  if (net) await cmd('Network.emulateNetworkConditions', {offline: false, latency: net.latency, downloadThroughput: net.down, uploadThroughput: net.up || net.down / 2});
  if (init) await cmd('Page.addScriptToEvaluateOnNewDocument', {source: init});
  const base = `http://127.0.0.1:${server.address().port}/`;
  await cmd('Page.navigate', {url: base + path});
  const ev = async e => {const r = await cmd('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true}); return r.result.value};
  const close = async () => {chrome.kill(); server.close(); ws.close(); await rm(prof, {recursive: true, force: true}).catch(() => {})};
  return {cmd, ev, errors, warnings, base, on: fn => listeners.push(m => m.sessionId === sessionId && fn(m)), close};
}
