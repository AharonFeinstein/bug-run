// Rendering: HUD text, draw() for every entity, title/over screens, and the frame() main loop.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// ---- drawing ----
function txt(s,X,Y,col='#fff',al='left',sz=8){x.font=sz+'px "Press Start 2P",monospace';x.textAlign=al;x.textBaseline='top';x.fillStyle='#000';x.fillText(s,X+1,Y+1);x.fillStyle=col;x.fillText(s,X,Y)}
function tile(c,f){const cw=c.width,o=Math.floor((S.scroll*f)%cw);for(let X=-o;X<W;X+=cw)x.drawImage(c,X,0)}
const R=Math.round;
function draw(){const s=S,p=s.p;if(state!=='play')genWorld();x.setTransform(1,0,0,1,0,0);x.imageSmoothingEnabled=false;x.save();
 if(s.shake>0)x.translate(R(rnd(-3,3)*s.shake*5),R(rnd(-3,3)*s.shake*5));
 if(s.bh){bhDraw();x.restore();bhWipe();return drawUI()}
 if(s.indoor){const IB=IND[s.bot?'c':'b'];x.drawImage(IB.sky,0,0);tile(IB.far,.45);tile(IB.mid,.7);x.drawImage(IB.fog,0,G-70)}
 else{const BG=s.bot?BGC:BGB;x.drawImage(BG.sky,0,0);skyFx(0);x.drawImage(SHIP,R(560-(s.t*6+s.scroll*.02)%760),34);
 tile(BG.far,.1);skyFx(1);tile(BG.mid,.3);x.drawImage(BG.fog,0,G-70);skyFx(2)}
 if(s.indoor)tile(PIL[s.bot?'c':'b'],1);
 drawTerrain();if(s.indoor){exitBack();tile(IND[s.bot?'c':'b'].ceil,1)}
 s.props.forEach(o=>{const im=o.k<0?(s.bot?SPLATB:SPLAT):(s.bot?PROPB:PROPS)[o.k],sg=segAt(s.scroll+o.x+im.width/2);if(!sg||sg.acid||sg.void)return;x.drawImage(im,R(o.x),sg.y-im.height+(o.k<0?3:4))});
 drawWorldBits();drawWarnings();
 if(s.husk)x.drawImage(HP[1],R(s.husk.x),G-50);
 const en=s.end;if(en&&en.fx&&!s.indoor){const fx=R(en.fx-s.scroll)+12,fy=G-44;if(en.ph==='done'){const rise=Math.min(1,en.t*1.5);x.drawImage(FLAG[Math.floor(s.t*4)%2],fx,fy-48+R((1-rise)*30))}else if(en.ph==='plant'){const h=R(6+en.p*40);x.fillStyle='#8a8f9c';x.fillRect(fx+2,fy-h,3,h)}else if(Math.floor(s.t*3)%2){x.fillStyle='#f2c230';x.fillRect(fx,fy-6,6,6)}}
 s.bur.forEach(b=>{const by=gAt(s.scroll+b.x),j=R(rnd(-1.5,1.5));x.fillStyle='#43200f';x.fillRect(R(b.x)-14+j,by-4,28,5);x.fillStyle='#8a3e1a';x.fillRect(R(b.x)-10+j,by-7,20,4);x.fillStyle='#2c120e';x.fillRect(R(b.x)-3,by-6,2,6);x.fillRect(R(b.x)+4,by-5,2,5);if(Math.floor(b.t*8)%2)txt('!',R(b.x)-3,by-24,'#ff4a3a')});
 s.pods.forEach(o=>{if(s.indoor){x.drawImage(CRATE[o.type]||CRATE.mg,R(o.x),R(o.y)+15);if(Math.floor(s.t*3)%2){x.fillStyle='#ffe27a';x.fillRect(R(o.x)+11,R(o.y)+9,4,3)}return}x.drawImage(PODS[o.type],R(o.x),R(o.y));if(!o.land){x.fillStyle=Math.floor(s.t*30)%2?'#ffcf3a':'#ff7a1a';x.fillRect(R(o.x)+7,R(o.y)-8,10,8)}else if(Math.floor(s.t*6)%2){x.fillStyle=({mg:'#f2c230',fl:'#ff7a1a',gl:'#9dff3a',rk:'#ff4a3a'})[o.type]||'#5be0a0';x.fillRect(R(o.x)+10,R(o.y)-5,4,3)}});
 s.ds.forEach(q=>{x.drawImage(DSHIP,R(q.x),R(q.y));if(Math.floor(s.t*8)%2){x.fillStyle='#ff4040';x.fillRect(R(q.x)+6,R(q.y)+13,3,2)}});
 const b=s.boss;if(b){const f=b.st==='idle'||b.dead||s.bot?Math.floor(b.t*8)%6:0;if(!s.bot&&RIG.BS)drawFoe({t:'BS',an:f,m:b.m||0,hit:b.hit},R(b.x),R(b.y));else{const bs=(s.bot?TANK:BOS)[bst(b)];x.drawImage(b.hit>0?bs.w[f]:bs.n[f],R(b.x),R(b.y))}
  if(!b.dead&&s.bot&&(b.open||b.st==='wind')&&Math.floor(s.t*6)%2){const mx=R(b.x)+(b.open?78:20),my=R(b.y)+(b.open?-4:62);x.fillStyle='#ffe27a';x.fillRect(mx-1,my-14,3,8);x.fillRect(mx-4,my-7,9,2);x.fillRect(mx-2,my-5,5,2);txt('SHOOT!',mx,my-18,'#ffe27a','center')}
  if(!b.dead){const pl=Math.floor(s.t*10)%2;if(s.bot||!BOIMG){x.drawImage(b.hit>0&&b.open?(s.bot?VENTW:SACW):(s.bot?VENT:SAC)[b.open?1:0],R(b.x)+58,R(b.y)+8);
   if(b.open&&pl){x.fillStyle='#d8ff8a';x.fillRect(R(b.x)+70,R(b.y)+12,4,2)}}
   if((s.bot||!BOIMG)&&b.st==='wind'){x.fillStyle=pl?'#9dff3a':'#ff4a3a';x.fillRect(R(b.x)+6,R(b.y)+84,14,10)}
   if((b.st==='wind'||b.st==='rear'||b.st==='lob')&&pl)txt('!',R(b.x)+24,R(b.y)+30,'#ff4a3a','left',16)}}
 s.en.forEach(e=>{const rg=RIG[e.t];let legs=0;rg.legs.forEach(i=>legs+=lost(e.m,i));const wb=legs&&!e.air&&e.t!=='fl'&&Math.floor(e.an)%4<2?1:0;
  const clip=e.emerge;if(clip){x.save();x.beginPath();x.rect(0,0,W,gAt(s.scroll+e.x+e.w/2));x.clip()}
  const X=R(e.x),Y=R(e.y)+wb+(e.lp>0?3:0),bl=Math.floor(s.t*16)%2;
  if(e.back){x.save();x.translate(X+e.w,Y);x.scale(-1,1);drawFoe(e,0,0);x.restore()}else drawFoe(e,X,Y);
  if(e.lp>0&&bl&&rg.eye){x.fillStyle='#ff4040';x.fillRect(X+rg.eye[0]-3,Y+rg.eye[1]-2,7,4)}
  if(e.aim>0&&bl&&rg.mz){x.fillStyle=e.t==='sp'?'#d8ff8a':'#ff4040';x.fillRect(X+rg.mz[0]-3,Y+rg.mz[1]-3,7,6)}
  if(clip)x.restore()});
 s.eb.forEach(e=>{if(e.wave){x.fillStyle='#43200f';x.fillRect(R(e.x),R(e.y)+6,e.w,e.h-6);x.fillStyle='#8a3e1a';for(let i=0;i<e.w;i+=4)x.fillRect(R(e.x)+i,R(e.y)+(i+Math.floor(e.t*24))%7,3,5);return}
  if(e.bolt){x.fillStyle='#a02020';x.fillRect(R(e.x)-2,R(e.y)-1,e.w+4,e.h+2);x.fillStyle='#ff4040';x.fillRect(R(e.x),R(e.y),e.w,e.h);x.fillStyle='#ff9a7a';x.fillRect(R(e.x),R(e.y)+1,e.w-4,1);return}
  if(e.lob&&Math.floor(s.t*8)%2){const gy=gAt(s.scroll+e.tx);x.fillStyle=e.rk?'#ff4040':'#9dff3a';x.fillRect(R(e.tx)-8,gy-2,16,2);x.fillRect(R(e.tx)-1,gy-6,2,6)}
  if(e.rk){x.save();x.translate(R(e.x)+6,R(e.y)+6);x.rotate(Math.atan2(e.vy,e.vx));x.drawImage(ROCKET,-8,-3);x.restore();return}
  const rb=s.bot&&!e.lob,c1=rb?'#a02020':'#4c9a1a',c2=rb?'#ff4040':'#9dff3a',c3=rb?'#ff9a7a':'#d8ff8a';
  x.fillStyle='#0b0a0d';x.fillRect(R(e.x),R(e.y),12,12);x.fillStyle=c1;x.fillRect(R(e.x)+1,R(e.y)+1,10,10);x.fillStyle=c2;x.fillRect(R(e.x)+2,R(e.y)+2,7,7);x.fillStyle=c3;x.fillRect(R(e.x)+3,R(e.y)+3,3,2)});
 if(s.hold)s.hold.bar.forEach(bb=>{if(bb.hp>0)x.drawImage(BARREL,R(bb.x),gAt(s.scroll+bb.x+6)-18)});
if(s.indoor){exitWall();const g=x.createRadialGradient(PX+10,p.y+22,70,PX+10,p.y+22,360);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.72)');x.fillStyle=g;x.fillRect(-10,-10,W+20,H+20);exitFront()}
 bubbles();
 if(s.hold&&s.hold.sb.hp>0){const sb=s.hold.sb,gy=gAt(s.scroll+sb.x+20);x.drawImage(SANDB,R(sb.x),gy-SANDB.height+2);if(sb.hp<sb.mx){x.fillStyle='#000';x.fillRect(R(sb.x)+4,gy-34,36,4);x.fillStyle='#c9a07a';x.fillRect(R(sb.x)+5,gy-33,34*sb.hp/sb.mx,2)}}
 s.mates.forEach(m=>{if(s.end&&(s.end.board||s.end.ph==='exit'))return;if(m.up&&!m.fall){const gx=R(m.x)-12,gy=gAt(s.scroll+m.x+8),dy=gy-m.up;x.drawImage(TOWER,gx,dy-2)}if(m.pod!==undefined&&!m.up)x.drawImage(HP[1],R(m.pod),gAt(s.scroll+m.pod+16)-50);if(m.fall){x.fillStyle=Math.floor(s.t*30)%2?'#ffcf3a':'#ff7a1a';x.fillRect(R(m.x),R(m.y)-14,16,14);x.drawImage(HP[0],R(m.x)-8,R(m.y));return}
  x.drawImage(DV[0].n[s.hold?0:Math.floor(m.an)%8],R(m.x)-13,R(m.y));if(m.fl>0){x.fillStyle='#ffe27a';x.fillRect(R(m.x)+28,R(m.y)+19,5,4)}txt(m.n,R(m.x)+9,R(m.y)-8,'#5be0a0','center')});
 // player
 if(s.intro){const n=s.intro;if(n.ph==='fall'){x.fillStyle=Math.floor(s.t*30)%2?'#ffcf3a':'#ff7a1a';x.fillRect(PX,R(n.y)-14,16,14);x.fillStyle='#ffe27a';x.fillRect(PX+4,R(n.y)-9,8,9)}x.drawImage(HP[0],PX-8,R(n.y))}
 else if(p.mech&&state!=='over')drawMech(PX+7,R(p.y)+46,p.an*TAU*.7,!p.g,p.mech,p.inv>0&&Math.floor(p.inv*16)%2);
 else if(state!=='over'&&!(s.end&&(s.end.board||s.end.ph==='exit'))&&!(p.inv>0&&Math.floor(p.inv*12)%2)){const set2=DV[p.mg>0&&!(s.end&&s.end.ph==='plant')?(p.wk||1):0],f=p.g?(s.spd<20?0:Math.floor(p.an*8)%8):8,im=set2.n[f];
  if(p.rk>0&&!(p.flip>0))x.drawImage(TUBE,PX-22,R(p.y)+7);
  if(p.flip>0){x.save();x.translate(PX+17,R(p.y)+24);x.rotate((1-p.flip/.36)*TAU);x.drawImage(im,-30,-24);x.restore()}else x.drawImage(im,PX-13,R(p.y));
  if(p.blk){const sy=R(p.y)+2,fl=Math.floor(s.t*20)%2;x.globalAlpha=.45+.1*fl;x.fillStyle='#6fd6ff';x.fillRect(PX+30,sy,9,44);x.globalAlpha=1;x.fillStyle='#0b0a0d';x.fillRect(PX+38,sy-1,4,46);x.fillStyle=fl?'#ffffff':'#bff0ff';x.fillRect(PX+38,sy,2,44);x.fillStyle='#3a8ac0';x.fillRect(PX+33,sy+4,3,36)}
  
  if(p.sh<1&&state==='play'){const by=R(p.y)-8;x.fillStyle='#000';x.fillRect(PX-3,by,28,4);x.fillStyle=p.sbrk>0?'#ff4a3a':'#6fd6ff';x.fillRect(PX-2,by+1,R(26*p.sh),2)}
  if(state==='play'&&fireHeld&&!s.code&&!(p.flip>0)&&p.cd>(p.mg>0?.03:.1)&&(p.mg>0||p.rl<=0)&&p.wk!==2&&!(s.end&&s.end.ph==='plant')){const ac=p.mg>0&&p.wk===3,mx=PX+(ac?43:p.mg>0?47:41),my=R(p.y)+(ac?16:21);if(!ac||p.cd>.22){x.fillStyle='#ffffff';x.fillRect(mx,my-2,5,5);x.fillStyle='#ffe27a';x.fillRect(mx+5,my-1,5,3);x.fillRect(mx+1,my-4,2,9)}}}
 if(s.mdrop){const d=s.mdrop;x.fillStyle=Math.floor(s.t*30)%2?'#ffcf3a':'#ff7a1a';x.fillRect(PX-2,R(d.y)-16,20,16);drawMech(PX+7,R(d.y)+68,0,1,null)}
 const dr=s.drone;if(dr&&dr.x!==undefined){x.drawImage(DRONE,R(dr.x),R(dr.y));if(Math.floor(s.t*24)%2){x.fillStyle='#c9ccd3';x.fillRect(R(dr.x),R(dr.y)+1,24,1)}}
 if(s.end&&s.end.ph==='plant'){const mg=s.end.mg,px=PX+24,py=R(p.y)+20;x.drawImage(GUNBASE,px-14,py-2);x.save();x.translate(px,py);x.rotate(mg.a);x.drawImage(TWINMG,-10,-7);if(mg.fl>0){x.fillStyle='#ffe27a';x.fillRect(36,-6,6,4);x.fillRect(36,2,6,4);x.fillStyle='#fff';x.fillRect(36,-5,3,2);x.fillRect(36,3,3,2)}x.restore()}
 if(s.end&&s.end.ev){const ev=s.end.ev;x.drawImage(EVAC,R(ev.x),R(ev.y));const fl=Math.floor(s.t*20)%2;x.fillStyle=fl?'#6fd6ff':'#ffffff';x.fillRect(R(ev.x)+22,R(ev.y)+40,8,3+fl*3);x.fillRect(R(ev.x)+82,R(ev.y)+40,8,3+fl*3)}
 if(s.fl)s.fl.forEach(q=>{const k=q.l/q.L,r=3+q.l*36;x.globalAlpha=1-k*.7;x.fillStyle=k<.25?'#fff6c0':k<.5?'#ffcf3a':k<.8?'#ff7a1a':'#8a2a10';x.beginPath();x.arc(q.x,q.y,r,0,TAU);x.fill();x.globalAlpha=1});
 s.bl.forEach(o=>{if(o.ac){x.fillStyle='#ff7a1a';x.fillRect(R(o.x)-10,R(o.y)-1,10,2);x.fillStyle='#14151a';x.fillRect(R(o.x)-1,R(o.y)-3,7,6);x.fillStyle='#ffcf3a';x.fillRect(R(o.x),R(o.y)-2,5,4);x.fillStyle='#fff6c0';x.fillRect(R(o.x)+3,R(o.y)-1,2,2)}else if(o.gr){x.fillStyle='#14151a';x.fillRect(R(o.x)-3,R(o.y)-3,7,6);x.fillStyle='#5a5e6b';x.fillRect(R(o.x)-2,R(o.y)-2,5,4);x.fillStyle='#9dff3a';x.fillRect(R(o.x)-2,R(o.y),5,1)}else if(o.sam){x.save();x.translate(R(o.x),R(o.y));x.rotate(Math.atan2(o.vy,o.vx));x.fillStyle='#0b0a0d';x.fillRect(-6,-2,11,4);x.fillStyle='#c9ccd3';x.fillRect(-5,-1,8,2);x.fillStyle='#ff4a3a';x.fillRect(3,-1,2,2);x.fillStyle=Math.floor(s.t*30)%2?'#ffcf3a':'#ff7a1a';x.fillRect(-9,-1,3,2);x.restore()}else if(o.rk){x.drawImage(ROCKET,R(o.x)-8,R(o.y)-1)}else{x.fillStyle=o.dr?'#6fd6ff':o.mg?'#ff7a1a':'#ffe27a';x.fillRect(R(o.x),R(o.y),8,2);x.fillStyle='#ffffff';x.fillRect(R(o.x)+5,R(o.y),3,2)}});
 s.beams.forEach(m=>{const gy=gAt(s.scroll+m.x);if(!m.fired){if(Math.floor(m.t*14)%2){x.fillStyle='#ff4a3a';x.fillRect(R(m.x)-4,gy-3,9,3)}
   const k=1-m.t/m.T,sx=m.x+m.dx*(1-k),sy=-30+(gy-6+30)*k*k,ux=m.dx,uy=-(gy+24)*(2*k||.1),ul=Math.hypot(ux,uy);
   for(let i=12;i>=0;i--){const q=i*5,tx=sx+ux/ul*q,ty=sy+uy/ul*q*.35-q*.6,sz=Math.max(1,5-i*.35);x.fillStyle=i<2?'#ffffff':i<5?'#ffe27a':i<9?'#ff7a1a':'#7a3a20';x.fillRect(R(tx-sz/2),R(ty-sz/2),Math.ceil(sz),Math.ceil(sz))}
   x.fillStyle='#2a2a2e';x.fillRect(R(sx)-2,R(sy)-3,4,6);x.fillStyle='#ffe27a';x.fillRect(R(sx)-1,R(sy)+2,2,2)}
  else{x.globalAlpha=m.on/.18;x.fillStyle='#fff6d0';x.beginPath();x.arc(m.x,gy-14,30*(1.2-m.on/.18*.4),0,TAU);x.fill();x.globalAlpha=1}});
 if(s.st){x.fillStyle='#ffe27a';s.st.forEach(q=>{const n=6;for(let k=0;k<n;k++){const f=k/n;x.fillRect(R(q.x0+(q.x1-q.x0)*f),R(q.y0+(q.y1-q.y0)*f),2,2)}})}
 (s.bombs||[]).forEach(b=>{x.fillStyle='#14151a';x.fillRect(R(b.x)-3,R(b.y)-2,7,4);x.fillStyle='#ffcf3a';x.fillRect(R(b.x)+3,R(b.y)-1,2,2)});
 if(s.eagle){const eg=s.eagle;x.save();x.translate(R(eg.x)+33,R(eg.y)+12);x.rotate(eg.t<.5?.45:eg.t>1.1?-.3:0);x.drawImage(EAGLE,-33,-12);x.restore();x.fillStyle=Math.floor(s.t*20)%2?'#ff7a1a':'#ffcf3a';x.fillRect(R(eg.x)-6,R(eg.y)+8,7,4)}
 s.gib.forEach(q=>{const im=q.im||(q.bot?GIBB:GIB)[q.k];x.save();x.translate(R(q.x),R(q.y));x.rotate(q.r);x.drawImage(im,-(im.width>>1),-(im.height>>1));x.restore()});
 s.pt.forEach(q=>{x.fillStyle=q.c;x.fillRect(R(q.x),R(q.y),q.s,q.s)});
 drawAcid();drawEmbers();
 x.restore();drawUI()}
