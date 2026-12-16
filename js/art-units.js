// Sprites drawn in code: the trooper, the breakable enemy rig system (mkRig/drawFoe), drawn bugs and robots.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// ---- the drop trooper: black armour, yellow trim, navy cape ----
let ACIMG=null; // the autocannon sprite (painted with Gemini), set once it has loaded
function diver(ph,air,mg){return bake(62,47,g=>{
 const L=(p,back)=>{let a,bend;if(air){a=back?-.55:.95;bend=back?.6:1.6}else{const s=Math.sin(p*TAU);a=.78*s;bend=.25+1.3*Math.max(0,Math.cos(p*TAU))}
  const kx=20+Math.sin(a)*9,ky=25+Math.cos(a)*9,b=a-bend;return{kx,ky,fx:kx+Math.sin(b)*10,fy:ky+Math.cos(b)*10}};
 const A=L(ph,1),B=L(ph+.5,0),dy=air?-1:Math.round(44-Math.max(A.fy,B.fy));g.translate(0,dy);
 const leg=(l,back)=>{const c1=back?'#24262d':'#3a3d47',c2=back?'#14151a':'#24262d';ln(g,c1,6,20,25,l.kx,l.ky);ln(g,c2,5,l.kx,l.ky,l.fx,l.fy);rc(g,back?'#b88a1c':'#f2c230',l.kx-2,l.ky-2,4,3);rc(g,'#14151a',l.fx-2,l.fy-3,7,4);rc(g,'#3a3d47',l.fx-2,l.fy-3,7,1)};
 const w1=Math.sin(ph*TAU*2)*2,w2=Math.cos(ph*TAU*2)*2;
 leg(A,1);
 // cape
 poly(g,'#1e2a46',13,11,18,12,14,30,4+w1,34,2+w2,24,7,15);poly(g,'#2e3f66',13,12,16,13,12,26,7+w2,22,8,15);ln(g,'#f2c230',1.6,4+w1,34,14,30);
 // backpack + antenna
 rc(g,'#24262d',8,11,7,11);rc(g,'#3a3d47',8,11,7,2);rc(g,'#f2c230',8,16,7,1.6);ln(g,'#5a5e6b',1.3,10,11,6,1);rc(g,'#ff4a3a',5,0,2,2);
 // torso
 poly(g,'#24262d',14,11,26,11,28,22,25,27,15,27,13,20);el(g,21,15,5,3.2,'#3a3d47');rc(g,'#5a5e6b',18,13,4,1.2);
 poly(g,'#f2c230',15,18,26,15.5,26.5,18,15,20.5);poly(g,'#b88a1c',15,20.5,26.5,18,26.5,19,15,21.5);
 rc(g,'#14151a',14,24,13,3);rc(g,'#3a3d47',16,24,3,3);rc(g,'#3a3d47',21,24,3,3);rc(g,'#f2c230',25,24,1.5,3);
 leg(B,0);
 // shoulder pad
 el(g,17,13,5.5,4.2,'#3a3d47');el(g,17,12,4,2.5,'#5a5e6b');rc(g,'#f2c230',12.5,15.2,9,1.6);
 // gun
 const gy=21;ln(g,'#14151a',4,17,14,25,gy+2);
 if(!mg){poly(g,'#2b2d33',13,gy-1,21,gy-2,21,gy+3,14,gy+4);rc(g,'#4a4d55',21,gy-3,16,6);rc(g,'#70747e',22,gy-3,14,1.3);rc(g,'#f2c230',31,gy-0.5,3,1.6);
  poly(g,'#2b2d33',27,gy+3,31,gy+3,33,gy+10,29,gy+10);rc(g,'#4a4d55',28,gy+3,2,5);rc(g,'#2b2d33',37,gy-1,14,2.6);rc(g,'#4a4d55',37,gy-3,8,5);rc(g,'#2b2d33',39,gy-2,1,3);rc(g,'#2b2d33',42,gy-2,1,3);
  rc(g,'#70747e',50,gy-2.5,4,4.5);rc(g,'#2b2d33',25,gy-6,8,3);rc(g,'#6fd6ff',32,gy-5.5,1.6,2)}
 else if(mg===2){// flamethrower: fuel tank slung under a fat barrel, flared nozzle with a pilot light
  poly(g,'#14151a',10,gy-3,18,gy-4,18,gy+3,11,gy+5);poly(g,'#3a3d47',11,gy-2,17,gy-3,17,gy+2,12,gy+4);rc(g,'#14151a',17,gy-4,22,8);rc(g,'#5a5e6b',18,gy-3,20,6);rc(g,'#8a8f9c',18,gy-3,20,1.3);
  el(g,27,gy+7,7,4,'#14151a');el(g,27,gy+6.6,6,3,'#c0392b');el(g,25,gy+5.6,3,1,'#ff8a7a');rc(g,'#f2c230',22,gy+6,2,2);rc(g,'#f2c230',30,gy+6,2,2);
  rc(g,'#14151a',38,gy-2.5,12,5);rc(g,'#3a3d47',39,gy-1.8,10,3.6);for(let i=0;i<3;i++)rc(g,'#14151a',40+i*3,gy-2.5,1,5);
  poly(g,'#14151a',49,gy-3.5,56,gy-5,56,gy+4,49,gy+3);poly(g,'#70747e',50,gy-2.5,55,gy-3.6,55,gy+2.6,50,gy+2);el(g,57,gy-.5,1.6,1.6,'#6fd6ff')}
 else if(mg===3){// autocannon, carried on the shoulder: long barrel, muzzle brake, box magazine
  if(ACIMG)g.drawImage(ACIMG,7,9);else{rc(g,'#14151a',8,8,8,7);rc(g,'#14151a',16,7,14,9);rc(g,'#4a4d55',17,8,12,6);rc(g,'#14151a',18,14,9,7);rc(g,'#f2c230',19,19,7,1.4);rc(g,'#14151a',30,9,20,4);rc(g,'#5a5e6b',30,10,20,2);rc(g,'#14151a',49,8,7,6)}}
 else if(mg===99){
  poly(g,'#14151a',9,gy-2,19,gy-3,19,gy+4,10,gy+6);poly(g,'#5a3a22',10,gy-1,18,gy-2,18,gy+3,11,gy+5);rc(g,'#14151a',18,gy-4,14,7);rc(g,'#4a4d55',19,gy-3,12,5);rc(g,'#f2c230',23,gy-1,4,1.4);
  rc(g,'#14151a',31,gy-3.5,22,4);rc(g,'#70747e',32,gy-2.8,20,2.4);rc(g,'#14151a',33,gy+.5,16,3.6);rc(g,'#5a3a22',36,gy+1,9,2.6);for(let i=0;i<4;i++)rc(g,'#14151a',37+i*2,gy+1,1,2.6);rc(g,'#14151a',52,gy-4,2,6)}
 else{// belt-fed machine gun in the MG-34 style: wooden-look stock, slim receiver, perforated barrel jacket, bipod, ammo belt
  poly(g,'#14151a',10,gy-3,18,gy-4,18,gy+3,11,gy+5);poly(g,'#3a3d47',11,gy-2,17,gy-3,17,gy+2,12,gy+4);
  rc(g,'#14151a',17,gy-4,17,7);rc(g,'#4a4d55',18,gy-3,15,5);rc(g,'#70747e',18,gy-3,15,1.3);rc(g,'#2b2d33',22,gy-6,9,2.4);rc(g,'#f2c230',24,gy-1,6,1.4);
  poly(g,'#14151a',22,gy+3,26,gy+3,27,gy+9,23,gy+9);
  for(let i=0;i<6;i++)rc(g,i%2?'#b88a1c':'#f2c230',28+i*1.6,gy+3+i*1.4,1.6,2.4);
  rc(g,'#14151a',33,gy-3.4,21,5.4);rc(g,'#5a5e6b',34,gy-2.6,19,3.8);rc(g,'#8a8f9c',34,gy-2.6,19,1);
  for(let i=0;i<6;i++){rc(g,'#14151a',35+i*3,gy-1.6,1.6,1.4);rc(g,'#14151a',36+i*3,gy+.4,1.6,1.2)}
  rc(g,'#14151a',53,gy-2,4,3.6);poly(g,'#2b2d33',57,gy-2.6,61,gy-3.2,61,gy+2,57,gy+1.6);rc(g,'#14151a',50,gy-5,1.4,2.6);
  ln(g,'#14151a',1.2,48,gy+2,44,gy+8);ln(g,'#14151a',1.2,49,gy+2,47,gy+8)}
 // front arm
 if(mg===3){ln(g,'#3a3d47',4.6,19,14,31,19);el(g,31,19,2.6,2.6,'#14151a')}else{ln(g,'#3a3d47',4.6,19,14,mg?36:35,gy+1.5);rc(g,'#f2c230',28,gy-1.5,3,2);el(g,mg?36:35,gy+1.5,2.6,2.6,'#14151a')}
 // helmet
 el(g,21,7,7.2,7,'#24262d');el(g,19,4,4.5,2.2,'#3a3d47');poly(g,'#f2c230',14,5,20,1.2,22,2,16,7.5);rc(g,'#14151a',13.5,9,7,3);
 poly(g,'#0d1216',22,5,29,6,29,10.5,22,10.5);rc(g,'#6fd6ff',24,6.4,3.5,1.3);rc(g,'#3a3d47',22,11,6,3.2);rc(g,'#14151a',23,12,1.2,1.2);rc(g,'#14151a',25,12,1.2,1.2)})}
