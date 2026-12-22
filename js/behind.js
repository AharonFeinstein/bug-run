// Behind-the-back charge (prototype): part-way through an outdoor mission the camera swings round behind the trooper for
// BHC.T seconds of running into the screen over open ground, then swings back. The side-on world is frozen meanwhile.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// S.bh holds it all; S.bh.ph: 'in' (side view, slow motion, zoom) -> 'run' (behind view) -> 'out' (side view, zoom back).
// Behind-view space: X sideways (0 = middle of the field, the trooper roams +-BHC.roam), y height above ground, z distance ahead of the trooper (z = 0).
// Add ?behind to the page address to meet the charge a few seconds into each mission.
const BHC={T:15,sw:.55,hz:104,gy:238,d:130,roam:175,v:225,far:1150};
const bhDir={L:0,R:0}; // left/right keys held (set in input.js)
const bhAt=ml=>/[?&]behind\b/.test(location.search)?20:Math.round(ml*.42);
// ---- sprites, drawn in code (placeholders for painted art): the trooper from behind, enemies from the front ----
function bhDiver(ph,air){return bake(52,64,g=>{const st=Math.sin(ph*TAU),bob=air?0:Math.abs(st)*2;
 const leg=s=>{const l=air?(s<0?.9:.35):Math.max(0,s*st),fx=26+s*(6+l),fy=59-l*15;ln(g,'#24262d',8,26+s*5,38-bob,26+s*(7+l*2),48-l*5);ln(g,'#14151a',7,26+s*(7+l*2),48-l*5,fx,fy-3);rc(g,'#f2c230',23+s*(7+l*2),46-l*5,6,2);
  el(g,fx,fy,4.5,2.5+l*2.5,'#14151a');if(l>.3){el(g,fx,fy+1,3,2.4*l,'#5a5e6b')}};
 leg(-1);leg(1);g.translate(0,-bob);
 const w=air?-5:Math.sin(ph*TAU*2)*2;
 ln(g,'#24262d',6,40,20,43,29);ln(g,'#3a3d47',6,12,20,8,28,14,32);rc(g,'#f2c230',6,26,5,2);
 rc(g,'#2b2d33',39,12,6,20);rc(g,'#4a4d55',40,8,4,14);rc(g,'#70747e',40,8,1.4,14);rc(g,'#f2c230',39,24,6,2);rc(g,'#14151a',40.5,3,3,6);
 poly(g,'#24262d',14,16,38,16,36,40,16,40);rc(g,'#14151a',15,37,22,4);rc(g,'#f2c230',24,37,4,3);
 poly(g,'#1e2a46',15,17,37,17,41+w,46+w*.5,30+w,43,24+w,47,11+w,45);poly(g,'#2e3f66',17,18,24,18,20+w,43,13+w,43);ln(g,'#f2c230',1.6,12+w,45,24+w,47,30+w,43,40+w,46);
 rc(g,'#24262d',17,16,18,16);rc(g,'#3a3d47',17,16,18,3);rc(g,'#f2c230',17,24,18,2.4);rc(g,'#5a5e6b',20,28,4,2);rc(g,'#5a5e6b',28,28,4,2);ln(g,'#5a5e6b',1.3,18,16,15,2);rc(g,'#ff4a3a',14,1,2.4,2.4);
 el(g,12,18,5.5,4.5,'#3a3d47');el(g,40,18,5.5,4.5,'#3a3d47');el(g,12,17,3.6,2.4,'#5a5e6b');el(g,40,17,3.6,2.4,'#5a5e6b');rc(g,'#f2c230',7,20,9,1.6);rc(g,'#f2c230',36,20,9,1.6);
 el(g,26,9,8,8,'#24262d');el(g,24,6,5,3.4,'#3a3d47');rc(g,'#f2c230',24.5,1.5,3,13);rc(g,'#14151a',18.5,12,15,3)})}
