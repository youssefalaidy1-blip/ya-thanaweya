/* هيرو الأسد v33: بارالاكس/ميلان بالماوس واللمس + جمر متوهج — بيقف مع تقليل الحركة أو لما الهيرو مش ظاهر */
(function(){
"use strict";
var hero=document.querySelector(".hero");
if(!hero)return;
var cue=hero.querySelector(".scrollCue");
if(cue)cue.addEventListener("click",function(){
 var next=document.querySelector(".programmingBtn");
 if(next)next.scrollIntoView({behavior:"smooth",block:"start"});
});
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduced)return;

/* ميلان وبارالاكس ناعم بمتابعة المؤشر/الصباع */
var tx=0,ty=0,cx=0,cy=0,tiltRaf=0,tiltOn=false;
function tiltFrame(){
 cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;
 hero.style.setProperty("--px",(cx*-22).toFixed(1)+"px");
 hero.style.setProperty("--py",(cy*-16).toFixed(1)+"px");
 hero.style.setProperty("--ry",(cx*5).toFixed(2)+"deg");
 hero.style.setProperty("--rx",(cy*-4).toFixed(2)+"deg");
 if(Math.abs(tx-cx)>.001||Math.abs(ty-cy)>.001){tiltRaf=requestAnimationFrame(tiltFrame)}
 else tiltOn=false;
}
function kick(){if(!tiltOn){tiltOn=true;tiltRaf=requestAnimationFrame(tiltFrame)}}
hero.addEventListener("pointermove",function(e){
 var r=hero.getBoundingClientRect();
 tx=((e.clientX-r.left)/r.width-.5)*2;
 ty=((e.clientY-r.top)/r.height-.5)*2;
 kick();
},{passive:true});
hero.addEventListener("pointerleave",function(){tx=0;ty=0;kick()});

/* جمر دهبي طالع لفوق */
var canvas=document.createElement("canvas");
canvas.className="heroGlowCanvas";canvas.setAttribute("aria-hidden","true");
hero.appendChild(canvas);
var ctx=canvas.getContext("2d");if(!ctx)return;
var W=0,H=0,parts=[],running=false,visible=true,last=0;
var COUNT=window.innerWidth<560?34:56;
function resize(){
 var r=hero.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);
 W=r.width;H=r.height;canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);
}
function spawn(p,anywhere){
 p.x=Math.random()*W;p.y=anywhere?Math.random()*H:H+10;
 p.r=.8+Math.random()*2.4;p.s=.3+Math.random()*.8;p.drift=(Math.random()-.5)*.45;
 p.phase=Math.random()*Math.PI*2;return p;
}
function frame(t){
 if(!running)return;
 var dt=Math.min(32,t-last||16);last=t;
 ctx.clearRect(0,0,W,H);
 for(var i=0;i<parts.length;i++){
  var p=parts[i];
  p.y-=p.s*dt/16;p.x+=p.drift+Math.sin(t/800+p.phase)*.25;
  if(p.y<-12)spawn(p,false);
  var tw=.4+.6*Math.abs(Math.sin(t/650+p.phase));
  var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4.5);
  g.addColorStop(0,"rgba(255,226,150,"+(.9*tw)+")");
  g.addColorStop(.35,"rgba(255,170,60,"+(.4*tw)+")");
  g.addColorStop(1,"rgba(255,130,30,0)");
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*4.5,0,6.2832);ctx.fill();
 }
 requestAnimationFrame(frame);
}
function setRunning(on){
 if(on&&!running){running=true;last=0;requestAnimationFrame(frame)}
 else if(!on){running=false;ctx.clearRect(0,0,W,H)}
}
resize();
for(var i=0;i<COUNT;i++)parts.push(spawn({},true));
window.addEventListener("resize",resize,{passive:true});
if("IntersectionObserver" in window){
 new IntersectionObserver(function(es){visible=es[0].isIntersecting;setRunning(visible&&!document.hidden)}).observe(hero);
}else setRunning(true);
document.addEventListener("visibilitychange",function(){setRunning(visible&&!document.hidden)});
})();
