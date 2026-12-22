// Robot side (siege tank boss, dropship, ruined city, planets) and indoor rescue levels (hive tunnels, robot factory).
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// ---- robot side: siege tank boss, dropship, ruined-city scenery, city obstacles, planets ----
function tank(f,st){return bake(174,114,g=>{const P=f*TAU;
 // treads
 el(g,22,98,15,15,'#141518');el(g,154,98,15,15,'#141518');rc(g,'#141518',22,83,132,30);
 for(let i=0;i<22;i++){const tx=((i*7.5+f*7.5)%165)+5;rc(g,'#2f3138',tx,84,4,3);rc(g,'#2f3138',tx,108,4,3)}
 for(let i=0;i<6;i++){el(g,24+i*25.5,98,9.5,9.5,'#2f3138');el(g,24+i*25.5,98,6,6,'#474a52');el(g,24+i*25.5+Math.cos(P+i)*3,98+Math.sin(P+i)*3,1.5,1.5,'#141518')}
 // hull
 poly(g,'#141518',10,86,28,54,152,52,172,64,172,88);poly(g,'#2f3138',13,85,30,56,150,54,170,66,170,86);rc(g,'#62666f',30,56,120,4);
 rc(g,'#474a52',18,68,152,15);rc(g,'#7f838c',18,68,152,2);for(let i=0;i<9;i++)rc(g,'#a7abb3',24+i*17,74,1.6,1.6);for(let i=0;i<5;i++)rc(g,'#d42a20',40+i*26,78,14,3);
 // front gun (weak when it glows)
 rc(g,'#141518',0,75,36,11);rc(g,'#2f3138',1,76,34,9);rc(g,'#474a52',0,73,7,15);rc(g,'#62666f',10,77,22,2);
 // turret + main gun
 poly(g,'#141518',48,57,57,32,130,30,142,57);poly(g,'#2f3138',50,56,58,34,128,32,140,56);rc(g,'#7f838c',60,35,66,3);rc(g,'#1b1c20',112,40,14,8);rc(g,'#ff7a1a',114,42,10,2);
 rc(g,'#141518',8,37,52,10);rc(g,'#474a52',9,38,50,8);rc(g,'#7f838c',9,38,50,2);rc(g,'#141518',4,35,9,14);rc(g,'#2f3138',5,36,7,12);
 ln(g,'#474a52',1.4,130,30,138,8);el(g,138,8,1.6,1.6,'#ff4040');
 if(st>=1){woundB(g,120,74,7);woundB(g,70,64,5);rc(g,'#141518',96,68,18,15)}
 if(st>=2){woundB(g,40,72,6);woundB(g,150,62,6);woundB(g,94,46,5);ln(g,'#a7abb3',1.2,100,68,106,80);ln(g,'#a7abb3',1.2,104,68,98,82)}},.4)}
lazy(window,'TANK',()=>[0,1,2].map(st=>set([...Array(6)].map((_,i)=>tank(i/6,st)))));
const VENT=[bake(46,30,g=>{el(g,23,22,21,10,'#141518');el(g,23,20,19,8,'#2f3138');rc(g,'#474a52',8,14,30,4);for(let k=0;k<5;k++)rc(g,'#141518',10+k*6,16,3,10);rc(g,'#7f838c',8,14,30,1.4)},.4),
 bake(46,30,g=>{el(g,23,22,21,10,'#141518');el(g,23,19,17,9,'#ff7a1a');el(g,23,17,12,6,'#ffcf3a');el(g,21,15,6,2.5,'#ffe27a');for(let k=0;k<4;k++)ln(g,'#ff4a3a',1,10+k*8,24,14+k*8,12)})];