function drawUI(){const s=S;
 if(state==='title')return title();
 hud();
 if(s.code)codePanel();
 if(s.warn>0&&Math.floor(s.warn*4)%2)txt(s.bot?'!! TANK INCOMING !!':'!! BIG BUG INCOMING !!',W/2,84,'#ff4a3a','center');
 if(s.msg&&!s.code)txt(s.msg.txt,W/2,100,'#fff','center');
 if(state==='pause'){shade();txt('PAUSED',W/2,110,'#fff','center',16);txt('P OR TAP TO GO ON',W/2,136,'#f2c230','center')}
 if(s.end&&s.end.ph==='done'&&s.end.t>4.2&&state==='play')summary();if(state==='over')over();if(state==='won')won()}
function exitBack(){const s=S,en=s.end;if(!en||!en.fx)return;const ex=R(en.fx-s.scroll)+8;if(ex<-120||ex>W+120)return;
 if(s.bot){const ly=G-(en.ph==='exit'?liftOff(en.t):0);x.fillStyle='#0b0a0d';x.fillRect(ex-56,0,4,G);x.fillRect(ex+40,0,4,G);x.fillStyle='#3a3d47';x.fillRect(ex-55,0,2,G);x.fillRect(ex+41,0,2,G);
  x.fillStyle='rgba(0,0,0,.45)';x.fillRect(ex-52,0,92,G);for(let k=0;k<6;k++){x.fillStyle=k%2?'#14151a':'#f2c230';x.fillRect(ex+44,G-60+k*10,8,10)}
  
  x.fillStyle='#0b0a0d';x.fillRect(ex-54,ly,96,7);x.fillStyle='#5a5e6b';x.fillRect(ex-53,ly+1,94,3);for(let k=0;k<8;k++){x.fillStyle=k%2?'#14151a':'#f2c230';x.fillRect(ex-53+k*12,ly+4,12,3)}
  txt('EXIT',ex-6,G-120,Math.floor(s.t*2)%2?'#5be0a0':'#2c6b5a','center')}
 else{
  x.strokeStyle='#5a3a22';x.lineWidth=2;x.beginPath();x.moveTo(ex+6,0);x.lineTo(ex+6+Math.sin(s.t*1.5)*1.5,G);x.stroke();for(let y=16;y<G;y+=18){x.fillStyle='#7a5a32';x.fillRect(ex+4,y,5,2)}}}
