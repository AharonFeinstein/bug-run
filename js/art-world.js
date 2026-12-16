// Pods, props, icons, the bug-planet background and terrain/world generation (levels, platforms, obstacles).
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// ---- pods, props, icons ----
function hellpod(open){return bake(32,56,g=>{poly(g,'#24262d',5,5,27,5,29,38,22,50,10,50,3,38);ln(g,'#3a3d47',2,7,8,6,38);
 for(let i=0;i<6;i++)rc(g,i%2?'#14151a':'#f2c230',4+i*4,15,4,5);rc(g,'#3a3d47',8,0,16,6);rc(g,'#5a5e6b',8,0,16,1.5);
 poly(g,'#3a3d47',1,8,5,6,5,24);poly(g,'#3a3d47',31,8,27,6,27,24);poly(g,'#5a5e6b',10,50,22,50,16,55);
 if(open){rc(g,'#0d1216',10,22,13,20);poly(g,'#3a3d47',23,22,30,25,30,44,23,42)}else{rc(g,'#0d1216',11,24,10,11);rc(g,'#6fd6ff',13,25,4,1.5);rc(g,'#f2c230',11,38,10,2)}})}
const HP=[hellpod(0),hellpod(1)];
function pod(c){return bake(24,38,g=>{poly(g,'#3a3d47',3,3,21,3,22,28,17,34,7,34,2,28);ln(g,'#5a5e6b',2,6,6,5,28);rc(g,c,3,12,19,5);rc(g,'#24262d',6,1,12,4);poly(g,'#5a5e6b',7,34,17,34,12,37);rc(g,'#0d1216',9,20,6,5);rc(g,c,10,21,2,2)})}
const PODS={mg:pod('#f2c230'),fl:pod('#ff7a1a'),gl:pod('#9dff3a'),rk:pod('#ff4a3a'),sup:pod('#5be0a0')};
const PROPS=[bake(34,18,g=>{el(g,17,12,15,7,'#5a2814');el(g,13,9,9,4,'#8a3e1a');el(g,26,13,6,4,'#5a2814');el(g,11,8,4,1.5,'#c0602a')}),
 bake(40,18,g=>{for(let i=0;i<5;i++)ln(g,i%2?'#e9dcc0':'#a89470',2,8+i*6,17,6+i*6,6,13+i*6,3);el(g,36,13,4,4,'#e9dcc0');el(g,35,13,1.2,1.2,'#2e140c')}),
 bake(30,18,g=>{el(g,8,12,6,5,'#a89470');el(g,19,11,7,6,'#a89470');el(g,14,14,5,4,'#e9dcc0');el(g,18,9,2,1.5,'#9dff3a');el(g,7,10,1.5,1,'#9dff3a');el(g,13,16,3,1,'#4c9a1a')}),
 bake(24,40,g=>{ln(g,'#8a8f9c',2,4,39,4,2);poly(g,'#f2c230',5,3,22,6,18,11,22,16,5,15);poly(g,'#14151a',8,6,13,9.5,8,13)})];
const HEART=bake(11,10,g=>{el(g,3.6,3.6,2.6,2.6,'#ff4040');el(g,7.4,3.6,2.6,2.6,'#ff4040');poly(g,'#ff4040',1.1,4.5,9.9,4.5,5.5,9.4);rc(g,'#ffffff',2.4,2.2,1.4,1.4)});
const HEART0=bake(11,10,g=>{el(g,3.6,3.6,2.6,2.6,'#3a3d47');el(g,7.4,3.6,2.6,2.6,'#3a3d47');poly(g,'#3a3d47',1.1,4.5,9.9,4.5,5.5,9.4)});
const arrow=c=>bake(13,13,g=>poly(g,c,6.5,1,12,7,8.5,7,8.5,12,4.5,12,4.5,7,1,7));
const AR={w:arrow('#ffffff'),y:arrow('#f2c230'),d:arrow('#5a5e6b')};
const DRONE=bake(24,15,g=>{rc(g,'#5a5e6b',2,2,20,2);el(g,12,8,7,4,'#3a3d47');el(g,11,7,5,2,'#5a5e6b');rc(g,'#f2c230',6,9,12,1.5);el(g,17,8,2,2,'#6fd6ff');ln(g,'#2b2d33',1.5,12,4,12,2)});
const ROCKET=bake(16,7,g=>{rc(g,'#5a5e6b',2,2,10,3);poly(g,'#ff4a3a',12,1.5,15,3.5,12,5.5);rc(g,'#f2c230',4,2,2,3);poly(g,'#3a3d47',1,0,4,2,4,5,1,7)});
const SHIP=bake(150,30,g=>{poly(g,'#24262d',2,16,40,8,120,8,148,14,148,20,120,24,40,24);rc(g,'#24262d',84,0,22,9);rc(g,'#3a3d47',86,2,18,2);rc(g,'#3a3d47',40,10,80,2);
 for(let i=0;i<8;i++)rc(g,'#ffcf3a',48+i*9,15,2,1.5);rc(g,'#ff7a1a',146,15,2,4)});

