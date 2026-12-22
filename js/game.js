// Game state and simulation: gib/flag sprites, start()/missions, combat (hits, breakPart), update(dt).
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// generic chunks + splats + flag
const GIB=[bake(12,4,g=>ln(g,'#8a3e1a',2.4,1.5,2,10.5,2)),bake(12,6,g=>{ln(g,'#8a3e1a',2.2,1.5,4.5,6,1.5);ln(g,'#e9dcc0',1.6,6,1.5,10.5,4.5)}),
 bake(10,8,g=>{el(g,5,4,4,3,'#8a3e1a');el(g,4,3,2.5,1.2,'#c0602a')}),bake(8,8,g=>{el(g,4,4,3,3,'#5a2814');rc(g,'#c0602a',2,2,2,1)}),
 bake(7,9,g=>poly(g,'#e9dcc0',1,8,6,8,3,1)),bake(10,6,g=>poly(g,'#e9dcc0',1,1,9,3,4,5))];
const SPLAT=bake(34,6,g=>{el(g,17,3,15,2.4,'#c0602a');el(g,11,3,7,1.6,'#f0943c');el(g,24,3.5,5,1.2,'#9dff3a')});
function starShape(g,c,cx,cy,r){const p=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;p.push(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr)}poly(g,c,...p)}
const FLAG=[0,1].map(f=>bake(36,48,g=>{rc(g,'#8a8f9c',2,0,2.5,48);rc(g,'#c9ccd3',2,0,1,48);el(g,3.2,1.5,2.4,2.4,'#f2c230');const w=f?2:-2;
 poly(g,'#f2c230',4.5,3,18,3+w,34,5,34,25,18,25+w,4.5,23);poly(g,'#14151a',4.5,17,18,17+w,34,19,34,22,18,22+w,4.5,20);starShape(g,'#14151a',17,10+w*.5,5)}));