function exitWall(){const s=S,en=s.end;if(!en||!en.fx)return;const ex=R(en.fx-s.scroll)+8;if(ex>W+120)return;
 if(s.bot){x.fillStyle='#0b0a0d';x.fillRect(ex+52,0,W,G);x.fillStyle='#1a1c21';x.fillRect(ex+54,0,W,G);for(let y=70;y<G;y+=30){x.fillStyle='#14151a';x.fillRect(ex+54,y,W,2)}}else{x.fillStyle='#0b0a0d';x.fillRect(ex+36,0,W,G);x.fillStyle='#24110b';x.fillRect(ex+38,0,W,G);for(let y=20;y<G;y+=22){x.fillStyle='#160a07';x.fillRect(ex+38,y,W,3)}}}
function liftOff(t){return Math.max(0,(t-1)*90)}
function climbOff(t,k){return Math.max(0,(t-(k<0?.4:1.2+k*.6))*80)}
function exitFront(){const s=S,en=s.end,p=s.p;if(!en||!en.fx)return;const ex=R(en.fx-s.scroll)+8;if(ex<-120||ex>W+120)return;
 const lit=(a)=>{x.globalAlpha=a;x.fillStyle=s.bot?'#ffe9b0':'#fff2c0';x.beginPath();x.moveTo(ex-14,0);x.lineTo(ex+26,0);x.lineTo(ex+46,G);x.lineTo(ex-34,G);x.fill();x.globalAlpha=1};
 if(!s.bot){lit(.14);x.fillStyle='#fff8dc';x.fillRect(ex-14,0,40,CEIL-20)}else{x.globalAlpha=.10;x.fillStyle='#ffe9b0';x.fillRect(ex-52,0,92,G);x.globalAlpha=1}
 if(en.ph!=='exit')return;
 const fr=Math.floor(s.t*8)%2?8:0;
 s.mates.forEach(m=>{const off=s.bot?liftOff(en.t):climbOff(en.t,m.slot);const yy=R(m.y-off);if(yy<-50)return;x.drawImage(DV[0].n[s.bot||off===0?0:fr],R(m.x)-13,yy);txt(m.n,R(m.x)+9,yy-8,'#5be0a0','center')});
 const off=s.bot?liftOff(en.t):climbOff(en.t,-1),py=R(p.y-off);if(py>-50)x.drawImage(DV[p.mg>0?(p.wk||1):0].n[s.bot||off===0?0:fr],PX-13,py)}