// ---- background ----
const sky=mkc(W,H);{const g=sky.getContext('2d'),gr=g.createLinearGradient(0,0,0,G);gr.addColorStop(0,'#22101a');gr.addColorStop(.45,'#6a281e');gr.addColorStop(.8,'#c4622c');gr.addColorStop(1,'#eda04c');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.fillStyle='#ffd8b0';for(let i=0;i<46;i++){g.globalAlpha=.25+((i*13)%7)/12;g.fillRect((i*137)%W,(i*71)%90,1,1)}g.globalAlpha=1;
 g.save();g.beginPath();g.arc(372,72,40,0,7);g.clip();g.fillStyle='#f0b27a';g.fillRect(320,20,110,110);g.fillStyle='#e09a62';[50,64,80,92].forEach((b,i)=>g.fillRect(320,b,110,3+i%2*2));g.fillStyle='#8a4a30';g.beginPath();g.arc(396,60,40,0,7);g.fill();g.restore();
 g.strokeStyle='#f6caa0';g.globalAlpha=.55;g.lineWidth=2;g.beginPath();g.ellipse(372,72,64,11,-.25,0,7);g.stroke();g.globalAlpha=1}
function layer(col,rim,base,amps,feat){const c=mkc(960,H),g=c.getContext('2d'),hh=i=>{let h=base;amps.forEach(([a,k,p])=>h+=a*Math.sin(i/960*TAU*k+p));return Math.round(h)};
 if(feat)feat(g,hh);for(let i=0;i<960;i++){const h=hh(i);g.fillStyle=col;g.fillRect(i,h,1,H);g.fillStyle=rim;g.fillRect(i,h,1,2)}return c}
const far=grain(layer('#4a1e18','#7a3220',150,[[18,3,0],[10,7,1],[4,17,2]]),.35);
const mid=grain(layer('#2c120e','#55231a',188,[[10,4,2],[5,9,.5]],(g,hh)=>{for(let j=0;j<6;j++){const sx=70+j*160+(j*37)%50,b=hh(sx)+4,sh=50+(j*29)%40;g.fillStyle='#2c120e';
 for(let y=0;y<sh;y++){const w=2+Math.round((y/sh)**1.4*14)+(y%14<3?2:0);g.fillRect(sx-w,b-sh+y,w*2,1)}
 g.fillStyle='#ff7a1a';for(let k=0;k<3;k++)g.fillRect(sx-2+(k%2)*3,b-sh+14+k*12,2,2);
 if(j%2){g.strokeStyle='#2c120e';g.lineWidth=6;g.beginPath();g.arc(sx+46,b,26,Math.PI,0);g.stroke()}}}),.5);
const fog=mkc(W,70);{const g=fog.getContext('2d'),gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'rgba(230,140,70,0)');gr.addColorStop(1,'rgba(230,140,70,.45)');g.fillStyle=gr;g.fillRect(0,0,W,70)}
const gt=mkc(240,H-G);{const g=gt.getContext('2d');g.fillStyle='#24110c';g.fillRect(0,0,240,40);g.fillStyle='#6a3018';g.fillRect(0,0,240,3);g.fillStyle='#43200f';g.fillRect(0,3,240,2);
 let sd=7;const r=()=>(sd=(sd*9301+49297)%233280)/233280;for(let i=0;i<90;i++){g.fillStyle=r()<.5?'#3a1a10':'#552816';const s=1+Math.floor(r()*3);g.fillRect(Math.floor(r()*240),6+Math.floor(r()*32),s,Math.max(1,s-1))}}
