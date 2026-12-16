// Painted bugs and boss: cuts the BUGART images into breakable parts, armoured legs drawn in code, boss break-up order.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// ---- bug bodies (and the autocannon) painted with Gemini (sprites below), cut into the same breakable parts as the drawn bugs above,
// with chunky armoured legs drawn in code so they still walk. The drawn bugs stay in use until the art has loaded ----
let MECHIMG=null; // the call-in mech's painted torso (BUGART.mk), legs drawn in code by drawMech() in draw.js
const AL={d:'#2a1208',m:'#b4582a',l:'#e8935a',t:'#ecdcb4',j:'#4a3426'},AF={d:'#160904',m:'#6e3418',l:'#94542e',t:'#9a8a6c',j:'#2a1c14'};
// an armoured leg: plated thigh out to a spiked knee, dark shin, bone claw
function aleg(g,ph,r,k,f,c){const s=Math.sin(ph),lift=Math.max(0,Math.cos(ph))*(c.lift??5),sw=c.sw??6,w=c.w,
 K=[k[0]+s*sw*.35,k[1]-lift*.5],F=[f[0]+s*sw,f[1]-lift],M=[K[0]+(F[0]-K[0])*.5,K[1]+(F[1]-K[1])*.5];
 ln(g,c.d,w+2,r[0],r[1],K[0],K[1]);ln(g,c.m,w,r[0],r[1],K[0],K[1]);ln(g,c.l,Math.max(1,w*.35),r[0],r[1]-w*.3,K[0],K[1]-w*.3);
 poly(g,c.t,K[0]-w*.5,K[1]-w*.2,K[0]+w*.1,K[1]-w*2,K[0]+w*.6,K[1]);el(g,K[0],K[1],w*.85,w*.8,c.d);el(g,K[0],K[1],w*.6,w*.55,c.m);
 ln(g,c.d,w*1.15,K[0],K[1],F[0],F[1]);ln(g,c.j,w*.7,K[0],K[1],F[0],F[1]);ln(g,c.m,w*.6,K[0],K[1],M[0],M[1]);
 ln(g,c.d,w*.75,M[0],M[1],F[0],F[1]);ln(g,c.t,w*.45,M[0],M[1],F[0],F[1])}
function aLegs(P,L,wf,wn,o){L.forEach(([r,k,f],i)=>P.push({lay:0,leg:1,s:[r[0],r[1],wf*.9],d:(g,ph)=>aleg(g,ph+i*2.1,[r[0]+3,r[1]-2],[k[0]+4,k[1]-1],[f[0]+5,f[1]],Object.assign({w:wf},AF,o))}));
 L.forEach(([r,k,f],i)=>P.push({lay:1,leg:1,s:[r[0],r[1],wn*.9],d:(g,ph)=>aleg(g,ph+i*2.1+Math.PI,r,k,f,Object.assign({w:wn},AL,o))}))}