function bubbles(){const s=S;if(!s.bub)return;for(const b of s.bub){let cx,ty;if(b.o){cx=b.o.x+9;ty=b.o.y-26}else{if(s.intro||(s.end&&s.end.board)||state!=='play')continue;cx=PX+8;ty=s.p.y-20}
 const w=b.txt.length*8+8,bx=R(Math.max(2,Math.min(W-w-2,cx-w/2))),by=R(Math.max(30,ty-14));x.fillStyle='#0b0a0d';x.fillRect(bx-1,by-1,w+2,16);x.fillStyle='#fff6e0';x.fillRect(bx,by,w,14);
 const tx=R(Math.max(bx+4,Math.min(bx+w-8,cx-2)));x.fillStyle='#0b0a0d';x.fillRect(tx-1,by+14,7,4);x.fillStyle='#fff6e0';x.fillRect(tx,by+14,5,2);x.fillRect(tx+1,by+16,3,1);
 x.font='8px "Press Start 2P",monospace';x.textAlign='left';x.textBaseline='top';x.fillStyle='#14151a';x.fillText(b.txt,bx+4,by+3)}}
function star(cx,cy,r,on){x.fillStyle='#0b0a0d';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45+1:r+1;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.fill();x.fillStyle=on?'#f2c230':'#3a3d47';x.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.45:r;x.lineTo(cx+Math.cos(a)*q,cy+Math.sin(a)*q)}x.fill()}
function summary(){const s=S,k=Math.min(1,(s.end.t-4.2)*3),X=W/2-130,Y=48+R((1-k)*-30);x.globalAlpha=k;x.fillStyle='rgba(0,0,0,.72)';x.fillRect(X,Y,260,170);x.fillStyle='#f2c230';x.fillRect(X,Y,260,2);x.fillRect(X,Y+168,260,2);
 txt(s.indoor?'RESCUE COMPLETE':'MISSION '+s.mission+'/3 COMPLETE',W/2,Y+10,'#f2c230','center');const nt=s.nt||0,nk=s.nk||0,best=s.best||0;
 const rows=[[s.bot?'BOTS SCRAPPED':'BUGS SQUASHED',String(s.mk||0)],['BEST STREAK','x'+best],s.indoor?['DIVERS RESCUED',(s.resc||0)+' / 3']:[s.bot?'FACTORIES DOWN':'BUG HOLES CLOSED',nk+' / '+nt],['HEARTS LEFT',''],['SCORE',String(score())]];
 rows.forEach((r,i)=>{txt(r[0],X+16,Y+32+i*16,'#c9ccd3');txt(r[1],X+244,Y+32+i*16,'#fff','right')});for(let i=0;i<s.p.hp;i++)x.drawImage(HEART,X+244-11-i*13,Y+80);
 const st=[true,s.indoor?(s.resc||0)>=3:nt>0&&nk>=nt,best>=15];st.forEach((o,i)=>star(W/2-34+i*34,Y+128,11,o));txt(st[1]&&st[2]?'HERO OF LIBERTY':st[1]||st[2]?'VETERAN DIVER':'GOOD JOB, DIVER',W/2,Y+147,'#5be0a0','center');x.globalAlpha=1}