const VENTW=bake(46,30,g=>el(g,23,19,19,10,'#ffffff'));
const DSHIP=bake(92,34,g=>{poly(g,'#141518',2,14,20,5,74,4,90,12,86,22,60,26,18,24);poly(g,'#2f3138',4,14,21,7,73,6,88,12,84,20,60,24,19,22);rc(g,'#62666f',22,7,50,2);
 rc(g,'#141518',14,22,16,9);rc(g,'#141518',60,22,16,9);rc(g,'#474a52',15,23,14,6);rc(g,'#474a52',61,23,14,6);rc(g,'#d42a20',30,12,30,3);rc(g,'#ff4040',6,13,3,2);rc(g,'#1b1c20',36,22,20,6)},.4);

// city backgrounds
const skyC=mkc(W,H);{const g=skyC.getContext('2d'),gr=g.createLinearGradient(0,0,0,G);gr.addColorStop(0,'#0e080a');gr.addColorStop(.4,'#2e0e10');gr.addColorStop(.78,'#7a2414');gr.addColorStop(1,'#c4501e');g.fillStyle=gr;g.fillRect(0,0,W,H);
 g.fillStyle='rgba(255,120,60,.25)';g.beginPath();g.arc(120,120,60,0,7);g.fill();g.fillStyle='rgba(255,170,90,.5)';g.beginPath();g.arc(120,120,22,0,7);g.fill();
 for(let i=0;i<5;i++){const sx=40+i*100+(i*37)%40;g.fillStyle='rgba(20,10,12,.55)';for(let y=0;y<160;y+=6){g.beginPath();g.ellipse(sx+Math.sin(y*.05+i)*14+y*.25,160-y,8+y*.18,6,0,0,7);g.fill()}}grain(skyC,.12)}
function skyline(base,col,rim,lit,seed,minh,maxh,wmin,wmax,ruin){const c=mkc(960,H),g=c.getContext('2d');let sd=seed;const r=()=>(sd=(sd*9301+49297)%233280)/233280;let X=0;
 while(X<960){const bw=wmin+Math.floor(r()*(wmax-wmin)),bh=minh+Math.floor(r()*(maxh-minh)),top=base-bh;g.fillStyle=col;g.fillRect(X,top,bw,H-top);
  if(ruin){g.fillStyle='rgba(0,0,0,0)';g.save();g.globalCompositeOperation='destination-out';g.beginPath();g.moveTo(X,top);for(let k=0;k<=bw;k+=4)g.lineTo(X+k,top+r()*bh*.35);g.lineTo(X+bw,top-1);g.lineTo(X,top-1);g.fill();
   if(r()<.5){g.fillRect(X+bw*.3,top+bh*.3,bw*.35,bh*.12)}g.restore()}
  g.fillStyle=rim;g.fillRect(X,top,1,H-top);
  for(let wy=top+10;wy<base-6;wy+=8)for(let wx=X+3;wx<X+bw-3;wx+=6){const q=r();if(q<lit){g.fillStyle=q<lit*.3?'#ffb060':'#ff7a1a';g.fillRect(wx,wy,2,3)}else if(q<.5){g.fillStyle='rgba(0,0,0,.35)';g.fillRect(wx,wy,2,3)}}
  if(ruin&&r()<.4){g.strokeStyle=rim;g.lineWidth=1;g.beginPath();g.moveTo(X+bw-2,top+6);g.lineTo(X+bw+6,top-6);g.stroke()}
  X+=bw+Math.floor(r()*8)}
 return c}
