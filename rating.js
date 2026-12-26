(function(){
'use strict';
var selected=0;
function $(id){return document.getElementById(id)}
function localRating(){try{return JSON.parse(localStorage.getItem('yaThanaweyaRating')||'null')}catch(e){return null}}
function paint(){
 document.querySelectorAll('#ratingStars button').forEach(function(b){var on=+b.dataset.star<=selected;b.classList.toggle('on',on);b.setAttribute('aria-checked',+b.dataset.star===selected?'true':'false')});
 var s=$('ratingSummary');if(!s)return;
 {var r=localRating();s.textContent=r?('تقييمك على الجهاز ده: '+r.stars+' من 5 · تقييم واحد'):'لسه مفيش تقييم محفوظ على الجهاز ده'}
}
var submitting=false,lastSubmit=0;async function submit(){if(submitting||Date.now()-lastSubmit<3000)return;var stars=selected;submitting=true;var btn=$('ratingSend');if(btn)btn.disabled=true;try{await submitInner(stars);if(stars)lastSubmit=Date.now()}finally{submitting=false;if(btn)setTimeout(function(){btn.disabled=false},stars?3000:0)}}
async function submitInner(selected){
 var msg=$('ratingMsg'),comment=($('ratingComment').value||'').trim().slice(0,500);
 if(!selected){msg.textContent='اختار عدد النجوم الأول';return}
 var rating={stars:selected,comment:comment,at:new Date().toISOString()};var tgWin=window.open('about:blank','_blank');
 try{localStorage.setItem('yaThanaweyaRating',JSON.stringify(rating))}catch(e){}
 paint();
 var text='السلام عليكم ورحمة الله وبركاته يا يوسف، أنا طالب في موقع YA ثانوية عامة وبقيّم الموقع: '+'★'.repeat(selected)+' ('+selected+' من 5)'+(comment?'\nتعليقي: '+comment:'');
 try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).catch(function(){})}catch(e){}
 msg.textContent='شكرًا يا بطل تقييمك اتحفظ على جهازك، وهيفتح تيليجرام — دوس إرسال عشان يوصلني.';
 var tgUrl='https://t.me/youssef_alaidy?text='+encodeURIComponent(text);if(tgWin){tgWin.opener=null;tgWin.location.href=tgUrl}else{msg.innerHTML+=' <a href="'+tgUrl+'" target="_blank" rel="noopener">دوس هنا عشان تبعته على تيليجرام</a>'}
}
function openRating(){var m=$('ratingModal');if(m){m.classList.remove('hidden');var c=$('ratingClose');if(c)c.focus()}}
function closeRating(){var m=$('ratingModal');if(m)m.classList.add('hidden');var o=$('ratingOpen');if(o)o.focus()}
document.addEventListener('DOMContentLoaded',function(){
 var banner=$('videoBanner');
 try{if(banner&&localStorage.getItem('yaVideoBanner20261226')==='1')banner.classList.add('hidden')}catch(e){}
 var bc=$('videoBannerClose');if(bc)bc.addEventListener('click',function(){if(banner)banner.classList.add('hidden');try{localStorage.setItem('yaVideoBanner20261226','1')}catch(e){}});
 var ro=$('ratingOpen');if(ro)ro.addEventListener('click',openRating);
 var rc=$('ratingClose');if(rc)rc.addEventListener('click',closeRating);
 var rm=$('ratingModal');if(rm)rm.addEventListener('click',function(e){if(e.target===rm)closeRating()});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&rm&&!rm.classList.contains('hidden'))closeRating()});
 var box=$('ratingStars');if(!box)return;
 var r=localRating();if(r){selected=r.stars||0;if($('ratingComment'))$('ratingComment').value=r.comment||''}
 box.querySelectorAll('button').forEach(function(b){b.addEventListener('click',function(){selected=+b.dataset.star;paint()})});
 $('ratingSend').addEventListener('click',submit);paint();
});
})();