function shade(a=.66){x.fillStyle=`rgba(0,0,0,${a})`;x.fillRect(0,0,W,H)}
function hud(){const s=S,p=s.p;
 if(s.cmb>=3&&!s.end){const c=Math.floor(s.t*8)%2&&s.cmb>=10?'#ffe27a':'#ff7a1a';txt((s.bot?'BOT BREAKER':'BUG KILLER')+' x'+s.cmb,W-8,34,c,'right');x.fillStyle='#000';x.fillRect(W-81,44,74,3);x.fillStyle=c;x.fillRect(W-80,45,R(72*s.cmbT/2.5),1)}
 for(let i=0;i<Math.max(5,p.hp);i++)x.drawImage(i<p.hp?HEART:HEART0,8+i*13,8);
 if(p.mg>0)txt(['','MG','FLAMER','AUTOCANNON'][p.wk||1]+' '+Math.ceil(p.mg),8,22,['','#f2c230','#ff7a1a','#9dff3a'][p.wk||1]);else if(p.rl>0)txt(Math.floor(s.t*6)%2?'RELOAD':'',8,22,'#ff7a1a');else{txt(String(p.ammo),8,22,p.ammo<8?'#ff7a1a':'#fff');for(let i=0;i<p.ammo;i++){x.fillStyle='#000';x.fillRect(30+i*3,23,2,8);x.fillStyle='#f2c230';x.fillRect(30+i*3,23,2,7)}}
 for(let i=0;i<3;i++){x.globalAlpha=i<p.rk?1:.3;x.drawImage(ROCKET,8+i*19,36);x.globalAlpha=1}
 if(!s.bh){x.fillStyle='#000';x.fillRect(7,48,72,7);x.fillStyle=s.call>=CMIN?(Math.floor(s.t*4)%2?'#5be0a0':'#d8ff8a'):'#2c6b5a';x.fillRect(8,49,70*s.call,5);x.fillStyle='#000';CALLS.forEach(k=>{if(k.k<1)x.fillRect(8+R(70*k.k),49,1,5)});
 txt(s.indoor?'NO SIGNAL':s.call>=CMIN?(touch?'CALL-IN!':'Q CALL-IN'):'CALL-IN',84,48,s.call>=CMIN?'#5be0a0':'#8a8f9c')}
 txt(String(score()),W-8,8,'#fff','right');txt(s.bh?'STAGE '+s.bh.st+'/'+BHC.st.length:s.indoor?PLANETS[s.pl].n+' · DIVERS '+(s.resc||0)+'/3':PLANETS[s.pl].n+' '+s.mission+'/3',W-8,20,'#ffcf3a','right');
 const b=s.boss;if(b&&!b.dead){x.fillStyle='#000';x.fillRect(158,8,164,9);x.fillStyle='#3a3d47';x.fillRect(160,10,160,5);x.fillStyle='#9dff3a';x.fillRect(160,10,160*Math.max(0,b.hp)/b.mx,5);txt(s.bot?'SIEGE TANK':'BIG BUG',W/2,20,'#9dff3a','center')}
 else if(s.hold){const hl=s.hold;x.fillStyle='#000';x.fillRect(158,8,164,9);x.fillStyle='#3a3d47';x.fillRect(160,10,160,5);x.fillStyle='#5be0a0';x.fillRect(160,10,160*(1-hl.t/hl.mx),5);txt('HOLD THE LINE  '+Math.ceil(hl.t),W/2,20,'#5be0a0','center')}
 else if(s.bh){const n=BHC.st.length;x.fillStyle='#000';x.fillRect(169,9,142,6);x.fillStyle='#3a3d47';x.fillRect(170,10,140,4);x.fillStyle='#f2c230';x.fillRect(170,10,140*Math.min(1,(s.bh.st-1+s.bh.t/BHC.T)/n),4);x.fillStyle='#6fd6ff';for(let i=1;i<n;i++)x.fillRect(170+R(140*i/n)-1,7,2,10)}
 else{const X0=170,Wd=140,pr=Math.min(1,s.d/s.mlen);x.fillStyle='#000';x.fillRect(X0-1,9,Wd+2,6);x.fillStyle='#3a3d47';x.fillRect(X0,10,Wd,4);x.fillStyle='#f2c230';x.fillRect(X0,10,Wd*pr,4);
  const bx=X0+Wd*s.nextBoss/s.mlen;x.fillStyle=s.bossDone?'#5a5e6b':'#9dff3a';x.fillRect(R(bx)-2,7,5,10);x.fillStyle='#f2c230';x.fillRect(X0+Wd-1,4,2,12);x.fillRect(X0+Wd+1,4,6,4)}
 const en=s.end;if(en&&en.ph==='plant'){x.fillStyle='#000';x.fillRect(139,59,202,12);x.fillStyle='#3a3d47';x.fillRect(140,60,200,10);x.fillStyle='#f2c230';x.fillRect(140,60,200*Math.min(1,en.p),10);txt('PLANTING FLAG',W/2,76,'#f2c230','center')}}