const farC=grain(skyline(176,'#2a1214','#4a1e1a',.07,5,30,110,18,46,1),.3);
const midC=grain(skyline(212,'#140a0b','#2e1412',.04,9,40,150,30,70,1),.45);
{const g=midC.getContext('2d');for(let i=0;i<14;i++){const fx=(i*71)%960,fy=90+(i*37)%90;g.fillStyle='#ff7a1a';g.fillRect(fx,fy,3,2);g.fillStyle='#ffcf3a';g.fillRect(fx+1,fy-1,1,1)}}
const fogC=mkc(W,70);{const g=fogC.getContext('2d'),gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,'rgba(200,70,40,0)');gr.addColorStop(1,'rgba(200,70,40,.4)');g.fillStyle=gr;g.fillRect(0,0,W,70)}
const BGB={sky,far,mid,fog},BGC={sky:skyC,far:farC,mid:midC,fog:fogC};
const gtC=mkc(240,150);{const g=gtC.getContext('2d');g.fillStyle='#1e1f24';g.fillRect(0,0,240,150);g.fillStyle='#62666f';g.fillRect(0,0,240,3);g.fillStyle='#3a3d47';g.fillRect(0,3,240,2);
 for(let i=0;i<240;i+=30){g.fillStyle='#8a7a50';g.fillRect(i+4,9,14,2)}let sd=21;const r=()=>(sd=(sd*9301+49297)%233280)/233280;
 for(let i=0;i<40;i++){g.strokeStyle='#121317';g.lineWidth=1;g.beginPath();let cx=r()*240,cy=6+r()*140;g.moveTo(cx,cy);for(let k=0;k<4;k++){cx+=r()*14-7;cy+=r()*10;g.lineTo(cx,cy)}g.stroke()}
 for(let i=0;i<260;i++){g.fillStyle=r()<.5?'#2a2c32':'#3a3d47';const s=1+Math.floor(r()*3);g.fillRect(Math.floor(r()*240),6+Math.floor(r()*142),s,Math.max(1,s-1))}grain(gtC,.45)}
const gpatC=x.createPattern(gtC,'repeat');

// city obstacles and props
const RUB=bake(36,26,g=>{poly(g,'#3a3d47',2,25,6,10,16,4,30,8,34,25);poly(g,'#62666f',6,22,8,11,16,6,26,9,28,20);rc(g,'#7f838c',10,9,10,2);ln(g,'#8a3e1a',1.4,20,6,26,0);ln(g,'#8a3e1a',1.4,14,8,10,1)},.5);
const BARS=[0,1].map(cr=>bake(24,60,g=>{for(let k=0;k<4;k++){rc(g,'#3a3d47',2,2+k*14.5,20,13);rc(g,'#62666f',3,3+k*14.5,18,2)}rc(g,'#f2c230',4,20,16,3);rc(g,'#14151a',8,20,3,3);rc(g,'#14151a',14,20,3,3);
 if(cr){ln(g,'#14151a',1.6,6,8,14,30,9,50);rc(g,'#1e1f24',14,36,8,8)}},.5));
const MINE=[0,1].map(p=>bake(32,24,g=>{el(g,16,20,11,4,'#1b1c20');el(g,16,19,9,3,'#474a52');rc(g,'#62666f',10,17,12,1.5);el(g,16,16,2.4,2,p?'#ff4040':'#6a1010');if(p)el(g,16,16,1,1,'#ff9a7a')},.3));
Object.assign(OBS,{rub:{im:()=>RUB,w:36,h:26},bar:{im:o=>BARS[o.hp<5?1:0],w:24,h:60,hp:10},mine:{im:o=>MINE[Math.floor(S.t*4)%2],w:32,h:24,hp:1}});
const PROPB=[bake(48,22,g=>{poly(g,'#2a1c18',2,21,6,12,14,10,20,4,34,4,40,10,46,12,46,21);rc(g,'#141518',22,6,10,5);el(g,12,20,4,4,'#141518');el(g,38,20,4,4,'#141518');rc(g,'#8a3e1a',30,13,8,3)},.6),
 bake(34,14,g=>{for(let k=0;k<3;k++)el(g,7+k*10,10,6,3.6,'#6b5a4a');for(let k=0;k<2;k++)el(g,12+k*10,5,6,3.6,'#7a6a52')},.6),
 bake(34,16,g=>{ln(g,'#474a52',3,2,14,30,4);ln(g,'#7f838c',1,2,13,30,3);rc(g,'#3a3d47',20,9,12,6);ln(g,'#8a3e1a',1.2,8,15,12,6)},.5),PROPS[3],PROPS[4]];

