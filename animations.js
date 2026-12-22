/* جسيمات متوهجة + بارالاكس خفيف للأسد — بيقف مع تقليل الحركة أو لما الهيرو مش ظاهر */
(function(){
"use strict";
var reduced=window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if(reduced)return;
var hero=document.querySelector(".hero"),stage=document.querySelector(".lionStage");
if(!hero)return;

/* بارالاكس: الأسد بيتحرك عكس المؤشر/اللمس بحركة صغيرة */
if(stage&&window.matchMedia("(hover:hover)").matches){
 var raf=0;
 hero.addEventListener("pointermove",function(e){
  if(raf)return;
  raf=requestAnimationFrame(function(){
   raf=0;
   var r=hero.getBoundingClientRect();
   var x=((e.clientX-r.left)/r.width-.5)*-14;
   var y=((e.clientY-r.top)/r.height-.5)*-10;
   stage.style.setProperty("--px",x.toFixed(1)+"px");
   stage.style.setProperty("--py",y.toFixed(1)+"px");
  });
 },{passive:true});
 hero.addEventListener("pointerleave",function(){
  stage.style.setProperty("--px","0px");stage.style.setProperty("--py","0px");
 });
}

/* جسيمات ذهبية طالعة لفوق بتوهج — عدد قليل وcanvas واحد */
var canvas=document.createElement("canvas");
canvas.className="heroGlowCanvas";canvas.setAttribute("aria-hidden","true");
hero.insertBefore(canvas,hero.firstChild);
var ctx=canvas.getContext("2d");if(!ctx)return;
var W=0,H=0,parts=[],running=false,visible=true,last=0;
var COUNT=window.innerWidth<560?16:26;
function resize(){
 var r=hero.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,1.5);
 W=r.width;H=r.height;canvas.width=W*d;canvas.height=H*d;ctx.setTransform(d,0,0,d,0,0);
}
function spawn(p,anywhere){
 p.x=Math.random()*W;p.y=anywhere?Math.random()*H:H+8;
 p.r=.9+Math.random()*2.1;p.s=.22+Math.random()*.55;p.drift=(Math.random()-.5)*.35;
 p.phase=Math.random()*Math.PI*2;return p;
}
function frame(t){
 if(!running)return;
 var dt=Math.min(32,t-last||16);last=t;
 ctx.clearRect(0,0,W,H);
 for(var i=0;i<parts.length;i++){
  var p=parts[i];
  p.y-=p.s*dt/16;p.x+=p.drift+Math.sin(t/900+p.phase)*.18;
  if(p.y<-10)spawn(p,false);
  var tw=.45+.55*Math.abs(Math.sin(t/700+p.phase));
  var g=ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,p.r*4);
  g.addColorStop(0,"rgba(255,220,130,"+(.85*tw)+")");
  g.addColorStop(.4,"rgba(255,170,60,"+(.35*tw)+")");
  g.addColorStop(1,"rgba(255,140,40,0)");
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,p.r*4,0,6.2832);ctx.fill();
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