// one insect seen head-on; n = legs a side, o.sac draws the spitter's glowing throat
function bhBug(w,h,ph,o){return bake(w,h,g=>{const c=w/2,u=h/36,sg=s=>{for(let i=0;i<3;i++){const l=Math.max(0,Math.sin(ph*TAU+i*2.1+(s>0?Math.PI:0))),kx=c+s*w*(.27+i*.07),fx=c+s*w*(.3+i*.075),fy=h-2-l*6*u,ky=h*(.22+i*.12)-l*3*u;
   ln(g,'#3e1c10',3*u,c+s*w*.14,h*.55,kx,ky,fx,fy);ln(g,'#d8783a',1.4*u,kx,ky,fx,fy)}};
 sg(-1);sg(1);
 el(g,c,h*.46,w*.24,h*.33,'#3e1c10');el(g,c,h*.4,w*.21,h*.27,'#c0602a');el(g,c-w*.04,h*.28,w*.13,h*.1,'#f0943c');
 for(let i=-1;i<2;i++)poly(g,'#e9dcc0',c+i*w*.11-2*u,h*.2,c+i*w*.14,h*(i?.06:.01),c+i*w*.11+2*u,h*.2);
 if(o.sac){el(g,c,h*.64,w*.2,h*.24,'#2e5a12');el(g,c,h*.64,w*.16,h*.19,'#6ecb2a');el(g,c-w*.05,h*.57,w*.05,h*.05,'#d8ff8a');el(g,c,h*.42,w*.07,h*.05,'#0b0a0d')}
 else{el(g,c,h*.64,w*.16,h*.2,'#6e3018');el(g,c,h*.76,w*.09,h*.1,'#14090a')}
 for(const s of[-1,1]){el(g,c+s*w*.085,h*(o.sac?.33:.57),2.6*u,2.2*u,'#14090a');el(g,c+s*w*.085,h*(o.sac?.33:.57),1.8*u,1.5*u,o.eye);if(!o.sac)poly(g,'#e9dcc0',c+s*w*.13,h*.7,c+s*w*.17,h*.84,c+s*w*.03,h*.95,c+s*w*.09,h*.8)}
 if(o.horn)for(const s of[-1,1])poly(g,'#e9dcc0',c+s*w*.12,h*.42,c+s*w*.33,h*.16,c+s*w*.2,h*.48)},.35)}
function bhBot(w,h,ph,o){return bake(w,h,g=>{const c=w/2,u=h/36,st=Math.sin(ph*TAU);
 for(const s of[-1,1]){const l=Math.max(0,s*st)*4*u;ln(g,'#1b1c20',4*u,c+s*w*.13,h*.6,c+s*w*(o.gun?.16:.36),h*.55-l,c+s*w*(o.gun?.16:.4),h-3-l);ln(g,'#62666f',1.6*u,c+s*w*(o.gun?.16:.36),h*.58-l,c+s*w*(o.gun?.16:.4),h-4-l);rc(g,'#2f3138',c+s*w*(o.gun?.16:.4)-3*u,h-4*u-l,6*u,3*u)}
 poly(g,'#2f3138',c-w*.24,h*.25,c+w*.24,h*.25,c+w*.2,h*.7,c-w*.2,h*.7);poly(g,'#62666f',c-w*.2,h*.28,c+w*.2,h*.28,c+w*.16,h*.42,c-w*.16,h*.42);
 for(let i=0;i<4;i++)rc(g,i%2?'#14151a':'#a02020',c-w*.16+i*w*.08,h*.58,w*.08,h*.07);
 for(const s of[-1,1])if(o.gun||o.horn){el(g,c+s*w*.28,h*.32,w*.08,h*.09,'#474a52');ln(g,'#474a52',3*u,c+s*w*.28,h*.34,c+s*w*(o.gun?.1:.34),h*.55)}
 rc(g,'#1b1c20',c-w*.12,h*.06,w*.24,h*.21);rc(g,'#474a52',c-w*.12,h*.05,w*.24,h*.05);rc(g,'#ff4040',c-w*.09,h*.14,w*.18,h*.06);rc(g,'#ff9a7a',c-w*.03,h*.15,w*.06,h*.03);
 if(o.gun){el(g,c,h*.5,4.4*u,4.4*u,'#14151a');el(g,c,h*.5,2*u,2*u,'#ff6a4a')}},.3)}
const BHA={},bhSet=(f,rock,spire)=>({a:set([0,1,2,3].map(i=>f(56,36,i/4,{eye:'#9dff3a'}))),b:set([0,1,2,3].map(i=>f(88,64,i/4,{eye:'#ff7a1a',horn:1}))),c:set([0,1,2,3].map(i=>f(64,66,i/4,{eye:'#9dff3a',sac:1,gun:1}))),rock,spire});
lazy(BHA,'p',()=>[...Array(8)].map((_,i)=>bhDiver(i/8,0)).concat([bhDiver(0,1)]));
lazy(BHA,'b',()=>bhSet(bhBug,bake(84,62,g=>{el(g,42,40,38,21,'#3e1c10');el(g,36,32,27,21,'#6e3018');el(g,60,42,17,15,'#5a2814');el(g,29,21,12,6,'#a54e22');ln(g,'#2e140c',2,44,16,50,32,43,54)},.5),
 bake(56,110,g=>{poly(g,'#2e140c',4,109,18,60,24,6,30,1,36,50,52,109);poly(g,'#5a2814',9,109,21,60,26,8,29,60,28,109);for(let i=0;i<4;i++)el(g,28+(i%2)*5,30+i*18,2.4,3.4,'#ff7a1a')},.5)));