// planets
const PLANETS=[{n:'HIVE PRIME',bot:0,zone:0,tier:0,c:'#c4622c',c2:'#5a2814'},{n:'SPORE MOON',bot:0,zone:2,tier:1,c:'#6ecb2a',c2:'#2e5a12'},
 {n:'BROKEN CITY',bot:1,zone:0,tier:0,c:'#d42a20',c2:'#4a1210'},{n:'ASH CITY',bot:1,zone:1,tier:1,c:'#7f838c',c2:'#24262d'},
 {n:'HIVE RESCUE',bot:0,zone:0,tier:1,c:'#8a3e1a',c2:'#2c120e',indoor:1},{n:'FACTORY RESCUE',bot:1,zone:0,tier:1,c:'#5a5e6b',c2:'#14151a',indoor:1},
 {n:'EXPERIMENTS',bot:0,zone:0,tier:0,c:'#6fd6ff',c2:'#2e3f66',exp:1}]; // exp: played in js/behind.js
const PLI=PLANETS.map((p,i)=>bake(48,48,g=>{el(g,24,24,22,22,p.c2);el(g,21,21,18,18,p.c);for(let k=0;k<4;k++)rc(g,p.c2,6,10+k*9,36,2);el(g,16,15,5,3,'#ffffff');
 if(p.bot)for(let k=0;k<8;k++)rc(g,'#ffcf3a',12+(k*13)%24,16+(k*7)%22,2,2);else for(let k=0;k<5;k++)el(g,12+(k*11)%26,14+(k*9)%24,2.5,2,p.c2)},.5));
let LIB=[0,0,0,0];try{const v=JSON.parse(localStorage.getItem('bugrun-lib')||'null');if(Array.isArray(v))LIB=v.concat([0,0,0,0]).slice(0,4).map(n=>+n||0)}catch(e){}
let sel=0;
const EAGLE=bake(66,24,g=>{poly(g,'#14151a',2,12,14,8,40,6,58,9,65,13,58,16,40,17,14,16);poly(g,'#3a3d47',4,12,15,9,40,7,57,10,63,13,57,15,40,16,15,15);rc(g,'#5a5e6b',16,9,36,1.4);
 poly(g,'#14151a',24,15,40,15,30,23,20,23);poly(g,'#2b2d33',25,15,38,15,30,21,22,21);poly(g,'#2b2d33',6,10,10,2,16,2,16,9);rc(g,'#f2c230',8,4,6,2);
 poly(g,'#1e2a46',44,8,52,8,55,11,46,11);rc(g,'#6fd6ff',46,9,4,1);for(let i=0;i<4;i++)rc(g,i%2?'#14151a':'#f2c230',24+i*4,12,4,2);rc(g,'#8a8f9c',60,12,5,2)},.3);
const rr=(g,X,Y,w,h,r,c)=>{rc(g,c,X+r,Y,w-2*r,h);rc(g,c,X,Y+r,w,h-2*r);el(g,X+r,Y+r,r,r,c);el(g,X+w-r,Y+r,r,r,c);el(g,X+r,Y+h-r,r,r,c);el(g,X+w-r,Y+h-r,r,r,c)},rect=(g,X,Y,w,h,c)=>rc(g,c,X,Y,w,h);
const SANDB=bake(46,30,g=>{const bag=(X,Y,w)=>{rr(g,X,Y,w,9,4,'#3a2e1c');rr(g,X+1,Y+1,w-2,7,3,'#a08a60');rr(g,X+2,Y+1,w-5,3,2,'#c9b48a');ln(g,'#6e5a3a',1,X+3,Y+6,X+w-3,Y+6);ln(g,'#3a2e1c',1,X+w/2,Y+1,X+w/2+1,Y+3)};
 [[1,20,15],[15,20,15],[29,20,16],[7,12,15],[21,12,16],[14,4,15]].forEach(([X,Y,w])=>bag(X,Y,w))},.6);
