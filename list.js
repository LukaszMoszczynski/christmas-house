const $=id=>document.getElementById(id);
const v=$('film'),a=$('song'),card=$('card'),intro=$('envelope'),nav=$('actions');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let state='intro',quietTimer,muted=false,sequence=0;

const touchControls=matchMedia('(hover:none), (pointer:coarse), (max-width:540px), (max-height:500px)');
touchControls.addEventListener('change',controls);
function controls(){
 clearTimeout(quietTimer);nav.classList.remove('quiet');
 if(!touchControls.matches&&state==='playing')quietTimer=setTimeout(()=>nav.classList.add('quiet'),3100);
}

const flight=$('flight'),fire=$('fire'),spark=$('spark');
let request;
function audioLabel(){
 for(const id of ['music','sound']){
  const label=muted?'Włącz dźwięk':'Wycisz';
  $(id).title=$(id).ariaLabel=label;
  $(id).classList.toggle('alternate',muted);
 }
}
function toggle(){
 muted=!muted;
 fireLevel();a.muted=flight.muted=muted;
 if(!muted && state!=='paused'){
  if(writing&&flight.paused&&!flight.ended)flight.play().catch(()=>{});
  if(!a.ended && a.paused)a.play().catch(()=>{});
  if(spark.paused)spark.play().catch(()=>{});if(fire.paused)fire.play().catch(()=>{});
 }
 audioLabel();
}
// Keep the effects on the film clock even when the viewer skips to the gift.
let writing=false;
function fireLevel(){
 const t=a.ended?1:Math.min(1,Math.max(0,(a.currentTime-49.5)/5));
 fire.volume=t*t*(3-2*t);
 fire.muted=muted||t===0;
 const glint=state==='end'?(writing?Math.min(1,Math.max(0,(flight.currentTime-25)/1.8)):1):0;
 spark.volume=a.ended?1:glint;
 spark.muted=muted||(!a.ended&&glint===0);
}
a.ontimeupdate=fireLevel;
a.onended=()=>{fireLevel();if(!muted&&spark.paused)spark.play().catch(()=>{})};
flight.addEventListener('timeupdate',()=>{
 if(state==='end')fireLevel();
});
const glow=$('glimmer');
// Start the decoder beneath the last few frames, before swapping layers.
let primeFrame=0;
function primeLoop(){
 if(state!=='playing'||v.paused||v.currentTime<21||v.ended)return;
 glow.hidden=false;
 if(v.currentTime>=v.duration-.125){
  if(glow.paused)glow.play().catch(()=>{});
 }else if(!primeFrame){
  primeFrame=requestAnimationFrame(()=>{primeFrame=0;primeLoop()});
 }
}
v.addEventListener('timeupdate',primeLoop);
v.addEventListener('playing',primeLoop);
function arrive(){
 ++sequence;state='end';v.pause();
 glow.hidden=false;
 const run=sequence;
 glow.play().catch(()=>{if(run===sequence)glow.hidden=true});nav.hidden=true;
 $('screen').classList.remove('scope');
 $('screen').classList.add('reading');
 $('credits').hidden=true;letter();
}
function start(){
 if(state==='playing'||state==='opening')return;
 writing=false;
 clearTimeout(hide);card.classList.remove('awake','signed');
 glow.hidden=true;glow.pause();glow.currentTime=0;void intro.offsetWidth;
 cancelAnimationFrame(request);drawInk(-1000);card.hidden=true;$('screen').classList.remove('reading');
 const initial=state==='intro',id=++sequence;
 $('screen').hidden=false;
 state='opening';intro.classList.add('opening');
 $('error').hidden=true;
 $('credits').hidden=true;
 nav.hidden=$('skip').hidden=$('pause').hidden=false;
 $('pause').disabled=true;pauseLabel(false);
 v.currentTime=0;v.dispatchEvent(new Event('portraitreset'));v.muted=true;a.currentTime=0;a.muted=muted;
 spark.muted=true;spark.currentTime=0;spark.play().catch(()=>{});flight.muted=muted;flight.currentTime=0;flight.play().catch(()=>{});fire.volume=0;fire.currentTime=0;fire.muted=true;fire.play().catch(()=>{});a.play().catch(()=>{muted=true;audioLabel()});audioLabel();
 const reveal=()=>{
  if(sequence!==id)return;
  intro.hidden=true;
  $('screen').classList.add('scope');
 };
 if(initial&&!reduced){
  const movements=[...intro.querySelectorAll('.panel')].flatMap(el=>el.getAnimations());
  Promise.allSettled(movements.map(m=>m.finished)).then(reveal);
 }else reveal();
 setTimeout(()=>{
  if(id!==sequence)return;
  state='playing';$('pause').disabled=false;
  v.play().catch(()=>{if(state!=='playing')return;$('error').textContent='Nie udało się odtworzyć filmu. Możesz przejść do prezentu.';$('error').hidden=false});
  controls()
 },initial&&!reduced?925:0);

}
function pauseLabel(paused){
 const el=$('pause');
 el.title=el.ariaLabel=paused?'Wznów':'Pauza';
 el.classList.toggle('alternate',paused);
}
function pause(){
 if(state==='playing'){state='paused';a.pause();flight.pause();fire.pause();spark.pause();glow.pause();v.pause();pauseLabel(true)}
 else if(state==='paused'){state='playing';v.play();spark.play().catch(()=>{});fire.play().catch(()=>{});if(!a.ended)a.play().catch(()=>{});pauseLabel(false)}
 controls()
}
v.ontimeupdate=()=>{if(v.currentTime>18.4)$('screen').classList.remove('scope')};
v.onended=arrive;
v.onerror=()=>{ $('error').textContent='Nie udało się wczytać filmu. Otwórz kartkę z życzeniami.';$('error').hidden=false; };
$('error').onclick=()=>{$('error').hidden=true;arrive()};v.onclick=pause;