const DPX=W/2,DPY=206,DPO=[['U',0,-30],['R',30,0],['D',0,30],['L',-30,0]];
// the call-in mech: legs drawn here, painted torso (MECHIMG, hip at 25,48); X = hip x, Y = feet; m = p.mech (null while it drops in)
function drawMech(X,Y,ph,air,m,hit){const hy=Y-20,bob=air?0:(Math.cos(ph*2)>0?1:0);
 const leg=(a,far)=>{const fx=X+(air?(far?-5:5):Math.sin(a)*10),fy=air?hy+15:Y-Math.max(0,Math.cos(a))*6,kx=(X+fx)/2+6,ky=(hy+fy)/2-1;
  ln(x,'#0b0a0d',7,X,hy,kx,ky,fx,fy-2);ln(x,far?'#26282e':'#3a3d47',4,X,hy,kx,ky,fx,fy-2);el(x,kx,ky,3,3,'#0b0a0d');el(x,kx,ky,2,2,far?'#8a6a1a':'#f2c230');
  x.fillStyle='#0b0a0d';x.fillRect(R(fx)-7,R(fy)-4,15,5);x.fillStyle=far?'#26282e':'#5a5e6b';x.fillRect(R(fx)-6,R(fy)-3,13,2)};
 leg(ph+Math.PI,1);
 if(MECHIMG)x.drawImage(MECHIMG,X-25,hy-48+bob);else{x.fillStyle='#14151a';x.fillRect(X-22,hy-44+bob,44,40);x.fillStyle='#f2c230';x.fillRect(X-22,hy-24+bob,44,3);x.fillStyle='#3a3d47';x.fillRect(X,hy-17+bob,34,5)}
 leg(ph,0);
 if(hit){x.globalAlpha=.45;x.fillStyle='#ffffff';x.fillRect(X-24,hy-46+bob,50,46);x.globalAlpha=1}
 if(!m)return;
 const z=m.lz;if(z&&z.l>0){const f=Math.floor(S.t*30)%2;x.globalAlpha=.4;ln(x,'#ff2a4a',f?7:5,z.x0,z.y0,z.x1,z.y1);x.globalAlpha=1;ln(x,'#ff5a74',3,z.x0,z.y0,z.x1,z.y1);ln(x,'#fff0f2',1,z.x0,z.y0,z.x1,z.y1);
  el(x,z.x0,z.y0,3,3,'#ffd0d8');if(z.x1<W)el(x,z.x1,z.y1,3+f,3+f,'#fff0f2')}
 const by=hy-56;x.fillStyle='#000';x.fillRect(X-16,by,32,6);x.fillStyle='#ffcf3a';x.fillRect(X-15,by+1,30*Math.max(0,m.hp)/MECH.hp,2);x.fillStyle='#6fd6ff';x.fillRect(X-15,by+3,30*Math.max(0,m.t)/MECH.t,2)}
