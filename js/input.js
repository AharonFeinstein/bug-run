// Input: keyboard, on-screen touch buttons, swipe call-in codes, and the loop kick-off.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// input
let aimU=false,aimD=false;const mounted=()=>state==='play'&&S.end&&S.end.ph==='plant';
const KD={arrowup:'U',w:'U',arrowdown:'D',s:'D',arrowleft:'L',a:'L',arrowright:'R',d:'R'};
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(k))e.preventDefault();if(e.repeat)return;au();trkUnlock();if(k==='m'){toggleMusic();return}
 if(state==='pause'){if(k==='p'||k===' '||k==='escape')state='play';return}
 if(state==='title'){if(k==='arrowleft'||k==='a')pick(sel-1);else if(k==='arrowright'||k==='d')pick(sel+1);else if(k===' '||k==='enter')start();return}
 if(state!=='play'){if(k===' '||k==='enter')toTitle();return}
 if(S.code){if(KD[k])dir(KD[k]);else if(k==='escape'||k==='q'||k==='c'){S.code=null}return}
 if(mounted()){if(k==='arrowup'||k==='w'||k===' ')aimU=true;if(k==='arrowdown'||k==='s')aimD=true;if(k==='j'||k==='f'||k==='l')fireHeld=true;return}
 if(KD[k]==='L'||KD[k]==='R')bhDir[KD[k]]=1;
 if(k===' '||k==='arrowup'||k==='w'||k==='k'){jumpQ=.12;jumpHeld=true}
 if(k==='b'||k==='shift'||k==='arrowdown'||k==='s')blockHeld=true;
 if(k==='j'||k==='f'||k==='l'){fireHeld=true}
 if(k==='e')rocket();if(k==='q'||k==='c')openCall();if(k==='r')reload();if(k==='p'||k==='escape')state='pause'});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();if(KD[k]==='L'||KD[k]==='R')bhDir[KD[k]]=0;if(k==='arrowup'||k==='w'||k===' ')aimU=false;if(k==='arrowdown'||k==='s')aimD=false;if(k===' '||k==='arrowup'||k==='w'||k==='k')jumpHeld=false;if(k==='j'||k==='f'||k==='l')fireHeld=false;if(k==='b'||k==='shift'||k==='arrowdown'||k==='s')blockHeld=false});
// Pause button (above Jump): pauses a mission, or resumes it; its label follows the game state
const bp=document.getElementById('bp');let bpl='';
bp.addEventListener('click',()=>{if(state==='play'){fireHeld=jumpHeld=blockHeld=false;state='pause'}else if(state==='pause')state='play'});
setInterval(()=>{const t=state==='pause'?'Resume':'Pause';if(t!==bpl){bpl=t;bp.firstChild.textContent=t}},150);
addEventListener('blur',()=>{bhDir.L=bhDir.R=0;stkEnd();fireHeld=jumpHeld=blockHeld=false;if(state==='play')state='pause'});
document.querySelectorAll('button[data-a]').forEach(bt=>{const a=bt.dataset.a;
 const up=()=>{bt.classList.remove('on');if(a==='jump')aimU=false;if(a==='rk')aimD=false;if(a==='jump')jumpHeld=false;if(a==='fire')fireHeld=false;if(a==='block')blockHeld=false};
 bt.addEventListener('pointerdown',e=>{e.preventDefault();au();trkUnlock();bt.classList.add('on');try{bt.setPointerCapture(e.pointerId)}catch(_){}
  if(state==='pause'){state='play';return}if(state==='title'){start();return}if(state!=='play'){toTitle();return}
  if(mounted()&&(a==='jump'||a==='rk')){if(a==='jump')aimU=true;else aimD=true;return}
  if(a==='jump'){if(!S.code){jumpQ=.12;jumpHeld=true}}else if(a==='fire')fireHeld=true;else if(a==='block'){if(!S.code)blockHeld=true}else if(a==='rk')rocket();else{if(S.code)S.code=null;else openCall()}});
 bt.addEventListener('pointerup',up);bt.addEventListener('pointercancel',up);bt.addEventListener('contextmenu',e=>e.preventDefault())});
let sw=null;
const cpos=e=>{const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*W,y:(e.clientY-r.top)/r.height*H}};
cv.addEventListener('pointerdown',e=>{e.preventDefault();au();trkUnlock();try{cv.setPointerCapture(e.pointerId)}catch(_){}
 if(state==='pause'){state='play';return}
 if(state==='title'){const c=cpos(e);for(let k=0;k<PLANETS.length;k++){const q=cardR(k);if(c.x>=q.x&&c.x<=q.x+q.w&&c.y>=q.y&&c.y<=q.y+q.h){if(sel!==k)pick(k);start();return}}return}
 if(state!=='play'){toTitle();return}
 if(S.code){const c=cpos(e);sw={x:e.clientX,y:e.clientY,cx:c.x,cy:c.y,used:false};return}if(mounted()){aimAt(cpos(e));sw={aim:1};return}if(S.bh&&(touch||e.pointerType==='touch')){stkStart(e);return}jumpQ=.12;jumpHeld=true});