lazy(BHA,'c',()=>bhSet(bhBot,bake(84,62,g=>{poly(g,'#24262d',2,61,8,12,76,12,82,61);rc(g,'#474a52',9,10,66,7);for(let i=0;i<8;i++)poly(g,i%2?'#14151a':'#f2c230',10+i*8,26,18+i*8,26,14+i*8,38,6+i*8,38);rc(g,'#14151a',14,46,56,5)},.4),
 bake(56,110,g=>{rc(g,'#1b1c20',16,14,24,95);rc(g,'#2f3138',18,14,8,95);rc(g,'#14151a',8,30,40,5);rc(g,'#14151a',10,66,36,5);ln(g,'#474a52',2,28,14,28,1);for(let i=0;i<4;i++)rc(g,'#ff4040',29,40+i*16,6,3)},.4)));
// open ground (1024 wide) and a faint worn trail with ragged edges (400 wide), one texture row per unit of distance, wrapping
// every 256; drawn a scanline at a time to give the floor its depth
function bhBlobs(g,w,n,cols,rx,ry,al,sd,mid){for(let i=0;i<n;i++){const X=mid?w/2+(hsh(i,sd)+hsh(i,sd+1)+hsh(i,sd+2)-1.5)*mid:hsh(i,sd)*w,Y=hsh(i,sd+3)*256,a=rx*(.4+hsh(i,sd+4)),b=ry*(.4+hsh(i,sd+5));g.globalAlpha=al;
 for(const dx of mid?[0]:[-w,0,w])for(const dy of[-256,0,256])if(X+dx>-a&&X+dx<w+a&&Y+dy>-b&&Y+dy<256+b)el(g,X+dx,Y+dy,a,b,cols[i%cols.length])}g.globalAlpha=1}
for(const[k,c,tr]of[['b',['#43200f','#3a1a10','#552816','#4c2512'],['#6a3018','#7a3c1e','#5f2c16']],['c',['#232226','#1b1a1e','#2d2c33','#36363d'],['#3a3d47','#44474f','#33353d']]]){
 lazy(BHA,'g'+k,()=>{const q=mkc(1024,256),g=q.getContext('2d');rc(g,c[0],0,0,1024,256);bhBlobs(g,1024,130,c.slice(1),70,26,.55,1);bhBlobs(g,1024,420,c.slice(1),9,5,.9,11);return q});
 lazy(BHA,'t'+k,()=>{const q=mkc(400,256),g=q.getContext('2d');bhBlobs(g,400,150,tr,48,30,.22,21,230);bhBlobs(g,400,170,[c[1],tr[1],c[2]],7,4,.7,31,270);return q})}

// ---- state ----
function bhReady(){const s=S,p=s.p;return s.d>=s.bhD&&s.d<s.mlen-40&&!s.hold&&!s.end&&!s.boss&&!s.warn&&!s.barr&&!s.eagle&&!s.beams.length&&!p.mech&&!s.mdrop&&p.g&&p.hp>0
 &&!s.obs.some(o=>o.nest&&!o.dead&&o.wx-s.scroll<W&&o.wx-s.scroll>-20)}
function bhStart(){S.bhD=1e9;S.bh={ph:'in',t:0};tone(700,.7,'sawtooth',.05,90);shout(null,oneOf(['THEY\'RE RIGHT AHEAD!','STRAIGHT THROUGH THEM!','CHARGE!']))}
function bhClear(){for(const k of['en','eb','bl','bur','ds','gib','pt'])S[k]=[];S.fl=null}
function bhEnter(){const s=S;s.bh={ph:'run',t:0,X:0,tx:0,vx:0,y:0,vy:0,dj:1,dist:0,cam:0,yaw:1,bend:0,hx:0,an:0,wt:.5,n:0,prT:0,hits:0,foes:[],ob:[],sh:[],eb:[],pr:[],pt:[],spd0:s.spd};bhClear();s.spd=0;s.p.blk=false;s.p.flip=0;s.bub=[];
 for(let z=40;z<BHC.far;z+=45)bhProp(z);say(touch?'DRAG LEFT OR RIGHT TO MOVE!':'MOVE WITH THE LEFT / RIGHT ARROWS!',3)}