const TOWER=bake(48,48,g=>{rect(g,0,0,48,5,'#1a1b20');rect(g,1,1,46,3,'#4a4e5a');rect(g,1,1,46,1,'#7a7f8c');
 for(let k=0;k<5;k++)rect(g,2+k*11,4,1,1,'#ffcf3a');
 [[3,5],[41,5]].forEach(([X,Y])=>{rect(g,X,Y,4,43,'#1a1b20');rect(g,X+1,Y,2,43,'#5a5e6b')});
 for(let k=0;k<3;k++){ln(g,'#2a2c33',2,7,8+k*13,41,20+k*13);ln(g,'#2a2c33',2,41,8+k*13,7,20+k*13)}},.4);
const GUNBASE=bake(28,26,g=>{poly(g,'#14151a',2,26,8,8,20,8,26,26);poly(g,'#3a3d47',4,25,9,10,19,10,24,25);rc(g,'#f2c230',6,20,16,2);rc(g,'#14151a',8,20,2,2);rc(g,'#14151a',14,20,2,2);rc(g,'#14151a',20,20,2,2);el(g,14,6,5,5,'#14151a');el(g,14,6,3.5,3.5,'#5a5e6b')},.4);
const TWINMG=bake(46,14,g=>{rc(g,'#14151a',0,1,20,12);rc(g,'#4a4d55',1,2,18,10);rc(g,'#70747e',1,2,18,1.4);rc(g,'#f2c230',4,6,6,2);
 for(const y of[2,9]){rc(g,'#14151a',18,y-1,26,4);rc(g,'#5a5e6b',19,y-.4,24,2.4);for(let i=0;i<5;i++)rc(g,'#14151a',21+i*4,y,1.6,1.6);rc(g,'#14151a',42,y-1.6,4,5)}
 rc(g,'#14151a',6,-1,8,3);rc(g,'#6fd6ff',12,-.5,1.6,1.6)},.3);
const EVAC=bake(112,48,g=>{poly(g,'#14151a',2,22,14,12,78,10,100,14,110,22,100,30,70,34,20,34);poly(g,'#4a4f45',4,22,15,14,78,12,98,16,107,22,98,28,70,32,21,32);
 rc(g,'#6a7060',16,14,80,3);poly(g,'#14151a',96,14,104,2,110,2,106,16);poly(g,'#5a5f52',98,14,104,4,108,4,105,15);
 poly(g,'#14151a',8,18,18,14,22,22,10,24);poly(g,'#6fd6ff',10,19,17,16,20,21,11,22);
 for(let i=0;i<6;i++)rc(g,i%2?'#14151a':'#f2c230',40+i*5,26,5,4);
 for(const X of[18,78]){rc(g,'#14151a',X,30,16,12);rc(g,'#3a3d47',X+1,31,14,10);rc(g,'#70747e',X+1,31,14,1.4);rc(g,'#14151a',X+3,40,10,3)}
 rc(g,'#14151a',54,32,18,8);rc(g,'#2a2c33',55,33,16,6)},.4);
const BARREL=bake(12,18,g=>{rc(g,'#14151a',0,0,12,18);rc(g,'#c0392b',1,1,10,16);rc(g,'#e8604a',2,1,3,16);rc(g,'#14151a',1,5,10,1);rc(g,'#14151a',1,12,10,1);rc(g,'#f2c230',3,7,6,4);rc(g,'#14151a',5,8,2,2)},.3);