function codePanel(){const c=S.code;shade(.5);x.fillStyle='rgba(0,0,0,.75)';x.fillRect(110,30,260,118);x.fillStyle=c.err>0?'#ff4a3a':'#5be0a0';x.fillRect(110,30,260,3);
 txt('CALL-IN  ·  GAME PAUSED',W/2,40,'#5be0a0','center');txt(touch?'tap the arrows or swipe':'arrow keys · Q to cancel',W/2,54,'#c9a07a','center');
 CALLS.forEach((k,i)=>{const can=S.call>=k.k,ok=can&&k.c.startsWith(c.seq),Y=68+i*19;txt(k.n,124,Y+1,ok?'#fff':'#5a5e6b');
  x.fillStyle='#000';x.fillRect(124,Y+10,72,4);x.fillStyle='#2c6b5a';x.fillRect(125,Y+11,70*Math.min(S.call,k.k),2);x.fillStyle=can?'#5be0a0':'#ff4a3a';x.fillRect(125+R(70*k.k)-1,Y+10,2,4);
  [...k.c].forEach((ch,j)=>{const a=ok?(j<c.seq.length?AR.y:AR.w):AR.d;x.save();x.translate(266+j*22,Y+5);x.rotate({U:0,R:1,D:2,L:3}[ch]*Math.PI/2);x.drawImage(a,-6,-6);x.restore()})});
 DPO.forEach(([d,ox,oy])=>{const on=c.lt>0&&c.last===d;x.fillStyle='#0b0a0d';x.fillRect(DPX+ox-15,DPY+oy-15,30,30);x.fillStyle=on?'#f2c230':'#3a3d47';x.fillRect(DPX+ox-14,DPY+oy-14,28,28);x.fillStyle=on?'#ffe27a':'#5a5e6b';x.fillRect(DPX+ox-14,DPY+oy-14,28,3);
  x.save();x.translate(DPX+ox,DPY+oy);x.rotate({U:0,R:1,D:2,L:3}[d]*Math.PI/2);x.drawImage(on?AR.y:AR.w,-13,-13,26,26);x.restore()})}
