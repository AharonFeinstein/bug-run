// Sound effects (WebAudio), the m4a soundtrack, the win / game-over jingles, and the full-screen toggle.
// Part of Bug Run: plain classic script sharing globals with the other js/ files; load order is set in index.html.
// audio
let ac=null,nb=null;
function au(){try{if(!ac)ac=new(window.AudioContext||window.webkitAudioContext)();if(ac.state==='suspended')ac.resume()}catch(e){ac=null}}
function tone(f,d,t='square',v=.04,f2){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),n=ac.currentTime;o.type=t;o.frequency.setValueAtTime(f,n);if(f2)o.frequency.exponentialRampToValueAtTime(f2,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);o.connect(g);g.connect(ac.destination);o.start(n);o.stop(n+d+.02)}
function boom(d,v){if(!ac)return;if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),n=ac.currentTime;s.buffer=nb;f.type='lowpass';f.frequency.setValueAtTime(1400,n);f.frequency.exponentialRampToValueAtTime(60,n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.0001,n+d);s.connect(f);f.connect(g);g.connect(ac.destination);s.start(n);s.stop(n+d)}
const SFX={shoot:()=>tone(560,.06,'square',.03,200),mg:()=>tone(760,.04,'square',.022,260),jump:()=>tone(280,.12,'square',.03,560),hit:()=>tone(200,.06,'sawtooth',.03,80),splat:()=>{tone(140,.12,'triangle',.09,40);boom(.12,.06)},hurt:()=>tone(240,.35,'sawtooth',.06,50),pick:()=>{tone(660,.08);setTimeout(()=>tone(990,.14),80)},beep:()=>tone(900,.05,'square',.03),bad:()=>tone(110,.22,'square',.05),reload:()=>{tone(380,.05,'square',.03);setTimeout(()=>tone(520,.05,'square',.03),160)},ex:()=>boom(.6,.25),rk:()=>{tone(180,.3,'sawtooth',.04,70);boom(.25,.08)},call:()=>{tone(520,.1);setTimeout(()=>tone(780,.1),100);setTimeout(()=>tone(1040,.2),200)}};

// music: one of the soundtrack m4a files, picked at random. Nothing plays until the track has fully loaded (no fallback).
// Its download starts a few seconds after the page loads or on the first tap, so it doesn't slow the start-up.
// The helpers below are for the short win / game-over jingles.
let mg=null,mus=null,musOn=true;
function ensureMG(){if(!ac)return false;if(!mg){mg=ac.createGain();mg.gain.value=.16;const c=ac.createDynamicsCompressor();mg.connect(c);c.connect(ac.destination)}return true}try{musOn=localStorage.getItem('bugrun-music')!=='off'}catch(e){}
const NF=n=>440*2**((n-69)/12),NN={C:0,'C#':1,D:2,Eb:3,E:4,F:5,'F#':6,G:7,Ab:8,A:9,Bb:10,B:11};
const mi=s=>{const m=s.match(/^([A-G][#b]?)(\d)$/);return 12*(+m[2]+1)+NN[m[1]]};
function nbuf(){if(!nb){nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=nb.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}return nb}
function env(g,t,a,v,d){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+d)}
function osc(ty,f,t,d,v,fc){const o=ac.createOscillator(),g=ac.createGain();o.type=ty;o.frequency.setValueAtTime(f,t);let n=o;if(fc){const fl=ac.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(fc,t);o.connect(fl);n=fl}n.connect(g);g.connect(mg);env(g,t,.012,v,d);o.start(t);o.stop(t+d+.05)}
function kick(t){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(40,t+.22);o.connect(g);g.connect(mg);env(g,t,.003,.55,.28);o.start(t);o.stop(t+.32)}
function noiz(t,v,d,hp){const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nbuf();f.type='highpass';f.frequency.value=hp;s.connect(f);f.connect(g);g.connect(mg);env(g,t,.002,v,d);s.start(t,Math.random()*.5);s.stop(t+d+.02)}
const crash=t=>noiz(t,.13,1.3,3500);
const TRKS=['music.m4a','music2.m4a','music3.m4a'];let trkI=-1,trkSt='none',trkUsed=false;
const TRK=new Audio();TRK.loop=true;TRK.preload='auto';TRK.volume=.2;
TRK.addEventListener('canplaythrough',()=>{if(trkSt==='load')trkSt='ok'});TRK.addEventListener('error',()=>{if(TRK.src)trkSt='err'});
// the whole file is fetched first (so the service worker can keep it for next time), then played from memory;
// where fetch can't reach it (the page opened from a file) the audio element loads it directly
let trkN=0,trkURL=null;
// (if that track can't be fetched, e.g. offline and not saved yet, the others are tried in turn)
function pickTrack(){let i;do{i=Math.floor(Math.random()*TRKS.length)}while(TRKS.length>1&&i===trkI);trkSt='load';trkUsed=false;const n=++trkN;
 const order=TRKS.map((_,k)=>(i+k)%TRKS.length),get=k=>k>=order.length?Promise.reject():fetch(TRKS[order[k]]).then(r=>{if(!r.ok)throw r.status;return r.blob().then(b=>[order[k],b])}).catch(()=>get(k+1));
 get(0).then(([j,b])=>{if(n!==trkN)return;trkI=j;if(trkURL)URL.revokeObjectURL(trkURL);trkURL=URL.createObjectURL(b);TRK.src=trkURL;TRK.load()})
  .catch(()=>{if(n!==trkN)return;trkI=i;TRK.src=TRKS[i];TRK.load()})}
const trkLoad=()=>{if(trkSt==='none')pickTrack()};addEventListener('load',()=>setTimeout(trkLoad,3000));
let trkUnl=false;
function trkUnlock(){trkLoad();if(trkUnl||trkSt==='err')return;trkUnl=true;TRK.muted=true;TRK.play().then(()=>{if(!mus)TRK.pause();TRK.muted=false}).catch(()=>{trkUnl=false;TRK.muted=false})}
function musStart(){if(!musOn||mus)return;trkLoad();if(trkSt!=='ok')return;mus={trk:1};trkUsed=true;TRK.play().catch(()=>{mus=null})}
function musStop(){if(mus)TRK.pause();mus=null}
// a new game gets a new track, unless the loaded one hasn't been heard yet
function musRewind(){if(mus)musStop();if(trkUsed||trkSt==='err')pickTrack();else if(trkSt==='ok')TRK.currentTime=0}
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