// ---- indoor rescue: hive tunnels and robot factory ----
function mkIndoor(bot){let sd=bot?77:31;const r=()=>(sd=(sd*9301+49297)%233280)/233280;
 const sky=mkc(W,H);{const g=sky.getContext('2d'),gr=g.createLinearGradient(0,0,0,H);
  if(bot){gr.addColorStop(0,'#08090b');gr.addColorStop(.55,'#15171c');gr.addColorStop(1,'#22242a')}else{gr.addColorStop(0,'#0a0505');gr.addColorStop(.55,'#1e0e0a');gr.addColorStop(1,'#2e150c')}
  g.fillStyle=gr;g.fillRect(0,0,W,H);
  if(bot){for(let X=0;X<W;X+=40){g.fillStyle='#0e0f12';g.fillRect(X,0,2,H)}for(let Y=20;Y<H;Y+=34){g.fillStyle='#0e0f12';g.fillRect(0,Y,W,2);for(let X=6;X<W;X+=40){g.fillStyle='#2a2c33';g.fillRect(X,Y+4,2,2)}}}
  else for(let i=0;i<70;i++){g.fillStyle=r()<.5?'rgba(10,4,3,.5)':'rgba(70,30,16,.25)';g.beginPath();g.ellipse(r()*W,r()*H,6+r()*26,4+r()*14,r()*3,0,7);g.fill()}
  grain(sky,.15)}
 const far=mkc(960,H);{const g=far.getContext('2d');
  if(bot){for(let i=0;i<8;i++){const X=i*120+Math.floor(r()*30);g.fillStyle='#1a1c21';g.fillRect(X,0,16,H);g.strokeStyle='#24262d';g.lineWidth=2;g.beginPath();for(let y=0;y<H;y+=20){g.moveTo(X,y);g.lineTo(X+16,y+20)}g.stroke();g.fillStyle='#ff4040';g.fillRect(X+6,60+Math.floor(r()*80),4,3);
    if(r()<.6){const cx=X+60,cy=70+r()*80,rr=18+r()*16;g.fillStyle='#111216';for(let k=0;k<10;k++){const a=k*Math.PI/5;g.fillRect(cx+Math.cos(a)*rr-4,cy+Math.sin(a)*rr-4,8,8)}g.beginPath();g.arc(cx,cy,rr,0,7);g.fill();g.fillStyle='#1a1c21';g.beginPath();g.arc(cx,cy,rr*.35,0,7);g.fill()}}}
  else{for(let i=0;i<8;i++){const X=i*120+Math.floor(r()*30);g.lineCap='round';g.strokeStyle='#24110b';g.lineWidth=13;g.beginPath();g.moveTo(X,H);g.quadraticCurveTo(X+60,-30,X+120,H);g.stroke();g.strokeStyle='#3a1c10';g.lineWidth=3;g.beginPath();g.moveTo(X+4,H);g.quadraticCurveTo(X+60,-22,X+116,H);g.stroke();
    if(r()<.7){const ex=X+40+r()*40,ey=90+r()*90;for(let k=0;k<5;k++){g.fillStyle='rgba(76,154,26,.55)';g.beginPath();g.ellipse(ex+(k%3)*7,ey+Math.floor(k/3)*7,4,5,0,0,7);g.fill();g.fillStyle='rgba(157,255,58,.6)';g.fillRect(ex+(k%3)*7-1,ey+Math.floor(k/3)*7-2,2,2)}}}}
  grain(far,.25)}
 const mid=mkc(960,H);{const g=mid.getContext('2d');
  if(bot){[100,128].forEach((y,j)=>{g.fillStyle='#14151a';g.fillRect(0,y-1,960,10-j*2);g.fillStyle='#2a2c33';g.fillRect(0,y,960,8-j*2);g.fillStyle='#3a3d47';g.fillRect(0,y+1,960,2);for(let X=30+j*50;X<960;X+=110){g.fillStyle='#14151a';g.fillRect(X-1,y-3,8,14);g.fillStyle='#5a5e6b';g.fillRect(X,y-2,6,12);if(r()<.4){g.fillStyle='#a02020';g.fillRect(X+1,y-7,4,4)}}});
    for(let i=0;i<10;i++){const X=Math.floor(r()*960),L=30+r()*60;g.fillStyle='#1c1e24';for(let y=0;y<L;y+=5)g.fillRect(X+(y%10?0:1),y,2,4)}
    for(let i=0;i<6;i++){const X=Math.floor(r()*920);for(let k=0;k<6;k++){g.fillStyle=k%2?'#14151a':'#a08a20';g.fillRect(X+k*6,150,6,4)}}}
  else{for(let i=0;i<16;i++){const X=Math.floor(r()*960),L=40+r()*90;g.strokeStyle='#160a07';g.lineWidth=2+r()*4;g.lineCap='round';g.beginPath();g.moveTo(X,0);g.quadraticCurveTo(X+(r()-.5)*40,L*.6,X+(r()-.5)*20,L);g.stroke();if(r()<.5){g.fillStyle='#9dff3a';g.fillRect(X,L+2,2,3)}}
    for(let i=0;i<7;i++){const X=Math.floor(r()*940),Y=150+Math.floor(r()*40);g.fillStyle='rgba(26,11,8,.9)';g.beginPath();g.moveTo(X-14,H);g.lineTo(X,Y);g.lineTo(X+14,H);g.fill()}}
  grain(mid,.3)}
 const fog=mkc(W,70);{const g=fog.getContext('2d'),gr=g.createLinearGradient(0,0,0,70);gr.addColorStop(0,bot?'rgba(160,40,30,0)':'rgba(60,140,30,0)');gr.addColorStop(1,bot?'rgba(160,40,30,.28)':'rgba(60,140,30,.28)');g.fillStyle=gr;g.fillRect(0,0,W,70)}
 const ceil=mkc(240,84);{const g=ceil.getContext('2d');
  if(bot){g.fillStyle='#14151a';g.fillRect(0,0,240,50);g.fillStyle='#24262d';g.fillRect(0,2,240,44);for(let X=0;X<240;X+=30){g.fillStyle='#3a3d47';g.fillRect(X,4,3,40);g.fillStyle='#14151a';g.fillRect(X+14,10,2,30)}g.fillStyle='#1a1c21';g.fillRect(0,20,240,4);
    for(let k=0;k<20;k++){g.fillStyle=k%2?'#14151a':'#f2c230';g.fillRect(k*12,46,12,5)}g.fillStyle='#0b0a0d';g.fillRect(0,51,240,1);
    [60,180].forEach(X=>{g.fillStyle='#14151a';g.fillRect(X-1,51,2,6);g.fillRect(X-8,56,16,6);g.fillStyle='#3a3d47';g.fillRect(X-7,57,14,3);g.fillStyle='#ffe27a';g.fillRect(X-6,60,12,2);g.fillStyle='rgba(255,226,122,.16)';g.beginPath();g.moveTo(X-6,62);g.lineTo(X-24,84);g.lineTo(X+24,84);g.lineTo(X+6,62);g.fill()})}
  else{g.fillStyle='#160a07';g.fillRect(0,0,240,48);g.fillStyle='#2c140c';g.fillRect(0,0,240,44);for(let i=0;i<60;i++){g.fillStyle=r()<.5?'#3a1c10':'#1e0e0a';g.fillRect(Math.floor(r()*240),Math.floor(r()*42),3+Math.floor(r()*6),2+Math.floor(r()*3))}
    for(let X=0;X<240;X+=14+Math.floor(r()*12)){const L=44+8+Math.floor(r()*26),w=6+Math.floor(r()*8);g.fillStyle='#0b0a0d';g.beginPath();g.moveTo(X-1,44);g.lineTo(X+w/2,L+1);g.lineTo(X+w+1,44);g.fill();g.fillStyle='#2c140c';g.beginPath();g.moveTo(X,44);g.lineTo(X+w/2,L);g.lineTo(X+w,44);g.fill();g.fillStyle='#43200f';g.fillRect(X+1,44,2,Math.max(1,(L-44)/2));if(r()<.3){g.fillStyle='#9dff3a';g.fillRect(X+w/2-1,L,2,3)}}}
  grain(ceil,.3)}
 return{sky,far,mid,fog,ceil}}
