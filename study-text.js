/* اتجاه النص لوحده: جمل الإنجليزي والفرنساوي تفضل من الشمال لليمين بترتيبها،
   والمسائل الرياضية تروح لتنسيق الرياضيات وتظهر في مربع واضح زي الكتاب.
   من غير الملف ده، كلمات صغيرة زي We وis وto كانت بتتاخد على إنها رموز
   رياضية وتتقطع الجملة وتتلخبط في الصفحة العربي. */
(function(){
 'use strict';
 var MATH_WORDS={sin:1,cos:1,tan:1,log:1,ln:1,lim:1,dx:1,dy:1,kmax:1,emax:1,irms:1,vrms:1,emf:1,ev:1,hz:1,kg:1,nm:1,cm:1,mm:1,km:1};
 var SMALL_WORDS={we:1,he:1,it:1,is:1,am:1,an:1,at:1,by:1,do:1,go:1,if:1,in:1,me:1,my:1,no:1,of:1,on:1,or:1,so:1,to:1,up:1,us:1,le:1,la:1,du:1,de:1,au:1,tu:1,il:1,je:1,ne:1,se:1,ce:1,un:1,et:1,'à':1};
 var WORD="[A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’\\-][A-Za-zÀ-ÖØ-öø-ÿ]+)*(?:\\/[A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’\\-][A-Za-zÀ-ÖØ-öø-ÿ]+)*)*";
 var TOKEN="(?:_{2,}|"+WORD+"|\\d+(?:[.,]\\d+)?(?:st|nd|rd|th)?)";
 var RUN=new RegExp(TOKEN+"[.,;:!?%”\"’)]*(?:[ \\t\\n]+(?:"+TOKEN+"[.,;:!?%”\"’)]*|[.,;:!?%()\"“”'’+\\-–—/]))*","g");

 function escHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function unesc(s){return String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&')}
 function mathHtml(raw){
  if(window.fmtMath)return window.fmtMath(escHtml(raw));
  return escHtml(raw).replace(/\n/g,'<br>');
 }
 function isLatinRun(run,whole){
  var words=run.match(/[A-Za-zÀ-ÖØ-öø-ÿ]+(?:['’\-][A-Za-zÀ-ÖØ-öø-ÿ]+)*/g)||[];
  if(!words.length)return false;
  for(var i=0;i<words.length;i++){
   var w=words[i].toLowerCase();
   if(MATH_WORDS[w])continue;
   if(w.length>=3||SMALL_WORDS[w])return true;
  }
  /* اختيار كامل من كلمة واحدة زي a أو I يفضل نص لغة مش رمز رياضي */
  return whole.trim()===run.trim()&&words.length===1&&/^(a|i)$/i.test(words[0]);
 }
 function latinHtml(run){
  var block=run.indexOf('\n')>=0||run.length>110;
  var cls=block?'latinText latinBlock':'latinText';
  return '<bdi class="'+cls+'" dir="ltr">'+escHtml(run).replace(/\n/g,'<br>')+'</bdi>';
 }
 function fmtPlainInner(text){
  var out='',last=0,m;
  RUN.lastIndex=0;
  while((m=RUN.exec(text))!==null){
   var run=m[0];
   /* علامات الترقيم اللي في آخر المقطع ترجع للنص اللي حواليه،
      إلا نقطة نهاية الجملة الإنجليزية فتفضل معاها */
   var trail='';
   var tm=run.match(/[ \t]+$/);
   if(tm){trail=tm[0];run=run.slice(0,-trail.length)}
   if(!isLatinRun(run,text))continue;
   out+=mathHtml(text.slice(last,m.index));
   out+=latinHtml(run);
   last=m.index+run.length;
   if(trail)last+=trail.length,out+=escHtml(trail);
  }
  out+=mathHtml(text.slice(last));
  return out;
 }

 function fmtPlain(text){
  /* معادلة مكتوبة بالعربي زي «المساحة = ط × نق²» أو «الأصول = الالتزامات + حقوق الملكية»
     تتاخد كلها في مربع واحد بالعربي، بدل ما يبقى المربع حوالين علامة = بس */
  return text.split(/(،|؛|\n)/).map(function(clause){
   if(clause==='،'||clause==='؛'||clause==='\n')return clause==='\n'?'<br>':escHtml(clause);
   var m=clause.match(/^([^:：]{2,40}[:：]\s*)?([ء-ي][^=]{0,60}=.+)$/);
   if(m){
    var eq=m[2].indexOf('='),label=m[2].slice(0,eq);
    if(/^[ء-ي\s]+$/.test(label))
     return (m[1]?fmtPlainInner(m[1]):'')+'<span class="mathBoxAr" dir="rtl">'+fmtPlainInner(m[2])+'</span>';
   }
   return fmtPlainInner(clause);
  }).join('');
 }

 window.fmtStudyText=function(escaped){
  var text=unesc(String(escaped));
  if(text.indexOf('<')>=0){
   return text.split(/(<[^>]+>)/g).map(function(chunk){
    return chunk.charAt(0)==='<'?chunk:fmtPlain(chunk);
   }).join('');
  }
  return fmtPlain(text);
 };
 /* اتجاه السؤال أو الاختيار حسب لغته الغالبة */
 window.studyTextDir=function(raw){
  var s=String(raw||'');
  var latin=(s.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/g)||[]).length;
  var arabic=(s.match(/[ء-ي]/g)||[]).length;
  return latin>arabic?'ltr':'rtl';
 };
})();