const circ=(cx,cy,r)=>[...Array(12)].flatMap((_,i)=>[cx+Math.cos(i/12*TAU)*r,cy+Math.sin(i/12*TAU)*r]);
// d.cut lists [part index, outline in sprite pixels] in priority order; whatever no outline claims is the core
function sprRig(id,im,d){lazy(RIG,id,()=>buildSpr(id,im,d))}
function buildSpr(id,im,d){if(d.h-d.hb[1]<30)d.hb=[d.hb[0],d.h-30,d.hb[2],d.hb[3]+d.hb[1]-(d.h-30)];
 const{w,h,n,at,cut}=d,R=Object.assign({},d,{id,core:[],parts:[],wd:[],legs:[]}),bob=f=>f%4>1?1:0;
 const path=(g,p)=>{g.beginPath();g.moveTo(p[0]+at[0],p[1]+at[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i]+at[0],p[i+1]+at[1]);g.closePath()};
 const body=(f,keep)=>{const c=mkc(w,h),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.translate(0,bob(f));const j=cut.findIndex(q=>q[0]===keep);
  if(j>=0){g.save();path(g,cut[j][1]);g.clip();g.drawImage(im,at[0],at[1]);g.restore()}else g.drawImage(im,at[0],at[1]);
  g.globalCompositeOperation='destination-out';cut.forEach((q,k)=>{if(j<0||k<j){path(g,q[1]);g.fill()}});
  const id2=g.getImageData(0,0,w,h),a=id2.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]<128?0:255;
  // drop specks: bits of outline a cut leaves stranded would otherwise float beside the bug
  // (the core also drops any detached bit much smaller than its main mass, so nothing hangs in the air once pieces are gone)
  const L=new Uint8Array(w*h),st=[],ISL=[];for(let q=0;q<w*h;q++)if(a[q*4+3]&&!L[q]){const isl=[q];L[q]=1;st.push(q);
   while(st.length){const v=st.pop(),vx=v%w;for(const u of[vx>0?v-1:-1,vx<w-1?v+1:-1,v-w,v+w])if(u>=0&&u<w*h&&a[u*4+3]&&!L[u]){L[u]=1;st.push(u);isl.push(u)}}ISL.push(isl)}
  const big=Math.max(0,...ISL.map(q=>q.length)),min=j<0?Math.max(10,big*.2):10;ISL.forEach(isl=>{if(isl.length<min)isl.forEach(u=>a[u*4+3]=0)})
  g.setTransform(1,0,0,1,0,0);g.putImageData(id2,0,0);return crop(c)};
 for(let f=0;f<n;f++)R.core.push(body(f));
 d.P.forEach((p,i)=>{if(p.leg)R.legs.push(i);const fr=[];for(let f=0;f<n;f++)fr.push(p.d?crop(bake(w,h,g=>p.d(g,f/n*TAU),0)):body(f,i));R.parts.push(fr);
  // a cut piece is aimed at and bleeds from the middle of its actual pixels
  const c0=fr[0];if(!p.d&&c0){const q=c0.im.getContext('2d').getImageData(0,0,c0.w,c0.h).data;let k=0,sx=0,sy=0;
   for(let v=0;v<c0.w*c0.h;v++)if(q[v*4+3]){k++;sx+=v%c0.w;sy+=(v/c0.w)|0}
   if(k)p.s=[Math.round(c0.ox+sx/k),Math.round(c0.oy+sy/k),Math.max(2,Math.min(p.s?.[2]??9,Math.sqrt(k)/3.2))]}});
 // ...but its wound goes on the stump: where it joined the core (or failing that another piece), not out in the air where it used to be
 const mask=c=>{const M=new Uint8Array(w*h);if(c){const q=c.im.getContext('2d').getImageData(0,0,c.w,c.h).data;for(let v=0;v<c.w*c.h;v++)if(q[v*4+3])M[(c.oy+((v/c.w)|0))*w+c.ox+v%c.w]=1}return M};
 const CM=mask(R.core[0]),PM=d.P.map((p,i)=>p.d?null:mask(R.parts[i][0]));
 d.P.forEach((p,i)=>{let r=p.s[2]*1.35;
  if(PM[i]){for(const pass of[0,1]){let k=0,sx=0,sy=0;const nb={};for(let v=0;v<w*h;v++){if(!PM[i][v])continue;const vx=v%w;
     const hit=[vx>0?v-1:-1,vx<w-1?v+1:-1,v-w,v+w].some(u=>{if(u<0||u>=w*h)return false;if(!pass)return CM[u];const j=PM.findIndex((m,j)=>m&&j!==i&&m[u]);if(j>=0)nb[j]=(nb[j]||0)+1;return j>=0});
     if(hit){k++;sx+=vx;sy+=(v/w)|0}}
    // a wound that sits on another piece (not the core) is only drawn while that piece is still there
    if(k){p.ws=[Math.round(sx/k),Math.round(sy/k)];if(pass)p.wsj=+Object.keys(nb).sort((a,c)=>nb[c]-nb[a])[0];r=Math.max(2.5,Math.min(r,Math.sqrt(k)*.9,6));break}}
   if(!p.ws)p.nw=1}
  const sz=Math.ceil(r*2+4);R.wd.push(bake(sz,sz,g=>wound(g,sz/2,sz/2,r)))});
 return R}