const dvSet=mg=>set([...Array(8)].map((_,i)=>diver(i/8,0,mg)).concat([diver(0,1,mg)])),DV=[0,1,2].map(dvSet);lazy(DV,3,()=>dvSet(3)); // 3 = autocannon, rebuilt once its art loads
const TUBE=bake(28,9,g=>{rc(g,'#3a3d47',1,2,26,5);rc(g,'#5a5e6b',1,2,26,1.4);rc(g,'#f2c230',8,2,3,5);rc(g,'#f2c230',19,2,2,5);rc(g,'#24262d',0,1,3,7);rc(g,'#24262d',25,1,3,7)});

// ---- enemies: every enemy is a rig of separately pre-baked parts (body pieces too), so anything can be
// blasted off mid-fight with no redrawing at all ----
const lost=(m,b)=>(m>>b)&1;
function crop(c){let x0,y0,x1,y1;if(c.bb!==undefined){if(!c.bb)return null;[x0,y0,x1,y1]=c.bb}else{const w=c.width,h=c.height,d=c.getContext('2d').getImageData(0,0,w,h).data;x0=w;y0=h;x1=-1;y1=-1;
 for(let y=0;y<h;y++)for(let q=0;q<w;q++)if(d[(y*w+q)*4+3]){if(q<x0)x0=q;if(q>x1)x1=q;if(y<y0)y0=y;if(y>y1)y1=y}}
 if(x1<0)return null;const o=mkc(x1-x0+1,y1-y0+1);o.getContext('2d').drawImage(c,-x0,-y0);return{im:o,fl:flash(o),ox:x0,oy:y0,w:o.width,h:o.height}}