// ---- world: terrain levels, platforms, obstacles, living background ----
const ROCKO=bake(34,26,g=>{el(g,17,16,15,10,'#5a2814');el(g,12,12,9,7,'#8a3e1a');el(g,26,17,7,6,'#5a2814');el(g,10,9,4,2,'#c0602a');ln(g,'#2e140c',1.4,18,8,21,22)});
const TRAP=bake(34,32,g=>{ln(g,'#3a3d47',5,4,30,30,4);ln(g,'#3a3d47',5,4,4,30,30);ln(g,'#5a5e6b',1.5,5,28,28,5);ln(g,'#24262d',5,17,2,17,31);for(let i=0;i<4;i++)rc(g,i%2?'#14151a':'#f2c230',11+i*3,14,3,4)});
const WALLS=[0,1].map(cr=>bake(24,60,g=>{poly(g,'#8a6a4a',4,59,2,30,6,8,12,1,18,8,22,30,20,59);el(g,12,30,7,20,'#a89470');el(g,10,20,3,8,'#c9a07a');ln(g,'#9dff3a',1.3,12,10,10,30,14,50);ln(g,'#4c9a1a',1,8,40,15,25);if(cr){ln(g,'#2e140c',1.6,6,15,14,28,9,45);el(g,13,35,3,2.4,'#f0943c');el(g,9,18,2,1.6,'#9dff3a')}}));
const EGGS=[0,1].map(p=>bake(32,24,g=>{el(g,9,15,7,8,'#a89470');el(g,22,14,8,9,'#a89470');el(g,15,18,6,6,'#c9a07a');el(g,7,11,2,3,'#e9dcc0');el(g,20,9,3,3,'#e9dcc0');el(g,11,16,2,2,p?'#d8ff8a':'#9dff3a');el(g,24,15,2.5,2.5,p?'#d8ff8a':'#9dff3a');el(g,16,23,13,2,'#4c9a1a')}));
PROPS.push(bake(48,26,g=>{poly(g,'#24262d',2,25,8,8,30,4,44,14,46,25);rc(g,'#3a3d47',10,8,20,3);for(let i=0;i<5;i++)rc(g,i%2?'#14151a':'#f2c230',12+i*4,14,4,4);ln(g,'#5a5e6b',2,30,6,40,0);rc(g,'#0d1216',30,14,8,7)}));
const SPIKE=bake(36,34,g=>{[[6,33,10,6],[14,33,17,1],[22,33,26,4],[29,33,32,12]].forEach(([a,b,c,d])=>{poly(g,'#3a2a1c',a-4,b,c,d,a+5,b);poly(g,'#e9dcc0',a-2,b,c,d+2,a+3,b);ln(g,'#b8a684',1,a,b-2,c,d+5)});el(g,18,32,16,3,'#5a3a22')},.4);
const DIVR=(g,X,Y)=>{el(g,X+8,Y+6,6,6,'#24262d');rc(g,'#14151a',X+3,Y+4,10,4);rc(g,'#6fd6ff',X+4,Y+5,8,2);rc(g,'#f2c230',X+5,Y,6,2);rc(g,'#24262d',X+2,Y+12,12,12);rc(g,'#f2c230',X+2,Y+16,12,2);rc(g,'#1c1d22',X+3,Y+24,4,7);rc(g,'#1c1d22',X+9,Y+24,4,7)};
const COC=[0,1].map(dm=>bake(32,50,g=>{el(g,16,27,14,22,'#6a7a4a');el(g,15,25,12,20,'#b8c89a');el(g,16,20,8,12,'#3a4a2a');DIVR(g,8,9);
 for(let i=0;i<6;i++)ln(g,'rgba(140,160,110,.9)',1.4,4,12+i*6,28,16+i*6);ln(g,'#9dff3a',1,6,40,5,48);ln(g,'#9dff3a',1,24,42,26,49);if(dm){ln(g,'#14090a',1.6,8,14,14,24,10,34);ln(g,'#14090a',1.6,24,12,20,26)}},.3));
const CAGE=[0,1].map(dm=>bake(34,50,g=>{rc(g,'#3a3d47',0,0,34,4);rc(g,'#3a3d47',0,46,34,4);rc(g,'#14151a',1,1,32,2);DIVR(g,9,14);
 for(let i=0;i<6;i++){if(dm&&(i===2||i===3))continue;rc(g,'#5a5e6b',2+i*6,4,2,42);rc(g,'#8a8f9c',2+i*6,4,1,42)}if(dm){ln(g,'#5a5e6b',2,14,4,10,24,14,46);ln(g,'#5a5e6b',2,20,4,25,26,20,46)}
 rc(g,'#14151a',12,22,10,9);rc(g,dm?'#ffcf3a':'#ff4040',14,24,6,3)},.3));
const NEST=[0,1].map(dm=>bake(60,44,g=>{poly(g,'#43200f',0,43,6,30,14,18,24,10,36,10,46,18,54,30,60,43);poly(g,'#6a3018',4,43,10,30,18,20,26,14,34,14,42,20,50,30,56,43);
 el(g,30,24,13,7,'#14090a');el(g,30,25,10,5,dm?'#d8ff8a':'#4c9a1a');el(g,30,26,6,3,dm?'#ffffff':'#9dff3a');
 [[12,26,6,12],[20,16,16,4],[40,16,44,4],[48,26,54,12]].forEach(([a,b,c,d])=>{poly(g,'#3a2a1c',a-3,b,c,d,a+3,b);poly(g,'#e9dcc0',a-1,b,c,d+2,a+2,b)});
 el(g,10,40,5,3,'#a89470');el(g,50,40,6,3,'#a89470');el(g,9,39,2,1,'#e9dcc0');ln(g,'#9dff3a',1.2,22,30,18,42);ln(g,'#9dff3a',1.2,38,30,42,42);
 if(dm){ln(g,'#14090a',1.6,8,36,18,30,16,24);ln(g,'#14090a',1.6,50,36,44,28);el(g,20,34,3,2,'#ff7a1a');el(g,44,36,3,2,'#ff7a1a')}},.5));
