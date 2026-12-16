// Sound effects (WebAudio), the chiptune music, the m4a soundtrack picker, and the full-screen toggle.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// audio
let ac=null,nb=null;
function au(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){ac=null}}
function tone(f,d,t='square',v=.04,f2){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+d+.02)}
function boom(d,v){if(!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),n=ac.currentTime;s.buffer=nb;f.type='lowpass';f.frequency.setValueAtTime(1400,n);f.frequency.exponentialRampToValueAtTime(60,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(n);s.stop(n+d)}
const SFX={shoot:()=>tone(560,.06,'square',.03,200),mg:()=>tone(760,.04,'square',.022,260),jump:()=>tone(280,.12,'square',.03,560),hit:()=>tone(200,.06,'sawtooth',.03,80),splat:()=>{tone(140,.12,'triangle',.09,40);boom(.12,.06)},hurt:()=>tone(240,.35,'sawtooth',.06,50),pick:()=>{tone(660,.08);setTimeout(()=>tone(990,.14),80)},beep:()=>tone(900,.05,'square',.03),bad:()=>tone(110,.22,'square',.05),reload:()=>{tone(380,.05,'square',.03);setTimeout(()=>tone(520,.05,'square',.03),160)},ex:()=>boom(.6,.25),rk:()=>{tone(180,.3,'sawtooth',.04,70);boom(.25,.08)},call:()=>{tone(520,.1);setTimeout(()=>tone(780,.1),100);setTimeout(()=>tone(1040,.2),200)}};

// music: an original, driving chiptune war march. A and B sections, pumping octave bass, brass stabs,
// hats, crashes and a 16th-note arp; faster and heavier while a boss is up
let mg=null,mus=null,musOn=true;
function ensureMG(){if(!ac)return false;if(!mg){mg=ac.createGain();mg.gain.value=.16;const c=ac.createDynamicsCompressor();mg.connect(c);c.connect(ac.destination)}return true}try{musOn=localStorage.getItem('bugrun-music')!=='off'}catch(e){}
const NF=n=>440*2**((n-69)/12),NN={C:0,'C#':1,D:2,Eb:3,E:4,F:5,'F#':6,G:7,Ab:8,A:9,Bb:10,B:11};
const mi=s=>{const m=s.match(/^([A-G][#b]?)(\d)$/);return 12*(+m[2]+1)+NN[m[1]]};
function seq(l){const a=[];let i=0;l.forEach(s=>{const[n,d]=s.split(' ');if(n!=='-')a[i]={n:mi(n),l:+d};i+=+d});return a}
const MA=seq(['D4 4','A4 4','A4 2','G4 2','F4 2','E4 2','F4 6','G4 2','A4 8','Bb4 4','A4 4','G4 2','F4 2','G4 4','A4 12','- 4','D5 4','C5 4','Bb4 2','A4 2','G4 4','F4 4','G4 2','A4 2','Bb4 8','A4 4','G4 2','F4 2','E4 4','C#4 4','D4 12','- 4']);
const MB=seq(['F4 2','A4 2','D5 4','C5 2','Bb4 2','A4 4','G4 2','Bb4 2','D5 4','E5 4','F5 4','E5 4','D5 2','C5 2','D5 4','A4 4','Bb4 4','C5 4','D5 8','F5 4','E5 4','D5 2','C5 2','Bb4 4','A4 4','G4 2','A4 2','Bb4 4','C5 4','D5 3','C5 1','Bb4 2','A4 2','G4 4','E4 4','D4 4','A4 4','D5 8']);
const CH={D:[62,65,69],F:[65,69,72],G:[67,70,74],A:[69,73,76],Bb:[70,74,77]};
const PROG=['D','F','G','A','Bb','G','A','D','D','G','A','Bb','Bb','G','A','D'];
function nbuf(){if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}return nb}
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function osc(ty,f,t,d,v,fc){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);let n=o;if(fc){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(fc,t);o.connect(fl);n=fl}n.connect(g);g.connect(mg);env(g,t,.012,v,d);o.start(t);o.stop(t+d+.05)}
function kick(t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.22);o.connect(g);g.connect(mg);env(g,t,.003,.55,.28);o.start(t);o.stop(t+.32)}
function noiz(t,v,d,hp){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf();f.type='highpass';f.frequency.value=hp;s.connect(f);f.connect(g);g.connect(mg);env(g,t,.002,v,d);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const snare=(t,v)=>{noiz(t,v,.13,1500);osc('triangle',190,t,.06,v*.5)},hat=(t,v,open)=>noiz(t,v,open?.16:.035,7000),crash=t=>noiz(t,.13,1.3,3500);
function step(i,t,sb,boss){const bar=i>>4,s=i&15,sec=bar>>3,ch=CH[PROG[bar]],r=ch[0]-24;
 if(s%4===0||(boss&&s%4===2)||(s===14&&bar%2))kick(t);
 if(s===4||s===12)snare(t,.28);else if((bar%4===3&&s>=8)||(boss&&(s===7||s===15))||(sec&&s===15))snare(t,.1);
 if(s%2===0)hat(t,s%4===2?.07:.035,sec&&s%8===6);
 if(s===0&&bar%8===0)crash(t);
 if(s%2===0){const n=r+(s%4===2?12:0);osc('sawtooth',NF(n),t,sb*1.7,.08,700);osc('triangle',NF(n),t,sb*1.7,.15)}
 if(s===0||s===6||(sec&&s===10)){const d=sb*(s===0?6:2.5);ch.forEach(n=>{osc('sawtooth',NF(n-12),t,d,.026,1500);osc('sawtooth',NF(n-12)*1.007,t,d,.02,1300)})}
 if(sec||boss)osc('square',NF(ch[[0,1,2,1][s%4]]+12),t,sb*.8,.016,3200);
 const m=(sec?MB:MA)[i&127];if(m){const d=m.l*sb*.92,f=NF(m.n+(boss&&sec?12:0));osc('sawtooth',f,t,d,.06,2400);osc('sawtooth',f*1.006,t,d,.045,1900);osc('square',f/2,t,d,.02,1000);if(sec)osc('sawtooth',NF(m.n-12),t,d,.028,1300)}}

// cheerful patriotic march for normal play (original tune): oom-pah brass, snare march, whistled counter-line
const JA=seq(['F4 2','Bb4 2','D5 4','C5 2','Bb4 2','C5 4','D5 2','Eb5 2','F5 6','D5 2','Bb4 4','C5 4','A4 2','F4 2','G4 2','A4 2','Bb4 4','C5 12','- 4','F4 2','Bb4 2','D5 4','C5 2','Bb4 2','C5 4','D5 2','Eb5 2','F5 4','G5 4','F5 4','Eb5 2','D5 2','C5 4','F4 2','A4 2','C5 4','Bb4 12','- 4']);
const JB=seq(['D5 4','D5 2','C5 2','Bb4 4','F4 4','G4 2','A4 2','Bb4 2','C5 2','D5 8','Eb5 4','Eb5 2','D5 2','C5 4','A4 4','Bb4 2','C5 2','D5 2','Eb5 2','F5 8','G5 4','F5 2','Eb5 2','D5 4','Bb4 4','C5 2','D5 2','Eb5 2','C5 2','A4 8','Bb4 4','D5 4','F5 4','A4 4','Bb4 12','- 4']);
const JC={Bb:[70,74,77],Eb:[67,70,75],F:[65,69,72]},JP=['Bb','Bb','F','F','Bb','Eb','F','Bb','Bb','Eb','Eb','Bb','Eb','F','Bb','Bb'];
function whistle(f,t,d){const o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);l.frequency.value=6;lg.gain.value=f*.012;l.connect(lg);lg.connect(o.frequency);o.connect(g);g.connect(mg);env(g,t,.04,.07,d);o.start(t);l.start(t);o.stop(t+d+.05);l.stop(t+d+.05)}
function stepJ(i,t,sb){const bar=i>>4,s=i&15,sec=bar>>3,ch=JC[JP[bar]],r=ch[0]-24;
 if(s===0||s===8)kick(t);
 if(s===4||s===12)snare(t,.22);else if(s===14||s===15||(bar%4===3&&s>=8&&s%2===0))snare(t,.08);
 if(s%4===2)hat(t,.04,false);
 if(s===0&&bar%8===0)crash(t);
 if(s===0||s===8)osc('triangle',NF(r+(s===8?7:0)),t,sb*3,.2);
 if(s===4||s===12)ch.forEach(n=>{osc('sawtooth',NF(n-12),t,sb*1.4,.03,1800);osc('square',NF(n-12),t,sb*1.4,.012,1400)});
 const m=(sec?JB:JA)[i&127];if(m){const d=m.l*sb*.88,f=NF(m.n);osc('sawtooth',f,t,d,.055,2600);osc('sawtooth',f*1.005,t,d,.04,2100);osc('square',f/2,t,d,.016,1100);if(sec)whistle(f*2,t,d)}}
// the soundtrack: music.m4a next to the page if it's there, otherwise the built-in chiptune
// soundtrack: one of the Suno tracks at random for each new game; the chiptune only if none will load
const TRKS=['music.m4a','music2.m4a','music3.m4a'];let trkI=-1,trkSt='load',trkT=0;
const TRK=new Audio();TRK.loop=true;TRK.preload='auto';TRK.volume=.2;
TRK.addEventListener('canplay',()=>{trkSt='ok'});TRK.addEventListener('error',()=>{trkSt='err'});
function pickTrack(){let i;do{i=Math.floor(Math.random()*TRKS.length)}while(TRKS.length>1&&i===trkI);trkI=i;trkSt='load';trkT=performance.now();TRK.src=TRKS[i]}
pickTrack();let trkUnl=false;
function trkUnlock(){if(trkUnl||trkSt==='err')return;trkUnl=true;TRK.muted=true;TRK.play().then(()=>{if(!(mus&&mus.trk))TRK.pause();TRK.muted=false}).catch(()=>{trkUnl=false;TRK.muted=false})}
function musStart(){if(!musOn||mus)return;if(trkSt==='ok'){mus={trk:1};TRK.play().catch(()=>{mus=null});return}
 if(trkSt==='load'&&performance.now()-trkT<20000)return;if(!ac)return;ensureMG();mus={i:0,next:ac.currentTime+.08,boss:false}}
function musStop(){if(mus&&mus.trk)TRK.pause();mus=null}
function musRewind(){if(mus)musStop();pickTrack()}
setInterval(()=>{if(!mus||mus.trk||!ac)return;const sb=60/(mus.boss?170:132)/4;while(mus.next<ac.currentTime+.15){mus.boss?step(mus.i,mus.next,sb,true):stepJ(mus.i,mus.next,sb);mus.i=(mus.i+1)%256;mus.next+=sb}},25);
function sadJingle(){if(!ac||!musOn)return;if(!ensureMG())return;const t=ac.currentTime+.05;[['A4',0],['F4',.3],['D4',.6],['C#4',.9],['D4',1.3]].forEach(([n,o],k)=>osc('sawtooth',NF(mi(n)),t+o,k===4?1:.28,.06,1500));kick(t+1.3)}
const bm=document.getElementById('bm');const mlab=()=>bm.textContent='Music: '+(musOn?'on':'off');mlab();
function toggleMusic(){musOn=!musOn;try{localStorage.setItem('bugrun-music',musOn?'on':'off')}catch(e){}if(!musOn)musStop();mlab()}
bm.addEventListener('click',()=>{au();toggleMusic()});

// full screen: real full screen where the browser allows it, and a full-window layout always
let realFS=false;const bs=document.getElementById('bs');
const fsel=()=>document.fullscreenElement||document.webkitFullscreenElement;
function fsLab(){bs.textContent=document.body.classList.contains('fs')?'Exit full':'Full screen'}
async function enterFS(){document.body.classList.add('fs');fsLab();const el=document.documentElement;
 try{if(el.requestFullscreen)await el.requestFullscreen({navigationUI:'hide'});else if(el.webkitRequestFullscreen)el.webkitRequestFullscreen();realFS=!!fsel()}catch(e){realFS=false}
 try{if(realFS&&screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape')}catch(e){}}
function exitFS(){document.body.classList.remove('fs');fsLab();try{if(fsel())(document.exitFullscreen||document.webkitExitFullscreen).call(document)}catch(e){}realFS=false}
const onFsChange=()=>{if(realFS&&!fsel()){realFS=false;document.body.classList.remove('fs');fsLab()}};
document.addEventListener('fullscreenchange',onFsChange);document.addEventListener('webkitfullscreenchange',onFsChange);
bs.addEventListener('click',()=>{document.body.classList.contains('fs')?exitFS():enterFS()});


function fanfare(){if(!ac||!musOn)return;if(!ensureMG())return;const t=ac.currentTime+.05;[['F4',0,.15],['Bb4',.15,.15],['D5',.3,.15],['F5',.45,.5],['D5',1,.15],['F5',1.15,1]].forEach(([n,o,d])=>{osc('sawtooth',NF(mi(n)),t+o,d,.07,2600);osc('square',NF(mi(n)-12),t+o,d,.03,1200)});[0,.45,1.15].forEach(o=>{kick(t+o);crash(t+o)})}