// state
let S,state='title',last=0,jumpQ=0,jumpHeld=false,fireHeld=false,blockHeld=false;
let best=0;try{best=+localStorage.getItem('bugrun-best')||0}catch(e){}
const touch=matchMedia('(pointer:coarse)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a);
const STAND=G-46;
function reset(pi=sel,mission=1,c){const PL=PLANETS[pi],lv=mission+PL.tier,ml=900+150*(lv-1);
 S={pl:pi,bot:PL.bot,lv,ds:[],t:0,scroll:0,d:0,sc:c?c.sc:0,kills:c?c.kills:0,spd:155,shake:0,overT:0,hs:0,mission,mlen:ml,
 p:c?Object.assign(c.p,{y:STAND,vy:0,g:true,inv:0,an:0,jumps:1,flip:0,mech:null}):{y:STAND,vy:0,g:true,hp:5,inv:0,ammo:30,rl:0,mg:0,rk:1,cd:0,an:0,jumps:1,flip:0},
 en:[],bl:[],eb:[],pt:[],gib:[],pods:[],beams:[],props:[],bur:[],prT:0,sp:1.6,podT:14,call:c?c.call:.3,callTold:false,code:null,drone:null,
 boss:null,bossDone:false,nextBoss:Math.round(ml*.55),bh:null,bossN:lv-1,warn:0,msg:null,intro:null,husk:null,end:null,
 holds:[Math.round(ml*.3)].concat(mission>=2?[Math.round(ml*.8)]:[]),hold:null,mates:[],terr:[],tx:-200,obs:[],plats:[],fx:[],fxT:2,zone:PL.zone,tz:[0,1,2].map(i=>i===PL.zone?1:0),sm:[],
 emb:[...Array(36)].map(()=>({x:rnd(0,W),y:rnd(0,G),z:rnd(.2,1.2),vy:rnd(-15,-4),s:Math.random()<.3?2:1}))};
 if(PL.indoor){S.indoor=1;S.holds=[];S.bossDone=true;S.nextBoss=1e9;S.caps=[.18,.45,.72].map(f=>Math.round(ml*f));S.resc=0;S.call=0}
 for(let i=0;i<5;i++)S.props.push({x:rnd(0,W),k:Math.floor(rnd(0,3))})}
reset(0);
function drop(){S.intro={ph:'fall',y:-70,t:0};tone(900,1,'sawtooth',.03,120)}
// builds now (not mid-fight) the lazy sprite sets this planet uses that warm() hasn't reached yet
function prep(PL){if(PL.exp){['p','b','c','gb','gc','tb','tc'].forEach(k=>void BHA[k]);return}(PL.bot?['sc','tr','hv','dr']:['sw','cr','sp','br','fl','fd','BS']).forEach(k=>void RIG[k]);if(PL.bot)void TANK;if(PL.indoor){void IND[PL.bot?'c':'b'];void PIL[PL.bot?'c':'b']}}
function start(){if(touch&&!document.body.classList.contains('fs'))enterFS();prep(PLANETS[sel]);reset(sel);musRewind();state='play';if(PLANETS[sel].exp)bhEnter();else drop()}
function pick(i){sel=(i+PLANETS.length)%PLANETS.length;reset(sel)}
function toTitle(){if(S.overT<.8)return;state='title';reset(sel)}
// Experiments keeps its own best score
let expBest=0;try{expBest=+localStorage.getItem('bugrun-exp')||0}catch(e){}
const topScore=()=>S.bh?expBest:best;
function saveBest(){const sc=score();if(S.bh){if(sc>expBest){expBest=sc;S.newBest=true;try{localStorage.setItem('bugrun-exp',expBest)}catch(e){}}return}if(sc>best){best=sc;S.newBest=true;try{localStorage.setItem('bugrun-best',best)}catch(e){}}}
function nextMission(){if(S.mission>=3||S.indoor){state='won';S.overT=0;saveBest();return}const c={sc:S.sc,kills:S.kills,call:S.call,p:S.p};c.p.hp=Math.min(5,c.p.hp+1);reset(S.pl,S.mission+1,c);drop()}
function say(t,d=2){S.msg={txt:t,t:d}}
const oneOf=a=>a[Math.floor(Math.random()*a.length)];
function shout(o,t,d=1.8){S.bub=(S.bub||[]).filter(b=>b.o!==o);S.bub.push({o,txt:t,t:d})}
function freeCap(o){if(o.dead)return;const s=S,b=obsBox(o),cx=b.x+b.w/2,cy=b.y+b.h/2;o.dead=1;s.resc=(s.resc||0)+1;
 part(cx,cy,24,s.bot?'#c9ccd3':'#b8c89a',180,.6,300,3);if(!s.bot)goo(cx,cy,16,180);SFX.pick();tone(660,.15,'square',.05,990);s.sc+=250;say('DIVER RESCUED! '+s.resc+'/3',2.5);
 const m={x:cx-9,y:cy-23,fall:0,cd:.6,fl:0,an:0,n:['ROOKIE','DOC','SARGE'][Math.min(2,s.mates.length)],up:0,fol:1,slot:s.mates.length};s.mates.push(m);shout(m,oneOf(['THANKS, DIVER!','I OWE YOU ONE!','LET\'S GET OUT OF HERE!']),2.2)}
function killNest(o){if(o.dead)return;const s=S,b=obsBox(o),cx=b.x+b.w/2,cy=b.y+b.h/2;o.dead=1;s.nk=(s.nk||0)+1;
 part(cx,cy,40,s.bot?'#ffcf3a':'#9dff3a',240,.8,200,3);part(cx,cy,24,'#ff7a1a',180,.7,120,3);gibs(cx,cy,10,1);if(!s.bot)goo(cx,cy,30,240);s.shake=Math.max(s.shake,.6);boomS();SFX.ex();
 s.sc+=150;s.call=Math.min(1,s.call+.25);say(s.bot?'FACTORY DESTROYED! +150':'BUG HOLE CLOSED! +150',2.5);shout(null,oneOf(s.bot?['SCRAP METAL!','NO MORE BOTS FROM THERE!','BOOM!']:['HOLE CLOSED!','STAY DOWN, BUGS!','BOOM!']));
 if(Math.random()<.6)s.pods.push(s.indoor?{x:Math.min(W-40,cx+40),y:gAt(s.scroll+cx+52)-35,vy:0,type:oneOf(['mg','gl','rk','sup']),land:1}:{x:Math.min(W-40,cx+40),y:-40,vy:420,type:oneOf(['mg','gl','rk','sup']),land:0})}
function streak(n){const s=S;say((s.bot?'BOT BREAKER':'BUG KILLER')+' x'+n+'!',2);s.sc+=10*n;s.call=Math.min(1,s.call+.12);SFX.pick();if(n%20===0||Math.random()<.6)shout(null,oneOf(['GET SOME!','WHO\'S NEXT?','TOO EASY!','KEEP \'EM COMING!','FOR LIBERTY!']))}

// k: what each call-in costs, as a share of the call-in bar (1 = a full bar)
const CALLS=[{n:'RESUPPLY',c:'DDUR',k:.5,f:()=>{S.pods.push({x:260,y:-40,vy:420,type:'sup',land:0,full:1})}},
 {n:'EAGLE STRAFE',c:'URR',k:.8,f:()=>{S.eagle={x:-110,t:0,boss:0};tone(160,1.4,'sawtooth',.05,900)}},
 {n:'ORBITAL BARRAGE',c:'URDD',k:.8,f:()=>{S.barr={t:10,cd:.6}}},
 {n:'MECH',c:'DLURR',k:1,f:()=>{if(S.p.mech){S.p.mech.t=MECH.t;S.p.mech.hp=MECH.hp;say('MECH REFITTED!',1.5)}else S.mdrop={y:-90};tone(90,1.2,'sawtooth',.05,400)}}],
 CMIN=Math.min(...CALLS.map(k=>k.k));
// the mech: rides in from orbit, soaks hits with its own armour. Fire = laser beam (hitscan, lz damage every cd seconds)
// plus a pair of homing missiles every sam seconds while Fire is held: flyers first, then ground foes, then the boss
const MECH={t:20,hp:12,cd:.08,lz:1,sam:1.2};
const isAir=e=>e.t==='fl'||e.t==='dr';
function mechTargets(){const s=S,l=s.en.filter(e=>!e.dead&&!e.emerge&&e.x>PX-20&&e.x<W-10).sort((a,b)=>(isAir(b)-isAir(a))||(a.x-b.x));
 if(s.boss&&!s.boss.dead&&s.boss.x<W-20)l.push(s.boss);return l}
const tgPt=e=>{if(e===S.boss)return{x:e.x+80,y:e.y+40};const hb=foeBox(e);return{x:hb.x+hb.w/2,y:hb.y+hb.h/2}};
// laser: the beam stops at the first foe, obstacle or boss part on its line and damages it
function mechLaser(x0,y0,sl){const s=S,ly=X=>y0+sl*(X-x0);let best=W+20,hit=null,kind=null,zone=null;
 const cand=(bx,k,o)=>{if(bx.x+bx.w<x0)return;const X=Math.max(x0,bx.x),Y=ly(X);if(Y>=bx.y&&Y<=bx.y+bx.h&&X<best){best=X;hit=o;kind=k}};
 for(const e of s.en){if(e.dead||e.emerge)continue;const hb=foeBox(e);if((s.end||s.hold)&&hb.x>W-8)continue;cand(hb,'e',e)}
 for(const o of s.obs)if(!o.dead)cand(obsBox(o),'o',o);
 const b=s.boss;if(b&&!b.dead)for(let X=Math.max(x0,b.x);X<Math.min(best,b.x+180);X+=3){const z=bossZone(b,X,ly(X));if(z){best=X;kind='b';zone=z;break}}
 const X=best,Y=ly(X);
 if(kind==='e'){const e=hit,R=RIG[e.t],si=R.shield;if(si!==undefined&&!lost(e.m,si)&&X<e.x+R.P[si].sx2+4){e.sh--;e.hit=.05;if(e.sh<=0){breakPart(e,si);say('SHIELD BROKEN!',1)}}else hurtE(e,MECH.lz,0,X+2,Y)}
 else if(kind==='o')obsShot({x:X,y:Y});
 else if(kind==='b'){s.bhx=X;s.bhy=Y;zone==='weak'?hurtB(2*MECH.lz,1):zone==='body'?hurtB(MECH.lz,1):hurtB(s.bot?.45:.3)}
 if(kind&&Math.random()<.6)part(X,Y,2,Math.random()<.5?'#ff6a80':'#fff0f2',120,.15,0,2);
 return{x1:X,y1:Y}}
function mechOut(wreck){const p=S.p,m=p.mech;if(!m)return;p.mech=null;p.inv=1.2;S.shake=Math.max(S.shake,.4);
 explode(PX+10,p.y+10,wreck?40:20,wreck?6:0);gibs(PX+10,p.y+10,8,1);part(PX+10,p.y,20,'#f2c230',200,.6,400,2);SFX.ex();say(wreck?'MECH DESTROYED!':'MECH POWER OUT',1.5)}
function openCall(){if(state!=='play'||S.code||S.intro)return;if(S.bh){SFX.bad();say('NO CALL-INS IN THIS LEVEL',1.2);return}if(S.indoor){SFX.bad();say('NO SIGNAL UNDERGROUND',1.2);return}if(S.call<CMIN){SFX.bad();say('CALL-IN NOT READY',1);return}S.code={seq:'',err:0,last:'',lt:0};fireHeld=false;jumpHeld=false;blockHeld=false;SFX.beep()}
function dir(ch){const c=S.code;if(!c)return;c.last=ch;c.lt=.15;const seq=c.seq+ch,m=CALLS.filter(k=>k.c.startsWith(seq)&&S.call>=k.k);if(!m.length){SFX.bad();c.seq='';c.err=.3;return}c.seq=seq;SFX.beep();const done=m.find(k=>k.c===seq);if(done){S.code=null;S.call=Math.max(0,S.call-done.k);S.callTold=false;SFX.call();done.f();say(done.n+'!')}}
function rocket(){const p=S.p;if(state!=='play'||S.code||S.intro)return;if(p.rk<=0){SFX.bad();return}p.rk--;if(S.bh)bhShot({rk:1,vz:900,dm:0});else S.bl.push({x:PX+30,y:p.y+18,vx:200,vy:0,rk:1});SFX.rk()}
function reload(){const p=S.p;if(p.ammo<30&&p.rl<=0&&p.mg<=0){p.rl=1;SFX.reload()}}

function part(x0,y0,n,c,sp=120,life=.5,gr=500,sz=2){for(let i=0;i<n;i++){const a=Math.random()*TAU,v=Math.random()*sp;S.pt.push({x:x0,y:y0,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,l:life*rnd(.6,1.2),c,g:gr,s:sz})}}
function goo(x0,y0,n,sp=150){if(S.bot){part(x0,y0,n,'#ffcf3a',sp*1.2,.3,400,1);part(x0,y0,n>>1,'#ff7a1a',sp,.4,500,2);part(x0,y0,n>>1,'#1b1c20',sp*.7,.7,600,2);return}part(x0,y0,n,'#f0943c',sp,.6,600,2);part(x0,y0,n>>1,'#9dff3a',sp*.8,.5,600,2);part(x0,y0,n>>2,'#ffcf3a',sp*.6,.4,500,3)}
function gibs(x0,y0,n,big){for(let i=0;i<n;i++)S.gib.push({x:x0,y:y0,vx:rnd(-60,200)+(big?rnd(-80,80):0),vy:rnd(-320,-120),r:rnd(0,6),vr:rnd(-14,14),k:Math.floor(rnd(0,GIB.length)),bot:S.bot,l:rnd(1.2,2),b:0})}
function explode(ex,ey,r,dmg,sm){const s=S,k=sm?.45:1;part(ex,ey,30*k|0,'#ffcf3a',220*k,.5,150,3);part(ex,ey,20*k|0,'#ff7a1a',160*k,.6,100,3);part(ex,ey,14*k|0,'#5a5e6b',90,.9,-30,4);s.shake=Math.max(s.shake,sm?.15:.35);sm?boomS():SFX.ex();
 s.en.forEach(e=>{if(Math.hypot(e.x+e.w/2-ex,e.y+e.h/2-ey)<r+e.w/2){hurtE(e,dmg,1);if(!e.dead)for(let k=0;k<2;k++)hurtE(e,0,1)}});
 s.eb.forEach(b=>{if(!b.wave&&Math.abs(b.x-ex)<r&&Math.abs(b.y-ey)<r)b.dead=1});
 if(dmg)s.obs.forEach(o=>{if(o.dead||!(o.nest||o.cap))return;const q=obsBox(o);if(Math.abs(q.x+q.w/2-ex)<r+q.w/2&&Math.abs(q.y+q.h/2-ey)<r+q.h/2)o.cap?capHit(o,99):nestHit(o,dmg*.8)});
 const b=s.boss;if(b&&dmg&&ex>b.x-r&&ex<b.x+170+r)hurtB(dmg*.5)}
const gBoom=(o,dy=0)=>o.ac?explode(o.x,o.y+dy,30,5,1):explode(o.x,o.y+dy,40,6);
function breakPart(e,i){if(lost(e.m,i))return;const R=RIG[e.t],pi=partImg(e.t,i),p=R.P[i];e.m|=1<<i;
 S.gib.push({im:pi.im,hh:Math.min(pi.w,pi.h)/2,x:e.x+pi.ox+pi.w/2,y:e.y+pi.oy+pi.h/2,vx:rnd(60,240),vy:rnd(-380,-160),r:0,vr:rnd(-12,12),l:rnd(1.8,2.6),b:0});
 goo(e.x+p.s[0],e.y+p.s[1],12,190);if(p.deps)p.deps.forEach(j=>breakPart(e,j))}
// score, kill count, streak and call-in charge for one kill
function tally(e){S.sc+=e.score;S.kills++;S.mk=(S.mk||0)+1;S.cmb=(S.cmb||0)+1;S.cmbT=2.5;S.best=Math.max(S.best||0,S.cmb);if(S.cmb>=10)S.sc+=e.score;if(S.cmb%10===0)streak(S.cmb);S.call=Math.min(1,S.call+.05);S.hs=Math.max(S.hs,.03)}
function hurtE(e,n,boom,ix,iy){if(e.dead)return;const R=RIG[e.t],P=R.P,hv=R.hv;e.hp-=n;e.hit=.07;e.kb=Math.min(hv?40:110,e.kb+(hv?12:40)*Math.max(n,.5));
 const av=[];P.forEach((p,i)=>{if(!lost(e.m,i)&&!p.shield)av.push(i)});
 if(e.hp>0){if(av.length&&(n===0||Math.random()<(hv?.5:.75))){let pk;
   if(ix!==undefined){const rx=ix-e.x,ry=iy-e.y;pk=av.map(i=>[i,Math.hypot(P[i].s[0]-rx,P[i].s[1]-ry)+rnd(0,14)]).sort((a,b)=>a[1]-b[1])[0][0]}
   else pk=av[Math.floor(Math.random()*av.length)];
   breakPart(e,pk);e.hp-=P[pk].crit||0;
   if(e.t==='dr'&&pk<2){e.hp=0}if(e.t==='fl'&&pk<2){e.t='fd';e.w=RIG.fd.w;e.h=RIG.fd.h;e.air=1;e.vy=-60;e.v=30;e.back=0;tone(500,.4,'sawtooth',.04,120)}}
  else goo(ix??e.x+e.w/2,iy??e.y+e.h/2,6,130);if(n)S.sc+=1;SFX.hit()}
 if(e.hp<=0){e.dead=1;tally(e);
  const rest=[];P.forEach((p,i)=>{if(!lost(e.m,i))rest.push(i)});rest.sort(()=>Math.random()-.5).slice(0,boom?99:5).forEach(i=>breakPart(e,i));
  const ci=coreImg(e.t);if(ci)S.gib.push({im:ci.im,hh:Math.min(ci.w,ci.h)/2,x:e.x+ci.ox+ci.w/2,y:e.y+ci.oy+ci.h/2,vx:rnd(30,140),vy:rnd(-280,-140),r:0,vr:rnd(-5,5),l:2.4,b:0});
  goo(e.x+e.w/2,e.y+e.h/2,hv?34:20,boom?280:210);S.props.push({x:e.x+e.w/2-17,k:-1});S.bot?SFX.ex():SFX.splat()}}
function hurtB(n,wk){const b=S.boss;if(!b||b.dead)return;b.hp-=n;b.hit=wk?.08:0;bossBreak(b,S.bhx,S.bhy);S.bhx=S.bhy=undefined;const s1=bst(b);if(s1>(b.s0||0)&&b.hp>0){b.s0=s1;gibs(b.x+90,b.y+30,12,1);goo(b.x+90,b.y+40,40,260);S.shake=.4;SFX.ex();say(S.bot?'HULL BREACHED!':'ARMOR CRACKED!',1.5)}
 if(!wk&&Math.random()<.25)gibs(b.x+rnd(30,120),b.y+rnd(20,60),1,0);
 if(b.hp<=0){b.dead=1;b.dieT=1.6;S.sc+=500+200*S.bossN;S.kills++;say(S.bot?'TANK DESTROYED!':'BIG BUG DOWN!',3)}}
const bst=b=>Math.min(2,Math.floor((1-Math.max(0,b.hp)/b.mx)*3));
function hurtP(){const p=S.p;if(p.inv>0||(S.end&&S.end.ph==='exit'))return;
 if(p.mech){p.mech.hp--;p.inv=.5;S.shake=Math.max(S.shake,.25);part(PX+20,p.y+6,10,'#ffcf3a',150,.3,300,2);tone(300,.1,'square',.05,120);if(p.mech.hp<=0)mechOut(1);return}
 if(p.blk){if(p.bcd>0)return;p.bcd=.3;p.sh-=.2;S.shake=Math.max(S.shake,.15);part(PX+36,p.y+22,14,'#6fd6ff',150,.35,0,2);part(PX+36,p.y+22,6,'#ffffff',110,.2,0,2);tone(1200,.08,'square',.05,500);tone(160,.12,'sawtooth',.04,90);
  S.en.forEach(e=>{if(!e.dead&&!e.alt&&e.x<PX+56&&e.x+e.w>PX-6){e.x=Math.max(e.x,PX+46)}});return}p.hp--;p.inv=1.4;S.shake=.4;SFX.hurt();part(PX+8,p.y+20,14,'#ff4040',120,.5);
 if(p.hp<=0){state='over';S.overT=0;S.code=null;musStop();sadJingle();saveBest();part(PX+8,p.y+20,40,'#3a3d47',180,1,500,3);part(PX+8,p.y+20,14,'#f2c230',140,1,500,2)}}
const score=()=>S.sc+Math.floor(S.d)+(S.mission-1)*500;
const ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;
const pbox=()=>({x:PX,y:S.p.y+5,w:14,h:40});

const GUN={sp:{w:.7,cd:[2.4,3.4],need:[6,7]},tr:{w:.5,cd:[1.8,2.8],need:[2,4]},hv:{w:.8,cd:[3,4.2],need:[3]}};
function addBug(t,o){const R=RIG[t],e=Object.assign({t,w:R.w,h:R.h,hit:0,an:rnd(0,8),m:0,kb:0,vy:0,air:0,mx:o.hp},o);if(e.y===undefined)e.y=gAt(S.scroll+e.x+e.w/2)-e.h;
 if(GUN[t]){e.gun=GUN[t];e.cd=rnd(.8,1.6)}S.en.push(e);return e}
const foeBox=e=>{const b=RIG[e.t].hb;return{x:e.x+b[0],y:e.y+b[1],w:b[2],h:b[3]}};
function spawn(){const s=S,d=s.d+150*(s.lv-1),r=Math.random(),X=W+6;
 if(s.bot){
  if(d>420&&r<.12)return addBug('hv',{x:X,hp:22,sh:8,v:14,score:100});
  if(s.indoor&&d>150&&r<.26){const n=Math.random()<.5?3:2,bx=rnd(250,380);for(let i=0;i<n;i++)addBug('sc',{x:bx+i*26,y:CEIL-4,air:1,vy:60,hp:3,v:rnd(45,70),score:10});part(bx+20,CEIL,14,'#ff7a1a',120,.4,300,2);tone(300,.3,'sawtooth',.04,120);return}
  if(d>250&&r<.26){s.ds.push({x:W+40,y:rnd(20,44),dx:rnd(240,380),n:Math.random()<.5?2:3});tone(70,1,'sawtooth',.04,50);return}
  if(d>80&&r<.6){const n=d>300&&Math.random()<.3?2:1;for(let i=0;i<n;i++)addBug('tr',{x:X+i*70,hp:d<200?5:7,v:rnd(20,40),score:25});return}
  const n=d<150?2:2+(Math.random()<.4?1:0);for(let i=0;i<n;i++)addBug('sc',{x:X+i*40,hp:3,v:rnd(45,75),score:10,pn:d>220&&Math.random()<.35});return}
 if(d>520&&r<.12)return addBug('br',{x:X,hp:20,v:22,score:80});
 if(d>380&&r<.25)return addBug('sp',{x:X,hp:10,v:18,score:50});
 if(s.indoor&&d>150&&r<.42){const n=Math.random()<.5?2:1,bx=rnd(250,400);for(let i=0;i<n;i++)addBug(i?'sw':'cr',{x:bx+i*34,y:CEIL-6,air:1,vy:40,hp:i?2:5,v:rnd(40,60),score:20});part(bx+12,CEIL,12,'#9dff3a',100,.5,300,2);tone(220,.3,'sawtooth',.04,90);return}
 if(d>200&&r<.42){const back=d>550&&Math.random()<.3;addBug('fl',back?{x:-70,y:G-150,by:G-rnd(115,145),hp:4,v:60,score:30,ph:rnd(0,6),back:1,turn:rnd(280,360)}:{x:X,y:G-130,by:G-rnd(110,140),hp:4,v:60,score:30,ph:rnd(0,6)});return}
 if(d>450&&r<.5){const bx=rnd(300,420),sg=segAt(s.scroll+bx);if(sg&&!sg.acid&&!sg.void){s.bur.push({x:bx,t:2});return}}
 if(r<.75){const n=d<150?2:3+(Math.random()<.4?1:0);for(let i=0;i<n;i++)addBug('sw',{x:X+i*30,hp:2,v:rnd(60,90)*(d<150?.75:1),score:8});return}
 const n=d>300&&Math.random()<.35?2:1;for(let i=0;i<n;i++)addBug('cr',{x:X+i*80,hp:d<200?4:6,v:rnd(35,65),score:20,pn:d>250&&Math.random()<.4})}
function bAim(ox,oy){const b=S.boss;if(!b||b.dead)return 0;let tx,ty;if(!S.bot)return 0;if(b.open){tx=b.x+78;ty=b.y+22}else if(b.st==='wind'){tx=b.x+20;ty=b.y+86}else return 0;const dx=tx-ox;if(dx<40)return 0;const sl=(ty-oy)/dx;return Math.abs(sl)<.75?sl:0}
function boomS(){tone(70,.6,'sawtooth',.06,40)}
function startHold(){const s=S;s.hold={t:20,mx:20,sb:{x:PX+40,hp:30,mx:30},bar:[{x:PX+150,hp:2},{x:PX+235,hp:2}]};
 s.pods.push({x:PX-2,y:-60,vy:420,type:'sup',land:0});const p=s.p;if(p.mg>0&&p.wk===2){p.wk=1;p.mg=Math.max(p.mg,20)}say('HOLD THE LINE! THEY\'RE COMING!',3);tone(300,.6,'sawtooth',.05,600);s.sp=2}
function carpet(bx,gy){const s=S;explode(bx,gy-14,40,0);part(bx,gy-2,12,s.bot?'#5a5e6b':'#8a3e1a',200,.7,500,3);s.shake=Math.max(s.shake,.45);
 s.en.forEach(e=>{if(!e.dead&&Math.abs(e.x+e.w/2-bx)<38)hurtE(e,99,1)});s.eb.forEach(e=>{if(!e.wave&&Math.abs(e.x-bx)<40)e.dead=1});
 s.obs.forEach(o=>{const ox=o.wx-s.scroll;if(!o.dead&&OBS[o.k].hp&&Math.abs(ox+12-bx)<36){o.dead=1;gibs(ox+12,gAt(o.wx)-12,4,1);if(o.k==='mine')explode(ox+16,gAt(o.wx)-6,30,0)}});
 const b=s.boss,eg=s.eagle;if(b&&!b.dead&&eg&&!eg.boss&&bx>b.x){eg.boss=1;hurtB(b.mx*.22,1)}}
function fireFoe(e){const s=S,p=s.p,R=RIG[e.t];
 if(e.t==='tr'){s.eb.push({x:e.x-14,y:e.y+R.mz[1]-1,w:16,h:3,vx:-380,bolt:1,nos:1,t:0});part(e.x,e.y+R.mz[1],5,'#ff4040',80,.15,0,2);tone(880,.12,'square',.035,220);return}
 const sx=e.x+R.mz[0],sy=e.y+R.mz[1],rk=e.t==='hv',T=rk?1.25:.95,tx=PX+8,ty=rk?gAt(s.scroll+tx)-10:p.y+26,gr=rk?500:600;
 s.eb.push({x:sx-6,y:sy-6,w:12,h:12,vx:(tx-sx)/T,vy:(ty-sy-.5*gr*T*T)/T,g:gr,lob:1,rk,tx,t:0});
 if(rk){part(sx,sy,10,'#8a8f9c',80,.5,-30,3);tone(140,.4,'sawtooth',.05,60)}else{goo(sx,sy,8,100);tone(180,.25,'triangle',.06,380)}}
function splash(o){const s=S,p=s.p,gx=o.x+6,gy=gAt(s.scroll+gx);o.dead=1;
 if(o.rk){part(gx,gy-4,22,'#ffcf3a',180,.4,150,3);part(gx,gy-4,12,'#5a5e6b',80,.8,-30,4);s.shake=Math.max(s.shake,.25);SFX.ex()}else{part(gx,gy-2,18,'#9dff3a',150,.5,500,2);tone(220,.15,'sawtooth',.04,90)}
 if(state==='play'&&Math.abs(gx-(PX+7))<(o.rk?30:22)&&p.y+46>gy-26)hurtP()}
// weapon timers: hit grace, cooldown, special-weapon time, reload
function gunTick(t){const p=S.p;p.inv-=t;p.cd-=t;if(p.mg>0){p.mg-=t;if(p.mg<=0){say(['','MG','FLAMER','AUTOCANNON'][p.wk||1]+' EMPTY',1.2);if(p.ammo<=0){p.ammo=30;p.rl=0}}}
 if(p.rl>0){p.rl-=t;if(p.rl<=0)p.ammo=30}}
// what walking into a pod gives you
function podGet(o){const p=S.p;SFX.pick();
 if(o.type==='mg'||o.type==='fl'||o.type==='gl'){p.wk={mg:1,fl:2,gl:3}[o.type];p.mg=p.wk===3?18:p.wk===2?14:20;p.rl=0;say({mg:'MACHINE GUN!',fl:'FLAMETHROWER!',gl:'AUTOCANNON!'}[o.type])}else if(o.type==='rk'){p.rk=Math.min(3,p.rk+1);say('+1 ROCKET')}else{p.rk=Math.min(3,p.rk+1);const hp0=p.hp;p.hp=o.full?5:Math.min(5,p.hp+2);p.ammo=30;p.rl=0;say(p.hp>hp0?(p.hp===5?'RESUPPLIED! FULL HEALTH':'RESUPPLIED! +'+(p.hp-hp0)+' HEALTH'):'RESUPPLIED!')}}
function update(dt){const s=S,p=s.p;
 genWorld();
 if(s.code){s.code.err-=dt;s.code.lt-=dt;return}
 if(s.hs>0){s.hs-=dt;return}
 if(s.bh)return bhUpdate(dt);
 parts(dt);bgUpdate(dt);
 if(s.intro){const n=s.intro;s.t+=dt;s.shake=Math.max(0,s.shake-dt);n.t+=dt;
  if(n.ph==='fall'){n.y+=620*dt;if(Math.random()<.9)s.pt.push({x:PX+8+rnd(-5,5),y:n.y-6,vx:rnd(-20,20),vy:-40,l:.7,c:Math.random()<.5?'#8a8f9c':'#5a5e6b',g:-30,s:3});
   if(n.y>=G-50){n.y=G-50;n.ph='land';n.t=0;s.shake=.7;boom(.8,.35);part(PX+8,G,40,'#8a3e1a',220,.8,600,3);part(PX+8,G-6,16,'#ffcf3a',160,.3,0,2)}}
  else if(n.t>.7){s.intro=null;s.husk={x:PX-8};p.y=STAND-6;p.vy=-380;p.g=false;SFX.jump();part(PX+20,G-30,12,'#c9ccd3',140,.4);say(s.indoor?PLANETS[s.pl].n+': FIND 3 DIVERS':PLANETS[s.pl].n+'  MISSION '+s.mission+'/3',3);shout(null,oneOf(['FOR LIBERTY!','LET\'S GO!','COME GET SOME!','DROPPING IN HOT!','FREEDOM DELIVERY!']),2.2)}
  return}
 const t=dt;s.t+=t;
 let tgt=155+Math.min(45,s.d/25)+8*Math.min(5,s.lv-1);
if(p.blk){tgt=0;s.spd+=(0-s.spd)*Math.min(1,t*6)}
 if(!s.end&&s.obs.some(o=>(o.nest||o.cap)&&!o.dead&&o.wx-s.scroll<W-30&&o.wx-s.scroll>PX+20))tgt*=.55;
 if(s.cmbT>0&&(s.cmbT-=t)<=0)s.cmb=0;
 if(s.bub)s.bub=s.bub.filter(b=>(b.t-=t)>0&&(!b.o||s.mates.includes(b.o)));
 if(s.end&&s.end.fx){const dist=s.end.fx-(s.scroll+PX+8);tgt=Math.min(tgt,Math.max(0,dist*1.6));if(dist<=2&&s.end.ph==='run'&&p.g&&s.indoor){s.end.ph='exit';s.end.t=0;s.en.forEach(e=>hurtE(e,99,1));s.eb=[];say(s.bot?'GET ON THE LIFT!':'CLIMB OUT!',2.5);shout(null,s.bot?'GOING UP!':'EVERYBODY UP THE ROPE!')}
 else if(dist<=2&&s.end.ph==='run'&&p.g){s.end.ph='plant';s.end.p=0;s.end.sp=1.2;s.end.fs=1;s.end.mg={a:-.2,cd:0,b:0};say(touch?'MAN THE GUN! HOLD FIRE':'MAN THE GUN! HOLD FIRE',3);shout(null,s.indoor?'HOLD THE EXIT!':'GET THE FLAG UP!')}}
 if(s.end&&s.end.ph!=='run')tgt=0;if(s.hold)tgt=0;
 s.spd+=(tgt-s.spd)*Math.min(1,t*3);s.scroll+=s.spd*t;if(!(s.boss&&!s.boss.dead)&&!s.end)s.d+=s.spd*t/10;
 s.shake=Math.max(0,s.shake-dt);
 if(s.msg&&(s.msg.t-=dt)<=0)s.msg=null;
 if(s.husk){s.husk.x-=s.spd*t;if(s.husk.x<-40)s.husk=null}
 if(s.indoor)s.call=0;else{s.call=Math.min(1,s.call+t/20)}if(!s.indoor&&s.call>=CMIN&&!s.callTold){s.callTold=true;say(touch?'CALL-IN READY! TAP CALL-IN':'CALL-IN READY! PRESS Q',2.5);SFX.pick()}
 if(!s.hold&&!s.end&&!s.boss&&!s.warn&&s.holds.length&&s.d>=s.holds[0]){s.holds.shift();startHold()}
 const hl=s.hold;if(hl){const el=hl.mx-hl.t;
  if(el>2&&!hl.c1){hl.c1=1;shout(null,oneOf(['CONTACT FRONT!','HERE THEY COME!','WEAPONS FREE!']))}
  if(el>9&&!hl.c2){hl.c2=1;shout(null,oneOf(['RELOADING!','KEEP FIRING!','THEY JUST KEEP COMING!']))}
  if(el>6&&!hl.w2){hl.w2=1;shout(null,s.bot?'DRONES, HIGH!':'FLYERS, HIGH!');say(s.bot?'DRONES OVERHEAD!':'FLYERS INCOMING!',2);for(let i=0;i<3;i++){const al=G-rnd(110,180);addBug(s.bot?'dr':'fl',{x:W+20+i*55,y:al,by:al,hp:3,v:rnd(55,75),score:30,ph:rnd(0,6),alt:1})}}
  if(el>12&&!hl.w3){hl.w3=1;s.shake=.5;boomS();shout(null,'BIG ONE! FOCUS FIRE!');if(s.bot){say('HEAVY INCOMING! BREAK ITS SHIELD',2.5);addBug('hv',{x:W+10,hp:22,sh:8,v:16,score:100})}else{say('CHARGER INCOMING!',2.5);addBug('br',{x:W+10,hp:20,v:26,score:80})}}
  if(el>15.5&&!hl.w4){hl.w4=1;say('FINAL RUSH!',2);shout(null,'LAST WAVE! DON\'T LET UP!');const k=s.bot?'sc':'sw';for(let i=0;i<5;i++)addBug(k,{x:W+8+i*26,hp:s.bot?3:2,v:rnd(60,85),score:s.bot?10:8})}
  hl.bar.forEach(b=>{b.x-=s.spd*t});
  hl.t-=t;if(hl.t<=0){s.hold=null;say('AREA SECURED! MOVE OUT!',2.5);shout(null,'GOOD WORK, DIVER!',2.2);SFX.pick();s.sc+=200*s.lv}}
 if(!s.end&&s.d>=s.mlen&&s.bossDone){s.end={ph:'run'};say(s.indoor?'MAKE FOR THE EXIT SHAFT!':'MAKE FOR THE CLIFF!',2.5)}
 // ending
 const en=s.end;if(en&&en.ph==='plant'){en.p+=t/16;en.sp-=t;en.fs-=t;const mg=en.mg;
  mg.man=(mg.man||0)-t;if(aimU||aimD)mg.man=1;if(aimU)mg.a-=1.3*t;if(aimD)mg.a+=1.3*t;
  if(mg.man<=0){let bt=null,bd=1e9;for(const e of s.en){if(e.dead||e.emerge)continue;const dx=e.x+e.w/2-(PX+24);if(dx<30||e.x>W)continue;const sc=dx-(e.alt?80:0);if(sc<bd){bd=sc;bt=[dx,e.y+e.h/2-(p.y+20)]}}
   if(bt){const ta=Math.max(-.95,Math.min(.15,Math.atan2(bt[1],bt[0])));mg.a+=Math.max(-2.6*t,Math.min(2.6*t,ta-mg.a))}}
  mg.a=Math.max(-.95,Math.min(.15,mg.a));mg.cd-=t;
  if(fireHeld&&mg.cd<=0){mg.cd=.07;mg.b^=1;const px=PX+24,py=p.y+20,ca=Math.cos(mg.a),sa=Math.sin(mg.a),o=mg.b?-2.5:2.5;s.bl.push({x:px+ca*36-sa*o,y:py+sa*36+ca*o,vx:ca*860,vy:sa*860,mg:1});SFX.mg();if(Math.random()<.6)s.pt.push({x:px-4,y:py+2,vx:rnd(-90,-30),vy:rnd(-160,-100),l:.6,c:'#f2c230',g:900,s:2});mg.fl=.04}mg.fl=(mg.fl||0)-t;
  const ik=Math.min(1,en.p),fly=(i)=>{const al=G-rnd(90,s.indoor?150:215);addBug(s.bot?'dr':'fl',{x:W+8+i*34,y:al,by:al,hp:3,v:rnd(60,85),score:30,ph:rnd(0,6),alt:1})};
  if(en.fs<=0){en.fs=rnd(.9,1.5)*(1-.35*ik);const n=1+(Math.random()<.35+.4*ik?1:0)+(ik>.6&&Math.random()<.3?1:0);for(let i=0;i<n;i++)fly(i)}
  if(en.sp<=0){en.sp=rnd(.8,1.3)*(1-.3*ik);const ex=en.edge-s.scroll,k=s.bot?'sc':'sw',n=Math.random()<.25+.35*ik?2:1;for(let i=0;i<n;i++)addBug(k,{x:ex-40-i*22,y:G-44-RIG[k].h,hp:3,v:rnd(30,55),score:10});part(ex-10,G-44,16,'#8a3e1a',120,.5)}
  if(en.p>.5&&!en.surge){en.surge=1;say(s.bot?'DRONE SWARM!':'SWARM INCOMING!',2);shout(null,'HOLD ON! HALFWAY THERE!');for(let i=0;i<4;i++)fly(i)}
  if(en.p>=1){LIB[s.pl]=Math.max(LIB[s.pl]||0,s.indoor?(s.resc||0):s.mission);try{localStorage.setItem('bugrun-lib',JSON.stringify(LIB))}catch(e){}en.ph='done';en.t=0;fanfare();say('MISSION COMPLETE!',4);s.en.forEach(e=>hurtE(e,99,1));s.sc+=500*s.mission}}
 if(en&&en.ph==='exit'){en.t+=t;const n=s.mates.length,fin=s.bot?3.6:3.4+.6*n;
  if(en.t>fin){LIB[s.pl]=Math.max(LIB[s.pl]||0,s.resc||0);try{localStorage.setItem('bugrun-lib',JSON.stringify(LIB))}catch(e){}en.ph='done';en.t=4.2;en.board=1;fanfare();say('RESCUE COMPLETE!',3);s.sc+=500}}
 if(en&&en.ph==='done'&&s.indoor){en.t+=t;if(en.t>8.6)return nextMission()}
 if(en&&en.ph==='done'&&!s.indoor){en.t+=t;const ev=en.ev||(en.ev={x:W+40,y:-60});
  if(en.t>1.2&&en.t<3.4){ev.x+=(PX-30-ev.x)*Math.min(1,t*2.2);ev.y+=(p.y-30-ev.y)*Math.min(1,t*2.2)}
  if(en.t>3.4&&!en.board){en.board=1;SFX.jump()}
  if(en.t>4){ev.x+=(en.t-4)*260*t*3;ev.y-=(en.t-4)*140*t*3}
  if(en.t>1.2&&ev.x<W+60&&Math.random()<.8)s.pt.push({x:ev.x+rnd(20,30),y:ev.y+44,vx:rnd(-20,20),vy:rnd(60,140),l:.35,c:Math.random()<.5?'#ffcf3a':'#6fd6ff',g:0,s:3});
  if(en.t>9.4)return nextMission()}
 // props
 s.prT-=t;if(s.prT<=0){s.prT=rnd(.5,1.8);const r=Math.random();s.props.push({x:W+10,k:r<.07?3:r<.14?4:Math.floor(rnd(0,3))})}
 s.props.forEach(o=>{o.x-=s.spd*t;if(o.x<-60)o.dead=1});
 obsUpdate(t);
 // player
 jumpQ-=dt;
 if(p.sh===undefined)p.sh=1;p.bcd=(p.bcd||0)-t;p.jt=(p.jt||0)+t;if(p.sbrk>0)p.sbrk-=t;
 const canB=state==='play'&&!s.code&&!s.intro&&!s.end&&!p.mech;
 const wasB=p.blk;p.blk=canB&&blockHeld&&p.g&&!(p.sbrk>0)&&p.sh>0;
 if(p.blk){jumpQ=0;p.sh-=t*.3;if(!wasB){tone(520,.08,'square',.04,900);part(PX+36,p.y+22,8,'#6fd6ff',90,.25,0,2)}if(p.sh<=0){p.sh=0;p.sbrk=1.6;p.blk=false;say('SHIELD DOWN!',1.5);tone(220,.35,'sawtooth',.05,60);part(PX+36,p.y+22,20,'#6fd6ff',180,.5,200,2)}}
 else if(!(p.sbrk>0))p.sh=Math.min(1,p.sh+t*.22);
 if(jumpQ>0){if(p.g){p.jy=p.y;p.jt=0;p.vy=-470;p.g=false;p.jumps=1;jumpQ=0;SFX.jump();part(PX+8,p.y+46,8,'#8a3e1a',70,.3)}else if(p.jumps>0&&!p.mech){p.vy=-430;p.jumps=0;jumpQ=0;p.flip=.36;tone(420,.12,'square',.03,800);part(PX+8,p.y+40,10,'#c9ccd3',90,.3)}}
 const wx=s.scroll+PX+7,gy=gAt(wx),fg=gAt(s.scroll+PX+15);
 if(s.indoor&&p.y<CEIL){p.y=CEIL;if(p.vy<0)p.vy=0}
 if(p.y+46>fg+4&&fg<H){if(p.y+46-fg<=14)p.y=fg-46;else{p.y=fg-46;p.vy=-300;p.g=false;part(PX+8,fg,8,s.bot?'#5a5e6b':'#8a3e1a',80,.3)}}
 const pf=p.y+46;p.vy+=(p.vy<0&&!jumpHeld?2600:1150)*t;p.y+=p.vy*t;const nf=p.y+46;let land=null;
 if(p.vy>=0){for(const pl of s.plats){if(wx>=pl.x0&&wx<=pl.x1&&pf<=pl.y+2&&nf>=pl.y){land=pl.y;break}}if(land===null&&nf>=gy)land=gy}
 if(land!==null){if(!p.g)part(PX+8,land,6,'#8a3e1a',60,.25);p.y=land-46;p.vy=0;p.g=true;p.jumps=1;const sg=segAt(wx);
  if(land===gy&&sg&&sg.acid){hurtP();p.vy=-620;p.g=false;part(PX+8,land,24,'#9dff3a',200,.6);tone(200,.3,'sawtooth',.06,80);say('ACID!',1)}}else p.g=false;
 if(p.y>H){p.y=G-200;p.vy=0}
 p.an+=t*Math.max(.3,s.spd/150)*2.7;p.flip-=t;
 gunTick(t);
 const fresh=fireHeld&&!p.fh;p.fh=fireHeld;
 if(fireHeld&&(p.cd<=0||(fresh&&p.mg>0&&p.wk===3&&p.cd<.14))&&!(en&&(en.ph==='done'||en.ph==='plant'||en.ph==='exit'))){
  if(p.mech){const y0=p.y+11;let sl=bAim(PX+40,y0);if(!sl){const tg=mechTargets().filter(e=>tgPt(e).x>PX+60).sort((a,b)=>tgPt(a).x-tgPt(b).x)[0];if(tg){const q=tgPt(tg);sl=Math.max(-.35,Math.min(.35,(q.y-y0)/(q.x-PX-40)))}}p.mech.lz=Object.assign(mechLaser(PX+40,y0,sl),{x0:PX+40,y0,l:.1});p.cd=MECH.cd;if(Math.random()<.4)tone(rnd(1300,1700),.07,'sawtooth',.012,rnd(800,1100))}
  else if(p.mg>0&&p.wk===2){for(let k=0;k<2;k++)(s.fl=s.fl||[]).push({x:PX+56,y:p.y+21,vx:rnd(300,380),vy:rnd(-40,40),l:0,L:rnd(.3,.4),hit:new Set()});p.cd=.035;if(Math.random()<.4)tone(rnd(90,140),.08,'sawtooth',.02,60)}
  else if(p.mg>0&&p.wk===3){const sl=bAim(PX+20,p.y+16);s.bl.push({x:PX+20,y:p.y+16,vx:640,vy:640*sl,gr:1,ac:1});p.cd=.3;s.shake=Math.max(s.shake,.08);tone(110,.14,'square',.06,50);boom(.08,.05);part(PX+46,p.y+16,6,'#c9ccd3',70,.3,-20,2);shell()}
  else if(p.mg>0){const sl=bAim(PX+46,p.y+22);s.bl.push({x:PX+46,y:p.y+22+rnd(-2,2),vx:800,vy:sl?800*sl:rnd(-25,25),mg:1});p.cd=.06;SFX.mg();shell()}
  else if(p.rl<=0&&p.ammo>0){s.bl.push({x:PX+40,y:p.y+22,vx:760,vy:760*bAim(PX+40,p.y+22)});p.ammo--;p.cd=.15;SFX.shoot();shell();if(p.ammo===0){p.rl=1;SFX.reload()}}
  else if(p.rl<=0){p.rl=1;SFX.reload()}}
 // flamethrower fire: rolls forward, grows, burns everything it touches once
 if(s.fl){s.fl.forEach(q=>{q.l+=t;q.x+=q.vx*t;q.y+=q.vy*t;q.vx*=.97;q.vy-=60*t;if(q.l>q.L)q.dead=1;const r=4+q.l*40;
  for(const e of s.en){if(e.dead||e.emerge||q.hit.has(e))continue;const hb=foeBox(e);if(q.x+r>hb.x&&q.x-r<hb.x+hb.w&&q.y+r>hb.y&&q.y-r<hb.y+hb.h){q.hit.add(e);hurtE(e,.45,0,q.x,q.y);e.burn=1.2}}
  const b=s.boss;if(b&&!b.dead&&!q.hb&&bossZone(b,q.x,q.y)){q.hb=1;hurtB(.25,1)}
  s.obs.forEach(o=>{const ox=o.wx-s.scroll;if(!o.dead&&o.k==='eggs'&&Math.abs(ox+16-q.x)<r+10){o.dead=1;goo(ox+16,gAt(o.wx)-10,10,150)}if(!o.dead&&o.nest&&!q.hn&&Math.abs(ox+30-q.x)<r+26){q.hn=1;nestHit(o,.5)}if(!o.dead&&o.cap&&!q.hn&&Math.abs(ox+16-q.x)<r+18){q.hn=1;capHit(o,.5)}})});s.fl=s.fl.filter(q=>!q.dead)}
 s.en.forEach(e=>{if(e.burn>0&&!e.dead){e.burn-=t;if(Math.random()<.5)s.pt.push({x:e.x+rnd(0,e.w),y:e.y+rnd(0,e.h),vx:rnd(-10,10),vy:rnd(-60,-20),l:.4,c:Math.random()<.5?'#ff7a1a':'#ffcf3a',g:-40,s:2});if(Math.random()<t*4)hurtE(e,.3)}});
 // mech: falls in on the trooper, then counts down; while Fire is held it also launches homing missiles
 if(s.mdrop){const d=s.mdrop;d.y+=520*t;if(Math.random()<.9)s.pt.push({x:PX+rnd(-4,20),y:d.y,vx:rnd(-20,20),vy:-40,l:.4,c:Math.random()<.5?'#ff7a1a':'#ffcf3a',g:-30,s:3});
  if(s.end||s.intro)s.mdrop=null;else if(d.y>=p.y-22){s.mdrop=null;p.mech={t:MECH.t,hp:MECH.hp,sc:.3,lz:null};p.flip=0;s.shake=Math.max(s.shake,.45);part(PX+8,p.y+46,24,s.bot?'#5a5e6b':'#8a3e1a',180,.6,500,3);SFX.ex();say(touch?'MECH ONLINE! HOLD FIRE':'MECH ONLINE! HOLD J',2)}}
 const mc=p.mech;if(mc){if(s.end||s.intro)mechOut(0);else{mc.t-=t;if(mc.lz)mc.lz.l-=t;if(mc.t<=0)mechOut(0);
  else if(fireHeld){mc.sc-=t;if(mc.sc<=0){const tg=mechTargets();
   if(tg.length){mc.sc=MECH.sam;[tg[0],tg[1]||tg[0]].forEach((e,i)=>s.bl.push({x:PX+10+i*5,y:p.y-18,vx:-40+i*60,vy:-300,rk:1,sam:1,tg:e,l:3}));tone(700,.25,'sawtooth',.03,1500)}else mc.sc=.1}}}}
 s.bl.forEach(o=>{if(!o.sam)return;if(!o.tg||o.tg.dead){o.tg=mechTargets()[0]||null}
  const sp=Math.min(460,Math.hypot(o.vx,o.vy)+500*t);let a=Math.atan2(o.vy,o.vx);if(o.tg){const q=tgPt(o.tg),want=Math.atan2(q.y-o.y,q.x-o.x);let da=want-a;da=Math.atan2(Math.sin(da),Math.cos(da));a+=Math.max(-6*t,Math.min(6*t,da))}
  o.vx=Math.cos(a)*sp;o.vy=Math.sin(a)*sp;if(Math.random()<.8)s.pt.push({x:o.x,y:o.y,vx:-o.vx*.1,vy:-o.vy*.1,l:.35,c:Math.random()<.5?'#c9ccd3':'#ffcf3a',g:-10,s:2})});
 // teammates: rescued divers who follow and fight beside you
 s.mates.forEach(m=>{const gy=gAt(s.scroll+m.x+8)-46-m.up;
  if(m.fall){m.y+=700*t;if(Math.random()<.9)s.pt.push({x:m.x+8+rnd(-4,4),y:m.y-4,vx:rnd(-20,20),vy:-40,l:.5,c:Math.random()<.5?'#8a8f9c':'#ffcf3a',g:-30,s:3});
   if(m.y>=gy){m.y=gy;m.fall=0;m.pod=m.x-8;s.shake=Math.max(s.shake,.3);part(m.x+8,gy+46,20,s.bot?'#5a5e6b':'#8a3e1a',160,.6,600,3);SFX.ex()}return}
  if(s.end&&s.end.ph==='exit'&&m.fol){const ready=s.bot?0:.4+m.slot*.6,tx=s.bot?PX-24-m.slot*16:PX;if(s.end.t>ready)m.x+=(tx-m.x)*Math.min(1,t*4);m.y=gy;m.an+=t*8;return}
  m.y=gy;if(m.fol){const tx=PX-30-m.slot*24;m.x+=(tx-m.x)*Math.min(1,t*1.6)}else if(!s.hold){m.x-=s.spd*t;m.pod-=s.spd*t}m.an+=t*(s.hold?0:8);m.cd-=t;m.fl-=t;
  if(m.cd<=0){let tg=null,bd=1e9;s.en.forEach(e=>{if(!e.dead&&!e.emerge&&e.x<W-6&&e.x+e.w>m.x+50){const dd=Math.abs(e.x-m.x);if(dd<bd){bd=dd;tg=e}}});
   if(tg){const hb=foeBox(tg),ox=m.x+40,oy=m.y+21,dx=hb.x+hb.w/2-ox,dy=hb.y+hb.h/2-oy,mm=Math.hypot(dx,dy)||1;s.bl.push({x:ox,y:oy,vx:dx/mm*720,vy:dy/mm*720});m.cd=rnd(.2,.34);m.fl=.05;tone(rnd(500,700),.03,'square',.01,300)}}});
 s.mates=s.mates.filter(m=>m.x>-80);
 // drone
 const dr=s.drone;if(dr){dr.t-=t;dr.cd-=t;dr.x=PX-16;dr.y=p.y-20+Math.sin(s.t*5)*3;
  if(dr.cd<=0){let tg=null,bd=1e9;s.en.forEach(e=>{if(!e.dead&&e.x>PX-10&&e.x<W-10){const dd=Math.abs(e.x-PX);if(dd<bd){bd=dd;tg=e}}});let tx,ty;if(tg){tx=tg.x+tg.w/2;ty=tg.y+tg.h/2}else if(s.boss&&!s.boss.dead){tx=s.boss.x+80;ty=s.boss.y+22}
   if(tx!==undefined){const ox=dr.x+20,oy=dr.y+8,dx=tx-ox,dy=ty-oy,m=Math.hypot(dx,dy)||1;s.bl.push({x:ox,y:oy,vx:dx/m*700,vy:dy/m*700,dr:1});dr.cd=.2;tone(1200,.03,'square',.015,600)}}
  if(dr.t<=0){s.drone=null;say('DRONE GONE',1.2)}}
 // spawning
 if(!s.boss&&!s.warn&&!s.end){s.sp-=t;if(s.sp<=0){spawn();s.sp=s.hold?rnd(.35,.6):Math.max(.85,3-s.d/350-.15*(s.lv-1))*rnd(.8,1.2)}
  if(!s.bossDone&&s.d>=s.nextBoss){s.warn=2.6;shout(null,oneOf(s.bot?['TANK! TAKE COVER!','BIG METAL INCOMING!']:['THAT\'S A BIG ONE!','HERE COMES MAMA!']),2.2);if(p.mg>0&&p.wk===2){p.wk=3;p.mg=Math.max(p.mg,14);say('BOSS! FLAMER SWAPPED FOR AUTOCANNON',2.5)};tone(300,.4,'sawtooth',.05,150)}}
 if(s.warn>0){s.warn-=t;if(s.warn<=0){s.warn=0;const hp=s.bot?80+40*s.bossN:360+90*s.bossN;s.boss={x:W+20,y:G-114,hp,mx:hp,t:0,hit:0,st:'idle',at:2,lift:0,open:false,oc:3};say(s.bot?'SHOOT THE GLOWING SPOTS!':'BLAST IT APART!',3)}}
 if(!s.end){s.podT-=t;if(s.podT<=0&&!s.indoor){s.podT=rnd(16,24);s.pods.push({x:rnd(330,420),y:-40,vy:420,type:(r=>r<.27?'mg':r<.5?(s.boss?'gl':s.hold?'mg':'fl'):r<.72?'gl':'rk')(Math.random()),land:0})}}
 // burrowers
 s.bur.forEach(b=>{b.x-=s.spd*t;b.t-=t;const by=gAt(s.scroll+b.x);if(Math.random()<.6)part(b.x+rnd(-12,12),by,1,'#8a3e1a',70,.3);if(b.t<.5)s.shake=Math.max(s.shake,.06);
  if(b.t<=0){b.dead=1;addBug('cr',{x:b.x-42,y:by,hp:6,v:rnd(30,55),score:25,emerge:1});part(b.x,by,34,'#8a3e1a',230,.7,600,3);s.shake=Math.max(s.shake,.25);tone(120,.3,'sawtooth',.05,60)}});
 // dropships
 s.ds.forEach(q=>{q.x-=150*t;if(Math.random()<.6)s.pt.push({x:q.x+20+rnd(0,50),y:q.y+30,vx:rnd(-20,20),vy:rnd(40,90),l:.25,c:Math.random()<.5?'#ff7a1a':'#ffcf3a',g:0,s:2});
  if(!q.done&&q.x<q.dx){q.done=1;for(let i=0;i<q.n;i++){const k=Math.random()<.6?'tr':'sc';addBug(k,{x:q.x+14+i*24,y:q.y+18,hp:k==='tr'?7:3,v:k==='tr'?rnd(20,40):rnd(45,75),score:k==='tr'?25:10,air:1,vy:40})}tone(200,.3,'square',.04,80)}
  if(q.x<-120)q.dead=1});
 // pods
 s.pods.forEach(o=>{o.x-=s.spd*t;if(!o.land){o.y+=o.vy*t;if(Math.random()<.7)s.pt.push({x:o.x+12+rnd(-2,2),y:o.y,vx:0,vy:-20,l:.4,c:'#c9ccd3',g:0,s:2});const pg=gAt(s.scroll+o.x+12);if(o.y>=pg-35){o.y=pg-35;o.land=1;s.shake=Math.max(s.shake,.15);part(o.x+12,pg,16,'#8a3e1a',110,.5);tone(90,.15,'triangle',.08,40)}}
  if(ov(pbox(),{x:o.x,y:o.y,w:24,h:38})){o.dead=1;podGet(o)}
  if(o.x<-30)o.dead=1});
 // boss
 const b=s.boss;if(b){b.t+=t;b.hit-=t;
  if(b.dead){b.dieT-=t;if(Math.random()<.5){goo(b.x+rnd(10,160),b.y+rnd(10,90),6,200);if(Math.random()<.3)gibs(b.x+rnd(20,150),b.y+rnd(10,80),2,1)}s.shake=.25;if(Math.random()<.08)SFX.ex();
   if(b.dieT<=0){bossBreak(b,0,0,1);explode(b.x+86,b.y+56,10,0);gibs(b.x+86,b.y+50,30,1);goo(b.x+86,b.y+50,80,360);s.props.push({x:b.x+70,k:-1},{x:b.x+40,k:-1},{x:b.x+110,k:-1});s.boss=null;s.bossN++;s.bossDone=true;p.hp=Math.min(5,p.hp+1)}}
  else{b.x+=(298-b.x)*Math.min(1,t*1.2);
   if(b.st==='rear')b.lift=Math.max(-22,b.lift-t*32);else if(b.st==='slam')b.lift=Math.min(0,b.lift+t*240);else b.lift=0;
   b.y=G-114+b.lift+(b.st==='idle'?Math.round(Math.sin(b.t*3)*2):0);
   if(s.bot&&b.st!=='stun'){b.oc-=t;if(b.oc<=0){b.open=!b.open;b.oc=b.open?2.2:rnd(2.5,3.5)}}
   b.at-=t;
   if(b.x<320&&b.at<=0){const wv=-(s.spd*.3+230+s.bossN*20);
    const rage=!s.bot&&bst(b)>=2;
    if(b.st==='idle'){const r=Math.random();
     if(s.bot?r<.5:r<.36){b.st='wind';b.n=Math.random()<.3+.25*s.bossN?3:1;if(!s.bot)b.n+=rage?2:1;b.at=.8;tone(220,.5,'triangle',.05,440)}
     else if(!s.bot&&r<.6){b.st='lob';b.n=3+(rage?2:0)+Math.min(2,s.bossN);b.at=.7;tone(140,.6,'sawtooth',.05,300);say('ACID INCOMING!',1.2)}
     else if(r<.82){b.st='rear';b.at=.95;tone(90,.8,'sawtooth',.06,60)}
     else{spawn();b.at=rnd(.8,1.3)}}
    else if(b.st==='wind'){const low=Math.random()<.6;s.eb.push({x:b.x+4,y:low?G-34:G-72,w:12,h:12,vx:-(s.spd*.3+180+s.bossN*25),low,t:0});goo(b.x+10,b.y+88,8,100);tone(160,.2,'triangle',.07,320);
     if(--b.n>0)b.at=rage?.38:.5;else{b.st='idle';b.at=(Math.max(.6,1.4-.2*s.bossN)+rnd(0,.5))*(rage?.6:1)}}
    else if(b.st==='lob'){const sx=b.x+30,sy=b.y+78,tx=PX+8+rnd(-10,10),ty=s.p.y+26,T=rnd(.85,1.1),gr=600;
     s.eb.push({x:sx-6,y:sy-6,w:12,h:12,vx:(tx-sx)/T,vy:(ty-sy-.5*gr*T*T)/T,g:gr,lob:1,tx,t:0});goo(sx,sy,10,140);tone(180,.25,'triangle',.06,380);
     if(--b.n>0)b.at=rage?.32:.42;else{b.st='idle';b.at=(1+rnd(0,.5))*(rage?.6:1)}}
    else if(b.st==='rear'){b.st='slam';b.at=.1}
    else if(b.st==='slam'){s.shake=.5;boom(.6,.3);part(b.x+30,G,30,'#8a3e1a',200,.6,600,3);
     s.eb.push({x:b.x,y:G-18,w:26,h:18,vx:wv,wave:1,t:0});if(s.bossN>0)s.eb.push({x:b.x+150,y:G-18,w:26,h:18,vx:wv,wave:1,t:0});
     if(rage){s.eb.push({x:b.x+60,y:G-18,w:26,h:18,vx:wv*.8,wave:1,t:.15})}
     b.st='stun';b.at=rage?1.2:1.6;b.open=true}
    else{b.st='idle';b.open=false;b.oc=rnd(1.5,2.5);b.at=rnd(.5,1)}}}}
 // acid + shockwaves
 s.eb.forEach(e=>{e.t+=t;if(e.lob){e.vy+=e.g*t;e.x+=e.vx*t;e.y+=e.vy*t;if(e.rk&&Math.random()<.8)s.pt.push({x:e.x+6,y:e.y+6,vx:0,vy:-10,l:.4,c:'#8a8f9c',g:-20,s:3});if(e.y+12>=gAt(s.scroll+e.x+6))return splash(e)}else e.x+=e.vx*t;if(e.low)e.y=G-22-Math.abs(Math.sin(e.t*9))*12;
  if(e.wave){if(Math.random()<.7)s.pt.push({x:e.x+rnd(0,e.w),y:G-3,vx:rnd(-40,40),vy:rnd(-140,-50),l:.35,c:'#8a3e1a',g:600,s:3})}else if(!e.bolt&&!e.rk&&Math.random()<.5)s.pt.push({x:e.x+6,y:e.y+6,vx:40,vy:0,l:.25,c:S.bot?'#ff6a4a':'#9dff3a',g:60,s:2});
  if(ov(pbox(),e)){if(!e.wave){e.dead=1;part(e.x,e.y,10,'#9dff3a',90,.4)}hurtP()}
  if(e.x<-40)e.dead=1});
 // enemies
 const sbg=s.hold&&s.hold.sb.hp>0?s.hold.sb:null;
 s.en.forEach(e=>{if(e.dead)return;const R=RIG[e.t];e.hit-=t;e.kb=Math.max(0,e.kb-t*260);
  let legs=0;R.legs.forEach(i=>legs+=lost(e.m,i));const lf=R.legs.length?legs/R.legs.length:0,sl=Math.max(.25,1-lf*.85);
  if(e.t==='br'&&!e.ch&&e.x-PX<190){e.ch=1;e.v=130;tone(110,.3,'sawtooth',.04,70)}
  if(e.pn&&!e.air&&!e.emerge&&!(e.lp>0)&&e.x-PX<200&&e.x>PX+40){e.lp=.45;e.pn=0;tone(260,.4,'square',.03,520)}
  if(e.lp>0){e.lp-=t;if(e.lp<=0){e.air=1;e.vy=-360;e.v=(e.x-PX)/.8-s.spd;e.leap=1}}
  if(e.t==='sw'&&!e.air&&!e.emerge&&Math.random()<t*.6){e.air=1;e.vy=-rnd(170,240)}
  let hold=0;const armed=e.gun&&!e.air&&!e.emerge&&e.gun.need.every(i=>!lost(e.m,i));
  if(armed&&!(e.aim>0)&&e.x>PX+90&&e.x<W-12){e.cd-=t;if(e.cd<=0)e.aim=e.gun.w}
  if(e.aim>0){if(!armed||e.x<PX+20)e.aim=0;else{hold=1;e.aim-=t;if(e.aim<=0){e.aim=0;e.cd=rnd(...e.gun.cd);fireFoe(e)}}}
  if(e.back){e.x+=150*t;e.y=e.by+Math.sin(s.t*4+e.ph)*10;if(e.x>e.turn)e.back=0}
  else{const v=hold?-s.spd*.65:e.lp>0?0:e.leap?e.v:e.v*sl;e.x-=(s.spd+v-e.kb)*t}
  if(sbg&&!e.air&&!e.emerge&&e.t!=='fl'&&e.t!=='dr'&&!e.back){const fr=R.hb[0];if(e.x+fr<sbg.x+40&&e.x+fr>sbg.x-30){e.x=sbg.x+40-fr;e.chew=(e.chew||0)-t;if(e.chew<=0){e.chew=.6;sbg.hp--;part(sbg.x+20,gAt(s.scroll+sbg.x)-12,6,'#c9a07a',90,.4);tone(200,.05,'square',.02,100);if(sbg.hp<=0){say('BARRICADE DOWN!',1.5);s.shake=.3}}}}
  e.an+=t*(e.t==='fl'||e.t==='dr'?14:e.ch?22:e.t==='sw'?20:12)*(legs?.8:1);
  const g2=gAt(s.scroll+e.x+e.w/2),sink=lf>=.5?4:0;
  if(e.emerge){const ty=g2-e.h;e.y+=(ty-e.y)*Math.min(1,t*4);if(Math.abs(ty-e.y)<2){e.emerge=0;e.y=ty}}
  else if(e.air){e.vy+=900*t;e.y+=e.vy*t;if(e.vy>0&&e.y+e.h>=g2){e.y=g2-e.h;e.air=0;e.leap=0;if(e.t==='cr'||e.t==='sc')e.v=rnd(35,60);part(e.x+e.w/2,g2,10,s.bot?'#5a5e6b':'#8a3e1a',90,.4)}}
  else if((e.t==='fl'||e.t==='dr')&&!e.back){if(!e.dive&&e.x-PX<(e.alt?60:210)&&e.x>PX)e.dive=1;if(e.dive)e.y+=(g2-e.h-6-e.y)*Math.min(1,t*4);else e.y=e.by+Math.sin(s.t*4+e.ph)*10}
  else if(e.t!=='fl')e.y+=(g2-e.h+sink-e.y)*Math.min(1,t*14);
  if(e.x<-130)e.dead=1;if(e.dead||state!=='play')return;
  const hb=foeBox(e);
  if(!e.emerge&&ov(pbox(),hb)){if(p.vy>0&&p.y+46-hb.y<18){hurtE(e,p.mech?8:2,0,PX+7,hb.y+4);p.vy=-420;p.jumps=1;p.g=false;SFX.jump();s.sc+=5}else{if(p.mech)hurtE(e,3,1,PX+14,hb.y+hb.h/2);hurtP()}}});
 // bullets
 s.bl.forEach(o=>{if(o.ac){if(Math.random()<.6)s.pt.push({x:o.x,y:o.y,vx:-30,vy:rnd(-8,8),l:.25,c:Math.random()<.5?'#ffcf3a':'#8a8f9c',g:-10,s:2})}else if(o.gr){o.vy+=700*t;if(Math.random()<.5)s.pt.push({x:o.x,y:o.y,vx:-20,vy:-10,l:.3,c:'#8a8f9c',g:-10,s:2})}if(o.rk&&!o.sam){o.vx+=900*t;if(Math.random()<.9)s.pt.push({x:o.x,y:o.y+3,vx:-30,vy:rnd(-15,15),l:.5,c:Math.random()<.5?'#ffcf3a':'#8a8f9c',g:-20,s:3})}
  o.x+=o.vx*t;o.y+=o.vy*t;if(o.x>W+20||o.x<-20||o.y<-20||(o.l!==undefined&&(o.l-=t)<=0)){o.dead=1;return}
  if(o.y>gAt(s.scroll+o.x)){o.dead=1;part(o.x,o.y,4,'#8a3e1a',70,.25);if(o.rk)explode(o.x,o.y,46,12);if(o.gr)gBoom(o,-6);return}
  if(obsShot(o)){o.dead=1;return}
  if(s.hold){for(const bb of s.hold.bar){if(bb.hp>0&&o.x+8>=bb.x&&o.x<=bb.x+12&&o.y>=gAt(s.scroll+bb.x+6)-20){o.dead=1;bb.hp--;part(o.x,o.y,4,'#ffcf3a',90,.2);if(bb.hp<=0){const gy=gAt(s.scroll+bb.x+6);explode(bb.x+6,gy-12,58,10);part(bb.x+6,gy-10,30,'#ff7a1a',260,.8,200,3);s.en.forEach(e=>{if(!e.dead&&Math.abs(e.x+e.w/2-bb.x)<62)hurtE(e,8,1)});say('KABOOM!',1)}return}}}
  for(const e of s.en){if(e.dead||e.emerge)continue;const hb=foeBox(e);if((s.end||s.hold)&&hb.x>W-8)continue;if(o.x+8>=hb.x&&o.x<=hb.x+hb.w&&o.y+2>=hb.y&&o.y<=hb.y+hb.h){o.dead=1;if(o.rk){explode(o.x,o.y,46,12);return}if(o.gr){gBoom(o);return}
    const R=RIG[e.t],si=R.shield;if(si!==undefined&&!lost(e.m,si)&&o.x+8<e.x+R.P[si].sx2+4){e.sh--;e.hit=.05;part(o.x+6,o.y,5,'#ffcf3a',120,.2,300,2);tone(1400,.03,'square',.02);if(e.sh<=0){breakPart(e,si);say('SHIELD BROKEN!',1)}return}
    hurtE(e,1,0,o.x+6,o.y);return}}
  for(const e of s.eb){if(!e.dead&&!e.wave&&!e.nos&&o.x+6>=e.x&&o.x<=e.x+e.w&&o.y+2>=e.y&&o.y<=e.y+e.h){o.dead=1;e.dead=1;part(e.x+6,e.y+6,12,'#9dff3a',100,.4);if(o.rk)explode(o.x,o.y,46,12);if(o.gr)gBoom(o);return}}
  const b=s.boss;if(b&&!b.dead){const z=bossZone(b,o.x+4,o.y);if(z){o.dead=1;const wk=z==='weak',bd=z==='body';S.bhx=o.x;S.bhy=o.y;
   if(bd){if(o.rk){explode(o.x,o.y,46,12);hurtB(8,1)}else if(o.gr){gBoom(o);hurtB(o.ac?3:4,1)}else{hurtB(o.mg||o.dr?.6:1,1);goo(o.x,o.y,4,120);SFX.hit()}}
   else if(o.rk){explode(o.x,o.y,46,12);if(wk)hurtB(14,1)}
   else if(o.gr){gBoom(o);hurtB(o.ac?(wk?5:2):(wk?7:3),1)}
   else if(wk){hurtB(o.mg||o.dr?1:2,1);goo(o.x,o.y,6,140);SFX.hit()}
   else{hurtB(s.bot?.45:.3);part(o.x,o.y,4,'#c9ccd3',90,.15,0,2);tone(1500,.03,'square',.015)}}}});
 // orbital barrage: 10 seconds of shells on whatever is nearby
 const ba=s.barr;if(ba){ba.t-=t;ba.cd-=t;if(ba.cd<=0){ba.cd=rnd(.28,.45);const tg=s.en.filter(e=>!e.dead&&e.x+e.w/2>PX+70&&e.x<W-10);let tx;
   if(tg.length){const e=tg[Math.floor(Math.random()*tg.length)];tx=e.x+e.w/2+rnd(-12,12)}else if(s.boss&&!s.boss.dead)tx=s.boss.x+rnd(20,150);else tx=rnd(PX+90,W-20);
   s.beams.push({x:Math.max(PX+70,tx),t:.8,T:.8,on:0,fired:0,dx:rnd(60,140)});tone(1500,.75,'sine',.018,300)}if(ba.t<=0)s.barr=null}
 // eagle strafing run: a jet sweeps past and shreds everything ahead of you
 const eg=s.eagle;if(eg){eg.t+=t;eg.x+=520*t;eg.y=eg.t<.5?-40+eg.t*2*110:70-Math.max(0,eg.t-1.1)*160;eg.dc=(eg.dc||0)-t;
  if(eg.x>PX-90&&eg.x<W-110&&eg.dc<=0){eg.dc=.055;(s.bombs=s.bombs||[]).push({x:eg.x+30,y:eg.y+16,vx:240,vy:120})}
  if(false){
  if(eg.x>PX-40&&eg.x<W+20){const gx=eg.x+rnd(30,90);if(Math.random()<.9){part(gx,gAt(s.scroll+gx)-2,5,s.bot?'#5a5e6b':'#8a3e1a',140,.35,500,2);(s.st=s.st||[]).push({x0:eg.x+58,y0:eg.y+13,x1:gx,y1:gAt(s.scroll+gx)-2,l:.06})}
   if(Math.random()<.5)tone(rnd(300,500),.03,'square',.02,200);s.shake=Math.max(s.shake,.12);
   s.en.forEach(e=>{if(!e.dead&&e.x+e.w/2>PX+10&&e.x+e.w/2<eg.x+80)hurtE(e,99,1)});
   s.eb.forEach(e=>{if(!e.wave&&e.x>PX+10&&e.x<eg.x+80)e.dead=1});
   s.obs.forEach(o=>{const ox=o.wx-s.scroll;if(!o.dead&&OBS[o.k].hp&&ox>PX+10&&ox<eg.x+80){o.dead=1;gibs(ox+12,gAt(o.wx)-12,4,1);if(o.k==='mine')explode(ox+16,gAt(o.wx)-6,30,0)}});
   const b=s.boss;if(b&&!b.dead&&!eg.boss&&eg.x+80>b.x){eg.boss=1;hurtB(b.mx*.22,1);explode(b.x+60,b.y+50,30,0)}}
  }if(eg.x>W+140)s.eagle=null}
 (s.bombs||[]).forEach(b=>{b.vy+=900*t;b.x+=b.vx*t;b.y+=b.vy*t;b.vx*=.98;const gy=gAt(s.scroll+b.x);if(b.y>=gy-4){b.dead=1;carpet(b.x,gy)}});if(s.bombs)s.bombs=s.bombs.filter(b=>!b.dead);
 if(s.st){s.st.forEach(q=>q.l-=t);s.st=s.st.filter(q=>q.l>0)}
 s.beams.forEach(m=>{m.x-=s.spd*t;if(!m.fired){m.t-=t;if(m.t<=0){m.fired=1;m.on=.18;const gy=gAt(s.scroll+m.x);explode(m.x,gy-16,44,15);part(m.x,gy-2,16,s.bot?'#5a5e6b':'#8a3e1a',220,.8,500,3);part(m.x,gy-20,10,'#3a3530',50,1.6,-40,5)}}else{m.on-=t;if(m.on<=0)m.dead=1}});
 for(const k of['en','bl','eb','pods','beams','props','bur','ds'])s[k]=s[k].filter(o=>!o.dead)}
function bossZone(b,X,Y){const rx=X-b.x,ry=Y-b.y;
 if(S.bot){if(b.open&&rx>=52&&rx<=104&&ry>=4&&ry<=40)return'weak';if(b.st==='wind'&&rx>=0&&rx<=40&&ry>=66&&ry<=106)return'weak'}
 else if(RIG.BS){if((rx>=4&&rx<=62&&ry>=40&&ry<=96)||(rx>=50&&rx<=172&&ry>=6&&ry<=96))return'body';return null}
 if((rx>=4&&rx<=62&&ry>=50&&ry<=112)||(rx>=34&&rx<=170&&ry>=12&&ry<=112))return'armor';return null}
function shell(){S.pt.push({x:PX+24,y:S.p.y+19,vx:rnd(-80,-20),vy:rnd(-180,-110),l:.6,c:'#f2c230',g:900,s:2})}
function parts(t){const sp=state==='play'&&!S.intro?S.spd:0;
 S.pt.forEach(q=>{q.l-=t;q.vy+=q.g*t;q.x+=q.vx*t;q.y+=q.vy*t;if(q.g>0){const gq=gAt(S.scroll+q.x);if(q.y>gq&&q.y<gq+20){q.y=gq;q.vy*=-.3;q.vx*=.5;q.x-=sp*t}}});S.pt=S.pt.filter(q=>q.l>0&&q.y<H+10);
 S.gib.forEach(q=>{q.l-=t;q.vy+=900*t;q.x+=q.vx*t;q.y+=q.vy*t;q.r+=q.vr*t;const gq=gAt(S.scroll+q.x)-(q.hh||3);if(q.y>gq&&q.y<gq+24){q.y=gq;if(q.b++<2){q.vy*=-.35;q.vx*=.5;q.vr*=.5}else{q.vy=0;q.vx=0;q.vr=0}q.x-=sp*t}});S.gib=S.gib.filter(q=>q.l>0&&q.x>-60&&q.y<H+20)}