const wound=(g,X,Y,r)=>{el(g,X,Y,r,r*.8,'#3e1c10');el(g,X,Y,r*.8,r*.62,'#f0943c');el(g,X,Y,r*.55,r*.42,'#9dff3a');el(g,X-r*.2,Y-r*.2,r*.25,r*.2,'#d8ff8a')};
const woundB=(g,X,Y,r)=>{el(g,X,Y,r,r*.8,'#14151a');el(g,X,Y,r*.6,r*.45,'#ff7a1a');el(g,X-r*.15,Y-r*.15,r*.25,r*.2,'#ffe27a');ln(g,'#d42a20',1,X,Y,X+r*.9,Y+r*1.1);ln(g,'#6fd6ff',1,X,Y,X-r,Y+r*.9)};
const RIG={};
// enemy rigs are lazy (see lazy() in core.js): built on first use or by warm(); painted rigs replace drawn ones unbuilt
function mkRig(id,def){lazy(RIG,id,()=>buildRig(id,def))}
function buildRig(id,def){if(def&&def.hb&&def.h-def.hb[1]<30){const top=def.h-30;def=Object.assign({},def,{hb:[def.hb[0],top,def.hb[2],def.hb[3]+def.hb[1]-top]})}const{w,h,n}=def,tex=def.tex??.5,R=Object.assign({},def,{id,core:[],parts:[],wd:[],legs:[]});
 for(let f=0;f<n;f++)R.core.push(crop(bake(w,h,g=>def.core(g,f/n*TAU),tex)));
 def.P.forEach((p,i)=>{if(p.leg)R.legs.push(i);if(p.shield)R.shield=i;const fr=[];for(let f=0;f<n;f++)fr.push(p.st&&f?fr[0]:crop(bake(w,h,g=>p.d(g,f/n*TAU),tex)));R.parts.push(fr);
  const r=p.s[2]*1.35,sz=Math.ceil(r*2+4);R.wd.push(bake(sz,sz,g=>(def.bot?woundB:wound)(g,sz/2,sz/2,r)))});
 return R}
function drawFoe(e,X,Y){const R=RIG[e.t],f=((Math.floor(e.an)%R.n)+R.n)%R.n,hit=e.hit>0,m=e.m;
 const d=c=>{if(c)x.drawImage(hit?c.fl:c.im,X+c.ox,Y+c.oy)};
 R.P.forEach((p,i)=>{if(!p.lay&&!lost(m,i))d(R.parts[i][f])});d(R.core[f]);
 R.P.forEach((p,i)=>{if(lost(m,i)&&!p.nw&&!(p.wsj!==undefined&&lost(m,p.wsj))){const wd=R.wd[i],ws=p.ws||p.s;x.drawImage(wd,X+Math.round(ws[0]-wd.width/2),Y+Math.round(ws[1]-wd.height/2))}});
 R.P.forEach((p,i)=>{if(p.lay&&!lost(m,i))d(R.parts[i][f])})}
const partImg=(t,i)=>{const R=RIG[t];return R.parts[i][0]||R.core[0]},coreImg=t=>RIG[t].core[0];

// a spider leg: root -> high spiked knee -> long shin -> claw, walking with a lifted step
function leg(g,ph,r,k,f,c){const s=Math.sin(ph),lift=Math.max(0,Math.cos(ph))*(c.lift??5),sw=c.sw??6,w=c.w,
 K=[k[0]+s*sw*.35,k[1]-lift*.4],F=[f[0]+s*sw,f[1]-lift],M=[K[0]+(F[0]-K[0])*.6,K[1]+(F[1]-K[1])*.6];
 ln(g,c.d,w+1.4,r[0],r[1],K[0],K[1]);ln(g,c.m,w,r[0],r[1],K[0],K[1]);ln(g,c.l,Math.max(1,w*.3),r[0],r[1]-w*.3,K[0],K[1]-w*.3);
 poly(g,c.t,K[0]-w*.4,K[1]-w*.3,K[0]+w*.3,K[1]-w*1.9,K[0]+w*.7,K[1]);
 el(g,K[0],K[1],w*.75,w*.7,c.d);el(g,K[0]-w*.15,K[1]-w*.25,w*.35,w*.28,c.l);
 ln(g,c.d,w*.95,K[0],K[1],M[0],M[1]);ln(g,c.m,w*.65,K[0],K[1],M[0],M[1]);
 poly(g,c.t,M[0],M[1]-w*.2,M[0]-w*1.2,M[1]-w*.9,M[0]-w*.1,M[1]+w*.5);
 ln(g,c.d,w*.6,M[0],M[1],F[0],F[1]);ln(g,c.t,w*.38,M[0],M[1],F[0],F[1])}
const NEAR={d:'#2e140c',m:'#8a3e1a',l:'#d8783a',t:'#b8865a'},FAR={d:'#1e0d08',m:'#5a2814',l:'#7a4a2a',t:'#6b5a4a'};
const C=(o,w,ex)=>Object.assign({},o,{w},ex||{});
function legSet(P,L,far,near,base){L.forEach(([r,k,f],i)=>P.push({lay:0,leg:1,s:[r[0],r[1],far.w*.9],d:(g,ph)=>leg(g,ph+i*2.1+(base||0),[r[0]+2,r[1]-2],[k[0]+3,k[1]+2],[f[0]+4,f[1]],far)}));
 L.forEach(([r,k,f],i)=>P.push({lay:1,leg:1,s:[r[0],r[1],near.w*.9],d:(g,ph)=>leg(g,ph+i*2.1+Math.PI+(base||0),r,k,f,near)}))}

