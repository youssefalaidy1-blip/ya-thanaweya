(function(){
'use strict';
var SB_URL='https://jlfhxmxspjxlrzelkbzy.supabase.co';
var SB_KEY='sb_publishable_nwHSAW73cF4LWdI16Y591A_2mUrUUPh';
var selected=0,globalSummary=null;
function $(id){return document.getElementById(id)}
function localRating(){try{return JSON.parse(localStorage.getItem('yaThanaweyaRating')||'null')}catch(e){return null}}
function paint(){
 document.querySelectorAll('#ratingStars button').forEach(function(b){var on=+b.dataset.star<=selected;b.classList.toggle('on',on);b.setAttribute('aria-checked',+b.dataset.star===selected?'true':'false')});
 var s=$('ratingSummary');if(!s)return;
 if(globalSummary&&globalSummary.count>0){s.textContent='⭐ تقييم الطلاب: '+Number(globalSummary.average).toFixed(1)+' من 5 · '+globalSummary.count+' تقييم'}
 else{var r=localRating();s.textContent=r?('⭐ تقييمك على الجهاز ده: '+r.stars+' من 5 · تقييم واحد'):'⭐ لسه مفيش تقييم ظاهر هنا — كن أول واحد يقيّم الموقع'}
}
async function token(){
 var d='';try{d=localStorage.getItem('yaThanaweyaDevice')||'';if(!d){d=(crypto.randomUUID?crypto.randomUUID():'d'+Date.now()+Math.random().toString(36).slice(2));localStorage.setItem('yaThanaweyaDevice',d)}}catch(e){d='anon'}
 if(!(crypto&&crypto.subtle))return null;
 var buf=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('ya-rating:'+d));
 return Array.from(new Uint8Array(buf)).map(function(x){return x.toString(16).padStart(2,'0')}).join('');
}
async function rpc(name,body){
 var ctl=('AbortController' in window)?new AbortController():null;var to=ctl?setTimeout(function(){ctl.abort()},8000):null;
 try{var r=await fetch(SB_URL+'/rest/v1/rpc/'+name,{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(body||{}),signal:ctl?ctl.signal:undefined})}finally{if(to)clearTimeout(to)}
 if(!r.ok)throw new Error('rpc '+r.status);return r.json();
}
async function loadGlobal(){
 try{var rows=await rpc('thanaweya_rating_results',{});var row=Array.isArray(rows)?rows[0]:rows;
  if(row)globalSummary={average:+row.average_stars||0,count:+row.total_count||0};paint();
 }catch(e){/* التقييم العام لسه مش متفعل: بنعرض تقييم الجهاز بس من غير أرقام وهمية */}
}
var submitting=false;async function submit(){if(submitting)return;var stars=selected;submitting=true;var btn=$('ratingSend');if(btn)btn.disabled=true;try{await submitInner(stars)}finally{submitting=false;if(btn)btn.disabled=false}}
async function submitInner(selected){
 var msg=$('ratingMsg'),comment=($('ratingComment').value||'').trim().slice(0,500);
 if(!selected){msg.textContent='اختار عدد النجوم الأول ⭐';return}
 var rating={stars:selected,comment:comment,at:new Date().toISOString()};var tgWin=window.open('about:blank','_blank');
 try{localStorage.setItem('yaThanaweyaRating',JSON.stringify(rating))}catch(e){}
 var savedGlobal=false;
 try{var t=await token();if(t){var rows=await rpc('submit_thanaweya_rating',{p_token:t,p_stars:selected,p_comment:comment});var row=Array.isArray(rows)?rows[0]:rows;
  if(row){globalSummary={average:+row.average_stars||0,count:+row.total_count||0};savedGlobal=true}}}catch(e){}
 paint();
 var text='السلام عليكم ورحمة الله وبركاته يا يوسف، أنا طالب في موقع YA ثانوية عامة وبقيّم الموقع: '+'⭐'.repeat(selected)+' ('+selected+' من 5)'+(comment?'\nتعليقي: '+comment:'');
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).catch(function(){})}catch(e){}
 msg.textContent=savedGlobal?'شكرًا يا بطل ❤️ تقييمك اتسجل، وهيفتح تيليجرام تبعتهولي كمان.':'شكرًا يا بطل ❤️ تقييمك اتحفظ على جهازك، وهيفتح تيليجرام — دوس إرسال عشان يوصلني.';
 var tgUrl='https://t.me/youssef_alaidy?text='+encodeURIComponent(text);if(tgWin){tgWin.opener=null;tgWin.location.href=tgUrl}else{msg.innerHTML+=' <a href="'+tgUrl+'" target="_blank" rel="noopener">دوس هنا عشان تبعته على تيليجرام</a>'}
}
document.addEventListener('DOMContentLoaded',function(){
 var box=$('ratingStars');if(!box)return;
 var r=localRating();if(r){selected=r.stars||0;if($('ratingComment'))$('ratingComment').value=r.comment||''}
 box.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){selected=+b.dataset.star;paint()})});
 $('ratingSend').addEventListener('click',submit);paint();loadGlobal();
});
})();