$('skip').onclick=()=>{
 if(!Number.isFinite(v.duration)||state==='opening')return;
 if(state==='paused')pause();
 v.currentTime=Math.max(v.currentTime,20.5);
 if(a.paused&&!a.ended)a.play().catch(()=>{});
};
$('pause').onclick=pause;
$('replay').onclick=intro.onclick=start;
$('music').onclick=$('sound').onclick=toggle;
$('credits').onclick=()=>$('about').showModal();
document.addEventListener('pointermove',controls);
document.addEventListener('pointerdown',controls);
document.addEventListener('keydown',e=>{controls();if(e.code==='Space'&&e.target===document.body){e.preventDefault();pause()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='playing')pause()});

function finish(){
 flight.pause();writing=false;
 fireLevel();
 cancelAnimationFrame(request);drawInk(total);card.classList.add('signed');
}
function letter(){
 card.hidden=false;card.classList.remove('signed');audioLabel();
 if(reduced){finish();return}
 writing=true;
 if(!muted&&spark.paused)spark.play().catch(()=>{});
 if(Math.abs(flight.currentTime-24.5)>.045)flight.currentTime=24.5;if(flight.paused)flight.play().catch(()=>{});const zero=performance.now();let last=0;
 function step(now){
  if(now-zero>=total){finish();return}
  if(now-last>32){drawInk(now-zero);last=now}request=requestAnimationFrame(step);
 }
 request=requestAnimationFrame(step)
}
card.onclick=e=>{if(e.target===card)finish()};
card.addEventListener('pointermove',wake);
card.addEventListener('pointerdown',wake);
let hide;
function wake(){
 if(touchControls.matches)return;
 clearTimeout(hide);card.classList.add('awake');
 hide=setTimeout(()=>card.classList.remove('awake'),2400);
}