// WARRIOR: the classic arachnid: body slung between six tall spiked legs, curved pincers up front
{const P=[];legSet(P,[[[36,28],[22,8],[9,57]],[[44,29],[44,6],[38,57]],[[52,28],[66,9],[72,57]]],C(FAR,2.6),C(NEAR,3.3));
 P.push({lay:1,nw:1,s:[16,37,2.6],d:(g,ph)=>{const o=Math.sin(ph*2)*2.5;poly(g,'#8f7c58',21,34,12,37,5,43+o,1,51+o,6,47+o,13,41,21,39);poly(g,'#f4e6c8',19,35,12,38,6,43+o,3,48+o,7,44+o,13,40);ln(g,'#3e1c10',1,14,39,6,46+o)}});
 P.push({lay:0,nw:1,s:[16,29,2.6],d:(g,ph)=>{const o=Math.sin(ph*2)*2.5;poly(g,'#7a4a2a',21,27,12,25,5,26-o,1,32-o,6,30-o,12,30,21,31);poly(g,'#d6c6a0',19,28,12,26,6,27-o,4,30-o,12,28)}});
 P.push({lay:1,s:[25,31,5],crit:2,deps:[6,7],d:g=>{el(g,24,32,10,8,'#2e140c');el(g,24,30,9,6.5,'#8a3e1a');el(g,22,27,6,2.6,'#d8783a');
  ln(g,'#3e1c10',1.4,17,26,31,24);ln(g,'#3e1c10',1.2,20,36,30,36);poly(g,'#d6c6a0',22,24,26,17,29,25);
  [[16,30,1.9,'#ffcf3a'],[19,28,1.6,'#ffcf3a'],[15,33,1.4,'#ff4040'],[19,32,1.2,'#ff4040']].forEach(([a,b,r,c])=>el(g,a,b,r,r,c));el(g,14,36,3,2,'#2e140c')}});
 P.push({lay:1,s:[60,20,6],crit:1,d:(g,ph)=>{const b=Math.sin(ph*2)*.6;el(g,65,18,16,11+b,'#2e140c',-.35);el(g,65,16,14.5,9.5+b,'#8a3e1a',-.35);el(g,62,12,9,4,'#d8783a',-.35);
  for(let k=0;k<4;k++)ln(g,'#3e1c10',1.4,56+k*6,8+k*1.5,58+k*6,25-k*1.5);poly(g,'#e9dcc0',75,9,82,2,79,12);el(g,72,22,3,2,'#f0943c')}});
 P.push({lay:1,s:[45,18,4],st:1,d:g=>{el(g,45,19,13,6,'#3e1c10');el(g,45,17,12,4.8,'#a54e22');el(g,43,15,7,1.8,'#f4e6c8');ln(g,'#2e140c',1.2,37,17,37,23);ln(g,'#2e140c',1.2,46,13,46,23);ln(g,'#2e140c',1.2,54,16,54,22)}});
 P.push({lay:1,s:[44,13,3],st:1,d:g=>{poly(g,'#8f7c58',36,15,38,3,42,14);poly(g,'#e9dcc0',43,13,46,1,49,13);poly(g,'#8f7c58',50,14,55,4,55,16);ln(g,'#f4e6c8',1,38,5,39,13)}});
 mkRig('cr',{w:84,h:58,n:8,P,hb:[10,10,68,32],eye:[16,30],core:g=>{el(g,44,26,13,9,'#2e140c');el(g,44,24,12,7,'#6e3018');el(g,43,21,8,3.5,'#a54e22');
  el(g,31,29,7,6,'#2e140c');el(g,31,28,5.5,4.5,'#6e3018');for(let k=0;k<3;k++)ln(g,'#2e140c',1,38+k*6,30,39+k*6,34)}})}

// SWARMER: small, quick, comes in packs and hops
{const P=[];legSet(P,[[[19,18],[12,5],[4,29]],[[24,18],[24,3],[22,29]],[[29,18],[36,5],[40,29]]],C(FAR,1.7,{sw:4,lift:3}),C(NEAR,2.1,{sw:4,lift:3}));
 P.push({lay:1,s:[12,19,3],crit:3,d:(g,ph)=>{const o=Math.sin(ph*2);el(g,12,19,6,5,'#2e140c');el(g,12,18,5,3.6,'#8a3e1a');el(g,11,16,3,1.4,'#d8783a');
  el(g,8,17,1.4,1.4,'#ffcf3a');el(g,10,16,1.1,1.1,'#ff4040');poly(g,'#e9dcc0',8,21,1,24+o,6,20);poly(g,'#d6c6a0',8,18,1,16-o,6,19)}});
 P.push({lay:1,s:[33,14,4],crit:1,d:g=>{el(g,36,13,10,6,'#2e140c',-.3);el(g,36,12,9,4.6,'#8a3e1a',-.3);el(g,34,10,5,1.8,'#d8783a',-.3);for(let k=0;k<3;k++)ln(g,'#3e1c10',1,31+k*5,8+k,32+k*5,17-k);poly(g,'#e9dcc0',44,9,48,4,46,12)}});
 mkRig('sw',{w:50,h:30,n:8,P,hb:[5,7,40,16],eye:[8,17],core:g=>{el(g,23,17,7,5,'#2e140c');el(g,23,16,6,3.6,'#6e3018');el(g,22,14,3,1.4,'#a54e22');poly(g,'#8f7c58',20,13,22,6,25,13)}})}

