// Core: build tag, screen constants, canvas helpers, the pixel-art baker (bake) and hit-flash tint.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
const BUILD='v36 · 2026-12-22'; // bumped automatically by .githooks/pre-commit
const W=480,H=270,G=232,PX=84;
const cv=document.getElementById('c'),x=cv.getContext('2d');
function mkc(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
// ---- lazy sprites: a heavy sprite set is built the first time it's read, or earlier in idle time by warm(), so the
// title screen shows fast on phones. lazy(o,k,fn) puts a getter on o[k]; assigning o[k] replaces it without building.
// For a global, lazy(window,'NAME',fn) and read it by its bare name (it must not also be declared with const/let).
const LAZY=[];
function lazy(o,k,fn){const fix=v=>(Object.defineProperty(o,k,{value:v,writable:true,configurable:true,enumerable:true}),v);
 Object.defineProperty(o,k,{configurable:true,enumerable:true,get:()=>fix(fn()),set:fix});LAZY.push([o,k])}
const unbuilt=(o,k)=>!!Object.getOwnPropertyDescriptor(o,k)?.get;
// builds every lazy sprite set still unbuilt, a few ms at a time while the browser is idle
function warm(){let i=0;const idle=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:400}):f=>setTimeout(f,30);
 const step=()=>{const t=performance.now();while(i<LAZY.length&&performance.now()-t<6){const[o,k]=LAZY[i++];if(unbuilt(o,k))void o[k]}
  if(i<LAZY.length)idle(step);else performance.mark('warm-done')};idle(step)}
// ---- pixel-art baker: draw with shapes, then snap to palette, harden edges and add an outline ----
const PALS=['#14151a','#24262d','#3a3d47','#5a5e6b','#8a8f9c','#f2c230','#b88a1c','#ffe27a','#1e2a46','#2e3f66','#0d1216','#6fd6ff','#2b2d33','#4a4d55','#70747e','#c9ccd3','#2e140c','#5a2814','#8a3e1a','#c0602a','#f0943c','#ffcf3a','#ff7a1a','#e9dcc0','#a89470','#9dff3a','#4c9a1a','#d8ff8a','#c9a07a','#8a6a4a','#ffffff','#ff4040','#a02020','#5be0a0','#2c6b5a','#ff4a3a',
 '#3e1c10','#6e3018','#a54e22','#d8783a','#7a4a2a','#b8865a','#f4e6c8','#d6c6a0','#8f7c58','#2e5a12','#6ecb2a',
 '#1b1c20','#2f3138','#474a52','#62666f','#7f838c','#a7abb3','#6a1010','#d42a20','#ff6a4a','#ff9a7a','#4a3a30','#6b5a4a'];
const PRGB=PALS.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]),SNAP=new Map();
function snap(r,g,b){const k=(r<<16)|(g<<8)|b;let v=SNAP.get(k);if(v===undefined){let bd=1e9;for(let i=0;i<PRGB.length;i++){const p=PRGB[i],d=(p[0]-r)**2+(p[1]-g)**2+(p[2]-b)**2;if(d<bd){bd=d;v=i}}SNAP.set(k,v)}return PRGB[v]}
const hsh=(X,Y)=>{let n=Math.imul(X,374761393)+Math.imul(Y,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967296};
const vn=(X,Y,s)=>{const a=Math.floor(X/s),b=Math.floor(Y/s),fx=X/s-a,fy=Y/s-b,p=hsh(a,b),q=hsh(a+1,b),r=hsh(a,b+1),u=hsh(a+1,b+1);return p+(q-p)*fx+(r-p)*fy+(p-q-r+u)*fx*fy};
const TX=(X,Y)=>(hsh(X,Y)-.5)*.55+(vn(X,Y,2.5)-.5)*.9+(vn(X+50,Y+50,6)-.5)*.5;
// Drawing happens on a scratch canvas made for reading pixels back (fast on phones); the result is copied to a fresh
// canvas. bake() also records the sprite's bounding box (c.bb) so crop() needn't read the pixels again.
const BKS=[];let bkd=0;
function bake(w,h,fn,tex=0){const s=BKS[bkd]||(BKS[bkd]=mkc(1,1));s.width=w;s.height=h;const g=s.getContext('2d',{willReadFrequently:true});bkd++;try{fn(g)}finally{bkd--}
 const id=g.getImageData(0,0,w,h),d=id.data,A=new Uint8Array(w*h);let L=w,T=h,Rt=-1,B=-1;const bb=(X,Y)=>{if(X<L)L=X;if(X>Rt)Rt=X;if(Y<T)T=Y;if(Y>B)B=Y};
 for(let i=0;i<w*h;i++){if(d[i*4+3]<110){d[i*4+3]=0;continue}A[i]=1;bb(i%w,i/w|0);if(tex){const f=1+tex*TX(i%w,i/w|0);for(let k=0;k<3;k++)d[i*4+k]=Math.max(0,Math.min(255,d[i*4+k]*f))}const p=snap(d[i*4],d[i*4+1],d[i*4+2]);d[i*4]=p[0];d[i*4+1]=p[1];d[i*4+2]=p[2];d[i*4+3]=255}
 for(let y=0;y<h;y++)for(let x0=0;x0<w;x0++){const i=y*w+x0;if(A[i])continue;if((x0>0&&A[i-1])||(x0<w-1&&A[i+1])||(y>0&&A[i-w])||(y<h-1&&A[i+w])){d[i*4]=11;d[i*4+1]=10;d[i*4+2]=13;d[i*4+3]=255;bb(x0,y)}}
 const c=mkc(w,h);c.getContext('2d').putImageData(id,0,0);c.bb=Rt<0?null:[L,T,Rt,B];return c}
// hit flash: a light tint over the sprite (not solid white) so you can still see the armour, wounds and pieces under fire
function flash(c){const o=mkc(c.width,c.height),g=o.getContext('2d');g.drawImage(c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=.35;g.fillStyle='#fff';g.fillRect(0,0,o.width,o.height);return o}
const set=a=>({n:a,w:a.map(flash)});
function grain(c,amt){const g=c.getContext('2d'),id=g.getImageData(0,0,c.width,c.height),d=id.data,w=c.width;for(let i=0;i<d.length/4;i++){if(!d[i*4+3])continue;const f=1+amt*TX(i%w,i/w|0);for(let k=0;k<3;k++)d[i*4+k]=Math.max(0,Math.min(255,d[i*4+k]*f))}g.putImageData(id,0,0);return c}
function el(g,cx,cy,rx,ry,c,r=0){g.fillStyle=c;g.beginPath();g.ellipse(cx,cy,Math.max(.5,rx),Math.max(.5,ry),r,0,7);g.fill()}
function poly(g,c,...p){g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill()}
function ln(g,c,w,...p){g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.stroke()}
function rc(g,c,X,Y,w,h){g.fillStyle=c;g.fillRect(X,Y,w,h)}
const TAU=Math.PI*2;
