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
 selectFilm(true);v.currentTime=0;v.muted=true;a.currentTime=0;a.muted=muted;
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
  v.play().catch(()=>{if(state!=='playing'||switching)return;$('error').textContent='Nie udało się odtworzyć filmu. Możesz przejść do prezentu.';$('error').hidden=false});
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
const note=document.createElement('div');note.id='magicNote';$('finale').insertBefore(note,$('ink'));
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



// Use one encoded camera move per orientation. Load the other cut only on rotation.
const vertical=matchMedia('(orientation:portrait)');
let switching=false,seekTime=0;
function selectFilm(restart=false){
 const src=vertical.matches?'pion.mp4?v=trim3':'film.mp4?fps=60&v=trim3';
 if(restart){seekTime=0;switching=false}
 if(v.getAttribute('src')===src)return;
 if(!switching)seekTime=restart?0:v.currentTime;
 switching=seekTime>0;
 if(switching&&state==='playing'){
  a.pause();spark.pause();fire.pause();flight.pause();
 }
 v.src=src;
}
v.addEventListener('loadedmetadata',()=>{
 if(!switching)return;
 v.currentTime=Math.min(seekTime,v.duration-.02);
});
v.addEventListener('seeked',()=>{
 if(!switching)return;
 switching=false;
 if(state!=='playing')return;
 v.play().catch(()=>{});
 if(!a.ended)a.play().catch(()=>{});
 spark.play().catch(()=>{});fire.play().catch(()=>{});
});
vertical.addEventListener('change',()=>{
 if(state!=='end')selectFilm();
});
selectFilm(true);