// A faint warm response in the halo, timed to the quiet glass notes in the fire track.
const note=document.createElement('div');note.id='magicNote';$('screen').insertBefore(note,$('ink'));
let lastNote=-1;
spark.addEventListener('timeupdate',()=>{
 const t=spark.currentTime;
 if(state!=='end'||spark.muted||reduced){lastNote=-1;return}
 for(const beat of [1.05,3.55,12.35,14.85,23.55,26.05,34.95,37.45,46.25,48.75]){
  if(t>=beat&&t<beat+.31&&beat!==lastNote){
   lastNote=beat;note.animate([{opacity:0},{opacity:.64,offset:.21},{opacity:0}],{duration:1640,easing:'ease-out'});break
  }
 }
});

function matchFlight(){
 if(state!=='playing'||v.paused||v.ended)return;
 if(!flight.seeking&&Math.abs(flight.currentTime-v.currentTime)>.12)flight.currentTime=v.currentTime;
 if(flight.paused)flight.play().catch(()=>{});
}
v.addEventListener('playing',matchFlight);
v.addEventListener('seeked',matchFlight);
v.addEventListener('timeupdate',matchFlight);
v.addEventListener('waiting',()=>{if(!v.ended)flight.pause()});


// Horizontal subject position in the original shot, in seconds.
(()=>{
 const mode=matchMedia('(orientation:portrait)'),screen=$('screen'),stage=$('stage');
 const track=[
 [0,.5],[6,.5],[8.2,.497],[9.2,.508],[10,.528],[10.9,.54],
 [11.6,.51],[12.35,.49],[13.2,.553],[13.75,.56],[14.5,.457],
 [15.25,.437],[16,.512],[16.65,.605],[17.45,.654],[18,.619],
 [18.5,.395],[18.75,.388],[19,.43],[19.63,.346],[20.15,.377],[20.62,.438],
 [21,.49],[21.5,.533],[22,.599],[22.5,.658],[23,.699],
 [23.33,.704],[24,.684],[24.46,.682]
 ];
 function center(t){
  let j=0;
  while(j+1<track.length&&track[j+1][0]<=t)j++;
  if(j===track.length-1)return track[j][1];
  const [a,x]=track[j],[b,y]=track[j+1],u=(t-a)/(b-a);
  function slope(i){
   if(i===0||i===track.length-1)return 0;
   const [l,p]=track[i-1],[m,q]=track[i],[r,s]=track[i+1];
   const f=(q-p)/(m-l),g=(s-q)/(r-m);
   return f*g>0?2*f*g/(f+g):0;
  }
  return x+(y-x)*u*u*(3-2*u)+(b-a)*u*(1-u)*((1-u)*slope(j)-u*slope(j+1));
 }
 const ease=(t,a,b)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)};
 let fill=1,raf=0;
 function frame(){
  if(!mode.matches)return;
  const t=state==='end'?24.5:v.currentTime;
  const gift=Math.min(fill,2.52),open=Math.min(fill,2.065),read=Math.min(fill,2.25);
  const zoom=fill+(gift-fill)*ease(t,18.55,20.72)+(open-gift)*ease(t,21.21,23.08)+(read-open)*ease(t,23.54,24.5);
  const x=Math.min(1-.5/zoom,Math.max(.5/zoom,center(t)));
  screen.style.setProperty('--fit',String(zoom/fill));
  screen.style.setProperty('--pan',((.5-x)*100)+'%');
 }
 function tick(){
  raf=0;frame();
  if(mode.matches&&!v.paused&&!v.ended)raf=requestAnimationFrame(tick);
 }
 function refresh(){
  cancelAnimationFrame(raf);
  fill=stage.clientHeight*16/(9*stage.clientWidth);
  tick();
 }
 for(const evt of ['portraitreset','playing','pause','seeked','ended','loadedmetadata'])v.addEventListener(evt,refresh);
 window.addEventListener('resize',refresh);
 new ResizeObserver(refresh).observe(stage);
 mode.addEventListener('change',refresh);
 refresh();
})();