const FAC=[0,1].map(dm=>bake(60,48,g=>{rc(g,'#24262d',4,14,52,34);poly(g,'#3a3d47',2,16,12,6,48,6,58,16);rc(g,'#3a3d47',6,16,48,4);
 rc(g,'#14151a',18,26,24,22);for(let i=0;i<5;i++)rc(g,'#3a3d47',19,27+i*4,22,2);rc(g,dm?'#ffcf3a':'#ff4040',20,44,20,3);
 rc(g,'#2a2c33',42,0,8,10);rc(g,'#14151a',41,0,10,2);rc(g,'#14151a',8,20,8,4);rc(g,'#ff4040',9,21,6,2);rc(g,'#14151a',44,20,8,4);rc(g,'#ff4040',45,21,6,2);
 for(let i=0;i<6;i++)rc(g,i%2?'#14151a':'#a02020',4+i*9,12,9,3);rc(g,'#5a5e6b',4,46,52,2);
 if(dm){ln(g,'#0b0a0d',1.6,8,28,14,34,10,42);ln(g,'#0b0a0d',1.6,50,26,46,36);el(g,12,32,3,2,'#ff7a1a');el(g,48,30,3,2,'#ffcf3a')}},.5));
const OBS={coc:{im:o=>COC[o.hp<4?1:0],w:32,h:50,hp:6},cage:{im:o=>CAGE[o.hp<4?1:0],w:34,h:50,hp:6},nest:{im:o=>NEST[o.hp<7?1:0],w:60,h:44,hp:14},fac:{im:o=>FAC[o.hp<9?1:0],w:60,h:48,hp:18},rock:{im:()=>ROCKO,w:34,h:26},trap:{im:()=>TRAP,w:34,h:32},spike:{im:()=>SPIKE,w:36,h:34},wall:{im:o=>WALLS[o.hp<5?1:0],w:24,h:60,hp:10},eggs:{im:o=>EGGS[Math.floor(S.t*4)%2],w:32,h:24,hp:2}};
const gt2=mkc(240,150);{const g=gt2.getContext('2d');g.fillStyle='#24110c';g.fillRect(0,0,240,150);g.fillStyle='#6a3018';g.fillRect(0,0,240,3);g.fillStyle='#43200f';g.fillRect(0,3,240,2);
 let sd=11;const r=()=>(sd=(sd*9301+49297)%233280)/233280;for(let i=0;i<320;i++){g.fillStyle=r()<.5?'#3a1a10':'#552816';const s=1+Math.floor(r()*3);g.fillRect(Math.floor(r()*240),6+Math.floor(r()*142),s,Math.max(1,s-1))}}
grain(gt2,.6);const gpat=x.createPattern(gt2,'repeat');
const clouds=mkc(960,80);{const g=clouds.getContext('2d');for(let i=0;i<26;i++){g.fillStyle=`rgba(${30+i%3*10},14,16,${.18+(i%4)*.06})`;g.beginPath();g.ellipse((i*137)%960,20+(i*29)%50,40+(i*17)%60,6+(i%3)*3,0,0,7);g.fill()}}
function gAt(wx){const T=S.terr;for(let i=0;i<T.length;i++){const s=T[i];if(wx>=s.x0&&wx<s.x1)return s.y}return G}
function segAt(wx){const T=S.terr;for(let i=0;i<T.length;i++){const s=T[i];if(wx>=s.x0&&wx<s.x1)return s}return null}
function obsBox(o){const d=OBS[o.k];return{x:o.wx-S.scroll+4,y:gAt(o.wx+d.w/2)-d.h+3+4,w:d.w-8,h:d.h-4}}
function genWorld(){const s=S;
 while(s.tx<s.scroll+W+400){let seg=null;const add=(l,y,o)=>{seg=Object.assign({x0:s.tx,x1:s.tx+l,y},o||{});s.terr.push(seg);s.tx+=l;return seg},L=(a,b)=>rnd(a,b)|0;
  const prev=s.terr[s.terr.length-1];
  if(s.end){if(!s.end.fx&&s.indoor){if(prev&&prev.y!==G)add(200,G);const sg=add(5600,G);s.end.fx=sg.x0+330;s.end.edge=sg.x0+400;continue}if(!s.end.fx){if(prev&&prev.y!==G)add(200,G);const sg=add(560,G-44);s.end.fx=sg.x0+330;s.end.edge=sg.x1;add(5000,H+400,{void:1})}else s.tx+=5000;continue}
  if(state!=='play'||s.boss||s.warn||s.tx<s.scroll+1200&&s.d<40||!s.bossDone&&s.nextBoss-s.d<110||s.hold||s.holds.some(h=>h-s.d<130&&h-s.d>-30)||s.d>s.mlen-60){add(240,G);continue}
  if(prev&&prev.y!==G){add(L(220,360),G);continue}
  if(s.caps&&s.caps.length&&s.d>=s.caps[0]-20){s.caps.shift();add(L(460,520),G);s.obs.push({k:s.bot?'cage':'coc',wx:seg.x0+230,hp:6,hit:0,cap:1});continue}
  if(s.nestD===undefined)s.nestD=s.lv>1?110:170;
  if(s.d>=s.nestD){s.nestD=s.d+rnd(220,300);add(L(460,520),G);const k=s.bot?'fac':'nest';s.obs.push({k,wx:seg.x0+220,hp:OBS[k].hp,hit:0,nest:1});s.nt=(s.nt||0)+1;continue}
  const r=Math.random(),d=s.d;
  if(r<.22)add(L(170,320),G-(Math.random()<.5?28:44));
  else if(r<.36)add(L(150,260),G+(Math.random()<.5?12:30));
  else if(r<.44&&d>60)add(L(52,74),G+16,{acid:1});
  else{add(L(260,420),G);if(s.indoor&&Math.random()<.3){const r2=Math.random();s.pods.push({x:seg.x0+rnd(40,seg.x1-seg.x0-60)-s.scroll,y:G-35,vy:0,type:r2<.3?'mg':r2<.5?'gl':r2<.65?'fl':r2<.85?'rk':'sup',land:1})}if(Math.random()<.45){const q=Math.random(),k=q<.3?'rock':q<.55&&d>100?'trap':q<.8&&d>150?'wall':d>60?'eggs':'rock';const k2=s.bot?({rock:'rub',wall:'bar',eggs:'mine'}[k]||k):(k==='trap'?'spike':k);const o={k:k2,wx:seg.x0+rnd(90,seg.x1-seg.x0-70),hp:OBS[k2].hp||0,hit:0};s.obs.push(o)}}
  if(seg&&!seg.acid&&Math.random()<.35&&seg.x1-seg.x0>170){const w=rnd(90,150),x0=seg.x0+rnd(20,Math.max(30,seg.x1-seg.x0-w-10)),pl={x0,x1:x0+w,y:Math.round(seg.y-rnd(72,96)),k:Math.random()<.5?0:1};s.plats.push(pl);
   if(Math.random()<.35)s.pods.push({x:pl.x0+w/2-12-s.scroll,y:pl.y-35,vy:0,type:Math.random()<.6?'mg':'rk',land:1})}}
 const cut=s.scroll-200;s.terr=s.terr.filter(g=>g.x1>cut);s.plats=s.plats.filter(g=>g.x1>cut);s.obs=s.obs.filter(o=>!o.dead&&o.wx>cut)}