function bhLeave(){const s=S,b=s.bh;bhClear();s.spd=b.spd0;s.sp=1.4;s.p.inv=Math.max(s.p.inv,1);jumpQ=0;s.callTold=true;s.sc+=200*s.lv+(b.hits?0:200);say(b.hits?'BROKE THROUGH! +'+200*s.lv:'UNTOUCHED! +'+(200*s.lv+200),2.5);SFX.pick();s.bh={ph:'out',t:0}}
// touch: the trooper follows the finger's sideways movement
function bhDrag(d){const b=S.bh;if(b&&b.ph==='run')b.tx=Math.max(-BHC.roam,Math.min(BHC.roam,b.tx+d))}
function bhProp(z){const b=S.bh,sd=Math.random()<.5?-1:1,sp=Math.random()<.3;b.pr.push({z,X:sd*rnd(sp?320:250,900),k:sp?-1:Math.floor(rnd(0,S.bot?PROPB.length:3)),s:sp?rnd(1,2.2):rnd(1.4,2.6)})}
function bhPart(X,y,z,n,c,sp=150,l=.5,s=4){for(let i=0;i<n;i++)S.bh.pt.push({X,y,z,vX:rnd(-sp,sp),vy:rnd(0,sp*1.5),vz:rnd(-sp,sp),l:l*rnd(.6,1.2),c,s})}
const BHF={a:{hp:2,v:55,h:34,score:10},b:{hp:7,v:20,h:60,score:25},c:{hp:5,v:-90,h:62,score:30}};
function bhFoe(t,X,z=BHC.far){const q=BHF[t];S.bh.foes.push({t,X,tx:X,z,hp:q.hp,v:q.v*rnd(.9,1.15),h:q.h,score:q.score,an:rnd(0,1),hit:0,cd:rnd(.6,1.2),zs:rnd(420,700)})}
// spots across the field, at least gap apart; the first is a clear way through when the rest are blocked
function bhSpots(n,gap){const l=[];for(let i=0;l.length<n&&i<60;i++){const X=rnd(-BHC.roam,BHC.roam);if(l.every(q=>Math.abs(q-X)>gap))l.push(X)}return l}
function bhWave(){const b=S.bh,n=b.n++,r=Math.random(),z=Math.min(BHC.far,500+n*170),[free,...sp]=bhSpots(4,75),zz=()=>z+rnd(-50,90);
 const rock=(X,sc=rnd(.75,1.25))=>b.ob.push({k:'rock',X,z:zz(),sc}),pool=(X,wide)=>b.ob.push({k:'acid',X,z:wide?z:zz(),r:rnd(50,78),wide,sd:rnd(0,99)|0});
 if(b.t>BHC.T-6.2){b.wt=99;for(let i=0;i<11;i++)bhFoe('a',rnd(-BHC.roam-30,BHC.roam+30),z+i*26);say('STAMPEDE!',2);S.shake=.4;boomS();return}
 b.wt=Math.max(.85,1.2-.03*n-.03*S.lv);
 if(n===0){bhFoe('a',-35,z);bhFoe('a',40,z+90)}
 else if(n===1){rock(rnd(-40,40),1.2);bhFoe('a',oneOf([-1,1])*rnd(70,130),z+60)}
 else if(n===2)pool(0,1);
 else if(n===5)b.ob.push({k:'pod',type:oneOf(['mg','fl','gl','sup']),X:free,z});
 else if(r<.3)for(const X of sp)bhFoe('a',X,zz());
 else if(r<.5){bhFoe('b',b.X,z);bhFoe('a',free,z+60)}
 else if(r<.68){sp.forEach(X=>rock(X));bhFoe('a',free,z+70)}
 else if(r<.76)pool(0,1);
 else if(r<.86){pool(sp[0]);if(sp[1]!==undefined)pool(sp[1]);bhFoe('a',free,z+80)}
 else{bhFoe('c',free,z);for(const X of sp.slice(0,2))bhFoe('a',X,zz())}}