function mkPillar(bot){const c=mkc(520,H),g=c.getContext('2d');
 if(bot){g.fillStyle='#0b0a0d';g.fillRect(40,40,34,H);g.fillStyle='#24262d';g.fillRect(42,40,30,H);g.fillStyle='#3a3d47';g.fillRect(44,40,4,H);g.fillStyle='#14151a';g.fillRect(64,40,3,H);for(let y=60;y<H;y+=36){g.fillStyle='#14151a';g.fillRect(42,y,30,3);g.fillStyle='#5a5e6b';g.fillRect(46,y+6,2,2);g.fillRect(66,y+6,2,2)}
  for(let k=0;k<5;k++){g.fillStyle=k%2?'#14151a':'#f2c230';g.fillRect(42,G-30+k*6,30,6)}g.fillStyle='#ff4040';g.fillRect(54,120,6,4);g.fillStyle='rgba(255,64,64,.25)';g.fillRect(50,116,14,12);
  g.fillStyle='#14151a';g.fillRect(300,40,6,120);g.fillStyle='#24262d';g.fillRect(301,40,4,120);g.fillStyle='#3a3d47';g.fillRect(290,158,26,14);g.fillStyle='#5be0a0';g.fillRect(294,161,18,6)}
 else{g.fillStyle='#0b0a0d';g.beginPath();g.moveTo(30,40);g.quadraticCurveTo(70,140,36,H);g.lineTo(82,H);g.quadraticCurveTo(100,140,86,40);g.fill();g.fillStyle='#24110b';g.beginPath();g.moveTo(34,40);g.quadraticCurveTo(72,140,40,H);g.lineTo(78,H);g.quadraticCurveTo(96,140,82,40);g.fill();
  g.strokeStyle='#3a1c10';g.lineWidth=3;g.beginPath();g.moveTo(44,40);g.quadraticCurveTo(76,140,48,H);g.stroke();for(let y=70;y<H;y+=26){g.fillStyle='#160a07';g.fillRect(44,y,34,3)}
  g.fillStyle='rgba(157,255,58,.7)';g.fillRect(70,150,3,4);g.fillRect(60,96,2,3);
  for(let k=0;k<4;k++){g.fillStyle='rgba(76,154,26,.8)';g.beginPath();g.ellipse(300+(k%2)*9,90+Math.floor(k/2)*9,5,6,0,0,7);g.fill();g.fillStyle='#9dff3a';g.fillRect(299+(k%2)*9,88+Math.floor(k/2)*9,2,2)}g.strokeStyle='#160a07';g.lineWidth=2;g.beginPath();g.moveTo(305,44);g.lineTo(305,82);g.stroke()}
 return grain(c,.3)}
const IND={},PIL={},CEIL=68;lazy(IND,'b',()=>mkIndoor(0));lazy(IND,'c',()=>mkIndoor(1));lazy(PIL,'b',()=>mkPillar(0));lazy(PIL,'c',()=>mkPillar(1));
const CRATE={};[['mg','#f2c230'],['fl','#ff7a1a'],['gl','#9dff3a'],['rk','#ff4a3a'],['sup','#5be0a0']].forEach(([k,col])=>{CRATE[k]=bake(26,20,g=>{rc(g,'#2e3026',1,3,24,17);rc(g,'#4a4c3c',2,4,22,4);rc(g,'#3a3c30',2,9,22,10);rc(g,col,2,10,22,3);rc(g,'#14151a',12,4,2,15);rc(g,'#5a5e4b',3,1,6,3);rc(g,'#5a5e4b',17,1,6,3);rc(g,'#ffffff',20,14,2,2)},.3)});