function hatch(o){o.dead=1;const sx=o.wx-S.scroll;goo(sx+16,gAt(o.wx)-12,20,160);addBug('sw',{x:sx-8,hp:2,v:rnd(50,80),score:8});addBug('sw',{x:sx+14,hp:2,v:rnd(50,80),score:8});tone(300,.3,'sawtooth',.05,90)}
function obsUpdate(t){const s=S,p=s.p;s.obs.forEach(o=>{if(o.dead)return;o.hit-=t;const sx=o.wx-s.scroll;
 if(o.k==='eggs'&&sx-PX<150&&sx>PX-10)return hatch(o);
 if(o.cap){if(!o.told&&sx<W-30){o.told=1;say(s.bot?'CAPTURED DIVER! SHOOT THE CAGE':'TRAPPED DIVER! SHOOT THE COCOON',2.5);shout(null,'HANG ON, I GOT YOU!')}if(sx<PX-40&&!o.miss){o.miss=1;say('DIVER LEFT BEHIND...',2)}return}
 if(o.nest){if(sx<W-20&&sx>PX+30){if(!o.told){o.told=1;say(s.bot?'BOT FACTORY! BLOW IT UP':'BUG HOLE! BLOW IT UP',2.5);if(Math.random()<.6)shout(null,s.bot?'SCRAP THAT FACTORY!':'CLOSE THAT HOLE!')}
  o.sp=(o.sp===undefined?.5:o.sp)-t;if(o.sp<=0){o.sp=s.bot?1.8:1.4;const k=s.bot?'sc':'sw';addBug(k,{x:sx+12,hp:s.bot?3:2,v:rnd(50,75),score:8});part(sx+30,gAt(o.wx+30)-30,10,s.bot?'#ff4040':'#8a3e1a',120,.4)}}return}
 if(o.k==='mine'&&sx-PX<30&&sx>PX-24){o.dead=1;explode(sx+16,gAt(o.wx)-6,36,0);if(state==='play'&&p.y+46>gAt(o.wx)-30)hurtP();return}
 if(HAZ[o.k]&&state==='play'&&!s.intro&&ov(pbox(),obsBox(o))){hurtP();p.vy=-360;p.g=false}})}