function artBugs(I){
 {const P=[];aLegs(P,[[[16,19],[8,13],[3,31]],[[23,20],[23,12],[20,31]],[[30,19],[38,13],[43,31]]],1.8,2.2,{sw:4,lift:3});
  P.push({lay:1,s:[9,19,3],crit:3},{lay:1,s:[39,10,4],crit:1});
  sprRig('sw',I.sw,{w:50,h:32,n:8,at:[2,0],P,hb:[3,3,42,25],eye:[12,17],cut:[[6,[0,11,17,11,18,28,0,28]],[7,[31,0,46,0,46,22,31,22]]]})}
 {const P=[];aLegs(P,[[[40,30],[26,24],[14,51]],[[52,31],[50,22],[44,51]],[[64,30],[78,24],[86,51]]],2.8,3.4);
  P.push({lay:1,nw:1,s:[24,27,2.6]},{lay:0,nw:1,s:[10,27,2.6]},{lay:1,s:[30,26,5],crit:2,deps:[6,7]},{lay:1,s:[69,24,6],crit:1},{lay:1,s:[45,10,4]},{lay:1,s:[35,6,3]},{lay:1,s:[0,0,6]});
  sprRig('cr',I.cr,{w:88,h:52,n:8,at:[2,2],P,hb:[6,4,76,38],eye:[30,25],cut:[[11,[29,0,37,0,37,9,29,9]],[6,[17,0,29,0,33,3,33,7,27,12,23,20,22,37,16,37]],[7,[0,0,17,0,16,37,0,37]],
   [8,[22,12,34,10,36,26,33,37,17,37,21,22]],[9,[50,4,66,4,66,36,50,36]],[12,[66,2,86,2,86,36,66,36]],[10,[34,2,52,2,52,14,34,14]]]})}
 {const P=[];aLegs(P,[[[32,40],[18,34],[8,59]],[[44,41],[44,32],[40,59]],[[56,40],[70,34],[78,59]]],3,3.6);
  P.push({lay:1,s:[11,30,5],crit:2},{lay:1,s:[47,19,9],crit:3},{lay:1,s:[26,13,4]},{lay:0,nw:1,s:[6,41,2]},{lay:1,s:[0,0,6]},{lay:1,s:[0,0,6]},{lay:1,s:[0,0,6]},{lay:1,s:[0,0,6]});
  sprRig('sp',I.sp,{w:98,h:60,n:8,at:[1,0],P,hv:1,hb:[3,4,92,44],eye:[15,31],mz:[5,41],cut:[[9,[-2,35,11,35,11,49,-2,49]],[6,[-2,10,21,12,24,30,22,49,-2,49]],[7,circ(45,19,14)],
   [8,[16,-2,42,-2,38,7,33,22,16,24]],[10,[22,26,46,30,46,49,22,49]],[11,[46,28,64,26,64,49,46,49]],[13,[82,-2,100,-2,100,49,82,49]],[12,[62,-2,82,-2,82,49,64,49,64,26]]]})}
 // charger: drawn at 80% of the size it was painted at, so it doesn't rival the boss; all its rig numbers are scaled with it
 {const k=91/114,K=a=>a.map(v=>Math.round(v*k*10)/10),P=[];aLegs(P,[[[44,54],[28,46],[16,79]],[[60,56],[60,44],[56,79]],[[76,54],[92,46],[102,79]]].map(l=>l.map(K)),4.4*k,5.4*k,{sw:5*k,lift:5*k});
  [{lay:1,s:[8,55,4.5]},{lay:0,s:[27,52,4]},{lay:1,s:[22,30,8]},{lay:1,s:[5,26,3.5]},{lay:1,s:[45,11,5]},{lay:1,s:[66,13,5]},{lay:1,s:[86,26,5]},{lay:1,s:[106,18,6],crit:3},
   {lay:1,s:[0,0,8]},{lay:1,s:[0,0,7]},{lay:1,s:[0,0,7]},{lay:1,s:[0,0,6]}].forEach(q=>{q.s=K(q.s);P.push(q)});
  sprRig('br',I.br,{w:Math.ceil(118*k),h:Math.ceil(80*k),n:8,at:K([2,0]),P,hv:1,hb:K([3,4,110,58]),eye:K([27,48]),cut:[[6,[-2,42,16,42,16,70,-2,70]],[7,[16,44,32,44,32,62,16,62]],[9,[-2,16,8,16,8,34,-2,34]],
   [8,[-2,-2,46,-2,46,18,26,24,-2,26]],[14,[-2,26,26,24,46,18,46,32,36,44,16,44,16,42,-2,42]],[10,[30,-2,54,-2,54,27,30,27]],[11,[54,-2,80,-2,80,29,54,27]],
   [13,[92,-2,120,-2,120,26,92,26]],[12,[80,-2,92,-2,92,26,120,26,120,40,80,40]],[15,[16,34,58,30,58,70,16,70]],[16,[58,30,80,30,80,70,58,70]],[17,[80,40,120,40,120,70,80,70]]].map(([n,c])=>[n,K(c)])})}
 // FLYER: painted body; wings, legs drawn in code. Same part numbers as flyer() so a lost wing still drops it into 'fd' (crawling)
 const fwing=(near,dn,T)=>(g,ph)=>{const a=dn?-.6:Math.sin(ph),an=-.4-1.05*a,L=near?22:17,hw=near?3.6:3,rx=near?34:39,ry=(near?14:12)+T,
   u=[Math.cos(an),Math.sin(an)],v=[-u[1],u[0]],pt=(l,w)=>[rx+u[0]*l+v[0]*w,ry+u[1]*l+v[1]*w],sh=(w0)=>[...pt(0,0),...pt(L*.3,-hw*w0),...pt(L*.8,-hw*.8*w0),...pt(L,0),...pt(L*.7,hw*.7*w0),...pt(L*.25,hw*.5*w0)];
  poly(g,'#2e140c',...sh(1.35));poly(g,near?'#b89a6a':'#7a5a3a',...sh(1));poly(g,near?'#dcc89c':'#94704a',...pt(L*.15,-hw*.3),...pt(L*.8,-hw*.6),...pt(L*.92,-hw*.1),...pt(L*.3,0));
  ln(g,near?'#6e4a2a':'#4a2e1a',1,...pt(1,0),...pt(L*.9,0));ln(g,near?'#6e4a2a':'#4a2e1a',1,...pt(L*.45,0),...pt(L*.75,hw*.6))};
 [0,1].forEach(dn=>{const T=dn?11:0,P=[{lay:0,s:[40,12+T,4],d:fwing(0,dn,T)},{lay:1,s:[36,13+T,4],d:fwing(1,dn,T)},
   {lay:0,leg:1,s:[34,32+T,2.5],d:(g,ph)=>{for(let i=0;i<3;i++){const bx=28+i*7;if(dn)leg(g,ph+i*2.1,[bx,29+T],[bx-6,23+T],[bx-8,38+T],C(NEAR,2,{sw:3,lift:3}));else ln(g,'#2e140c',2,bx,29,bx-3,35,bx,40)}}},
   {lay:1,s:[0,0,4]},{lay:1,s:[0,0,4],crit:2,deps:[5]},{lay:1,nw:1,s:[0,0,2]}];
  sprRig(dn?'fd':'fl',I.fl,{w:74,h:dn?50:44,n:8,at:[12,8+T],P,hb:dn?[8,20,58,24]:[8,10,58,24],eye:[14,22+T],
   cut:[[5,[-2,16,10,16,10,28,-2,28]],[4,[-2,-2,14,-2,14,28,-2,28]],[3,[37,-2,52,-2,52,28,37,28]]]})})}
