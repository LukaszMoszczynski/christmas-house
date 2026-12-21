const ink = document.getElementById('ink');
const ctx = ink.getContext('2d',{willReadFrequently:true});
const words = [...document.querySelectorAll('#writing div')];
const rows = [109,147,178,211,243,302,333,363,404,438];
let total=400;
const layout=words.map((el,i)=>{
 const text=el.textContent, delay=total, speed=i===9?82:56;
 total+=text.length*speed+190;
 return {text,delay,speed};
});
// Reveal only the new strip of each line. Keep finished lines on the canvas.
let previous=-Infinity;
function drawInk(ms){
 const from=ms<previous||ms<0||ms>=total?-Infinity:previous;
 previous=ms;
 const c=ctx;
 c.setTransform(2,0,0,2,-900,-48);
 if(from===-Infinity)c.clearRect(0,0,960,540);
 c.save();c.translate(654.8,270);c.rotate(1.3*Math.PI/180);
 if(from<30){
 c.clearRect(-186,-12,372,24);
 c.globalAlpha=Math.max(0,Math.min(1,(ms+320)/350));
 const fold=c.createLinearGradient(0,-11,0,10);
 for(const [x,a] of [[0,'#49230400'],[.46,'#59331a1d'],[.515,'#38130442'],[.53,'#ffe9ba69'],[1,'#ffdea600']])fold.addColorStop(x,a);
 c.fillStyle=fold;c.fillRect(-184,-11,368,21);
 c.globalAlpha=1;
 }
 layout.forEach(({text,delay,speed},i)=>{
  if(ms<delay||from>=delay+speed*text.length)return;
  c.save();
  c.translate(0,rows[i]-270);
  c.font=(i===9?620:500)+' '+(i===0||i===8?34:27)+'px List';
  c.fillStyle=i===0||i===8?'#781023':i===9?'#5c2316':'#301b14';
  const w=c.measureText(text).width;
  c.scale(Math.min(1,317/w),1);
  function edge(time){
   const pos=(time-delay)/speed,j=Math.floor(pos),frac=pos-j;
   if(j<0)return -w/2-16;
   if(j>=text.length)return w/2+16;
   const x=c.measureText(text.slice(0,j)).width,dx=c.measureText(text.slice(0,j+1)).width-x;
   return -w/2+x+dx*(frac-.065*Math.sin(frac*2*Math.PI));
  }
  const left=edge(from),right=edge(ms);
  c.beginPath();c.moveTo(left+5,-46);c.lineTo(right+5,-46);c.lineTo(right-1,15);c.lineTo(left-1,15);c.clip();
  c.fillText(text,-w/2,0);c.restore();
 });
 c.restore();
}
document.fonts.load('500 27px List');
document.fonts.load('620 27px List');