function capHit(o,dm){if(o.dead)return;o.hp-=dm;o.hit=.08;if(o.hp<=0)freeCap(o)}
function nestHit(o,dm){if(o.dead)return;o.hp-=dm;o.hit=.08;if(o.hp<=0)killNest(o)}
function obsShot(b){for(const o of S.obs){if(o.dead)continue;const bx=obsBox(o);if(b.x+6>=bx.x&&b.x<=bx.x+bx.w&&b.y>=bx.y&&b.y<=bx.y+bx.h){
 if(b.gr){explode(b.x,b.y,40,6);return true}
 if(o.nest||o.cap){if(b.rk)explode(b.x,b.y,46,12);else{part(b.x,b.y,5,o.cap?'#c9ccd3':S.bot?'#ffcf3a':'#9dff3a',100,.3);tone(300,.04,'square',.02);o.cap?capHit(o,1):nestHit(o,1)}return true}
 if(b.rk){explode(b.x,b.y,46,12);if(o.hp){o.hp-=8}}
 else if(o.hp){o.hp--;o.hit=.06;part(b.x,b.y,5,o.k==='eggs'?'#9dff3a':'#a89470',100,.3);tone(300,.04,'square',.02)}
 else{part(b.x,b.y,4,'#c9ccd3',90,.15,0,2);tone(1500,.03,'square',.015)}
 if(o.hp!==undefined&&OBS[o.k].hp&&o.hp<=0){o.dead=1;const cx=bx.x+bx.w/2,cy=bx.y+bx.h/2;if(o.k==='mine'){explode(cx,cy,36,6);S.sc+=10;return true}gibs(cx,cy,o.k==='wall'?8:3,1);goo(cx,cy,20,200);S.sc+=10;SFX.splat()}
 return true}}return false}
function bgUpdate(t){const s=S;s.fxT-=t;if(s.fxT<=0){s.fxT=rnd(1.2,3.5);const r=Math.random();
  if(r<.42)s.fx.push({k:'pod',x:rnd(40,W-40),y:-10,vy:rnd(160,240)});
  else if(r<.62)s.fx.push({k:'beam',x:rnd(60,W-60),t:0});
  else if(r<.78)s.fx.push({k:'ship',x:-60,y:rnd(60,110),vx:rnd(70,110)});
  else if(r<.9&&s.zone!==0)s.fx.push({k:'flash',t:0,x:rnd(60,W-60)});
  else if(!s.fx.some(f=>f.k==='titan'))s.fx.push({k:'titan',x:W+90,t:0})}
 s.fx.forEach(f=>{if(f.k==='pod'){f.y+=f.vy*t;f.x-=s.spd*.1*t;if(f.y>146){f.dead=1;s.fx.push({k:'boom',x:f.x,t:0})}}
  else if(f.k==='ship'){f.x+=f.vx*t;if(f.x>W+80)f.dead=1}
  else if(f.k==='titan'){f.t+=t;f.x-=(12+s.spd*.08)*t;if(f.x<-180)f.dead=1}
  else{f.t+=t;f.x-=s.spd*.1*t;if(f.t>.8)f.dead=1}});s.fx=s.fx.filter(f=>!f.dead);
 const z=s.zone;for(let i=0;i<3;i++)s.tz[i]+=((i===z?1:0)-s.tz[i])*Math.min(1,t*.6);
 s.emb.forEach(e=>{e.x-=(s.spd*e.z+18)*t;e.y+=e.vy*t;if(e.x<-4){e.x=W+4;e.y=rnd(0,G)}if(e.y<-4)e.y=G});
 s.props.forEach(o=>{if(o.k===4&&o.x>-40&&o.x<W&&Math.random()<.6){const gy=gAt(s.scroll+o.x+24);s.sm.push({x:o.x+rnd(14,32),y:gy-14,vy:rnd(-50,-25),l:rnd(1,2),f:Math.random()<.35})}});
 s.sm.forEach(q=>{q.l-=t;q.y+=q.vy*t;q.x-=(s.spd-8)*t});s.sm=s.sm.filter(q=>q.l>0)}