// bugart-data.js loads async (it isn't needed for the title screen); whichever of the two files runs second calls loadArt()
function loadArt(){const I={};Promise.all(Object.keys(BUGART).map(k=>{const im=new Image();im.src=BUGART[k];I[k]=im;return im.decode()})).then(()=>{artBugs(I);ACIMG=I.ac;MECHIMG=I.mk;BOIMG=I.bo;bossRig(I.bo);lazy(window,'BOS',bosFrames);lazy(DV,3,()=>dvSet(3));performance.mark('art')}).catch(e=>console.warn(e)).then(warm)}
if(typeof BUGART!=='undefined')loadArt();

// generic chunks for bots: bolts, plates, wires
const GIBB=[bake(10,6,g=>{rc(g,'#474a52',1,1,8,4);rc(g,'#7f838c',1,1,8,1.4)},.4),bake(8,8,g=>{rc(g,'#2f3138',1,1,6,6);el(g,4,4,1.4,1.4,'#a7abb3')},.4),bake(12,4,g=>ln(g,'#62666f',2,1,2,11,2)),
 bake(9,9,g=>{poly(g,'#474a52',1,8,4,1,8,6);rc(g,'#d42a20',3,4,2,2)},.4),bake(12,6,g=>{ln(g,'#d42a20',1.2,1,1,6,4,11,2);ln(g,'#6fd6ff',1.2,1,5,6,2,11,5)}),bake(7,7,g=>el(g,3.5,3.5,3,3,'#2f3138'))];
const SPLATB=bake(34,6,g=>{el(g,17,3,15,2.4,'#1b1c20');el(g,12,3,7,1.6,'#2f3138');el(g,23,3.5,4,1,'#ff7a1a')});