function aimAt(c){const mg=S.end.mg;mg.man=1.2;mg.a=Math.max(-.95,Math.min(.15,Math.atan2(c.y-(S.p.y+20),Math.max(20,c.x-(PX+24)))))}
cv.addEventListener('pointermove',e=>{if(sw&&sw.aim&&mounted()){aimAt(cpos(e));return}if(!sw||!S.code)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y,th=Math.max(24,cv.clientWidth/20);
 if(Math.hypot(dx,dy)>th){dir(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'));sw.x=e.clientX;sw.y=e.clientY;sw.used=true}});
const cup=()=>{if(sw&&S.code&&!sw.used){const dx=sw.cx-DPX,dy=sw.cy-DPY;if(Math.hypot(dx,dy)>6)dir(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'))}sw=null;jumpHeld=false};
cv.addEventListener('pointerup',cup);cv.addEventListener('pointercancel',cup);
// Experiments level on a touch screen: the buttons give way (body.bhv) to a joystick on the left and Call-in / Rocket /
// Fire on the right. The stick springs up wherever the thumb lands, on the left panel or the picture; a quick tap there jumps (tap again
// in the air for the double jump), and so does a second finger while the first one steers.
const pad=document.getElementById('pad'),ring=document.getElementById('ring'),nub=document.getElementById('nub'),STR=34;let stk=null,padOn=false;
function stkDraw(dx,dy){const m=Math.max(1,Math.hypot(dx,dy)/STR);nub.style.transform=`translate(${dx/m}px,${dy/m}px)`;if(stk){ring.style.left=stk.ox+'px';ring.style.top=stk.oy+'px'}}
// Lifting the thumb and pressing again within .3 s jumps at once, on the press, and carries on steering from the same base;
// after a longer gap a press may just be the start of steering, so there a tap counts when it's let go.
let stkL=null; // the last lift: {t, ox, oy}
function stkTap(){if(S.bh&&!S.code&&state==='play'){jumpQ=.2;S.bh.fj=.4}}
function stkStart(e){if(stk){stkTap();return}const X=e.clientX,Y=e.clientY,L=stkL&&!S.code&&e.timeStamp-stkL.t<300&&Math.hypot(X-stkL.ox,Y-stkL.oy)<90?stkL:null;
 stk={id:e.pointerId,ox:L?L.ox:X,oy:L?L.oy:Y,x0:X,y0:Y,t0:e.timeStamp,tap:!L&&!S.code};bhDir.hold=0;ring.classList.add('act');if(L)stkTap();stkMove(e)}
function stkMove(e){if(!stk||e.pointerId!==stk.id)return;const X=e.clientX,Y=e.clientY;if(Math.hypot(X-stk.x0,Y-stk.y0)>22)stk.tap=false;
 if(S.code){// typing a call-in code: each swipe is one arrow
  if(stk.c!==S.code){stk.c=S.code;stk.cx=X;stk.cy=Y}bhDir.s=0;const dx=X-stk.cx,dy=Y-stk.cy;if(Math.hypot(dx,dy)>26){dir(Math.abs(dx)>Math.abs(dy)?(dx>0?'R':'L'):(dy>0?'D':'U'));stk.cx=X;stk.cy=Y}stk.ox=X;stk.oy=Y;stkDraw(0,0);return}
 stk.ox=Math.max(X-STR,Math.min(X+STR,stk.ox)); // the base trails a thumb that slides past the rim, so turning back answers at once
 const s=(X-stk.ox)/STR;bhDir.s=Math.abs(s)<.18?0:s;
 stkDraw(X-stk.ox,Y-stk.oy)}
function stkEnd(e){if(e&&(!stk||e.pointerId!==stk.id))return;const up=e&&e.type==='pointerup'&&!S.code;if(up&&stk.tap&&e.timeStamp-stk.t0<350)stkTap();stkL=up?{t:e.timeStamp,ox:stk.ox,oy:stk.oy}:null;stk=null;if(up)bhDir.hold=.14;else bhDir.s=0;ring.classList.remove('act');ring.style.left=ring.style.top='';nub.style.transform=''}
pad.addEventListener('pointerdown',e=>{e.preventDefault();if(state==='pause'){state='play';return}try{pad.setPointerCapture(e.pointerId)}catch(_){}stkStart(e)});
for(const q of[pad,cv]){q.addEventListener('pointermove',stkMove);q.addEventListener('pointerup',stkEnd);q.addEventListener('pointercancel',stkEnd)}
// called every frame: swaps the two sets of controls when the level starts and ends
function bhPad(){const on=touch&&(state==='play'||state==='pause')&&!!S.bh;if(on===padOn)return;padOn=on;document.body.classList.toggle('bhv',on);stkEnd();
 if(on){jumpHeld=blockHeld=false;document.querySelectorAll('.lp button.on').forEach(b=>b.classList.remove('on'))}}
document.fonts&&document.fonts.load('8px "Press Start 2P"');
requestAnimationFrame(frame);