// SPITTER: swollen glowing acid sac, lobs acid over the ground at you
{const P=[];legSet(P,[[[38,38],[24,12],[12,65]],[[46,39],[46,10],[44,65]],[[54,38],[68,13],[78,65]]],C(FAR,2.9),C(NEAR,3.6));
 P.push({lay:1,s:[22,40,5],crit:2,d:(g,ph)=>{el(g,22,40,10,8,'#2e140c');el(g,22,38,9,6.4,'#8a3e1a');el(g,20,35,5,2.2,'#d8783a');
  poly(g,'#6e3018',15,41,4,48,2,45,13,37);poly(g,'#a54e22',14,40,5,46,4,44,12,38);el(g,3,47,3,3,'#4c9a1a');el(g,3,47,1.8,1.8,'#9dff3a');
  [[15,37,1.7,'#ffcf3a'],[18,35,1.4,'#ffcf3a'],[14,40,1.2,'#ff4040']].forEach(([a,b,r,c])=>el(g,a,b,r,r,c))}});
 P.push({lay:1,s:[66,26,9],crit:3,d:(g,ph)=>{const b=1+Math.sin(ph*2)*.04;el(g,68,26,24*b,18*b,'#2e5a12');el(g,68,24,22*b,15.5*b,'#4c9a1a');el(g,66,21,16,10,'#6ecb2a');el(g,61,15,7,3,'#d8ff8a');
  ln(g,'#2e5a12',1.3,52,18,58,28,56,38);ln(g,'#2e5a12',1.3,70,10,74,24,70,40);ln(g,'#2e5a12',1.1,82,16,86,30);el(g,76,30,3,2,'#d8ff8a');el(g,58,32,2,1.5,'#d8ff8a')}});
 P.push({lay:1,s:[42,27,4],st:1,d:g=>{el(g,42,29,14,7,'#2e140c');el(g,42,27,13,5.6,'#a54e22');el(g,40,25,7,1.8,'#f4e6c8');poly(g,'#8f7c58',36,24,38,14,42,24)}});
 P.push({lay:0,nw:1,s:[14,46,2],d:(g,ph)=>{const o=Math.sin(ph*2)*1.5;poly(g,'#d6c6a0',16,44,8,50+o,6,54+o,11,49,17,47)}});
 mkRig('sp',{w:96,h:66,n:8,P,hv:1,hb:[8,8,84,40],eye:[15,37],mz:[3,47],core:g=>{el(g,40,35,15,10,'#2e140c');el(g,40,33,14,8,'#6e3018');el(g,39,30,8,3,'#a54e22');el(g,28,38,7,6,'#2e140c');el(g,28,37,5.5,4.5,'#6e3018')}})}

// CHARGER: huge armoured ram with a bone face shield, scythe claws and back plates
{const P=[];legSet(P,[[[52,50],[38,24],[22,75]],[[66,51],[66,20],[60,75]],[[80,50],[92,24],[98,75]]],C(FAR,4.4,{sw:5}),C(NEAR,5.4,{sw:5}));
 const claw=(far)=>(g,ph)=>{const s=Math.sin(ph)*4,o=far?8:0,c1=far?'#5a2814':'#8a3e1a',c0=far?'#1e0d08':'#2e140c',c2=far?'#8f7c58':'#e9dcc0';
  ln(g,c0,8,40+o,46,22+o+s,62);ln(g,c1,6,40+o,46,22+o+s,62);poly(g,c2,24+o+s,63,12+o+s,60,3+o+s,40,8+o+s,30,12+o+s,46,22+o+s,57);ln(g,far?'#7a4a2a':'#f4e6c8',1,8+o+s,34,13+o+s,52)};
 P.push({lay:1,s:[36,50,4.5],d:claw(0)});P.push({lay:0,s:[44,48,4],d:claw(1)});
 P.push({lay:1,s:[24,40,8],st:1,d:g=>{poly(g,'#3e1c10',8,26,30,16,42,26,42,58,26,66,6,54);poly(g,'#7a4a2a',10,27,30,18,40,27,40,56,26,63,8,52);poly(g,'#b8865a',12,28,29,20,36,27,33,42,14,44);poly(g,'#d6c6a0',15,29,27,22,31,27,18,32);
  ln(g,'#4a3a30',1.4,14,44,38,40);ln(g,'#4a3a30',1.4,20,30,24,62);el(g,16,46,2,2,'#ff4040');el(g,22,45,1.6,1.6,'#ff4040')}});
 P.push({lay:1,s:[26,21,3.5],st:1,d:g=>{poly(g,'#8f7c58',16,26,8,5,24,21);poly(g,'#e9dcc0',17,24,10,8,21,21);poly(g,'#8f7c58',28,20,31,3,35,20)}});
 [52,68,84].forEach(cx=>P.push({lay:1,s:[cx,27,5],st:1,d:g=>{el(g,cx,27,11,8,'#2e140c');el(g,cx,25,10,6,'#8a3e1a');el(g,cx-1,22,6,2,'#f4e6c8');poly(g,'#8f7c58',cx-4,21,cx,7,cx+4,21);ln(g,'#e9dcc0',1,cx-1,10,cx-1,20)}}));
 P.push({lay:1,s:[100,36,6],crit:3,d:(g,ph)=>{const b=Math.sin(ph*2)*.6;el(g,102,36,13,12+b,'#2e140c');el(g,102,34,11.5,10+b,'#c0602a');el(g,100,31,6,4,'#ffcf3a');for(let k=0;k<3;k++)ln(g,'#6e3018',1.2,94+k*5,26,95+k*5,46)}});
 mkRig('br',{w:116,h:76,n:8,P,hv:1,hb:[8,14,104,48],eye:[18,42],core:g=>{el(g,66,38,28,16,'#2e140c');el(g,66,36,26,13,'#6e3018');el(g,64,32,18,6,'#a54e22');
  el(g,26,42,12,10,'#2e140c');el(g,26,41,10.5,8.5,'#a54e22');el(g,18,40,2.2,2.2,'#ff4040');el(g,22,38,1.8,1.8,'#ffcf3a');el(g,16,46,3.5,2.5,'#2e140c')}})}