function bhShot(o){const b=S.bh;let f=null;for(const q of b.foes)if(!q.dead&&q.z>40&&Math.abs(q.X-b.X)<75&&(!f||q.z<f.z))f=q;if(f&&!o.fl)o.vX=(f.X-b.X)/(f.z/((o.vz||1700)+BHC.v));b.sh.push(Object.assign({X:b.X,y:b.y+34,z:20,pz:0,vz:1700,dm:1},o));b.fl=.05}
function bhFire(){const p=S.p,b=S.bh;
 if(p.mg>0&&p.wk===2){for(let i=0;i<2;i++)bhShot({fl:1,vz:rnd(620,760),l:.5,dm:.5,vX:rnd(-50,50),hs:new Set()});p.cd=.05;if(Math.random()<.4)tone(rnd(90,140),.08,'sawtooth',.02,60)}
 else if(p.mg>0&&p.wk===3){bhShot({ac:1,vz:1300,dm:6});p.cd=.3;S.shake=Math.max(S.shake,.08);tone(110,.14,'square',.06,50);boom(.08,.05)}
 else if(p.mg>0){bhShot({mg:1});p.cd=.07;SFX.mg()}
 else if(p.rl<=0&&p.ammo>0){bhShot({});p.ammo--;p.cd=.15;SFX.shoot();if(p.ammo===0){p.rl=1;SFX.reload()}}
 else if(p.rl<=0){p.rl=1;SFX.reload()}}
function bhHit(f,n){const b=S.bh;if(f.dead)return;f.hp-=n;f.hit=.07;const c=S.bot?['#ffcf3a','#5a5e6b']:['#f0943c','#9dff3a'];
 if(f.hp>0){bhPart(f.X,f.h*.5,f.z,3,c[0],110,.35,3);SFX.hit();return}
 f.dead=1;tally(f);bhPart(f.X,f.h*.5,f.z,f.t==='a'?12:22,c[0],190,.6,5);bhPart(f.X,f.h*.5,f.z,8,c[1],170,.6,5);S.bot?boomS():SFX.splat();
 for(let i=0;i<(f.t==='a'?3:6);i++)b.pt.push({X:f.X,y:f.h*.5,z:f.z,vX:rnd(-160,160),vy:rnd(120,300),vz:rnd(0,200),l:rnd(.6,1),im:oneOf(S.bot?GIBB:GIB),r:rnd(0,6),vr:rnd(-12,12)})}
function bhBoom(X,z,r,n){const b=S.bh;bhPart(X,20,z,22,'#ffcf3a',240,.5,6);bhPart(X,20,z,14,'#ff7a1a',180,.6,7);bhPart(X,20,z,8,'#5a5e6b',90,.9,8);S.shake=Math.max(S.shake,.25);SFX.ex();
 for(const f of b.foes)if(Math.hypot(f.X-X,f.z-z)<r)bhHit(f,n);for(const o of b.ob)if(o.k==='rock'&&Math.hypot(o.X-X,o.z-z)<r)o.dead=1}