function skyFx(layer){const s=S;
 if(layer===0){x.drawImage(clouds,-Math.floor((s.scroll*.04+s.t*5)%960),8);x.drawImage(clouds,960-Math.floor((s.scroll*.04+s.t*5)%960),8);
  s.fx.forEach(f=>{if(f.k==='pod'){x.fillStyle='rgba(255,226,122,.35)';x.fillRect(R(f.x),R(f.y)-22,2,22);x.fillStyle='#fff';x.fillRect(R(f.x),R(f.y),2,3)}
   if(f.k==='flash'&&f.t<.25){x.fillStyle=`rgba(220,230,255,${.3*(1-f.t/.25)})`;x.fillRect(0,0,W,G);x.strokeStyle='#e8f0ff';x.lineWidth=2;x.beginPath();let bx=f.x,by=0;x.moveTo(bx,by);while(by<120){bx+=rnd(-14,14);by+=rnd(10,22);x.lineTo(bx,by)}x.stroke()}})}
 if(layer===1){s.fx.forEach(f=>{if(f.k==='titan'&&s.bot){const X=f.x,ph=f.t*2;x.fillStyle='#24100f';x.strokeStyle='#24100f';x.lineWidth=5;
    for(let i=0;i<2;i++){const sw=Math.sin(ph+i*Math.PI)*12;x.beginPath();x.moveTo(X-8+i*16,84);x.lineTo(X-14+i*16+sw,130);x.lineTo(X-6+i*16+sw*1.4,190);x.stroke()}
    x.fillRect(X-34,60,68,26);x.fillRect(X-44,66,14,6);x.fillRect(X+30,56,20,10);x.fillStyle=Math.floor(s.t*3)%2?'#ff4040':'#a02020';x.fillRect(X-32,68,6,3)}
  else if(f.k==='titan'){const X=f.x,ph=f.t*2;x.strokeStyle='#3a1712';x.lineWidth=7;x.lineCap='round';
    for(let i=0;i<4;i++){const lx=X-40+i*30,sw=Math.sin(ph+i*1.7)*14;x.beginPath();x.moveTo(lx,96);x.lineTo(lx-10+sw,52+Math.abs(sw)*.3);x.lineTo(lx-20+sw*1.5,190);x.stroke()}
    x.fillStyle='#3a1712';x.beginPath();x.ellipse(X,92,64,26,-.08,0,7);x.fill();x.beginPath();x.ellipse(X-66,100,20,15,0,0,7);x.fill();
    for(let i=0;i<5;i++){x.beginPath();x.moveTo(X-40+i*20,70);x.lineTo(X-34+i*20,48-(i%2)*8);x.lineTo(X-28+i*20,70);x.fill()}
    x.fillStyle='#ff7a1a';x.fillRect(R(X-78),98,3,2);x.fillRect(R(X-72),95,2,2)}
   if(f.k==='beam'){const a=Math.max(0,1-f.t/.6);x.fillStyle=`rgba(255,255,255,${a})`;x.fillRect(R(f.x)-1,0,3,150);x.fillStyle=`rgba(255,226,122,${a*.5})`;x.fillRect(R(f.x)-4,0,9,150);if(f.t>.1){x.fillStyle=`rgba(255,207,58,${a})`;x.beginPath();x.arc(f.x,148,6+f.t*30,0,7);x.fill()}}
   if(f.k==='boom'){const a=Math.max(0,1-f.t/.6);x.fillStyle=`rgba(255,160,60,${a})`;x.beginPath();x.arc(f.x,148,3+f.t*16,0,7);x.fill()}})}
 if(layer===2){s.fx.forEach(f=>{if(f.k==='ship'){const X=R(f.x),Y=R(f.y);x.fillStyle='#1a0b0a';x.fillRect(X,Y,30,6);x.fillRect(X+6,Y-3,14,3);x.fillRect(X+24,Y-5,4,5);x.fillRect(X-4,Y+2,6,2);x.fillStyle=Math.floor(s.t*6)%2?'#ff4a3a':'#ffffff';x.fillRect(X+28,Y+1,2,2);x.fillStyle='#ffcf3a';x.fillRect(X-6,Y+2,2,2)}})
  if(s.tz[1]>.01){x.fillStyle=`rgba(14,22,70,${.5*s.tz[1]})`;x.fillRect(0,0,W,G+40)}
  if(s.tz[2]>.01){x.fillStyle=`rgba(50,110,30,${.3*s.tz[2]})`;x.fillRect(0,0,W,G+40)}}}
function drawTerrain(){const s=S,o=Math.floor(s.scroll%240);let prev=null;
 for(const sg of s.terr){const sx=Math.floor(sg.x0-s.scroll),ex=Math.ceil(sg.x1-s.scroll);if(ex<0||sx>W){prev=sg;continue}
  if(sg.void){if(prev){x.fillStyle='#1a0b07';x.fillRect(sx-3,prev.y,3,H-prev.y);x.fillStyle='#6a3018';x.fillRect(sx-3,prev.y,3,2)}prev=sg;continue}
  if(sg.acid){x.fillStyle='#120806';x.fillRect(sx,G,ex-sx,H-G);x.fillStyle='#2c120e';x.fillRect(sx,G,3,H-G);x.fillRect(ex-3,G,3,H-G)}
  else{x.save();x.translate(-o,sg.y);x.fillStyle=s.bot?gpatC:gpat;x.fillRect(sx+o,0,ex-sx,H-sg.y);x.restore()}
  if(prev&&prev.y!==sg.y&&!sg.acid&&!prev.acid){const top=Math.min(prev.y,sg.y),bot=Math.max(prev.y,sg.y),fx=sg.y<prev.y?sx:sx-3;x.fillStyle='#1a0b07';x.fillRect(fx,top,3,bot-top+6);x.fillStyle='#6a3018';x.fillRect(fx+(sg.y<prev.y?0:2),top,1,bot-top)}
  prev=sg}}