// FLYER: wasp-like wings and stinger; shoot a wing off and it crashes and crawls
function flyer(dn){const P=[],T=dn?11:0;const tr=f=>(g,ph)=>{g.translate(0,T);f(g,ph)};
 const wing=near=>tr((g,ph)=>{const a=dn?-.5:Math.sin(ph),ty=18-20*a;if(near){poly(g,'#8a6a4a',32,19,8,ty-2,22,ty+8,46,ty+6,40,20);poly(g,'#c9a07a',32,19,10,ty-1,22,ty+6,42,ty+5,38,20);
   ln(g,'#7a4a2a',1,32,19,12,ty);ln(g,'#7a4a2a',1,34,19,24,ty+5);ln(g,'#f4e6c8',1,12,ty-1,24,ty+6)}else poly(g,'#7a4a2a',36,18,18,ty-2,32,ty+5,50,ty+3,44,19)});
 P.push({lay:0,s:[38,18,3],d:wing(0)});P.push({lay:1,s:[33,19,3],d:wing(1)});
 P.push({lay:0,leg:1,s:[34,30,2.5],d:tr((g,ph)=>{for(let i=0;i<3;i++){const bx=26+i*7;if(dn)leg(g,ph+i*2.1,[bx,28],[bx-6,22],[bx-8,38],C(NEAR,2,{sw:3,lift:3}));else ln(g,'#5a2814',1.8,bx,29,bx-3,35,bx,40)}})});
 P.push({lay:1,s:[63,28,3],d:tr(g=>{ln(g,'#2e140c',4.4,60,27,68,33,67,40);ln(g,'#8a3e1a',3,60,27,68,33,67,40);poly(g,'#e9dcc0',65,39,66,47,70,41);el(g,67,35,1.6,1.6,'#9dff3a')})});
 P.push({lay:1,s:[18,24,4],crit:2,deps:[5],d:tr(g=>{el(g,18,24,8,6.5,'#2e140c');el(g,18,23,7,5,'#8a3e1a');el(g,16,20,4,1.8,'#d8783a');el(g,13,22,1.8,1.8,'#ffcf3a');el(g,16,21,1.4,1.4,'#ffcf3a');el(g,12,26,1.3,1.3,'#ff4040')})});
 P.push({lay:1,nw:1,s:[11,27,2],d:tr((g,ph)=>{const o=Math.sin(ph*2)*1.5;poly(g,'#e9dcc0',13,26,4,29+o,9,26);poly(g,'#d6c6a0',13,28,5,33+o,10,29)})});
 return mkRig(dn?'fd':'fl',{w:74,h:dn?50:44,n:8,P,hb:dn?[8,20,58,24]:[8,10,58,24],eye:[13,22+T],core:tr(g=>{el(g,34,25,10,7,'#2e140c');el(g,34,24,9,5.5,'#6e3018');el(g,33,21,5,2,'#a54e22');
  el(g,52,27,13,6,'#2e140c',-.15);el(g,52,26,12,4.6,'#8a3e1a',-.15);for(let k=0;k<4;k++)ln(g,'#3e1c10',1.1,44+k*5,21,45+k*5,31)})})}
flyer(0);flyer(1);
// DRONE: robot gunship drone with two rotors, flies in at altitude during the flag defence
{const P=[],rotor=(X,near)=>(g,ph)=>{const c=near?'#7f838c':'#474a52';ln(g,'#1b1c20',3,X,15,X,8);ln(g,c,2,X,15,X,8);const s=Math.abs(Math.sin(ph*3));rc(g,'#1b1c20',X-11*s-1,6,22*s+2,3);rc(g,near?'#c9ccd3':'#7f838c',X-11*s,6.5,22*s,2);el(g,X,7.5,2,2,'#1b1c20')};
 P.push({lay:0,s:[38,10,3],d:rotor(38,0)});P.push({lay:1,s:[18,10,3],d:rotor(18,1)});
 P.push({lay:1,s:[14,28,3],d:g=>{rc(g,'#1b1c20',6,25,14,6);rc(g,'#474a52',7,26,12,4);rc(g,'#1b1c20',1,27,6,2)}});
 P.push({lay:1,s:[12,20,4],crit:2,d:g=>{el(g,12,20,6,5,'#1b1c20');el(g,12,20,5,4,'#474a52');el(g,10,20,2.4,2.4,'#ff4040');el(g,9.5,19.5,1,1,'#ffd0c0')}});
 mkRig('dr',{w:52,h:36,n:8,P,bot:1,hb:[2,4,46,26],eye:[10,20],core:g=>{poly(g,'#1b1c20',8,14,44,12,48,22,40,28,10,28);poly(g,'#3a3d47',10,15,43,13,46,21,39,26,11,26);rc(g,'#7f838c',12,15,30,1.4);rc(g,'#d42a20',30,19,6,2)}})}