let BOIMG=null; // the Gemini-painted boss body (no legs), set once it has loaded
// the painted boss as a breakable rig like the bugs: legs drawn in code, the body cut into 14 pieces that come off as it takes damage
const BSN=14;
function bossRig(im){const P=[{lay:0,leg:1,s:[100,96,4],d:(g,ph)=>{for(let i=0;i<3;i++){const bx=74+i*30;aleg(g,ph+i*2.1,[bx,80],[bx-12,68],[bx-20,112],Object.assign({w:5.5,sw:7,lift:6},AF))}}}];
 for(let i=1;i<=BSN;i++)P.push({lay:1,s:[0,0,8]});
 P.push({lay:1,leg:1,s:[90,96,4],d:(g,ph)=>{for(let i=0;i<3;i++){const bx=58+i*34;aleg(g,ph+i*2.1+Math.PI,[bx,82],[bx-12,70],[bx-22,112],Object.assign({w:6.5,sw:7,lift:6},AL))}}});
 sprRig('BS',im,{w:174,h:114,n:6,at:[8,10],P,hb:[4,12,166,100],eye:[40,56],cut:[[1,[-2,50,18,50,24,62,12,70,-2,70]],[2,[8,68,26,58,40,56,62,56,62,74,40,84,8,84]],
  [3,[12,-2,54,-2,64,30,44,38,12,38]],[4,[-2,36,44,38,64,30,66,56,40,56,24,58,18,50,-2,50]],[5,[60,-2,86,-2,86,16,62,16]],[6,[86,-2,120,-2,120,24,86,16]],
  [7,[50,16,74,16,76,46,54,46]],[8,[74,16,94,16,96,48,76,46]],[9,[94,16,120,24,120,52,96,48]],[10,[126,-2,164,-2,164,36,140,36,126,30]],
  [11,[120,24,126,30,140,36,164,36,164,62,120,58]],[12,[56,54,92,52,92,86,56,86]],[13,[92,52,124,58,124,86,92,86]],[14,[124,58,164,62,164,86,124,86]]]})}
// knock pieces off the boss as its health drops, outside in: spikes, tail tip and small fang; then the back plates and glowing tail;
// then the big fang and crest. Its face, eyes and belly stay on while it lives (it still bites and spits) and only fly off when it dies.
// Within a layer the piece nearest the hit goes first.
const BSORD=[[5,6,10,1],[7,8,9,11],[2,3]],BSLIFE=BSORD.flat().length;
function bossBreak(b,ix,iy,all){const Rg=RIG.BS;if(S.bot||!Rg)return;b.m=b.m||0;
 const pop=pk=>{b.m|=1<<pk;const pi=Rg.parts[pk][0],p=Rg.P[pk];
  if(pi)S.gib.push({im:pi.im,hh:Math.min(pi.w,pi.h)/2,x:b.x+pi.ox+pi.w/2,y:b.y+pi.oy+pi.h/2,vx:rnd(40,220),vy:rnd(-380,-180),r:0,vr:rnd(-8,8),l:rnd(2,2.8),b:0});
  goo(b.x+p.s[0],b.y+p.s[1],18,220);if(!all){S.shake=Math.max(S.shake,.2);SFX.splat()}};
 if(all){for(let i=1;i<=BSN;i++)if(!lost(b.m,i))pop(i);const ci=Rg.core[0];if(ci)S.gib.push({im:ci.im,hh:Math.min(ci.w,ci.h)/2,x:b.x+ci.ox+ci.w/2,y:b.y+ci.oy+ci.h/2,vx:rnd(30,120),vy:rnd(-260,-140),r:0,vr:rnd(-4,4),l:2.6,b:0});return}
 let lostN=BSORD.flat().filter(i=>lost(b.m,i)).length;const want=Math.min(BSLIFE,Math.floor((1-Math.max(0,b.hp)/b.mx)*(BSLIFE+1)));
 while(lostN<want){const av=BSORD.map(t=>t.filter(i=>!lost(b.m,i))).find(t=>t.length);if(!av)break;
  const pk=ix!==undefined?av.map(i=>[i,Math.hypot(Rg.P[i].s[0]-(ix-b.x),Rg.P[i].s[1]-(iy-b.y))+rnd(0,40)]).sort((a,c)=>a[1]-c[1])[0][0]:av[Math.floor(Math.random()*av.length)];
  pop(pk);lostN++}}
