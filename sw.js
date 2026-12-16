// Bug Run service worker: makes repeat launches fast and lets the game run offline.
// - The page itself (index.html): network first, but if the network fails or takes over 3 s, the saved copy is shown
//   (and the fresh one is still saved for next time).
// - Everything else: the saved copy first, the network only when it isn't saved yet. The js/ files carry ?v=<build>
//   (written into index.html by .githooks/pre-commit), so each build fetches its own scripts once; older versions of a
//   script are dropped when the new one is saved. Music, font and icons never change; bump C to refresh them.
// - On localhost it stays out of the way, so local edits always show. (The tools serve on 127.0.0.1 to test it.)
const C='bug-run-v2';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const save=(q,r)=>{if(r.status===200&&r.type==='basic'){const cp=r.clone(),u=new URL(q.url);
 caches.open(C).then(async c=>{if(u.search)for(const k of await c.keys()){const ku=new URL(k.url);if(ku.pathname===u.pathname&&k.url!==q.url)c.delete(k)}await c.put(q,cp)}).catch(()=>{})}return r};
// the page sends the files it loaded before this worker was running (a first visit), to be saved now
self.addEventListener('message',e=>{const l=e.data&&e.data.save;if(!Array.isArray(l))return;
 e.waitUntil(caches.open(C).then(c=>Promise.all(l.map(u=>c.match(u).then(m=>m||fetch(u).then(r=>save(new Request(u),r)).catch(()=>{}))))))});
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);
 if(q.method!=='GET'||u.origin!==location.origin||location.hostname==='localhost'||q.headers.has('range'))return;
 if(q.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html')){
  const net=fetch(q).then(r=>save(q,r)),saved=()=>caches.match(q,{ignoreSearch:true});
  e.respondWith(new Promise(ok=>{let done=false;const give=r=>{if(r&&!done){done=true;ok(r)}};
   const t=setTimeout(()=>saved().then(give),3000);
   net.then(r=>{clearTimeout(t);give(r)},()=>{clearTimeout(t);saved().then(r=>{give(r||Response.error());done=true})})}));
  e.waitUntil(net.catch(()=>{}));return}
 e.respondWith(caches.match(q).then(r=>r||fetch(q).then(r=>save(q,r))))});