// ---- robots: metal, red optics, oil and sparks instead of goo ----
const MT={d:'#1b1c20',m:'#474a52',l:'#7f838c'};
function botLeg(g,ph,hip,fy,stride,lift,kb,w,c){const s=Math.sin(ph),F=[hip[0]+s*stride,fy-Math.max(0,Math.cos(ph))*lift],K=[(hip[0]+F[0])/2+kb,(hip[1]+F[1])/2];
 ln(g,c.d,w+1.4,hip[0],hip[1],K[0],K[1]);ln(g,c.m,w,hip[0],hip[1],K[0],K[1]);ln(g,c.l,Math.max(1,w*.3),hip[0]-w*.3,hip[1],K[0]-w*.3,K[1]);
 el(g,K[0],K[1],w*.7,w*.7,c.d);el(g,K[0],K[1],w*.35,w*.35,'#d42a20');
 ln(g,c.d,w*.9,K[0],K[1],F[0],F[1]-2);ln(g,c.m,w*.6,K[0],K[1],F[0],F[1]-2);ln(g,'#62666f',1,K[0]+w*.4,K[1],F[0]+w*.4,F[1]-3);
 poly(g,c.d,F[0]-w*1.2,F[1],F[0]+w*.9,F[1],F[0]+w*.4,F[1]-3,F[0]-w*.6,F[1]-3)}
const MTF={d:'#141518',m:'#2f3138',l:'#474a52'};

// SCRAPPER: tiny saw-armed bot, comes in packs, some leap
{const P=[];
 P.push({lay:0,leg:1,s:[28,27,2.5],d:(g,ph)=>botLeg(g,ph,[28,26],39,6,4,4,3,MTF)});
 P.push({lay:1,leg:1,s:[20,27,2.5],d:(g,ph)=>botLeg(g,ph+Math.PI,[20,26],39,6,4,4,3.4,MT)});
 P.push({lay:1,s:[15,19,3],d:(g,ph)=>{ln(g,'#1b1c20',4,16,19,6,23);ln(g,'#474a52',2.6,16,19,6,23);el(g,6,24,7,7,'#2f3138');el(g,6,24,6,6,'#7f838c');el(g,6,24,3.5,3.5,'#474a52');
  for(let k=0;k<8;k++){const a=ph*2+k*TAU/8;poly(g,'#a7abb3',6+Math.cos(a)*5.5,24+Math.sin(a)*5.5,6+Math.cos(a+.25)*8.5,24+Math.sin(a+.25)*8.5,6+Math.cos(a+.45)*5.5,24+Math.sin(a+.45)*5.5)}el(g,6,24,1.4,1.4,'#ff4040')}});
 P.push({lay:0,s:[31,12,2],st:1,d:g=>{ln(g,'#474a52',1.4,31,12,35,2);el(g,35,2,1.6,1.6,'#ff4040')}});
 P.push({lay:1,s:[20,11,3.5],crit:2,st:1,d:g=>{el(g,21,10,7,5,'#2f3138');el(g,21,9,6,3.6,'#62666f');el(g,22,7,3,1.2,'#a7abb3');el(g,16,10,3.2,2.8,'#1b1c20');el(g,16,10,2.1,1.9,'#ff4040');el(g,15.5,9.5,.8,.8,'#ff9a7a')}});
 P.push({lay:1,s:[15,19,3],st:1,d:g=>{poly(g,'#474a52',12,13,18,12,18,27,12,25);rc(g,'#7f838c',12,13,6,1.5);rc(g,'#d42a20',13,17,4,2);rc(g,'#1b1c20',13,22,4,1)}});
 mkRig('sc',{w:46,h:40,n:8,P,bot:1,hb:[4,4,34,26],eye:[16,10],core:g=>{rc(g,'#1b1c20',13,11,24,16);rc(g,'#2f3138',14,12,22,14);rc(g,'#62666f',14,12,22,2.5);rc(g,'#1b1c20',15,24,20,2);
  [[16,15],[33,15],[16,21],[33,21]].forEach(([a,b])=>rc(g,'#a7abb3',a,b,1.3,1.3));rc(g,'#474a52',36,15,4,4);rc(g,'#ff7a1a',30,18,4,3);rc(g,'#ffcf3a',31,19,2,1)}})}