function bhHurt(){if(S.p.inv>0)return;S.bh.hits++;hurtP()}
// steps the charge; returns how fast the side-on world should run this frame (0 = frozen: the behind view is showing)
function bhUpdate(dt){const s=S,p=s.p,b=s.bh,t=dt;b.t+=t;
 if(b.ph==='in'){if(b.t<BHC.sw)return .35;bhEnter();return 0}
 if(b.ph==='out'){if(b.t<.7)return .35+.65*b.t/.7;s.bh=null;return 1}
 s.t+=t;bgUpdate(t);s.shake=Math.max(0,s.shake-t);if(s.msg&&(s.msg.t-=t)<=0)s.msg=null;if(s.cmbT>0&&(s.cmbT-=t)<=0)s.cmb=0;
 if(b.t>=BHC.T){bhLeave();return 0}
 const left=BHC.T-b.t,v=(BHC.v+6*Math.min(5,s.lv-1))*Math.min(1,.4+b.t),dz=v*t,RM=BHC.roam;b.fl-=t;
 b.yaw=b.t<.8?(1-b.t/.8)**2:left<.4?(1-left/.4)**2:0;b.bend=Math.sin(b.t*.45)*Math.min(1,b.t/3);b.hx+=b.bend*16*t;b.dist+=dz;b.an+=t*2.3;
 // trooper
 const d=bhDir.R-bhDir.L;if(d){b.vx+=(d*270-b.vx)*Math.min(1,t*14);b.tx=b.X+b.vx*.05}else b.vx=Math.max(-560,Math.min(560,(b.tx-b.X)*14));
 b.X=Math.max(-RM,Math.min(RM,b.X+b.vx*t));b.tx=Math.max(-RM,Math.min(RM,b.tx));b.cam+=(b.X*.72-b.cam)*Math.min(1,t*9);jumpQ-=t;
 if(jumpQ>0&&(b.y<=0||b.dj)){const g=b.y<=0;b.vy=g?345:300;if(!g)b.dj=0;b.y=Math.max(b.y,.1);jumpQ=0;SFX.jump();bhPart(b.X,b.y,0,6,s.bot?'#5a5e6b':'#8a3e1a',70,.3,3)}
 if(b.y>0){b.vy-=(b.vy>0&&!jumpHeld?2200:920)*t;b.y+=b.vy*t;if(b.y<=0){b.y=0;b.vy=0;b.dj=1;bhPart(b.X,0,0,6,s.bot?'#5a5e6b':'#8a3e1a',80,.3,3)}}
 gunTick(t);if(fireHeld&&p.cd<=0)bhFire();
 b.wt-=t;if(b.wt<=0)bhWave();b.prT-=dz;if(b.prT<=0){b.prT=40;bhProp(BHC.far)}
 b.pr.forEach(o=>o.z-=dz);
 for(const o of b.ob){o.z-=dz;const near=Math.abs(o.X-b.X);if(o.dead)continue;
  if(o.k==='acid'){if(o.z<4&&o.z>-62&&(o.wide||near<o.r*.85)&&b.y<=2){bhHurt();if(state!=='play')return 0;b.y=1;b.vy=330;b.dj=1;bhPart(b.X,2,0,18,'#9dff3a',170,.5,4);tone(200,.3,'sawtooth',.06,80);say(s.bot?'PLASMA!':'ACID!',1)}}
  else if(o.z<14&&o.z>-16&&near<(o.k==='pod'?46:12+34*o.sc)&&b.y<(o.k==='pod'?70:44*o.sc)){o.dead=1;if(o.k==='pod')podGet(o);else{bhPart(o.X,25,8,18,s.bot?'#5a5e6b':'#8a3e1a',200,.5,6);bhHurt();if(state!=='play')return 0}}}
 for(const f of b.foes){f.hit-=t;f.an+=t*(f.t==='a'?4:2.4);f.z-=(v+f.v)*t;
  if(f.t==='a'&&!f.sw&&f.z<f.zs){f.sw=1;if(Math.random()<.5)f.tx=f.X+Math.max(-80,Math.min(80,b.X-f.X))}
  f.X+=Math.max(-90*t,Math.min(90*t,f.tx-f.X));
  if(f.t==='c'&&f.z<800&&f.z>170){f.cd-=t;if(f.cd<=0){f.cd=rnd(1.3,1.9);b.eb.push({X:f.X,y:26,z:f.z-10,v:135,vX:(b.X-f.X)/(f.z/(v+135))});s.bot?tone(880,.12,'square',.035,220):tone(180,.25,'triangle',.06,380)}}
  if(!f.done&&f.z<14&&f.z>-24&&Math.abs(f.X-b.X)<42){f.done=1;if(b.y>f.h*.5&&b.vy<0){bhHit(f,3);b.vy=310;b.dj=1;SFX.jump();s.sc+=5}else if(b.y<f.h){bhHurt();if(state!=='play')return 0;bhHit(f,3)}}}
 for(const e of b.eb){e.z-=(v+e.v)*t;e.X+=e.vX*t;if(!e.done&&e.z<10&&e.z>-20&&Math.abs(e.X-b.X)<38){if(b.y<30){e.done=e.dead=1;bhPart(e.X,26,4,12,s.bot?'#ff4040':'#9dff3a',130,.4,4);bhHurt();if(state!=='play')return 0}}}
 for(const o of b.sh){o.pz=o.z;o.z+=o.vz*t;o.X+=(o.vX||0)*t;if(o.l&&(o.l-=t)<=0||o.z>BHC.far-60){o.dead=1;continue}
  let h=null;for(const q of[...b.foes,...b.ob])if(!q.dead&&(q.t||q.k==='rock')&&!(o.hs&&o.hs.has(q))&&Math.abs(q.X-o.X)<44&&q.z<=o.z+8&&q.z>=o.pz-30&&(!h||q.z<h.z))h=q;
  if(!h)continue;if(o.hs)o.hs.add(h);else o.dead=1;
  if(o.rk||o.ac)bhBoom(h.X,h.z,o.rk?170:80,o.rk?12:3);if(h.t)bhHit(h,o.dm);else if(!o.fl){bhPart(o.X,25,h.z-6,3,'#c9ccd3',80,.2,3);tone(1500,.03,'square',.015)}}
 for(const q of b.pt){q.l-=t;q.vy-=700*t;q.X+=q.vX*t;q.y+=q.vy*t;q.z+=q.vz*t-dz;if(q.im)q.r+=q.vr*t;if(q.y<0){q.y=0;q.vy*=-.35;q.vX*=.6}}
 b.pt=b.pt.filter(q=>q.l>0&&q.z>-70);for(const k of['foes','ob','sh','eb','pr'])b[k]=b[k].filter(o=>!o.dead&&o.z>-80);
 return 0}