function boss(f,st){return bake(174,114,g=>{const P=f*TAU;
 if(BOIMG){g.imageSmoothingEnabled=false; // painted body: back legs, body, wounds that grow with each damage stage, front legs
  for(let i=0;i<3;i++){const bx=74+i*30;aleg(g,P+i*2.1,[bx,80],[bx-12,68],[bx-20,112],Object.assign({w:5.5,sw:7,lift:6},AF))}
  g.drawImage(BOIMG,8,10);
  if(st>=1){wound(g,124,50,6);wound(g,70,52,5);wound(g,100,36,4)}if(st>=2){wound(g,96,64,8);wound(g,146,58,6);wound(g,48,40,5)}
  for(let i=0;i<3;i++){const bx=58+i*34;aleg(g,P+i*2.1+Math.PI,[bx,82],[bx-12,70],[bx-22,112],Object.assign({w:6.5,sw:7,lift:6},AL))}
  return}
 for(let i=0;i<3;i++){const bx=78+i*28,sw=Math.sin(P+i*2)*6;ln(g,'#2e140c',6,bx,70,bx-6+sw,50,bx-12+sw,112)}
 el(g,138,58,34,30,'#5a2814');el(g,138,52,30,20,'#8a3e1a');for(let k=0;k<4;k++)ln(g,'#2e140c',2.2,120+k*10,32,122+k*10,84);ln(g,'#9dff3a',1.2,151,40,152,76);
 el(g,92,52,58,36,'#5a2814');el(g,92,44,54,28,'#8a3e1a');el(g,90,32,40,11,'#c0602a');el(g,86,28,22,4,'#f0943c');
 ln(g,'#2e140c',2.6,58,22,54,82);ln(g,'#2e140c',2.6,108,18,112,84);ln(g,'#2e140c',2.6,132,28,138,78);ln(g,'#ff7a1a',1.3,61,26,57,78);ln(g,'#ff7a1a',1.3,111,22,115,80);
 const gone=st>=2?[0,1,2,4,6]:st>=1?[1,4]:[];for(let k=0;k<7;k++){const bx=50+k*14,by=20+Math.abs(k-3)*3;if(gone.includes(k)){wound(g,bx,by+2,3);continue}poly(g,k%2?'#e9dcc0':'#a89470',bx-5,by,bx+5,by,bx-1,by-16+Math.abs(k-3))}
 if(st>=1){wound(g,120,50,7);wound(g,66,58,5)}if(st>=2){wound(g,95,66,9);wound(g,145,62,6);for(let k=0;k<5;k++)rc(g,'#e9dcc0',88+k*4,60,1.5,10)}
 el(g,36,78,27,22,'#5a2814');el(g,34,71,23,15,'#8a3e1a');el(g,32,63,15,5,'#c0602a');
 poly(g,'#e9dcc0',22,60,4,40,15,63);if(st<2)poly(g,'#a89470',42,57,33,28,48,55);else wound(g,42,57,4);
 [[20,68,2.6],[26,66,2.2],[17,73,2],[24,71,1.8],[29,70,1.5],[21,76,1.5]].forEach(([a,b,r],i)=>el(g,a,b,r,r,st>=2&&i===1?'#5a2814':i%2?'#ff7a1a':'#ffcf3a'));
 el(g,14,90,7,6,'#2e140c');const o=Math.sin(P)*3;poly(g,'#e9dcc0',18,80,3,74+o,5,86+o,18,88);poly(g,'#e9dcc0',18,92,3,98-o,7,103-o,20,96);
 for(let i=0;i<3;i++){const bx=60+i*30,sw=Math.sin(P+i*2+Math.PI)*6;ln(g,'#8a3e1a',7,bx,82,bx-8+sw,60,bx-14+sw,112);ln(g,'#e9dcc0',3,bx-12+sw,98,bx-14+sw,112)}},.45)}
const bosFrames=()=>[0,1,2].map(st=>set([...Array(6)].map((_,i)=>boss(i/6,st))));lazy(window,'BOS',bosFrames); // only drawn if the painted boss rig is missing

const SAC=[bake(46,30,g=>{el(g,23,15,20,12,'#5a2814');el(g,23,12,18,8,'#8a3e1a');ln(g,'#2e140c',1.6,16,5,15,25);ln(g,'#2e140c',1.6,29,4,30,25);el(g,22,8,9,2,'#c0602a')}),
 bake(46,30,g=>{el(g,23,15,20,12,'#4c9a1a');el(g,23,13,17,9,'#9dff3a');el(g,17,9,5,3,'#d8ff8a');ln(g,'#4c9a1a',1.2,23,5,26,14,22,24);ln(g,'#4c9a1a',1.2,12,14,18,16)})];
const SACW=bake(46,30,g=>{el(g,23,15,20,12,'#ffffff')});