// TROOPER: skeletal cyborg rifleman; stops and fires red bolts (jump them). Shoot off the gun arm or head to stop it shooting
{const P=[];
 P.push({lay:0,leg:1,s:[30,41,3],d:(g,ph)=>botLeg(g,ph,[30,40],65,8,5,6,3.6,MTF)});
 P.push({lay:1,leg:1,s:[26,42,3],d:(g,ph)=>botLeg(g,ph+Math.PI,[26,41],65,8,5,6,4.2,MT)});
 P.push({lay:1,s:[24,21,3],st:1,d:g=>{ln(g,'#1b1c20',4.4,25,21,19,30);ln(g,'#474a52',3.2,25,21,19,30);rc(g,'#1b1c20',3,26,20,8);rc(g,'#2f3138',4,27,18,6);rc(g,'#62666f',4,27,18,1.6);
  rc(g,'#474a52',0,28.5,5,3);rc(g,'#d42a20',10,30,7,2);rc(g,'#ff6a4a',11,30,3,1);rc(g,'#1b1c20',14,33,3,4)}});
 P.push({lay:0,s:[31,22,3],d:(g,ph)=>{const s=Math.sin(ph)*4;ln(g,'#141518',3.6,31,22,35+s,32,33+s*1.2,41);ln(g,'#2f3138',2.4,31,22,35+s,32,33+s*1.2,41);poly(g,'#474a52',31+s*1.2,40,36+s*1.2,40,34+s*1.2,45)}});
 P.push({lay:1,s:[24,14,4],crit:3,st:1,d:g=>{poly(g,'#1b1c20',17,3,31,3,33,10,31,17,19,17,15,11);poly(g,'#474a52',18,4,30,4,32,10,30,16,20,16,16,11);rc(g,'#7f838c',19,5,10,1.8);
  rc(g,'#1b1c20',14,9,9,3.4);rc(g,'#ff4040',15,10,7,1.6);rc(g,'#ff9a7a',15,10,2,1);rc(g,'#2f3138',19,14,8,3);for(let k=0;k<4;k++)rc(g,'#a7abb3',20+k*2,15,1,1.5)}});
 P.push({lay:1,s:[28,25,4],st:1,d:g=>{poly(g,'#1b1c20',20,17,36,17,35,31,21,31);poly(g,'#62666f',21,18,35,18,34,30,22,30);rc(g,'#a7abb3',22,19,12,1.6);rc(g,'#d42a20',26,22,3,7);ln(g,'#2f3138',1,22,26,34,26)}});
 P.push({lay:0,s:[37,24,3],st:1,d:g=>{rc(g,'#141518',33,16,10,18);rc(g,'#2f3138',34,17,8,16);rc(g,'#474a52',34,17,8,2);rc(g,'#ff7a1a',36,28,4,3);ln(g,'#474a52',1.2,41,17,43,5);el(g,43,5,1.3,1.3,'#ff4040')}});
 mkRig('tr',{w:48,h:66,n:8,P,bot:1,hb:[10,4,28,40],eye:[17,10],mz:[0,30],core:g=>{rc(g,'#141518',21,17,14,20);rc(g,'#2f3138',22,18,12,18);for(let k=0;k<4;k++)ln(g,'#62666f',1.2,22,21+k*4,34,21+k*4);
  rc(g,'#1b1c20',20,35,16,7);rc(g,'#474a52',21,36,14,5);ln(g,'#2f3138',3,27,18,25,12)}})}

// HEAVY: big shielded bot with a shoulder rocket pod. Break the shield first, or go over it
{const P=[];
 P.push({lay:0,leg:1,s:[62,62,4],d:(g,ph)=>botLeg(g,ph,[62,61],85,7,4,8,6.4,MTF)});
 P.push({lay:1,leg:1,s:[50,63,4],d:(g,ph)=>botLeg(g,ph+Math.PI,[50,62],85,7,4,8,7.4,MT)});
 P.push({lay:1,s:[15,46,7],shield:1,sx2:24,st:1,d:g=>{ln(g,'#1b1c20',6,22,44,42,40);rc(g,'#141518',5,21,18,54);rc(g,'#474a52',6,22,16,52);rc(g,'#7f838c',6,22,16,3);rc(g,'#62666f',7,26,3,46);
  rc(g,'#1b1c20',8,30,12,4);rc(g,'#ff4040',9,31,7,1.6);for(let k=0;k<3;k++)rc(g,'#d42a20',7,58+k*5,14,2.4);[[9,40],[18,40],[9,52],[18,52]].forEach(([a,b])=>rc(g,'#a7abb3',a,b,1.4,1.4))}});
 P.push({lay:1,s:[62,13,5],st:1,d:g=>{rc(g,'#141518',47,3,32,16);rc(g,'#2f3138',48,4,30,14);rc(g,'#62666f',48,4,30,2.5);[52,59,66].forEach(a=>{el(g,a,12,2.8,2.8,'#141518');el(g,a-.6,12,1.6,1.6,'#d42a20')});rc(g,'#474a52',73,6,4,11)}});
 P.push({lay:1,s:[40,20,4],crit:3,st:1,d:g=>{rc(g,'#141518',33,11,16,13);rc(g,'#474a52',34,12,14,11);rc(g,'#7f838c',34,12,14,2.5);rc(g,'#141518',31,16,9,3.6);rc(g,'#ff4040',32,17,7,1.6)}});
 P.push({lay:0,s:[74,34,4],d:(g,ph)=>{const s=Math.sin(ph)*2;ln(g,'#141518',7,72,30,80,44+s);ln(g,'#2f3138',5,72,30,80,44+s);rc(g,'#141518',74,40+s,20,9);rc(g,'#2f3138',75,41+s,18,7);rc(g,'#ff7a1a',91,43+s,2,3)}});
 P.push({lay:1,s:[56,36,6],st:1,d:g=>{poly(g,'#141518',39,25,71,24,73,47,41,49);poly(g,'#62666f',40,26,70,25,72,46,42,48);rc(g,'#a7abb3',42,27,26,2.5);rc(g,'#d42a20',53,33,7,7);rc(g,'#2f3138',55,35,3,3);ln(g,'#2f3138',1.2,44,40,68,40)}});
 P.push({lay:1,s:[78,40,4],st:1,d:g=>{rc(g,'#141518',73,29,10,24);rc(g,'#1b1c20',74,30,8,22);for(let k=0;k<3;k++){rc(g,'#ff7a1a',75,33+k*6,6,2);rc(g,'#ffcf3a',76,33+k*6,2,1)}}});
 mkRig('hv',{w:96,h:86,n:8,P,bot:1,hv:1,hb:[6,8,80,60],eye:[33,17],mz:[50,10],core:g=>{poly(g,'#141518',35,21,73,19,79,57,39,61);poly(g,'#2f3138',36,22,72,20,78,56,40,60);rc(g,'#474a52',40,23,30,3);
  rc(g,'#141518',43,55,28,9);rc(g,'#474a52',44,56,26,7);for(let k=0;k<4;k++)rc(g,'#1b1c20',46+k*6,58,3,4)}})}