const HAZ={trap:1,spike:1,wall:1,bar:1,mine:1};
function warnMark(X,Y,bl){X=Math.round(X);Y=Math.round(Y);x.fillStyle='#000';x.beginPath();x.moveTo(X,Y-9);x.lineTo(X+9,Y+6);x.lineTo(X-9,Y+6);x.fill();x.fillStyle=bl?'#ff4040':'#ffcf3a';x.beginPath();x.moveTo(X,Y-6);x.lineTo(X+6,Y+4);x.lineTo(X-6,Y+4);x.fill();x.fillStyle='#000';x.fillRect(X-1,Y-3,2,4);x.fillRect(X-1,Y+2,2,1)}
function drawWarnings(){const s=S,bl=Math.floor(s.t*6)%2;if(state!=='play')return;
 s.obs.forEach(o=>{if(o.dead||!HAZ[o.k])return;const d=OBS[o.k],sx=o.wx-s.scroll;if(sx<PX+30||sx>W-4)return;warnMark(sx+d.w/2,gAt(o.wx+d.w/2)-d.h-14+Math.sin(s.t*8)*2,bl)});
 s.terr.forEach(sg=>{if(!sg.acid)return;const sx=sg.x0-s.scroll;if(sx>PX+20&&sx<W-4)warnMark(sx+(sg.x1-sg.x0)/2,G-26+Math.sin(s.t*8)*2,bl)})}
function drawWorldBits(){const s=S;
 s.sm.forEach(q=>{x.fillStyle=q.f?(q.l>1.4?'#ffcf3a':'#ff7a1a'):`rgba(40,30,30,${Math.min(.6,q.l*.4)})`;const sz=q.f?2:R(4+(2-q.l)*4);x.fillRect(R(q.x),R(q.y),sz,sz)});
 s.plats.forEach(pl=>{const sx=R(pl.x0-s.scroll),w=R(pl.x1-pl.x0),y=pl.y;if(sx>W||sx+w<0)return;
  if(pl.k===0){x.fillStyle='#0b0a0d';x.fillRect(sx-1,y-1,w+2,13);x.fillStyle='#43200f';x.fillRect(sx,y,w,11);x.fillStyle='#8a3e1a';x.fillRect(sx,y,w,3);x.fillStyle='#c0602a';x.fillRect(sx+2,y,w-4,1);x.fillStyle='#2c120e';for(let i=0;i<w-6;i+=7)x.fillRect(sx+3+i,y+11,5,3+((i*13+pl.x0|0)%6))}
  else{x.fillStyle='#0b0a0d';x.fillRect(sx-1,y-1,w+2,10);x.fillStyle='#3a3d47';x.fillRect(sx,y,w,8);x.fillStyle='#5a5e6b';x.fillRect(sx,y,w,2);x.fillStyle='#24262d';for(let i=4;i<w-4;i+=10)x.fillRect(sx+i,y+3,6,3);for(let i=0;i<w;i+=8){x.fillStyle=(i/8)%2?'#14151a':'#f2c230';x.fillRect(sx+i,y+6,Math.min(8,w-i),2)}}});
 s.obs.forEach(o=>{if(o.dead)return;const d=OBS[o.k],sx=R(o.wx-s.scroll);if(sx>W||sx<-d.w)return;const im=d.im(o),oy=gAt(o.wx+d.w/2)-d.h+3;x.drawImage(o.hit>0?flashC(im):im,sx,oy);
  if((o.nest||o.cap)&&sx>PX){const hy=oy-12,bx=o.cap?sx-14:sx;x.fillStyle='#000';x.fillRect(bx+9,hy,42,5);x.fillStyle='#3a3d47';x.fillRect(bx+10,hy+1,40,3);x.fillStyle=o.cap?'#6fd6ff':s.bot?'#ff4040':'#9dff3a';x.fillRect(bx+10,hy+1,R(40*Math.max(0,o.hp)/d.hp),3);if(Math.floor(s.t*4)%2){x.fillStyle='#ffe27a';x.fillRect(bx+27,hy-9,7,3);x.fillRect(bx+29,hy-6,3,3)}}})}
const FLC=new Map();function flashC(im){let f=FLC.get(im);if(!f){f=flash(im);FLC.set(im,f)}return f}
function drawAcid(){const s=S;for(const sg of s.terr){if(!sg.acid)continue;const sx=Math.floor(sg.x0-s.scroll),ex=Math.ceil(sg.x1-s.scroll);if(ex<0||sx>W)continue;
 const B=s.bot;x.fillStyle=B?'rgba(160,40,16,.9)':'rgba(76,154,26,.88)';x.fillRect(sx+3,G+8,ex-sx-6,H-G-8);x.fillStyle=B?(Math.floor(s.t*10)%2?'#ffcf3a':'#ff7a1a'):'#9dff3a';for(let i=sx+3;i<ex-3;i+=4)x.fillRect(i,G+7+Math.round(Math.sin(s.t*6+i*.3)),Math.min(4,ex-3-i),2);
 x.fillStyle=B?'#ffe27a':'#d8ff8a';for(let k=0;k<3;k++){const bx=sx+6+((k*37+Math.floor(s.t*3)*13)%Math.max(1,ex-sx-12));x.fillRect(bx,G+10+(Math.floor(s.t*20+k*5)%14),2,2)}}}
function drawEmbers(){const s=S,c=s.zone===2?'#9dff3a':s.zone===1?'#6fd6ff':'#ffcf3a';x.fillStyle=c;s.emb.forEach(e=>{x.globalAlpha=.35+e.z*.4;x.fillRect(R(e.x),R(e.y),e.s,e.s)});x.globalAlpha=1}