// ---- drawing ----
function bhXY(X,y,z){const b=S.bh,k=BHC.d/(BHC.d+z);return[W/2+(X-b.cam)*k+b.yaw*(1-k)*640+b.bend*(1-k)*(1-k)*45,BHC.hz+(BHC.gy-BHC.hz-y)*k,k]}
function bhSpr(im,X,y,z,sc=1){const[a,c,k]=bhXY(X,y,z),w=Math.max(1,R(im.width*k*sc)),h=Math.max(1,R(im.height*k*sc));x.globalAlpha=Math.min(1,(BHC.far-z)/160+.15);x.drawImage(im,R(a-w/2),R(c-h),w,h);x.globalAlpha=1}
function bhShadow(X,z,r){const[a,c,k]=bhXY(X,0,z);x.globalAlpha=.4;el(x,a,c,r*k,r*k*.22,'#0b0a0d');x.globalAlpha=1}
function bhGround(){const b=S.bh,hz=BHC.hz,q=S.bot?'c':'b',gd=BHA['g'+q],tr=BHA['t'+q],base=S.bot?'#232226':'#43200f';
 for(let y=hz;y<H;y++){const k=(y+.5-hz)/(BHC.gy-hz),wz=BHC.d/k-BHC.d+b.dist,c=W/2-b.cam*k+b.yaw*(1-k)*640+b.bend*(1-k)*(1-k)*45,row=Math.floor(wz)&255,w=1024*k,al=Math.min(1,(k-.04)*5);
  x.fillStyle=base;x.fillRect(0,y,W,1);if(al<=0)continue;x.globalAlpha=al;let X=(c-w/2)%w;if(X>0)X-=w;for(;X<W;X+=w)x.drawImage(gd,0,row,1024,1,X,y,w,1);
  x.drawImage(tr,0,row,400,1,c-230*k,y,460*k,1)}x.globalAlpha=1}
// acid: a ragged puddle, or (o.wide) a creek right across the field that has to be jumped
function bhPool(o){const c=S.bot?['#14151a','#a02020','#ff4040','#ff9a7a']:['#14090a','#4c9a1a','#9dff3a','#d8ff8a'],q=(X,z)=>{const p=bhXY(X,0,Math.max(-75,z));return[p[0],p[1]]},nz=i=>hsh(i,o.sd+3)-.5;
 [[0,1],[5,.93],[12,.82]].forEach(([m,f],j)=>{const P=[];if(o.wide){for(let i=-16;i<=16;i++)P.push(...q(i*i*Math.sign(i)*9,o.z+m+nz(i)*22));for(let i=16;i>=-16;i--)P.push(...q(i*i*Math.sign(i)*9,o.z+62-m+nz(i+50)*22))}
  else for(let i=0;i<18;i++){const a=i/18*TAU,g=f*(1+nz(i)*.32);P.push(...q(o.X+Math.cos(a)*o.r*g,o.z+31+Math.sin(a)*33*g))}poly(x,c[j],...P)});
 for(let i=0;i<(o.wide?14:3);i++){const[a,h,k]=bhXY(o.wide?-420+i*64:o.X+(i-1)*o.r*.45,0,Math.max(-75,o.z+22+((i*17+S.t*22)%20)));el(x,a,h,4*k,2*k,c[3])}}