function cardR(k){return k<4?{x:16+k*114,y:46,w:106,h:102}:k<6?{x:16+(k-4)*228,y:152,w:220,h:30}:{x:16,y:186,w:448,h:26}}
function title(){shade(.55);txt('BUG RUN',W/2,6,'#f2c230','center',24);txt('choose a planet or a rescue',W/2,33,'#ffcf3a','center');
 PLANETS.forEach((p,i)=>{const c=cardR(i),X=c.x,Y=c.y,w=c.w,h=c.h,on=i===sel;x.fillStyle='rgba(0,0,0,.65)';x.fillRect(X,Y,w,h);x.fillStyle=on?'#f2c230':'#3a3d47';x.fillRect(X,Y,w,2);x.fillRect(X,Y+h-2,w,2);x.fillRect(X,Y,2,h);x.fillRect(X+w-2,Y,2,h);
  const lb=LIB[i]||0;if(p.exp){txt(p.n,X+10,Y+5,on?'#fff':'#c9ccd3');txt('NEW VIEW · '+BHC.st.length+' STAGES',X+10,Y+15,'#6fd6ff');txt(expBest?'BEST '+expBest:'TRY IT',X+w-10,Y+10,expBest?'#c9a07a':'#5be0a0','right')}
  else if(!p.indoor){x.drawImage(PLI[i],X+29,Y+4);txt(p.n,X+53,Y+56,on?'#fff':'#c9ccd3','center');txt(lb>=3?'FREED':p.bot?'ROBOTS':'BUGS',X+53,Y+69,lb>=3?'#5be0a0':p.bot?'#ff6a4a':'#f0943c','center');
   for(let k=0;k<3;k++){x.fillStyle='#000';x.fillRect(X+32+k*15,Y+83,12,12);x.fillStyle=k<lb?'#f2c230':'#3a3d47';x.fillRect(X+33+k*15,Y+84,10,10)}}
  else{txt(p.n,X+10,Y+6,on?'#fff':'#c9ccd3');txt(p.bot?'ROBOTS · INDOORS':'BUGS · INDOORS',X+10,Y+18,p.bot?'#ff6a4a':'#f0943c');for(let k=0;k<3;k++){x.fillStyle='#000';x.fillRect(X+w-52+k*15,Y+9,12,12);x.fillStyle=k<lb?'#6fd6ff':'#3a3d47';x.fillRect(X+w-51+k*15,Y+10,10,10)}}});
 if(Math.floor(performance.now()/450)%2)txt(touch?'TAP A PLANET TO DROP IN':'< > PICK  ·  SPACE TO DROP IN',W/2,217,'#5be0a0','center');
 txt(BUILD,W-4,H-10,'#6b6f7a','right');
 txt(touch?'JUMP x2 · FIRE · ROCKET · CALL-IN':'SPACE JUMP · J FIRE · E ROCKET · Q CALL-IN',W/2,229,'#fff','center');
 if(best)txt('BEST '+best,W/2,240,'#c9a07a','center');
 if(touch&&innerHeight>innerWidth)txt('turn sideways for a bigger screen',W/2,250,'#ffcf3a','center')}
function over(){shade();txt('TROOPER DOWN',W/2,62,'#ff4a3a','center',24);txt('SCORE '+score(),W/2,108,'#fff','center');txt(PLANETS[S.pl].n+(S.bh?' · stage '+S.bh.st:' · mission '+S.mission)+' · '+S.kills+' kills',W/2,126,'#ffcf3a','center');
 txt(S.newBest?'NEW BEST!':'BEST '+topScore(),W/2,144,S.newBest?'#f2c230':'#c9a07a','center');
 if(S.overT>.8&&Math.floor(performance.now()/450)%2)txt(touch?'TAP FOR THE PLANET MAP':'SPACE FOR THE PLANET MAP',W/2,184,'#5be0a0','center')}
function won(){shade();txt(S.bh?'EXPERIMENT COMPLETE!':S.indoor?'RESCUE COMPLETE!':'PLANET LIBERATED!',W/2,56,'#f2c230','center',16);txt(S.bh?'ALL '+BHC.st.length+' STAGES · '+S.kills+' kills':S.indoor?'DIVERS RESCUED '+(S.resc||0)+' / 3':PLANETS[S.pl].n+' IS FREE',W/2,90,'#fff','center');txt('SCORE '+score(),W/2,112,'#fff','center');
 txt(S.newBest?'NEW BEST!':'BEST '+topScore(),W/2,130,S.newBest?'#f2c230':'#c9a07a','center');
 if(S.overT>.8&&Math.floor(performance.now()/450)%2)txt(touch?'TAP FOR THE PLANET MAP':'SPACE FOR THE PLANET MAP',W/2,184,'#5be0a0','center')}

function frame(t){const dt=Math.min(.033,(t-last)/1000||0);last=t;
 if(state==='play'&&!S.code){if(!mus)musStart()}else if(mus)musStop();
 try{if(state==='play')update(dt);else if(state==='title'){S.scroll+=90*dt;S.t+=dt;bgUpdate(dt)}else if(state==='over'||state==='won'){S.overT+=dt;S.t+=dt*.3;parts(dt);S.shake=Math.max(0,S.shake-dt)}
 draw();bhPad()}catch(err){console.error(err)}requestAnimationFrame(frame)}