function bhDraw(){const s=S,b=s.bh,p=s.p,BG=s.bot?BGC:BGB,A=BHA[s.bot?'c':'b'],pan=(im,f,dy)=>{const w=im.width;let o=Math.floor((b.hx-b.yaw*520)*f)%w;if(o<0)o+=w;for(let X=-o;X<W;X+=w)x.drawImage(im,X,dy)};
 x.drawImage(BG.sky,0,0);skyFx(0);pan(BG.far,.6,-62);pan(BG.mid,1,s.bot?-40:-98);bhGround();
 x.save();x.translate(0,BHC.hz+60);x.scale(1,-1);x.drawImage(BG.fog,0,-10);x.restore();skyFx(2);
 const L=[];const add=(l,f)=>l.forEach(o=>L.push([o.z,()=>f(o)]));
 add(b.pr,o=>bhSpr(o.k<0?A.spire:(s.bot?PROPB:PROPS)[o.k],o.X,-3,o.z,o.s));
 b.ob.forEach(o=>L.push([o.z+(o.k==='acid'?62:0),()=>{if(o.k==='acid')return bhPool(o);bhShadow(o.X,o.z,40*(o.sc||1));bhSpr(o.k==='pod'?PODS[o.type]:A.rock,o.X,o.k==='pod'?4+Math.sin(s.t*6)*3:-4,o.z,o.k==='pod'?1.4:o.sc)}]));
 add(b.foes,f=>{bhShadow(f.X,f.z,f.t==='a'?26:36);const im=A[f.t];bhSpr((f.hit>0?im.w:im.n)[Math.floor(f.an*4)%4],f.X,0,f.z);if(f.t==='c'&&f.cd<.35&&f.z<800&&Math.floor(s.t*16)%2){const[a,c,k]=bhXY(f.X,f.h*.5,f.z);el(x,a,c,9*k,9*k,s.bot?'#ff4040':'#d8ff8a')}});
 add(b.eb,e=>{bhShadow(e.X,e.z,12);const[a,c,k]=bhXY(e.X,e.y,e.z);el(x,a,c,11*k,11*k,'#0b0a0d');el(x,a,c,9*k,9*k,s.bot?'#ff4040':'#9dff3a');el(x,a-2*k,c-2*k,4*k,4*k,s.bot?'#ff9a7a':'#d8ff8a')});
 add(b.sh,o=>{const g=Math.max(0,1-o.z/500)*17,[a,c,k]=bhXY(o.X+g,o.y,o.z);if(o.fl){const r=(8+(.5-o.l)*70)*k;x.globalAlpha=.75;el(x,a,c,r,r,o.l>.36?'#fff6c0':o.l>.2?'#ffcf3a':'#ff7a1a');x.globalAlpha=1;return}
  const[a2,c2]=bhXY(o.X+g,o.y,Math.max(0,o.z-70));ln(x,o.rk?'#ff7a1a':o.ac?'#ff7a1a':'#f2c230',Math.max(1,(o.rk||o.ac?9:4)*k),a2,c2,a,c);el(x,a,c,(o.rk||o.ac?6:2.5)*k,(o.rk||o.ac?6:2.5)*k,'#fff6c0')});
 add(b.pt,q=>{const[a,c,k]=bhXY(q.X,q.y,q.z);if(q.im){x.save();x.translate(R(a),R(c));x.rotate(q.r);x.scale(k*2,k*2);x.drawImage(q.im,-(q.im.width>>1),-(q.im.height>>1));x.restore();return}x.fillStyle=q.c;const z=Math.max(1,R(q.s*k));x.fillRect(R(a),R(c),z,z)});
 L.push([0,()=>{if(state==='over')return;bhShadow(b.X,0,22/(1+b.y/80));if(p.inv>0&&Math.floor(p.inv*12)%2)return;const[a,c]=bhXY(b.X,b.y,0);x.save();x.translate(R(a),R(c));x.rotate(Math.max(-.16,Math.min(.16,b.vx*.0005)));x.drawImage(BHA.p[b.y>0?8:Math.floor(b.an*8)%8],-26,-61);
  if(b.fl>0){x.fillStyle='#ffe27a';x.fillRect(11,-66,10,8);x.fillStyle='#ffffff';x.fillRect(14,-69,4,9)}x.restore()}]);
 L.sort((a,c)=>c[0]-a[0]).forEach(q=>q[1]());drawEmbers()}
// side view, just before and after: push the camera in on the trooper
function bhZoom(){const b=S.bh,e=b.ph==='in'?(b.t/BHC.sw)**2:(1-Math.min(1,b.t/.7))**2,z=1+.7*e,cx=PX+8,cy=S.p.y+24;x.translate(cx+56*e,cy);x.scale(z,z);x.translate(-cx,-cy)}
// a wall of dust sweeps across and hides each switch of view (fully covering the screen at u = .5)
function bhWipe(){const b=S.bh;if(!b)return;const t=b.t,u=b.ph==='in'?(t-BHC.sw+.25)/.5:b.ph==='out'||t<.25?.5+t/.5:(t-BHC.T+.25)/.5;if(u<=0||u>=1)return;
 const E=W+110,X=-E+u*2*E,c=S.bot?['#24262d','#3a3d47','#5a5e6b']:['#43200f','#6a3018','#a54e22'];
 for(let j=2;j>=0;j--){const g=j*22;x.fillStyle=c[j];x.fillRect(X-g,0,W+g*2,H);for(let i=0;i<8;i++)for(const s of[0,1])el(x,X+(s?W+g:-g)+(hsh(i,j+s*9)-.5)*20,i*38+4,20+hsh(i,j)*18,24+hsh(j,i)*8,c[j])}
 for(let i=0;i<40;i++){x.fillStyle=c[i%3];x.fillRect(R(X+hsh(i,5)*W),R(hsh(i,6)*H),R(20+hsh(i,7)*60),3)}}
