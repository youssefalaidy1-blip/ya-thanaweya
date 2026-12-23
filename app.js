const $=id=>document.getElementById(id);
let branch='الكل',cur=null,baseCur=null,qi=0,score=0,hearts=3,heartsLimit=false,roundPhase='open',lastChoice=null,restoringRound=false,streak=0,answered=0,correctCount=0,mistakes=[],timer=null,timeLeft=60,locked=false,hintUsed=false,isRetry=false,selectedChapter=-1,selectedDiff='mixed',modeLabel='',sessionPointsAdded=false,examMode=false,examEnd=0,examTotalSec=0,challenge=null,qStart=0,qTimes=[];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
/* الموقع عربي بس. */
let LANG='ar';try{localStorage.removeItem('yaThanaweyaLang')}catch(e){}
function tr(ar,en){return LANG==='en'?en:ar}
const I18N={brandSub:['ملخصات وأسئلة تالتة ثانوي','Summaries & questions for 3rd secondary'],heroTitle:['ذاكر تالتة ثانوي وانت بتلعب 🎮','Study 3rd secondary while you play 🎮'],stSubjects:['مادة','subjects'],stQuestions:['سؤال','questions'],stDone:['مادة خلصتها','subjects finished'],stBest:['أفضل نقط','best points'],nameTitle:['👤 اكتب اسمك واجمع نقط','👤 Write your name and earn points'],saveName:['حفظ الاسم','Save name'],boardBig:['🏆 اجمع نقط واطلع الأول على لوحة الشرف!','🏆 Earn points and top the leaderboard!'],howTitle:['📚 إزاي تذاكر هنا؟','📚 How to study here?'],statsTitle:['📊 إحصائيات على الجهاز ده','📊 Stats on this device'],statsNote:['دي فتحات المواد على الجهاز ده بس، مش إحصائيات كل الزوار.','Subject opens on this device only, not all visitors.'],allSubjects:['⬅ كل المواد','⬅ All subjects'],allSubjectsPlain:['كل المواد','All subjects'],chaptersTitle:['📚 مراجعة كل باب','📚 Review by chapter'],diffTitle:['🎚️ اختار صعوبة الأسئلة','🎚️ Choose difficulty'],summaryTitle:['📝 الملخص السريع','📝 Quick summary'],masteryTitle:['📊 تقدمك في كل باب (على الجهاز ده)','📊 Your progress per chapter (this device)'],exit:['⬅ خروج','⬅ Exit'],updateText:['✨ أنا نزلت تحديث جديد للموقع! حدّث دلوقتي عشان تشوف الجديد.','✨ I released a new site update! Update now to see what is new.'],updateBtn:['حدّث دلوقتي','Update now'],retryBtn:['🔁 راجع الغلطات بس','🔁 Review mistakes only'],shareBtn:['📤 شارك نتيجتك','📤 Share your result'],
heroDesc:['13 مادة للعلمي والأدبي: أسئلة بشرح بسيط + امتحانات بنمط الوزارة + مقالي بإجابات نموذجية. اجمع نقط وقلوب ونجوم 🏆','I prepared 13 subjects for both Science and Literary sections: quick summaries + questions with simple explanations + ministry-style and quick exams, plus applied and essay questions with model answers. French here is an optional second language (German/Spanish are not on the site yet). Earn points, hearts and stars, and try the chemistry lab I made for you.'],
boardSub:['كل سؤال صح بيقرّبك من القمة — أنا جهزت لك اللوحة عشان تتحدى نفسك وتشوف تقدمك.','Every correct answer gets you closer to the top — I made this board so you can challenge yourself and see your progress.'],
reminderTitle:['🔔 تذكير مذاكرة يومي','🔔 Daily study reminder'],
reminderDesc:['اختار معاد، وهنفكّرك تراجع باب وتجمع نقط. التفعيل اختياري وتقدر توقفه في أي وقت.','Pick a time and we will remind you to review a chapter and earn points. It is optional and you can stop it anytime.'],
reminderTime:['المعاد','Time'],
deviceNote:['📌 تقدمك محفوظ على جهازك بس. وأسئلة «📄 بنمط امتحانات سابقة» بأسلوب الامتحانات، مش نص رسمي.','📌 Your progress and points are saved on this device, so opening on another phone starts fresh there. Questions marked “📄 past-exam style” follow the exam style; they are not official copied text.'],
howSummary:['الطريقة الصح','The right way'],
how1:['اقرأ ملخص المادة الأول (٥ دقايق).','Read the subject summary first (5 minutes).'],
how2:['العب الأسئلة، وكل غلطة اقرأ شرحها البسيط.','Play the questions, and read the simple explanation for every mistake.'],
how3:['خلصت المادة؟ ارجع لها بعد يومين عشان تثبت.','Finished a subject? Come back after two days so it sticks.'],
how4:['الكيمياء فيها معمل: اختيارك الصح يشغّل التجربة، والغلط يبوّظها.','Chemistry has a lab: a correct choice runs the experiment, a wrong one ruins it.'],
chapterIntro:['اختار باب أو راجع المادة كلها. وزن الباب تقريبي، مش رسمي.','Pick one chapter to review, or review the whole subject. The weight beside each chapter is my approximation to help you start, not an official weight.'],
pastNote:['📄 الأسئلة المعلّمة «بنمط امتحانات سابقة» بنفس أسلوب الامتحانات، مش نص رسمي منقول.','📄 Questions marked “past-exam style” follow the exam style; they are not official copied text.'],
yourName:['👤 اسمك','👤 Your name'],
save:['حفظ','Save'],
labTitle:['🧪 معمل الكيمياء ثلاثي الأبعاد — اختار الصح وشوف التجربة','🧪 3D chemistry lab — pick correctly and watch the experiment'],
labHint:['حرّك الماوس أو صباعك فوق المعمل عشان تشوفه من زاوية تانية 👀','Move your mouse or finger over the lab to see it from another angle 👀'],
installTitle:['📲 تثبيت التطبيق','📲 Install the app'],
ok:['تمام','OK'],
brandName:['YA ثانوية عامة','YA Thanaweya']};
const SUBJECT_EN={arabic:'Arabic',english:'English',physics:'Physics',chemistry:'Chemistry',biology:'Biology',math:'Pure Mathematics','math-applied':'Applied Mathematics',history:'History',geography:'Geography',philosophy:'Philosophy & Logic',psychology:'Psychology & Sociology',geology:'Geology & Environment',french:'Second Language (French)'};
const SUBJECT_DESC_EN={arabic:'I prepared literature, reading, grammar and spelling for you — the base of your total.',english:'I prepared grammar, vocabulary, reading and The Count of Monte Cristo for you.',physics:'I prepared electricity, magnetism, AC, semiconductors and modern physics, with step-by-step solved problems.',chemistry:'I prepared 5 chapters: transition elements, analysis, equilibrium, electrochemistry and organic + an interactive lab your choice runs.',biology:'I prepared 4 chapters: support & movement, hormonal coordination, reproduction, and molecular biology.',math:'I prepared binomial theorem, complex numbers, spatial geometry and calculus — on its own.',"math-applied":'I prepared statics, dynamics and projectiles — on its own.',history:'I prepared modern Egyptian history and the Arab world.',geography:'I prepared political and economic geography: the state, borders, blocs and alliances.',philosophy:'I prepared applied & environmental philosophy, bioethics, and inductive & symbolic logic.',psychology:'I prepared psychology & sociology: learning, intelligence, personality and socialization.',geology:'I prepared rocks, minerals, earthquakes, environment and resources.',french:'I prepared French as an optional second language: Grammaire et vocabulaire.'};
function subjDesc(s){return LANG==='en'?(SUBJECT_DESC_EN[s.id]||s.desc):s.desc}
function branchName(b){return LANG==='en'?({'مشترك':'Common','علمي':'Science','أدبي':'Literary'}[b]||b):b}
function subjName(s){return LANG==='en'?(SUBJECT_EN[s.id]||s.name):s.name}
function applyLang(){document.documentElement.lang=LANG==='en'?'en':'ar';document.documentElement.dir=LANG==='en'?'ltr':'rtl';
 document.querySelectorAll('[data-i18n]').forEach(el=>{const v=I18N[el.dataset.i18n];if(v)el.textContent=LANG==='en'?v[1]:v[0]});
 const ib=$('installBtn');if(ib&&!ib.disabled)ib.textContent=tr('📲 ثبّت التطبيق','📲 Install app');
 const hn=$('homeName'),sn=$('subjectName');if(hn)hn.placeholder=tr('اسمك هنا…','Your name…');if(sn)sn.placeholder=tr('اكتب اسمك قبل ما تبدأ…','Write your name before you start…');
 updateOffline();renderStats();renderPlayer();if(typeof renderReminder==='function')renderReminder();
 document.title=tr('YA ثانوية عامة | ملخصات وأسئلة تالتة ثانوي — Youssef Alaidy','YA Thanaweya | 3rd Secondary Summaries & Questions — Youssef Alaidy');
 const av=$('appVersion');if(av&&typeof DATA!=='undefined')av.textContent=tr('النسخة v35 · ','Version v35 · ')+totalQ()+tr(' سؤال',' questions')}
function setLang(l){LANG=l;try{localStorage.setItem('yaThanaweyaLang',l)}catch(e){}applyLang();renderHome();if(baseCur&&!$('subjectView').classList.contains('hidden'))openSubject(baseCur.id,true,true)}
/* علامة أوفلاين */
function updateOffline(){const b=$('offlineBanner');if(!b)return;b.textContent=tr('📴 انت أوفلاين، نقطك محفوظة على جهازك','📴 You are offline, your points are saved on this device');b.classList.toggle('hidden',navigator.onLine)}
addEventListener('offline',updateOffline);addEventListener('online',updateOffline);
/* عدّ محلي لفتحات المواد على الجهاز ده بس */
let opens={};try{opens=JSON.parse(localStorage.getItem('yaThanaweyaOpens')||'{}')}catch(e){}
function recordOpen(id){opens[id]=(opens[id]||0)+1;try{localStorage.setItem('yaThanaweyaOpens',JSON.stringify(opens))}catch(e){}renderStats()}
function renderStats(){const el=$('localStats');if(!el||typeof DATA==='undefined')return;
 const rows=DATA.map(s=>({s,n:opens[s.id]||0})).sort((a,b)=>b.n-a.n);
 el.innerHTML=rows.map(r=>'<div class="masteryRow"><span>'+r.s.icon+' '+esc(subjName(r.s))+'</span><b>'+r.n+' '+tr('فتحة','opens')+'</b></div>').join('')}
/* تحميل أسئلة المادة عند فتحها بس، وكلها متخزنة كاش للأوفلاين */
const _qLoading={};
function loadQuestions(sub){if(sub._loaded)return Promise.resolve(sub);if(_qLoading[sub.id])return _qLoading[sub.id];
 _qLoading[sub.id]=new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='questions/'+sub.id+'.js?v=32';
  sc.onload=()=>{const qs=(window.__YA_Q||{})[sub.id];if(!qs){reject(new Error('no questions'));return}
   sub.questions=qs.map(q=>{q._chapter=q[9];q._diff=q[10];return q});sub.qcount=sub.questions.length;sub._loaded=true;const sq=$('stQuestions');if(sq)sq.textContent=totalQ();resolve(sub)};
  sc.onerror=()=>reject(new Error('load failed'));document.head.appendChild(sc)});
 return _qLoading[sub.id]}
function modelText(q){return q[3].replace(/^(الإجابة النموذجية:|Model answer:)\s*\n?/,'')}
function updateTimer(){const el=$('hudTimer');const warn=timeLeft<=10;el.textContent='⏱ '+timeLeft+(warn&&timeLeft>0?' ⚠️ الوقت بيخلص!':'');el.classList.toggle('warn',warn)}
let progress={};try{progress=JSON.parse(localStorage.getItem('yaThanaweya')||'{}')}catch(e){}
function save(){localStorage.setItem('yaThanaweya',JSON.stringify(progress))}
let profile={name:'',totalPoints:0};try{profile=Object.assign(profile,JSON.parse(localStorage.getItem('yaThanaweyaProfile')||'{}'))}catch(e){}
let board=[];try{board=JSON.parse(localStorage.getItem('yaThanaweyaBoard')||'[]')}catch(e){}
let globalBoard=null,boardOnline=false;
/* أنا قافل اللوحة العامة دلوقتي لحد ما أعمل جدولها، فمفيش طلبات شبكة — اللوحة على الجهاز بس. لما أفعّلها هخلي BOARD_ONLINE=true. */
const BOARD_ONLINE=false;
const SB_URL='https://jlfhxmxspjxlrzelkbzy.supabase.co',SB_KEY='sb_publishable_nwHSAW73cF4LWdI16Y591A_2mUrUUPh';
function deviceId(){let d='';try{d=localStorage.getItem('yaThanaweyaDevice')||'';if(!d){d=(crypto.randomUUID?crypto.randomUUID():'d'+Date.now()+Math.random().toString(36).slice(2));localStorage.setItem('yaThanaweyaDevice',d)}}catch(e){d='anon'}return d}
async function loadGlobalBoard(){if(!BOARD_ONLINE){boardOnline=false;renderPlayer();return false}try{const r=await fetch(SB_URL+'/rest/v1/thanaweya_leaderboard?select=name,points,plays,correct,answered&order=points.desc,updated_at.asc&limit=20',{headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY}});if(!r.ok)throw 0;globalBoard=await r.json();boardOnline=true}catch(e){boardOnline=false}renderPlayer();return boardOnline}
async function submitGlobalScore(points){if(!BOARD_ONLINE)return false;try{const r=await fetch(SB_URL+'/rest/v1/rpc/submit_thanaweya_score',{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({p_device_id:deviceId(),p_name:profile.name,p_points:Math.max(0,Math.round(points)),p_correct:correctCount,p_answered:answered})});if(!r.ok)throw 0;const rows=await r.json();if(rows&&rows[0])profile.totalPoints=rows[0].points;saveProfile();await loadGlobalBoard();const bm=$('boardMini');if(bm)bm.innerHTML='<h3>'+(boardOnline?'🏆 لوحة الشرف العامة':'🏆 لوحة الشرف')+'</h3>'+boardHTML(5);const rp=$('resPoints');if(rp&&!isRetry)rp.textContent='🏆 +'+score+' نقطة اتحفظت أونلاين باسم '+profile.name+' · مجموع نقطك '+(profile.totalPoints||0);return true}catch(e){boardOnline=false;renderPlayer();return false}}
function saveProfile(){try{localStorage.setItem('yaThanaweyaProfile',JSON.stringify(profile));localStorage.setItem('yaThanaweyaBoard',JSON.stringify(board))}catch(e){}}
function boardEntry(name){let e=board.find(x=>x.name===name);if(!e){e={name:name,points:0,plays:0,correct:0,answered:0};board.push(e)}return e}
function boardHTML(limit){const src=(boardOnline&&globalBoard)?globalBoard:board;const rows=src.slice().sort((a,b)=>b.points-a.points).slice(0,limit||10);
 if(!rows.length)return '<p style="color:#b9b9c4">'+(profile.name?tr('لسه مفيش نقط — العب أول مراجعة 🏁','No points yet — play your first review 🏁'):tr('لسه مفيش نقط — اكتب اسمك والعب أول مراجعة 🏁','No points yet — write your name and play your first review 🏁'))+'</p>';
 return rows.map((e,i)=>`<div class="boardRow ${e.name===profile.name?'me':''}"><span>${['🥇','🥈','🥉'][i]||(i+1)+'.'}</span><b>${esc(e.name)}</b><span style="color:#b9b9c4">${e.plays} ${tr('لعبة','games')} · ${e.answered?Math.round(e.correct/e.answered*100):0}% ${tr('صح','correct')}</span><span class="pts">⭐ ${e.points}</span></div>`).join('')}
function renderPlayer(){
 const hn=$('homeName'),sn=$('subjectName');
 if(hn&&document.activeElement!==hn)hn.value=profile.name||'';
 if(sn&&document.activeElement!==sn)sn.value=profile.name||'';
 if($('playerGreeting'))$('playerGreeting').textContent=profile.name?tr('أهلًا يا '+profile.name+' 👋 كمّل جمع النقط واطلع في لوحة الشرف.','Hi '+profile.name+' 👋 Keep earning points and climb the leaderboard.'):tr('اكتب اسمك عشان نقطك تتحفظ باسمك وتظهر في لوحة الشرف.','Write your name so your points are saved under it and shown on the leaderboard.');
 const pl=$('pointsLine');if(pl)pl.innerHTML=tr('⭐ مجموع نقطك: <b id="playerTotal">','⭐ Your total points: <b id="playerTotal">')+(profile.totalPoints||0)+tr('</b> نقطة · السهل ×1 · المتوسط ×1.5 · الصعب ×2 · المقالي لحد 150 بنسبة النقط الأساسية اللي غطيتها. التصحيح الآلي بالكلمات ومرادفاتها، مش بيقيس الفهم — قارن بالنموذج وقيّم نفسك بصدق.','</b> points · Easy ×1 · Medium ×1.5 · Hard ×2 · Essay up to 150 by key-point coverage. Auto-grading checks key words/synonyms, not understanding — compare with the model and rate yourself honestly.');
 if($('playerTotal'))$('playerTotal').textContent=profile.totalPoints||0;
 renderNameUI();
 if($('leaderboard'))$('leaderboard').innerHTML=boardHTML(10);
 const src=(boardOnline&&globalBoard)?globalBoard:board;const top=src.slice().sort((a,b)=>b.points-a.points)[0];
 if($('boardTitle'))$('boardTitle').textContent=boardOnline?tr('🏆 لوحة الشرف العامة (كل الطلبة أونلاين)','🏆 Global leaderboard (all students online)'):tr('🏆 لوحة الشرف','🏆 Leaderboard');
 if($('boardStatus'))$('boardStatus').textContent=boardOnline?tr('🌐 الترتيب العام محدّث أونلاين — كل الطلبة في لوحة واحدة.','🌐 Global ranking updated online.'):tr('دي لوحة نقطك على الجهاز ده، اجمع نقط واطلع الأول 🏆','Your points board on this device. Earn points and top it 🏆');
 if($('boardLeader'))$('boardLeader').textContent=top&&top.points>0?tr('👑 المتصدر دلوقتي: '+top.name+' بـ '+top.points+' نقطة — تقدر تعديه؟','👑 Current leader: '+top.name+' with '+top.points+' points — can you beat them?'):tr('👑 لسه مفيش متصدر — كن أول واحد يجمع نقط!','👑 No leader yet — be the first to earn points!');
}
/* الاسم بيتكتب مرة واحدة ويتحفظ، وبعدها الخانة بتختفي خالص ويفضل زرار تعديل صغير */
function renderNameUI(){
 const saved=!!(profile.name&&profile.name.trim().length>=2);
 [['home','homeName'],['subject','subjectName']].forEach(([where,inputId])=>{
  const wrap=$(where+'NameWrap'),savedBox=$(where+'NameSaved'),editBox=$(where+'NameEdit');
  const editing=editBox&&!editBox.classList.contains('hidden');
  if(wrap)wrap.classList.toggle('hidden',saved);
  if(savedBox)savedBox.classList.toggle('hidden',!saved||editing);
  if(!saved&&editBox)editBox.classList.add('hidden');
  const nameEl=$(where+'SavedName');if(nameEl)nameEl.textContent=profile.name||'';
  const editBtn=$(where+'EditNameBtn');if(editBtn)editBtn.textContent=tr('✏️ تعديل الاسم','✏️ Edit name');
  const saveBtn=$(where+'SaveEditBtn');if(saveBtn)saveBtn.textContent=tr('حفظ','Save');
  const cancelBtn=$(where+'CancelEditBtn');if(cancelBtn)cancelBtn.textContent=tr('إلغاء','Cancel');
 });
 const title=$('homeNameTitle');if(title)title.classList.toggle('hidden',saved);
}
function editName(where){
 const editBox=$(where+'NameEdit'),savedBox=$(where+'NameSaved'),input=$(where+'NameEditInput'),msg=$(where+'NameEditMsg');
 if(!editBox||!input)return;
 if(msg)msg.textContent='';input.classList.remove('nameError');input.removeAttribute('aria-invalid');
 input.value=profile.name||'';
 if(savedBox)savedBox.classList.add('hidden');
 editBox.classList.remove('hidden');
 input.scrollIntoView({behavior:'smooth',block:'center'});
 try{input.focus({preventScroll:true});input.select()}catch(e){input.focus()}
}
function cancelNameEdit(where){
 const editBox=$(where+'NameEdit');if(editBox)editBox.classList.add('hidden');
 renderNameUI();
}
function saveNameEdit(where){
 const input=$(where+'NameEditInput'),msg=$(where+'NameEditMsg');
 const name=(input?input.value:'').trim().slice(0,30);
 if(name.length<2){
  if(msg)msg.textContent=tr('اكتب اسمك الأول عشان نحسب نقطك','Write your name first so we can count your points');
  if(input){input.classList.add('nameError');input.setAttribute('aria-invalid','true');input.focus()}
  return false;
 }
 const old=profile.name;
 if(name!==old){
  /* النقط بتتنقل للاسم الجديد، ولو الاسم الجديد موجود قبل كده بتتدمج معاه */
  const oldEntry=board.find(x=>x.name===old);
  const newEntry=boardEntry(name);
  if(oldEntry&&oldEntry!==newEntry){
   newEntry.points+=oldEntry.points;newEntry.plays+=oldEntry.plays;
   newEntry.correct+=oldEntry.correct;newEntry.answered+=oldEntry.answered;
   board=board.filter(x=>x!==oldEntry);
  }
  profile.name=name;profile.totalPoints=newEntry.points;
 }
 const editBox=$(where+'NameEdit');if(editBox)editBox.classList.add('hidden');
 saveProfile();renderPlayer();return true;
}
function askName(inputId){const el=$(inputId),msg=$(inputId+'Msg');
 if(msg)msg.textContent=tr('اكتب اسمك الأول عشان نحسب نقطك','Write your name first so we can count your points');
 const wrap=$(inputId.replace(/Name$/,'')+'NameWrap');if(wrap)wrap.classList.remove('hidden');
 if(el){el.classList.add('nameError');el.setAttribute('aria-invalid','true');
  el.scrollIntoView({behavior:'smooth',block:'center'});
  try{el.focus({preventScroll:true})}catch(e){el.focus()}}
 return false}
function clearNameMsg(inputId){const el=$(inputId),msg=$(inputId+'Msg');
 if(msg)msg.textContent='';if(el){el.classList.remove('nameError');el.removeAttribute('aria-invalid')}}
['homeName','subjectName'].forEach(id=>{const el=$(id);if(el){el.addEventListener('input',()=>clearNameMsg(id));el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveName(id)}})}});
['home','subject'].forEach(where=>{const el=$(where+'NameEditInput');if(el){el.addEventListener('input',()=>{const m=$(where+'NameEditMsg');if(m)m.textContent='';el.classList.remove('nameError');el.removeAttribute('aria-invalid')});el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveNameEdit(where)}else if(e.key==='Escape')cancelNameEdit(where)})}});
function saveName(inputId){const el=$(inputId);const name=(el?el.value:'').trim().slice(0,30);
 if(name.length<2)return askName(inputId);
 clearNameMsg(inputId);
 profile.name=name;const e=boardEntry(name);profile.totalPoints=e.points;saveProfile();renderPlayer();return true}
function ensureName(){
 const editBox=$('subjectNameEdit'),editInput=$('subjectNameEditInput');
 if(editBox&&!editBox.classList.contains('hidden')&&editInput&&editInput.value.trim()!==profile.name){if(!saveNameEdit('subject'))return false}
 if(profile.name&&profile.name.trim().length>=2)return true;
 const sn=$('subjectName');if(sn&&sn.value.trim())return saveName('subjectName');
 return askName('subjectName')}
function addPoints(points){const e=boardEntry(profile.name);e.points+=points;e.plays++;e.correct+=correctCount;e.answered+=answered;profile.totalPoints=e.points;saveProfile();renderPlayer();submitGlobalScore(points);return e}
const DIFFS=[['mixed','🎲 مختلط'],['easy','🟢 سهل ×1'],['medium','🟡 متوسط ×1.5'],['hard','🔴 صعب ×2']];
function diffName(d){return LANG==='en'?{mixed:'🎲 Mixed',easy:'🟢 Easy ×1',medium:'🟡 Medium ×1.5',hard:'🔴 Hard ×2'}[d]:DIFFS.find(x=>x[0]===d)[1]}
const CHAPTER_WEIGHTS={arabic:[30,30,40],english:[30,25,20,15,10],physics:[25,20,20,15,20],chemistry:[20,25,15,15,25],biology:[25,25,25,25],math:[20,25,25,30],'math-applied':[40,40,20],history:[65,35],geography:[30,25,25,20],philosophy:[35,20,25,20],psychology:[55,45],geology:[45,55],french:[60,40]};
const EXAM_SPECS={arabic:[50,180],english:[37,180],physics:[46,180],chemistry:[46,180],biology:[46,180],math:[20,120],'math-applied':[20,120],history:[46,180],geography:[46,180],philosophy:[46,180],psychology:[46,180],geology:[46,180],french:[37,120]};
let mastery={};try{mastery=JSON.parse(localStorage.getItem('yaThanaweyaMastery')||'{}')}catch(e){}
function recordMastery(q,ok){try{const sid=baseCur.id,ci=(q._chapter==null?0:q._chapter);mastery[sid]=mastery[sid]||{};const m=mastery[sid][ci]=mastery[sid][ci]||{a:0,c:0};m.a++;if(ok)m.c++;localStorage.setItem('yaThanaweyaMastery',JSON.stringify(mastery))}catch(e){}}
function masteryPct(sid,ci){const m=(mastery[sid]||{})[ci];return m&&m.a?Math.round(m.c/m.a*100):null}
function renderMastery(){const el=$('masteryBoard');if(!el||!baseCur)return;
 const rows=baseCur.chapters.map((name,i)=>{const p=masteryPct(baseCur.id,i);const w=(CHAPTER_WEIGHTS[baseCur.id]||[])[i];
  return {name,i,p,w,need:p===null?999:(100-p)+(w||0)}}).sort((a,b)=>b.need-a.need);
 el.innerHTML=rows.map((r,idx)=>`<div class="masteryRow"><span>${idx===0?tr('👉 ابدأ بده: ','👉 Start here: '):''}${tr('باب','Chapter')} ${r.i+1}: ${r.name}</span><b>${r.p===null?tr('لسه ما جربتش','Not tried yet'):r.p+tr('% إتقان','% mastery')}${r.w?' · '+tr('وزن تقريبي','approx. weight')+' '+r.w+'%':''}</b></div>`).join('')
 +'<p style="color:#b9b9c4">'+tr('أنا حسبت الإتقان من محاولاتك على الجهاز ده، والوزن تقريبي مني مش رسمي.','I calculated mastery from your attempts on this device; the weight is my approximation, not official.')+'</p>'}
function diffLabel(d){return LANG==='en'?(d==='easy'?'🟢 Easy':d==='medium'?'🟡 Medium':'🔴 Hard'):(d==='easy'?'🟢 سهل':d==='medium'?'🟡 متوسط':'🔴 صعب')}
function diffMult(q){return q._diff==='hard'?2:q._diff==='medium'?1.5:1}
function filteredQuestions(){if(!baseCur)return[];return baseCur.questions.filter(q=>(selectedChapter<0||q._chapter===selectedChapter)&&(selectedDiff==='mixed'||q._diff===selectedDiff))}
function renderSubjectControls(){if(!baseCur)return;renderPlayer();renderResumeBanner();
 const allCount=baseCur.questions.filter(q=>selectedDiff==='mixed'||q._diff===selectedDiff).length;
 let html=`<button aria-pressed="${selectedChapter<0}" class="chapterBtn ${selectedChapter<0?'on':''}" onclick="selectChapter(-1)"><b>📖 ${tr('المادة كلها','Whole subject')}</b><span>${allCount} ${tr('سؤال بالصعوبة المختارة','questions at this difficulty')}</span></button>`;
 html+=baseCur.chapters.map((name,i)=>{const n=baseCur.questions.filter(q=>q._chapter===i&&(selectedDiff==='mixed'||q._diff===selectedDiff)).length;
  const w=(CHAPTER_WEIGHTS[baseCur.id]||[])[i];const pr=w>=30?tr('أولوية عالية','High priority'):w>=20?tr('أولوية متوسطة','Medium priority'):tr('أولوية أقل','Lower priority');const mp=masteryPct(baseCur.id,i);return `<button aria-pressed="${selectedChapter===i}" class="chapterBtn ${selectedChapter===i?'on':''}" onclick="selectChapter(${i})"><b>${tr('باب','Chapter')} ${i+1}: ${name}</b><span>${n} ${tr('سؤال مراجعة','review questions')}${w?' · '+tr('وزن تقريبي','approx. weight')+' '+w+'% · '+pr:''}${mp!==null?' · '+tr('إتقانك','mastery')+' '+mp+'%':''}</span></button>`}).join('');
 $('chapterGrid').innerHTML=html;
 $('diffRow').innerHTML=DIFFS.map(d=>{const n=baseCur.questions.filter(q=>(selectedChapter<0||q._chapter===selectedChapter)&&(d[0]==='mixed'||q._diff===d[0])).length;
  return `<button aria-pressed="${selectedDiff===d[0]}" class="${selectedDiff===d[0]?'on':''}" ${n?'':'disabled'} onclick="selectDiff('${d[0]}')">${diffName(d[0])} (${n})</button>`}).join('');
 const total=filteredQuestions().length;
 const chapterName=selectedChapter<0?tr('المادة كلها','Whole subject'):tr('باب ','Chapter ')+(selectedChapter+1)+': '+baseCur.chapters[selectedChapter];
 const dName=diffName(selectedDiff);
 renderMastery();
 const spec=EXAM_SPECS[baseCur.id]||[40,180];const mcq=baseCur.questions.filter(q=>q[6]!=='essay').length;
 $('examBtn').textContent=tr('📝 امتحان بنمط الوزارة: ','📝 Ministry-style exam: ')+Math.min(spec[0],mcq)+' '+tr('سؤال اختيار من متعدد في','MCQs in')+' '+Math.round(spec[1]/60)+' '+tr('ساعات (تقريبي، من غير مقالي)','hours (approx., no essay)');
 $('quickBtn').textContent=tr('⚡ امتحان سريع: 10 أسئلة في 5 دقايق','⚡ Quick exam: 10 questions in 5 minutes');$('review20Btn').textContent=tr('🔥 مراجعة قبل الامتحان: أهم 20 سؤال في 5 دقايق','🔥 Pre-exam review: top 20 in 5 minutes');$('printBtn').textContent=tr('🖨️ اطبع 20 سؤال من اختيارك + نموذج الإجابة PDF','🖨️ Print 20 questions from your selection + answer key PDF');$('challengeBtn').textContent=tr('🏆 تحدي صديق: 10 أسئلة، وابعتله اللينك يشوف مين أعلى','🏆 Friend challenge: 10 questions, send the link');
 const hn=$('heartsNote');if(hn)hn.textContent=selectedChapter<0?('♾️ مراجعة المادة كلها ('+total+' سؤال) من غير حد قلوب افتراضيًا عشان تكملها للآخر، وتقدر تفعّل وضع القلوب لو عايز تحدي.'):('♾️ المراجعة من غير حد قلوب افتراضيًا عشان تكملها للآخر، وتقدر تفعّل وضع القلوب لو عايز تحدي.');
 $('startBtn').disabled=!total;
 $('startBtn').textContent=total?('🎮 '+tr('ابدأ مراجعة','Start review')+' '+chapterName+' · '+dName+' · '+total+' '+tr('سؤال','questions')):tr('مفيش أسئلة بالاختيار ده','No questions for this choice');
}
function selectChapter(i){selectedChapter=i;renderSubjectControls()}
function selectDiff(d){selectedDiff=d;renderSubjectControls()}
/* العدد بيتحسب تلقائي: طول الأسئلة المحمّلة لو المادة اتفتحت، وإلا qcount اللي في بيانات المادة */
function totalQ(){return DATA.reduce((a,s)=>a+((s._loaded&&s.questions.length)?s.questions.length:(s.qcount||s.questions.length)),0)}
function renderTabs(active){const t=$('subjectTabs');if(!t)return;t.innerHTML='<button aria-pressed="'+(!active)+'" class="'+(!active?'on':'')+'" onclick="goHome()">🏠 '+tr('الرئيسية','Home')+'</button>'+DATA.map(s=>'<button aria-pressed="'+(s.id===active)+'" class="'+(s.id===active?'on':'')+'" onclick="openSubject(\''+s.id+'\')">'+s.icon+' '+subjName(s)+'</button>').join('');const on=t.querySelector('button.on');if(on)on.scrollIntoView({block:'nearest',inline:'center'})}
function renderFilters(){const bs=['الكل','مشترك','علمي','أدبي'];const bl={'الكل':tr('الكل','All'),'مشترك':tr('مشترك','Common'),'علمي':tr('علمي','Science'),'أدبي':tr('أدبي','Literary')};$('filters').innerHTML=bs.map(b=>`<button aria-pressed="${b===branch}" class="${b===branch?'on':''}" onclick="setBranch('${b}')">${bl[b]}</button>`).join('')}
function setBranch(b){branch=b;renderHome()}
function renderHome(){
 renderTabs(null);renderFilters();renderPlayer();renderResumeBanner();
 $('stSubjects').textContent=DATA.length;$('stQuestions').textContent=totalQ();
 const md0=document.querySelector('meta[name="description"]');if(md0)md0.setAttribute('content',tr('أنا جهزت لك '+totalQ()+' سؤال وملخصات تالتة ثانوي وامتحانات بنمط الوزارة في 13 مادة، بشرح بسيط ومراجعة أخطاء.','I prepared '+totalQ()+' questions, summaries and ministry-style exams for 3rd secondary in 13 subjects.'));
 const av0=$('appVersion');if(av0)av0.textContent=tr('النسخة v35 · ','Version v35 · ')+totalQ()+tr(' سؤال',' questions');
 $('stDone').textContent=Object.keys(progress).filter(k=>progress[k].done).length;
 $('stBest').textContent=Object.values(progress).reduce((a,p)=>Math.max(a,p.best||0),0);
 $('subjects').innerHTML=DATA.filter(s=>branch==='الكل'||s.branch===branch).map(s=>{
  const p=progress[s.id]||{};const pct=p.done?100:0;
  return `<div class="card"><span class="tag">${branchName(s.branch)}</span><h3>${s.icon} ${subjName(s)}</h3><p>${subjDesc(s)}</p>
  <p>${s.qcount||s.questions.length} ${tr('سؤال','questions')} · ${s.summaries.length} ${tr('ملخصات','summaries')} ${p.done?'· ✅ '+tr('خلصتها','finished'):''} ${p.best?'· '+tr('أفضل نقط','best')+' '+p.best:''}</p>
  <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
  <button class="btn" aria-label="${tr('افتح','Open')} ${subjName(s)}" onclick="openSubject('${s.id}')">${tr('افتح المادة','Open subject')}</button></div>`}).join('');
}
function show(id){['home','subjectView','quizView','resultView'].forEach(x=>$(x).classList.toggle('hidden',x!==id));window.scrollTo(0,0)}
function goHome(){clearInterval(timer);examMode=false;document.title='YA ثانوية عامة | ملخصات وأسئلة تالتة ثانوي — Youssef Alaidy';try{history.replaceState(null,'','#')}catch(e){}show('home');renderHome();if(window.__maybeFeedback)setTimeout(window.__maybeFeedback,600)}
async function openSubject(id,keepSel,skipRecord){clearInterval(timer);baseCur=DATA.find(s=>s.id===id);cur=baseCur;if(!cur)return;if(!keepSel){selectedChapter=-1;selectedDiff='mixed'}try{history.replaceState(null,'','#'+id)}catch(e){}renderTabs(id);if(!skipRecord)recordOpen(id);$('subTitle').textContent=cur.icon+' '+subjName(cur);$('subDesc').textContent=tr('بجهز الأسئلة…','Loading questions…');show('subjectView');renderResumeBanner();try{await loadQuestions(cur)}catch(e){$('subDesc').textContent=tr('مش قادر أحمّل أسئلة المادة، جرّب تاني وانت أونلاين.','Could not load questions, try again online.');return}$('subDesc').textContent=subjDesc(cur)+' ('+cur.questions.length+' '+tr('سؤال','questions')+' · '+cur.chapters.length+' '+tr('أبواب','chapters')+')';
 $('summaries').innerHTML=cur.summaries.map((s,i)=>`<details ${i===0?'open':''}><summary>${tr('باب','Chapter')} ${i+1}: ${baseCur.chapters[i]||s[0]}</summary><ul>${s[1].map(p=>`<li>${p}</li>`).join('')}</ul></details>`).join('');
 document.title='امتحانات تالتة ثانوي '+cur.name+' | YA ثانوية عامة';
 const md=document.querySelector('meta[name="description"]');if(md)md.setAttribute('content','أنا جهزت لك امتحانات تالتة ثانوي '+cur.name+' وملخصات وأسئلة بشرح بسيط وامتحان بنمط الوزارة ومراجعة أخطاء.');
 renderSubjectControls()}
$('startBtn').onclick=()=>{if(!confirmOverwriteRound())return;if(!ensureName())return;const qs=filteredQuestions();if(!qs.length)return;
 clearRound();heartsLimit=!!($('heartsToggle')&&$('heartsToggle').checked);
 cur=Object.assign({},baseCur,{questions:shuffle(qs)});
 modeLabel=(selectedChapter<0?'المادة كلها':'باب '+(selectedChapter+1)+': '+baseCur.chapters[selectedChapter])+' · '+diffName(selectedDiff)+(heartsLimit?' · ❤️ ٣ قلوب':' · ♾️ من غير حد قلوب');
 isRetry=false;examMode=false;challenge=null;sessionPointsAdded=false;qi=0;score=0;hearts=3;streak=0;answered=0;correctCount=0;mistakes=[];qTimes=[];roundPhase='open';lastChoice=null;show('quizView');renderQ()};
function pickExamQuestions(n){const pool=baseCur.questions.filter(q=>q[6]!=='essay');const weights=CHAPTER_WEIGHTS[baseCur.id]||baseCur.chapters.map(()=>1);
 let picked=[],used=new Set();
 baseCur.chapters.forEach((_,ci)=>{const quota=Math.max(1,Math.round(n*(weights[ci]||0)/100));const qs=shuffle(pool.filter(q=>q._chapter===ci));qs.slice(0,quota).forEach(q=>{if(picked.length<n&&!used.has(q)){used.add(q);picked.push(q)}})});
 shuffle(pool).forEach(q=>{if(picked.length<n&&!used.has(q)){used.add(q);picked.push(q)}});
 return shuffle(picked).slice(0,Math.min(n,pool.length))}
function startExam(n,minutes,label,qsOverride){if(!confirmOverwriteRound())return;if(!ensureName())return;const qs=qsOverride||pickExamQuestions(n);if(!qs.length)return;
 clearRound();heartsLimit=false;
 cur=Object.assign({},baseCur,{questions:qs});modeLabel=label;isRetry=false;examMode=true;examTotalSec=minutes*60;examEnd=Date.now()+examTotalSec*1000;
 sessionPointsAdded=false;qi=0;score=0;hearts=3;streak=0;answered=0;correctCount=0;mistakes=[];qTimes=[];roundPhase='open';lastChoice=null;show('quizView');renderQ()}
$('examBtn').onclick=()=>{challenge=null;const spec=EXAM_SPECS[baseCur.id]||[40,180];startExam(spec[0],spec[1],'📝 امتحان بنمط الوزارة (تقريبي)')};
$('quickBtn').onclick=()=>{challenge=null;startExam(10,5,'⚡ امتحان سريع 10 أسئلة / 5 دقايق')};
$('review20Btn').onclick=()=>{challenge=null;const pool=baseCur.questions.filter(q=>q[6]!=='essay');
 const weights=CHAPTER_WEIGHTS[baseCur.id]||[];let picked=[],used=new Set();
 const ranked=pool.slice().sort((a,b)=>(((b[8]==='past')-(a[8]==='past'))*10)+((weights[b._chapter]||0)-(weights[a._chapter]||0))+((b._diff==='hard')-(a._diff==='hard'))*5);
 baseCur.chapters.forEach((_,ci)=>{const quota=Math.max(2,Math.round(20*(weights[ci]||10)/100));ranked.filter(q=>q._chapter===ci).slice(0,quota).forEach(q=>{if(picked.length<20&&!used.has(q)){used.add(q);picked.push(q)}})});
 ranked.forEach(q=>{if(picked.length<20&&!used.has(q)){used.add(q);picked.push(q)}});
 startExam(20,5,'🔥 مراجعة قبل الامتحان: أهم 20 سؤال',shuffle(picked))};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function challengeQuestions(sid,seed){const sub=DATA.find(s=>s.id===sid);if(!sub)return[];const pool=sub.questions.filter(q=>q[6]!=='essay').slice();const rnd=mulberry32(seed);
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,10)}
function encodeChallenge(c){return btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function decodeChallenge(t){try{return JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){return null}}
$('challengeBtn').onclick=async()=>{await loadQuestions(baseCur);const seed=(challenge&&challenge.seed)||Math.floor(Math.random()*1e9);
 const opp=challenge?challenge:null;challenge={seed:seed,oppName:opp?opp.oppName:null,oppScore:opp?opp.oppScore:null};
 startExam(10,5,'🏆 تحدي صديق',challengeQuestions(baseCur.id,seed))};
$('printBtn').onclick=()=>{const pool=filteredQuestions();if(!pool.length){alert('مفيش أسئلة بالاختيار ده عشان أطبعها');return}
 const qs=shuffle(pool).slice(0,20);const w=window.open('','_blank');
 if(!w){alert('اسمح بالنوافذ المنبثقة عشان أفتح لك نسخة الطباعة');return}
 const chapterName=selectedChapter<0?'المادة كلها':'باب '+(selectedChapter+1)+': '+baseCur.chapters[selectedChapter];
 const sel=chapterName+' · '+diffName(selectedDiff)+' · '+qs.length+' سؤال';
 const body=qs.map((q,i)=>q[6]==='essay'
  ?'<div class="q"><b>'+(i+1)+'. '+esc(q[0])+'</b><div class="lines"><span></span><span></span><span></span><span></span></div></div>'
  :'<div class="q"><b>'+(i+1)+'. '+esc(q[0])+'</b>'+q[1].map((o,pos)=>'<div class="opt">'+'أبجد'[pos]+'. '+esc(o)+'</div>').join('')+'</div>').join('');
 const key=qs.map((q,i)=>'<div class="q"><b>'+(i+1)+'.</b> '+(q[6]==='essay'?esc(modelText(q)).replace(/\n/g,'<br>'):esc(q[1][q[2]])+' — '+esc(q[3]))+'</div>').join('');
 w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>أسئلة '+esc(baseCur.name)+' — YA ثانوية عامة</title><style>body{font-family:sans-serif;line-height:1.9;padding:24px;color:#111}h1{font-size:20px}.sub{color:#444}.q{margin:14px 0;break-inside:avoid;page-break-inside:avoid}.opt{margin-inline-start:18px}.lines span{display:block;border-bottom:1px solid #999;height:30px}.key{break-before:page;page-break-before:always}button{font-size:16px;padding:10px 18px}@media print{button{display:none}body{padding:0}}@page{margin:16mm}</style></head><body><h1>أنا جهزت لك أسئلة '+esc(baseCur.name)+' — تالتة ثانوي</h1><p class="sub">'+esc(sel)+'</p>'+body+'<div class="key"><h1>نموذج الإجابة</h1>'+key+'</div><button onclick="window.print()">اطبع / احفظ PDF</button></body></html>');
 w.document.close();try{w.focus()}catch(e){}};
function renderQ(){
 qStart=Date.now();
 locked=false;if(!restoringRound){hintUsed=false;roundPhase='open';lastChoice=null}window._essayShown=false;window._essaySnapshot=null;const q=cur.questions[qi];
 const hb=$('hintBtn');hb.disabled=false;hb.textContent=tr('💡 تلميح (-10 نقط)','💡 Hint (-10 points)');$('hudTimer').classList.remove('warn');
 $('hudMode').textContent='👤 '+profile.name+' · '+cur.name+' · '+modeLabel;
 $('hudQ').textContent=`سؤال ${qi+1} / ${cur.questions.length} · ${diffLabel(q._diff)}`;
 updateHud();
 $('qProg').style.width=(qi/cur.questions.length*100)+'%';const pw=$('qProgWrap');if(pw)pw.setAttribute('aria-valuenow',Math.round(qi/cur.questions.length*100));
 $('qText').textContent=(q[8]==='past'?'📄 بنمط امتحانات سابقة: ':'')+q[0];
 const isLab=!!q[5];$('labBox').className=isLab?'lab':'lab hidden';
 if(isLab)resetLab(q);
 $('labMsg').textContent='التجربة مستنية اختيارك…';$('labEq').classList.add('hidden');
 if(q[6]==='essay'){$('opts').innerHTML='<textarea id="essayBox" oninput="essayInput()" placeholder="اكتب إجابتك هنا بكلماتك… (30 حرف و8 كلمات مختلفة على الأقل)"></textarea><div id="essayCount" style="color:#b9b9c4;margin-top:6px">0 / 30 حرف · 0 / 8 كلمات مختلفة — اكتب إجابتك الأول</div><button class="btn" id="showEssayBtn" disabled onclick="showEssay()">شوف الإجابة النموذجية 📝</button>'}
 else{const order=shuffle(q[1].map((o,i)=>i));$('opts').innerHTML=order.map((orig,pos)=>`<button class="opt" aria-label="${tr('اختيار','Option')} ${pos+1}: ${esc(q[1][orig])}" data-orig="${orig}" onclick="answer(${orig})">${'أبجد'[pos]}. ${q[1][orig]}</button>`).join('')}
 $('feedback').className='feedback hidden';$('hint').className='feedback hidden';$('nextBtn').classList.add('hidden');$('hintBtn').classList.toggle('hidden',examMode);
 clearInterval(timer);
 if(examMode){const tick=()=>{timeLeft=Math.max(0,Math.round((examEnd-Date.now())/1000));const mm=String(Math.floor(timeLeft/60)).padStart(2,'0'),ss=String(timeLeft%60).padStart(2,'0');const el=$('hudTimer');el.textContent='⏱ '+mm+':'+ss;el.classList.toggle('warn',timeLeft<=60);if(timeLeft<=0){clearInterval(timer);finish()}};tick();timer=setInterval(tick,1000)}
 else{timeLeft=q[6]==='essay'?300:60;updateTimer();
 timer=setInterval(()=>{timeLeft--;updateTimer();if(timeLeft<=0){clearInterval(timer);if(q[6]==='essay'){const f=$('feedback');f.className='feedback no';f.textContent='⏰ خلص الوقت! اكتب إجابتك (30 حرف و8 كلمات مختلفة على الأقل) وبعدين دوس «شوف الإجابة النموذجية» بنفسك.'}else answer(-1)}},1000)}
 if(!restoringRound)saveRound();
}

function labColors(q){const t=(q[0]+' '+(q[5]||'')).toLowerCase();
 if(/بروم|br₂|br2/.test(t))return['#d97706','#fbbf24'];
 if(/كبريتات النحاس|cuso/.test(t))return['#2563eb','#93c5fd'];
 if(/فينولفثالين|تعادل/.test(t))return['#db2777','#f9a8d4'];
 if(/لهب|صوديوم/.test(t))return['#ea580c','#fdba74'];
 if(/كلور|حمض/.test(t))return['#65a30d','#bef264'];
 if(/كربونات|راسب|كبريتات/.test(t))return['#7c3aed','#c4b5fd'];
 return['#0891b2','#67e8f9']}
function makeBubbles(n,fast){const liq=$('liquid');liq.innerHTML='';for(let k=0;k<n;k++){const b=document.createElement('span');b.className='bubble';const sz=5+((k*7)%10);b.style.width=b.style.height=sz+'px';b.style.left=(6+((k*13)%86))+'%';b.style.animationDuration=((fast?.55:1.15)+((k%5)*.13))+'s';b.style.animationDelay=(k*.11)+'s';liq.appendChild(b)}}
function resetLab(q){const lab=$('labBox'),c=labColors(q);lab.style.setProperty('--liq',c[0]);lab.style.setProperty('--liq2',c[1]);lab.style.setProperty('--rx','0deg');lab.style.setProperty('--ry','0deg');makeBubbles(7,false)}
(function(){const lab=document.getElementById('labBox');if(!lab)return;
 function tilt(e){const r=lab.getBoundingClientRect(),x=((e.clientX-r.left)/r.width-.5),y=((e.clientY-r.top)/r.height-.5);lab.style.setProperty('--ry',(x*16)+'deg');lab.style.setProperty('--rx',(-y*10)+'deg')}
 lab.addEventListener('pointermove',tilt);lab.addEventListener('pointerleave',()=>{lab.style.setProperty('--rx','0deg');lab.style.setProperty('--ry','0deg')})})();
function essayStats(v){const t=(v||'').trim();const words=t.toLowerCase().match(/[\p{L}\p{N}]+/gu)||[];const distinct=new Set(words.filter(w=>w.length>=2));return{chars:t.length,distinct:distinct.size,ok:t.length>=30&&distinct.size>=8}}
function essayInput(){const box=$('essayBox');if(!box)return;const st=essayStats(box.value);const c=$('essayCount');if(c)c.textContent=st.chars+' / 30 حرف · '+st.distinct+' / 8 كلمات مختلفة'+(st.ok?' ✅ تقدر تشوف الإجابة النموذجية':' — كمّل كتابة بكلمات مختلفة');const b=$('showEssayBtn');if(b)b.disabled=!st.ok;if(roundPhase==='open')saveRound()}
$('hintBtn').onclick=()=>{if(hintUsed||locked)return;hintUsed=true;const hb=$('hintBtn');hb.disabled=true;hb.textContent='💡 استخدمت التلميح';const q=cur.questions[qi];$('hint').textContent='💡 '+(q[4]||'فكر في الفكرة الأساسية.');$('hint').classList.remove('hidden');score=Math.max(0,score-10);updateHud();saveRound()};

/* كل نقطة أساسية ليها مرادفات، عشان الإجابة الصح بصياغة تانية تتحسب */
const ESSAY_RUBRIC=[
 ['دور الهرمونات في تنظيم الدورة الشهرية',[['FSH'],['حويصلة','حويصله'],['الإستروجين','الاستروجين'],['بطانة الرحم','بطانه الرحم'],['LH'],['التبويض'],['الجسم الأصفر','الجسم الاصفر'],['البروجسترون']]],
 ['تكوين الحيوانات المنوية وتكوين البويضات',[['الأنابيب المنوية','الانابيب المنوية'],['الخصية','الخصيه'],['أربع','اربع'],['المبيض'],['بويضة ناضجة واحدة','بويضه واحده'],['أجسام قطبية','اجسام قطبية'],['السيتوبلازم'],['أحادية','احاديه','الميوزي']]],
 ['الإخصاب المزدوج',[['حبة اللقاح','أنبوبة اللقاح','انبوبة اللقاح'],['نواتين ذكريتين','نواة ذكرية'],['البويضة'],['زيجوت','جنين'],['النواتين القطبيتين','النواه القطبيه'],['إندوسبرم','اندوسبرم'],['ثلاثي'],['بذرة'],['ثمرة','جدار المبيض']]],
 ['قارن بين التكاثر الجنسي واللاجنسي',[['مشيجين','أمشاج','امشاج'],['أبوين','ابوين'],['تنوع وراثي','تنوع'],['فرد واحد'],['دون إخصاب','بدون إخصاب','لا إخصاب'],['يشبه الأم','يشبه الام','مطابق'],['سريع','سرعة'],['تكيف','تغير الظروف']]],
 ['أعرب',[['إن','ان'],['اسم إن','اسمها'],['منصوب','نصب'],['نعت','صفة','صفه'],['خبر إن','خبرها'],['مرفوع','رفع']]],
 ['الفرق بين كان وإن',[['كان','كان واخواتها'],['ترفع الاسم','اسمها مرفوع','الاسم مرفوع'],['تنصب الخبر','خبرها منصوب','الخبر منصوب'],['إن','ان'],['تنصب الاسم','اسمها منصوب','الاسم منصوب'],['ترفع الخبر','خبرها مرفوع','الخبر مرفوع']]],
 ['الفكرة الرئيسية',[['فقرة','النص','القطعة'],['جملة مفتاحية','الجملة الأساسية','العنوان الفرعي'],['يلخص','تلخيص','ألخص','اختصر'],['فكرة','موضوع','عن ماذا','بيتكلم عن']]],
 ['الإحياء والبعث',[['البارودي','شوقي','حافظ'],['محاكاة القدماء','تقليد القدماء','إحياء التراث','التراث'],['الديوان','العقاد','شكري','المازني'],['التجديد','الصدق','الوجدان','الذاتية'],['وحدة القصيدة','الوحدة العضوية','القصيدة العضوية']]],
 ['معنى كلمة',[['السياق','الجملة'],['قبلها','بعدها','حولها'],['بديل','بديلا','مرادف','مرادفا','استبدل'],['المعنى العام','يناسب','يلائم']]],
 ['عناصر القصة القصيرة',[['شخصيات','شخصية'],['حدث','أحداث','حبكة'],['زمان','مكان'],['صراع','عقدة'],['نهاية','حل']]],
 ['همزة الوصل',[['الوصل','وصل'],['تنطق في البدء','أول الكلام','بدء الكلام'],['تسقط','لا تنطق'],['القطع','قطع'],['تنطق دائما','دائما','في البدء والوصل']]],
 ['الممنوع من الصرف',[['لا ينون','من غير تنوين','بدون تنوين'],['يجر بالفتحة','الجر بالفتحة'],['مساجد','مفاعل','صيغة منتهى الجموع'],['أل','الاضافة','الإضافة','يضاف']]],
 ['technology wisely',[['technology','phone','internet','apps'],['plan','schedule','organize','time'],['social media','distraction','notifications'],['timer','breaks','limit']]],
 ['present perfect and past simple',[['past simple','past'],['present perfect','have','has'],['finished','specific time','yesterday'],['experience','result','just','already']]],
 ['inviting',[['dear','hello','hi'],['study together','revise together','study with me'],['friday','tomorrow','weekend'],['looking forward','see you','reply']]],
 ['Reading is the key',[['reading','books'],['vocabulary','words','language'],['memory','focus','knowledge'],['success','achieve','future']]],
 ['التوازي لا على التوالي',[['التوازي','متوازية','بالتوازي'],['نفس الجهد','جهد واحد','220'],['مسار مستقل','دائرة مستقلة','كل جهاز لوحده','منفصل'],['التوالي','متسلسلة','بالتوالي']]],
 ['المحرك الكهربي والدينامو',[['المحرك','موتور'],['ميكانيكية','حركة','دوران'],['الدينامو','مولد'],['الحث','كهرومغناطيسي','مجال مغناطيسي'],['فلمنج','اليد اليسرى','اليد اليمنى']]],
 ['تردده أقل من التردد الحرج',[['طاقة الفوتون','طاقة الضوء','الفوتون'],['التردد','تردد'],['دالة الشغل','طاقة الربط','اللازمة للخروج'],['الشدة','عدد الفوتونات','السطوع']]],
 ['قدرة سخان',[['التيار','أمبير','5'],['القدرة','واط','1100'],['الطاقة','2.2','كيلووات']]],
 ['تميز عمليًا بين محلول كبريتات',[['كلوريد الباريوم','باريوم'],['راسب أبيض','راسب ابيض'],['كبريتات الباريوم','baso4'],['نترات الفضة','فضة'],['كلوريد الفضة','agcl']]],
 ['الخلية الجلفانية وخلية التحليل',[['جلفانية','جلفاني'],['تلقائي','من نفسه'],['تحليلية','تحليل كهربي','مصدر خارجي'],['أنود','القطب السالب','القطب الموجب'],['أكسدة','اكسدة'],['كاثود'],['اختزال']]],
 ['يزيل الإيثين لون ماء البروم',[['رابطة ثنائية','رابطه مزدوجة','مزدوجة'],['إضافة','اضافة','يضاف'],['بروم','ماء البروم'],['إيثان','ايثان'],['مشبع','مشبعة']]],
 ['زيادة الضغط على اتزان',[['مولات','عدد المولات'],['الأقل','اقل'],['أمونيا','نشادر'],['لوشاتيليه','لو شاتيليه']]],
 ['المناعة النشطة والمناعة السلبية',[['نشطة','نشطه'],['أجسام مضادة','اجسام مضاده'],['ذاكرة','خلايا ذاكرة'],['لقاح','تطعيم'],['سلبية','سلبيه'],['مصل','جاهزة']]],
 ['رحلة جين',[['نسخ','استنساخ'],['mrna','رنا مرسال','المرسال'],['ريبوسوم','ريبوسومات'],['ترجمة','ترجمه'],['أحماض أمينية','احماض امينية'],['بروتين','سلسلة']]],
 ['الانقسام الميتوزي والميوزي',[['ميتوزي','متساوي'],['خليتين','2'],['46','كامل العدد'],['ميوزي','اختزالي','منصف'],['أربع','4'],['23','نصف العدد'],['مشيج','جاميت','حيوان منوي','بويضة']]],
 ['الحد العام في مفكوك ذات الحدين',[['الحد العام','ح ر'],['توافيق','اختيار'],['الأس','اس'],['التباديل','ترتيب'],['دون ترتيب','من غير ترتيب','لا يهم الترتيب']]],
 ['الصورة المثلثية للعدد المركب',[['المقياس','طول','ل'],['الزاوية','السعة','ثيتا'],['جتا','cos'],['جا','sin'],['ديموافر','القوى','الجذور']]],
 ['المشتقة الأولى والقيم العظمى',[['المشتقة الأولى','المشتقه الاولى'],['نقطة حرجة','نقطه حرجه','تساوي صفر'],['عظمى','صغرى'],['إشارة المشتقة','اشاره المشتقه','تغير الإشارة'],['التكامل المحدود','المساحة تحت المنحنى','مساحه']]],
 ['شروط اتزان جسم',[['محصلة القوى','مجموع القوى'],['صفر'],['العزوم','مجموع العزوم'],['المركبات','س وص'],['الاحتكاك','معامل الاحتكاك']]],
 ['قانون نيوتن الثاني',[['نيوتن الثاني','قانون نيوتن'],['الكتلة','كتله'],['العجلة','عجله'],['كمية الحركة','كميه الحركه'],['الدفع','التغير في كمية الحركة']]],
 ['حركة المقذوفات',[['أفقية','افقيه'],['سرعة ثابتة','سرعه ثابته'],['رأسية','راسيه'],['الجاذبية','عجلة الجاذبية'],['45','المدى الأقصى','اقصى مدى']]],
 ['بناء محمد علي للدولة الحديثة',[['محمد علي'],['الجيش','الأسطول'],['التعليم','المدارس','البعثات'],['الزراعة','الصناعة'],['معاهدة لندن','1840'],['الشام','التوسع']]],
 ['ثورة 1919 وأهدافها',[['سعد زغلول','الوفد'],['الاستقلال','جلاء','الاحتلال'],['نفي','اعتقال'],['تصريح 28 فبراير','1922'],['دستور 1923','1923']]],
 ['سايكس بيكو ووعد بلفور',[['سايكس بيكو'],['تقسيم','المشرق العربي'],['وعد بلفور','بلفور'],['1917'],['فلسطين'],['وطن قومي','اليهود']]],
 ['مقومات قيام الدولة',[['إقليم','اقليم'],['شعب','سكان'],['حكومة','حكومه'],['سيادة','سياده'],['مقومات طبيعية','الموقع','الموارد'],['مقومات بشرية','الاقتصاد']]],
 ['أنواع الحدود السياسية',[['طبيعية','طبيعيه'],['صناعية','صناعيه'],['هندسية','هندسيه'],['الترسيم','عدم وضوح'],['نزاعات','مشكلات الحدود']]],
 ['التكتلات الاقتصادية والأحلاف',[['تكتلات اقتصادية','تكتل اقتصادي'],['الاتحاد الأوروبي','آسيان','الكوميسا'],['التجارة','السوق','التكامل الاقتصادي'],['أحلاف عسكرية','حلف عسكري'],['الناتو','الدفاع المشترك']]],
 ['أخلاق البيئة ومسؤولية الإنسان',[['أخلاق البيئة','اخلاق البيئه'],['مسؤولية','مسئولية'],['الطبيعة','البيئة'],['الأجيال القادمة','الاجيال القادمه'],['التلوث','الموارد']]],
 ['أوهام بيكون الأربعة',[['القبيلة','القبيله'],['الكهف'],['السوق'],['المسرح'],['التفكير العلمي','الملاحظة']]],
 ['الاتفاق والاختلاف عند مل',[['الاتفاق'],['الاختلاف'],['العلة','السبب'],['الظاهرة','الظاهره'],['حالات','مقارنة']]],
 ['نظريات التعلم عند بافلوف',[['بافلوف','شرطي'],['ثورندايك','محاولة وخطأ'],['سكنر','إجرائي','التعزيز'],['باندورا','الملاحظة','النموذج'],['الخبرة','الممارسة']]],
 ['مفهوم الذكاء',[['الذكاء'],['التكيف','حل المشكلات'],['العامل العام','سبيرمان'],['ذكاءات متعددة','جاردنر'],['قياس','اختبارات']]],
 ['التنشئة الاجتماعية والضبط الاجتماعي',[['التنشئة الاجتماعية','التنشئه الاجتماعيه'],['الأسرة','الاسره'],['المدرسة','الإعلام'],['الضبط الاجتماعي'],['القانون','العادات']]],
 ['أنواع الصخور',[['نارية','ناريه'],['الصهارة','الماجما'],['رسوبية','رسوبيه'],['الترسيب','الرواسب'],['متحولة','متحوله'],['الحرارة والضغط']]],
 ['حركة الصفائح التكتونية',[['الصفائح التكتونية','الصفائح'],['تيارات الحمل'],['الزلازل'],['البراكين'],['الجبال','التصادم','الانزلاق']]],
 ['الأحافير المرشدة',[['الأحافير المرشدة','الاحافير المرشده'],['عمر الطبقات','عمر الطبقة','عمر محدد للطبقات'],['انتشار واسع','واسعة الانتشار','انتشارا واسعا','انتشرت'],['عمر زمني قصير','فترة قصيرة','فترة زمنية قصيرة'],['الزمن الجيولوجي','الحقب']]],
 ['importance du sport pour la santé',[['sport','activité physique'],['santé','sante'],['corps','muscles'],['énergie','energie','forme'],['régulièrement','chaque semaine','souvent']]],
 ['protéger l’environnement',[['environnement'],['pollution','déchets','dechets'],['recycler','tri'],['eau','énergie','energie'],['arbres','nature']]],
 ['journée à l’école',[['école','ecole'],['matin'],['cours','classe'],['amis','professeur'],['apprendre','étudier','etudier']]]
];
function normText(t){return (t||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[إأآ]/g,'ا').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim()}
function normWords(t){return normText(t).split(' ').filter(Boolean).map(w=>w.replace(/^(وال|فال|بال|كال|ال)/,'').replace(/^(و|ف)/,''))}
function essayRubric(q,text){const row=ESSAY_RUBRIC.find(r=>q[0].indexOf(r[0])>=0);if(!row)return null;
 const raw=String(text||'');
 const words=normWords(raw),distinct=new Set(words);
 const nw=' '+words.join(' ')+' ';
 const has=alt=>{const a=normWords(alt).join(' ');return !!a&&nw.indexOf(' '+a+' ')>=0};
 const hit=[],miss=[];
 row[1].forEach(group=>{const alts=Array.isArray(group)?group:[group];(alts.some(has)?hit:miss).push(alts[0])});
 /* التغطية الحقيقية دايمًا من كل الإجابة، وسقف 40% للنقط بس لو دي قائمة كلمات مش جملة شارحة */
 const pct=Math.round(hit.length/row[1].length*100);
 const segments=raw.split(/[.!؟?؛;\n]+/).map(x=>normWords(x).length).filter(n=>n>0);
 const longest=segments.length?Math.max.apply(null,segments):0;
 const shortSegs=segments.filter(n=>n<6).length;
 const commaSegs=raw.split(/[،,]+/).map(x=>normWords(x).length).filter(n=>n>0);
 const shortComma=commaSegs.filter(n=>n<4).length;
 const rawWords=normText(raw).split(' ').filter(Boolean);
 const fn=new Set(['في','من','الي','على','علي','ان','ما','لا','لم','لن','هو','هي','كان','تكون','يكون','لان','بسبب','عندما','ثم','بعد','قبل','حيث','لذلك','لكن','مع','عن','عند','بين','خلال','اما','او','و','ف','كل','اي','اذا','لو','حتي','حتى','الذي','التي','الذين','هذا','هذه','ذلك','تلك','كما','كي','لكي','بينما','رغم','ليس','ليست','كانت','يجب','يمكن','وما','ولا','فلا','وهو','وهي','ثم','نحو','اذن','ولهذا','لذلك','تحت','فوق','لدى','اثناء','أثناء','للام','للنمو','the','a','an','and','or','to','of','in','on','is','are','was','were','because','when','then','with','for','that','this','it','they','we','you','le','la','les','de','des','du','et','est','sont','dans','pour','avec','que','qui','au','aux','en','je','tu','il','elle','nous','vous','parce','quand']);
 const fnCount=rawWords.filter(w=>fn.has(w)).length;
 const numeric=(raw.match(/[0-9٠-٩]+/g)||[]).length;
 let listLike=(segments.length>=3&&shortSegs>=Math.ceil(segments.length*0.6)&&(longest<10||fnCount<=2))||longest<6||fnCount===0||(fnCount<=1&&longest<12)||(commaSegs.length>=5&&shortComma>=Math.ceil(commaSegs.length*0.7)&&fnCount<=4);
 if(numeric>=4&&pct>=60)listLike=false;
 const qualityOk=!listLike&&words.length>=10&&distinct.size>=8&&longest>=6&&(fnCount>=2||(fnCount>=1&&longest>=12)||numeric>=4);
 const effectivePct=listLike?Math.min(pct,40):pct;
 return {hit:hit,miss:miss,pct:pct,effectivePct:effectivePct,qualityOk:qualityOk,listLike:listLike}}
function essayPoints(rub){return rub?Math.round(150*rub.effectivePct/100):0}
function showEssay(){if(locked||window._essayShown)return;const box=$('essayBox');if(!box||!essayStats(box.value).ok){essayInput();return}window._essayShown=true;window._essaySnapshot=box.value;box.disabled=true;const sb=$('showEssayBtn');if(sb)sb.disabled=true;roundPhase='essayShown';clearInterval(timer);$('hudTimer').classList.remove('warn');const q=cur.questions[qi];
 const f=$('feedback');f.className='model';
 const rub=essayRubric(q,box.value);const pts=essayPoints(rub);
 f.innerHTML=(rub?('<b>✅ غطيت '+rub.pct+'% من النقط الأساسية ('+rub.hit.length+' من '+(rub.hit.length+rub.miss.length)+')</b> — المرادفات بتتحسب. التصحيح بالكلمات، مش بيقيس الفهم.'+(rub.hit.length?'<br>✔ موجود: '+rub.hit.map(esc).join('، '):'')+(rub.miss.length?'<br>✘ ناقص: '+rub.miss.map(esc).join('، '):'')+'<br>⭐ لو قيّمت نفسك «صح» هتاخد <b>'+pts+' من 150 نقطة</b>.'+(rub.listLike?'<br>دي قائمة كلمات مش جملة شارحة، فالنقط بسقف 40% رغم تغطيتك '+rub.pct+'%. اكتبها جملة شارحة المرة الجاية.':'')+(rub.pct>=60&&!rub.listLike?'<br>إجابتك قريبة من النموذجية، راجعها وقيّم نفسك بصدق.':rub.pct<60?'<br>لسه ناقصك نقط أساسية، كمّلها من النموذج تحت.':'')+'<br><br>'):('<b>⭐</b> السؤال ده مالوش تصحيح آلي — قارن بالنموذج وقيّم نفسك للمراجعة بس.<br><br>'))+'<b>📝 الإجابة النموذجية:</b><br>'+esc(modelText(q)).replace(/\n/g,'<br>')+'<br><br>قارن إجابتك بيها: جبت النقط الأساسية؟<div class="gradeRow"><button class="btn" onclick="gradeEssay(true)">✅ إجابتي صح (+'+pts+' نقطة)</button><button class="btn ghost" onclick="gradeEssay(false)">❌ لسه ناقصاني</button></div>';
 $('hintBtn').classList.add('hidden');saveRound();}
function gradeEssay(ok){if(locked)return;locked=true;answered++;roundPhase='feedback';lastChoice=null;const q=cur.questions[qi];const box=$('essayBox');
 const rub=essayRubric(q,window._essaySnapshot!=null?window._essaySnapshot:(box?box.value:''));const pts=ok?essayPoints(rub):0;
 const effectiveOk=ok&&!!rub&&rub.qualityOk&&rub.pct>=50;
 recordMastery(q,effectiveOk);qTimes.push((Date.now()-qStart)/1000);
 if(effectiveOk){correctCount++;streak++}else{streak=0;if(heartsLimit)hearts--;mistakes.push({q:q[0],correct:'راجع الإجابة النموذجية تحت',explain:modelText(q),ref:q})}
 score+=pts;
 const f=$('feedback');f.className='feedback '+(effectiveOk?'ok':'no');
 f.innerHTML=(effectiveOk?'✅ عاش! ':'📌 راجعها تاني. ')+'<b>+'+pts+' من 150 نقطة</b>'+(rub?' (غطيت '+rub.pct+'% من النقط الأساسية، والمرادفات اتحسبت'+(rub.listLike?'، والنقط بسقف 40% عشان دي قائمة كلمات':'')+')':' (مفيش نقط آلية عشان مفيش معايير كلمات للسؤال ده)')+(ok&&!effectiveOk?'<br>خدت نقط جزئية على قد تغطيتك، بس السؤال اتحسب للمراجعة عشان '+(rub&&rub.listLike?'الإجابة قائمة كلمات مش جملة شارحة.':'النقط الأساسية اللي ظهرت أقل من النص.'):'')+'<br><b>الإجابة النموذجية:</b><br>'+esc(modelText(q)).replace(/\n/g,'<br>')+(heartsLimit?`<br>قلوب باقية: ${hearts}`:'<br>♾️ مفيش حد قلوب في المراجعة دي، كمّل للآخر.');
 updateHud();
 $('nextBtn').classList.remove('hidden');
 $('nextBtn').textContent=((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)?tr('شوف النتيجة 🏁','See result 🏁'):tr('التالي ⬅','Next ⬅');saveRound();}
function answer(i){
 if(locked)return;locked=true;answered++;
 const q=cur.questions[qi],ok=i===q[2];recordMastery(q,ok);qTimes.push((Date.now()-qStart)/1000);
 roundPhase='feedback';lastChoice=i;
 if(examMode){if(ok){correctCount++;score+=20}else{mistakes.push({q:q[0],correct:q[1][q[2]],explain:q[3],ref:q})}
  document.querySelectorAll('.opt').forEach(b=>b.disabled=true);updateHud();saveRound();
  setTimeout(()=>{if(qi>=cur.questions.length-1)finish();else{qi++;renderQ()}},200);return}
 clearInterval(timer);
 document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const orig=+b.dataset.orig;if(orig===q[2])b.classList.add('correct');if(orig===i&&!ok)b.classList.add('wrong')});
 if(ok){correctCount++;streak++;score+=Math.round((100+Math.min(10,Math.max(0,Math.ceil(timeLeft/6))))*diffMult(q))}else{if(heartsLimit)hearts--;streak=0;mistakes.push({q:q[0],correct:q[1][q[2]],explain:q[3],ref:q})}
 if(q[5]){const lab=$('labBox');lab.classList.add(ok?'success':'fail');
  $('labMsg').innerHTML=ok?'✅ التجربة نجحت! شوف الناتج:':'💨 التجربة باظت! الاختيار ده غلط، والناتج الصح:';
  $('labEq').textContent=q[5];$('labEq').classList.remove('hidden');
  makeBubbles(ok?26:4,ok)}
 const f=$('feedback');f.className='feedback '+(ok?'ok':'no');
 const others=q[1].filter((o,idx)=>idx!==q[2]);
 f.innerHTML=(ok?'✅ إجابة صح! ':'❌ غلط. ')+'<b>الإجابة الصح:</b> '+esc(q[1][q[2]])+'<br><b>ليه دي صح؟</b> '+esc(q[3])+'<br><b>ليه الباقي غلط؟</b> لأن ('+others.map(esc).join(' / ')+') لا تحقق شرط السؤال ولا تتفق مع الشرح اللي فوق.'+(heartsLimit?`<br>قلوب باقية: ${hearts}`:'<br>♾️ مفيش حد قلوب في المراجعة دي، كمّل للآخر.');
 updateHud();
 $('hintBtn').classList.add('hidden');$('nextBtn').classList.remove('hidden');
 $('nextBtn').textContent=((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)?tr('شوف النتيجة 🏁','See result 🏁'):tr('التالي ⬅','Next ⬅');
 saveRound();
}
$('nextBtn').onclick=()=>{if((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)finish();else{qi++;renderQ()}};
function finish(){
 clearInterval(timer);clearRound();const total=cur.questions.length,doneAll=answered>=total;
 const pct=examMode?(total?correctCount/total:0):(answered?correctCount/answered:0);
 const stars=(!examMode&&heartsLimit&&hearts<=0)?0:(pct>=0.9?3:pct>=0.7?2:pct>=0.5?1:0);
 $('resTitle').textContent=examMode?('📝 نتيجتك: '+Math.round(pct*100)+'%'):(heartsLimit&&hearts<=0?'💔 خلصت القلوب':doneAll?'🎉 خلصت '+cur.name:'📌 وقفت الجولة قبل ما تخلص');
 $('resStars').textContent='⭐'.repeat(stars)+'☆'.repeat(3-stars);
 $('resText').textContent=examMode?`${profile.name} · ${cur.name} · ${modeLabel} — جبت ${correctCount} صح من أصل ${countPhrase(total)} (${Math.round(pct*100)}%) · جاوبت ${countPhrase(answered)}${challenge&&challenge.oppScore!=null?(' · '+(challenge.oppName||'صاحبك')+' جاب '+challenge.oppScore+' صح من أصل '+countPhrase(total)+' — '+(correctCount>challenge.oppScore?'إنت كسبت 🏆':correctCount===challenge.oppScore?'تعادل 🤝':'هو كسب، جرّب تاني 💪')):''}`:`${profile.name} · ${cur.name} · ${modeLabel} — جاوبت ${countPhrase(answered)} من أصل ${countPhrase(total)} في الجولة، الصح ${correctCount} · غلطات ${mistakes.length} · نقط الجولة ${score}${heartsLimit?' · قلوب باقية '+Math.max(0,hearts):(modeLabel.indexOf('♾️')>=0?'':' · ♾️ من غير حد قلوب')}`;
 if(qTimes.length)$('resText').textContent+=' · ⏱ متوسط سرعتك '+(qTimes.reduce((a,b)=>a+b,0)/qTimes.length).toFixed(1)+' ثانية للسؤال';
 const clb=$('challengeLinkBox');
 if(challenge){const link=location.origin+location.pathname+'?c='+encodeChallenge({s:baseCur.id,seed:challenge.seed,score:correctCount,name:profile.name});$('challengeLink').value=link;clb.classList.remove('hidden')}else clb.classList.add('hidden');
 if(!isRetry&&!sessionPointsAdded){sessionPointsAdded=true;addPoints(score)}
 $('resPoints').textContent=isRetry?'🔁 دي مراجعة غلطات للتدريب، نقطها مش بتتضاف لرصيدك.':('🏆 +'+score+' نقطة اتضافت باسم '+profile.name+' · مجموع نقطك دلوقتي '+(profile.totalPoints||0));
 $('boardMini').innerHTML='<h3>'+(boardOnline?'🏆 لوحة الشرف العامة':'🏆 لوحة الشرف')+'</h3>'+boardHTML(5);
 $('mistakes').innerHTML=mistakes.length?'<h3>📌 مراجعة الغلطات ('+mistakes.length+')</h3>'+mistakes.map(m=>`<div class="mistakeCard"><div>${esc(m.q)}</div><div>✅ الصح: <b>${esc(m.correct)}</b></div><div style="color:#d8d8e0">الفكرة بسيطة: ${esc(m.explain).replace(/\n/g,'<br>')}</div></div>`).join(''):'<p>مفيش أخطاء، عاش! 🔥</p>';
 $('retryBtn').classList.toggle('hidden',!mistakes.length);
 if(!isRetry){const p=progress[baseCur.id]||{};p.best=Math.max(p.best||0,score);p.modes=p.modes||{};const mk=selectedChapter+'_'+selectedDiff;p.modes[mk]=Math.max(p.modes[mk]||0,score);if(!examMode&&selectedChapter<0&&selectedDiff==='mixed'&&doneAll&&(!heartsLimit||hearts>0))p.done=true;progress[baseCur.id]=p;save()}
 show('resultView');
}
$('retryBtn').onclick=()=>{if(!mistakes.length)return;clearRound();examMode=false;heartsLimit=false;challenge=null;const qs=mistakes.map(m=>m.ref);cur=Object.assign({},baseCur,{questions:qs});modeLabel='🔁 مراجعة الغلطات';isRetry=true;qi=0;score=0;hearts=3;streak=0;answered=0;correctCount=0;mistakes=[];roundPhase='open';lastChoice=null;show('quizView');renderQ()};
$('shareBtn').onclick=async()=>{const cl=$('challengeLink');const t=challenge&&cl&&cl.value?`${profile.name} جاب ${correctCount} من ${cur.questions.length} في تحدي ${cur.name} 🏆 تقدر تعديه؟ العب نفس الـ10 أسئلة: ${cl.value}`:`${profile.name} جاوب ${countPhrase(answered)} من أصل ${countPhrase(cur.questions.length)} في ${cur.name}، الصح ${correctCount} (${modeLabel}) وجمع ${score} نقطة على YA ثانوية عامة 🎮 ${location.href}`;
 if(navigator.share){try{await navigator.share({text:t})}catch(e){}}else{await navigator.clipboard.writeText(t);alert('اتنسخت النتيجة، ابعتها لصحابك')}};
function reportProblem(btn){
 let ctx='';
 try{
  if(profile&&profile.name)ctx+='\nاسمي: '+profile.name;
  if(cur&&!$('quizView').classList.contains('hidden')&&cur.questions[qi])ctx+='\nالمادة: '+cur.name+'\nالسؤال: '+cur.questions[qi][0];
  else if(baseCur&&!$('subjectView').classList.contains('hidden'))ctx+='\nالمادة: '+baseCur.name;
 }catch(e){}
 const text='سلام يا يوسف، عندي مشكلة / اقتراح تعديل في موقع YA ثانوية عامة:'+ctx+'\nالمشكلة أو التعديل اللي بقترحه: ';
 const w=window.open('https://t.me/youssef_alaidy?text='+encodeURIComponent(text),'_blank','noopener');
 const copied=navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(text).then(()=>true).catch(()=>false):Promise.resolve(false);
 copied.then(ok=>{if(btn){const old=btn.textContent;btn.textContent=w?'✅ البلاغ مكتوب في تيليجرام — دوس إرسال بس':(ok?'📋 المتصفح منع فتح تيليجرام، بس البلاغ اتنسخ — الصقه في تيليجرام وابعت':'⚠️ المتصفح منع فتح تيليجرام ومقدرناش ننسخ البلاغ');setTimeout(()=>btn.textContent=old,6000)}});
}

/* استكمال الجولة: الحالة بتتخزن بعد كل سؤال، ولو عملت reload ترجع لنفس السؤال بالنقط والتقدم */
function qNoun(n){return n===1?'سؤال':n===2?'سؤالين':(n>=3&&n<=10)?'أسئلة':n>=100?'سؤال':'سؤالًا'}
function countPhrase(n){return n===0?'ولا سؤال':n===1?'سؤال واحد':n===2?'سؤالين':n+' '+qNoun(n)}
function confirmOverwriteRound(){const st=readRound();if(!st)return true;const sub=DATA.find(s=>s.id===st.subjectId);
 return confirm('⚠️ عندك جولة لسه مخلصتش'+(sub?' في '+sub.name:'')+(st.modeLabel?' ('+st.modeLabel+')':'')+' — واصل لسؤال '+Math.min((st.qi||0)+1,st.qIndices.length)+' / '+st.qIndices.length+' ومعاك ⭐ '+(st.score||0)+' نقطة.\n\nلو بدأت جديد، الجولة دي هتتمسح.\nOK = امسح وابدأ · Cancel = خليها وأكملها.')}
const ROUND_KEY='yaThanaweyaRound';
function heartsText(){return examMode?'📝 من غير قلوب':heartsLimit?('❤️'.repeat(Math.max(0,hearts))+'🖤'.repeat(3-Math.max(0,hearts))):('♾️ من غير حد قلوب · غلطات '+mistakes.length)}
function updateHud(){if(!cur)return;$('hudScore').textContent=examMode?('✅ جاوبت '+answered+' / '+cur.questions.length):'⭐ '+score;$('hudHearts').textContent=heartsText();$('hudStreak').textContent=streak>1?'🔥 ×'+streak:''}
function qIndex(q){return baseCur?baseCur.questions.indexOf(q):-1}
function saveRound(){if(!cur||!baseCur||!cur.questions||!cur.questions.length)return;
 try{const st={v:1,savedAt:Date.now(),subjectId:baseCur.id,qIndices:cur.questions.map(qIndex),qi:qi,score:score,hearts:hearts,heartsLimit:heartsLimit,streak:streak,answered:answered,correctCount:correctCount,mistakes:mistakes.map(m=>({qi:qIndex(m.ref),q:m.q,correct:m.correct,explain:m.explain})),modeLabel:modeLabel,examMode:examMode,examEnd:examEnd,examTotalSec:examTotalSec,challenge:challenge,isRetry:isRetry,selectedChapter:selectedChapter,selectedDiff:selectedDiff,qTimes:qTimes,sessionPointsAdded:sessionPointsAdded,phase:roundPhase,lastChoice:lastChoice,hintUsed:hintUsed,essayText:($('essayBox')?$('essayBox').value:''),feedbackHTML:roundPhase==='feedback'?$('feedback').innerHTML:'',feedbackClass:roundPhase==='feedback'?$('feedback').className:''};
 if(st.qIndices.some(i=>i<0))return;
 localStorage.setItem(ROUND_KEY,JSON.stringify(st));
 if(!$('home').classList.contains('hidden')||!$('subjectView').classList.contains('hidden'))renderResumeBanner(st);}catch(e){}}
function readRound(){try{const st=JSON.parse(localStorage.getItem(ROUND_KEY)||'null');
 if(!st||st.v!==1||!DATA.some(s=>s.id===st.subjectId)||!Array.isArray(st.qIndices)||!st.qIndices.length)return null;
 if(Date.now()-(st.savedAt||0)>7*24*60*60*1000){localStorage.removeItem(ROUND_KEY);return null}
 return st}catch(e){return null}}
function clearRound(){try{localStorage.removeItem(ROUND_KEY)}catch(e){}renderResumeBanner(null)}
function renderResumeBanner(st){if(st===undefined)st=readRound();
 const els=[$('resumeBanner'),$('resumeBannerSubject')].filter(Boolean);if(!els.length)return;
 if(!st){els.forEach(el=>{el.classList.add('hidden');el.innerHTML=''});return}
 const sub=DATA.find(s=>s.id===st.subjectId);
 const html='<b>▶️ عندك جولة لسه مخلصتش — كمّلها من مكانك</b><br>'+esc(sub?sub.name:'')+' · '+esc(st.modeLabel||'')+' · سؤال '+Math.min((st.qi||0)+1,st.qIndices.length)+' / '+st.qIndices.length+' · ⭐ '+(st.score||0)+' نقطة<div class="resumeBtns"><button class="btn" onclick="resumeRound()">▶️ كمّل الجولة</button><button class="btn ghost" onclick="cancelRound()">✖ إلغاء الجولة وابدأ جديد</button></div>';
 els.forEach(el=>{el.classList.remove('hidden');el.innerHTML=html})}
async function resumeRound(){const st=readRound();if(!st){renderResumeBanner(null);return false}
 baseCur=DATA.find(s=>s.id===st.subjectId);
 try{await loadQuestions(baseCur)}catch(e){return false}
 if(st.qIndices.some(i=>i<0||i>=baseCur.questions.length)){clearRound();return false}
 cur=Object.assign({},baseCur,{questions:st.qIndices.map(i=>baseCur.questions[i])});
 qi=Math.min(Math.max(0,st.qi||0),cur.questions.length-1);score=st.score||0;hearts=st.hearts==null?3:st.hearts;heartsLimit=!!st.heartsLimit;streak=st.streak||0;answered=st.answered||0;correctCount=st.correctCount||0;
 mistakes=(st.mistakes||[]).map(m=>({q:m.q,correct:m.correct,explain:m.explain,ref:baseCur.questions[m.qi]})).filter(m=>m.ref);
 modeLabel=st.modeLabel||'';examMode=!!st.examMode;examEnd=st.examEnd||0;examTotalSec=st.examTotalSec||0;challenge=st.challenge||null;isRetry=!!st.isRetry;
 selectedChapter=st.selectedChapter==null?-1:st.selectedChapter;selectedDiff=st.selectedDiff||'mixed';qTimes=st.qTimes||[];sessionPointsAdded=!!st.sessionPointsAdded;
 roundPhase=st.phase||'open';lastChoice=st.lastChoice;hintUsed=!!st.hintUsed;
 restoringRound=true;show('quizView');renderQ();restoringRound=false;
 if(roundPhase==='essayShown'||roundPhase==='feedback'){const box=$('essayBox');if(box&&st.essayText){box.value=st.essayText;essayInput()}}
 if(roundPhase==='essayShown'){window._essayShown=false;showEssay()}
 else if(roundPhase==='feedback'){locked=true;clearInterval(timer);
  document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const orig=+b.dataset.orig;const q=cur.questions[qi];if(orig===q[2])b.classList.add('correct');if(orig===lastChoice&&lastChoice!==q[2])b.classList.add('wrong')});
  const f=$('feedback');if(st.feedbackHTML){f.innerHTML=st.feedbackHTML;f.className=st.feedbackClass||'feedback'}
  $('hintBtn').classList.add('hidden');const nb=$('nextBtn');nb.classList.remove('hidden');
  nb.textContent=((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)?'شوف النتيجة 🏁':'التالي ⬅';updateHud()}
 else if(hintUsed){const q=cur.questions[qi];$('hint').textContent='💡 '+(q[4]||'فكر في الفكرة الأساسية.');$('hint').classList.remove('hidden');const hb=$('hintBtn');hb.disabled=true;hb.textContent='💡 استخدمت التلميح'}
 saveRound();return true}
function cancelRound(){clearInterval(timer);clearRound();examMode=false;challenge=null;roundPhase='open';lastChoice=null;
 if(baseCur&&DATA.some(s=>s.id===baseCur.id))openSubject(baseCur.id,true,true);else goHome()}
function exitQuiz(){clearInterval(timer);saveRound();show('home');renderHome();renderResumeBanner()}

applyLang();renderHome();loadGlobalBoard();
(function(){const c=new URLSearchParams(location.search).get('c');const ch=c?decodeChallenge(c):null;
 if(ch&&DATA.some(s=>s.id===ch.s)){openSubject(ch.s);challenge={seed:ch.seed,oppName:ch.name,oppScore:ch.score};
  const n=$('challengeNote');if(n)n.textContent='🏆 '+(ch.name||'صاحبك')+' جاب '+ch.score+' من 10 في '+baseCur.name+' وبيتحداك في نفس الأسئلة. '+(profile.name?'دوس «تحدي صديق» عشان تلعب.':'اكتب اسمك ودوس «تحدي صديق» عشان تلعب.');return}
 openFromHash();renderResumeBanner()})();
function openFromHash(){const h=(location.hash||'').slice(1);
 if(h&&DATA.some(s=>s.id===h)){if(!(baseCur&&baseCur.id===h&&!$('subjectView').classList.contains('hidden')))openSubject(h);return true}
 if(!h||h==='home'){if($('home').classList.contains('hidden'))goHome();return true}
 return false}
addEventListener('hashchange',openFromHash);

/* Study reminder opt-in */
const REM_KEY='ya_thanaweya_reminder';
function reminderState(){try{return JSON.parse(localStorage.getItem(REM_KEY)||'{}')}catch(e){return{}}}
function saveReminder(st){try{localStorage.setItem(REM_KEY,JSON.stringify(st))}catch(e){}}
function renderReminder(){const st=reminderState(),b=$('reminderBtn'),t=$('reminderTest'),msg=$('reminderStatus');if(!b)return;
 if(st.time)$('reminderTime').value=st.time;
 if(!('Notification' in window)){b.disabled=true;b.textContent=tr('التنبيهات مش مدعومة هنا','Notifications not supported here');msg.textContent=tr('المتصفح ده مش بيدعم التنبيهات. جرّب تثبّت التطبيق أو افتحه من Chrome.','This browser does not support notifications. Try installing the app or opening it in Chrome.');return}
 if(Notification.permission==='denied'){b.textContent=tr('التنبيهات مقفولة من المتصفح','Notifications blocked in browser');msg.textContent=tr('إنت قافل التنبيهات للموقع من إعدادات المتصفح. افتحها من هناك لو عايز التذكير.','You blocked notifications for this site in browser settings. Allow them there if you want the reminder.');t.classList.add('hidden');return}
 if(st.enabled&&Notification.permission==='granted'){b.textContent=tr('وقّف التذكير 🔕','Stop reminder 🔕');t.textContent=tr('جرّب تنبيه','Test notification');t.classList.remove('hidden');msg.textContent=tr('✅ التذكير شغال كل يوم الساعة '+st.time+'. هيوصلك وانت فاتح التطبيق، وعلى أجهزة بتدعم التنبيهات الخلفية ممكن يوصلك وانت قافله.','✅ Reminder is on every day at '+st.time+'. It arrives while the app is open, and on devices with background notifications it may arrive while closed.')}
 else{b.textContent=tr('فعّل التذكير 🔔','Enable reminder 🔔');t.classList.add('hidden');msg.textContent=tr('لسه مش مفعّل. دوس «فعّل التذكير» ووافق على إذن التنبيهات.','Not enabled yet. Tap “Enable reminder” and allow notifications.')}}
async function sendStudyReminder(test){if(!('Notification' in window)||Notification.permission!=='granted')return false;
 const title='📚 وقت المذاكرة يا بطل!',opts={body:(profile.name?profile.name+'، ':'')+'راجع باب واحد والعب 10 أسئلة واجمع نقط 🏆',icon:'icon-192.png',badge:'icon-192.png',tag:'ya-study-reminder',renotify:true,data:{url:location.href}};
 try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(title,opts)}catch(e){try{new Notification(title,opts)}catch(_){return false}}
 if(test)$('reminderStatus').textContent='✅ بعتنا تنبيه تجريبي، شوفه فوق.';return true}
async function toggleReminder(){const st=reminderState();
 if(st.enabled){st.enabled=false;saveReminder(st);renderReminder();return}
 if(!('Notification' in window)){renderReminder();return}
 let perm=Notification.permission;
 if(perm==='default')perm=await Notification.requestPermission();
 if(perm!=='granted'){renderReminder();return}
 st.enabled=true;st.time=$('reminderTime').value||'19:00';st.last='';saveReminder(st);renderReminder();
 try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync)await reg.periodicSync.register('ya-study-reminder',{minInterval:24*60*60*1000})}catch(e){}
 sendStudyReminder(true)}
function checkReminder(){const st=reminderState();if(!st.enabled||!st.time)return;
 const now=new Date(),hh=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),today=now.toISOString().slice(0,10);
 if(hh===st.time&&st.last!==today){st.last=today;saveReminder(st);sendStudyReminder(false)}}
document.addEventListener('DOMContentLoaded',()=>{const t=$('reminderTime');if(t)t.addEventListener('change',()=>{const st=reminderState();st.time=t.value;st.last='';saveReminder(st);renderReminder()});renderReminder();checkReminder();setInterval(checkReminder,30000)});

/* PWA install */
let deferred=null;const btn=$('installBtn');
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function installed(){btn.textContent='✅ التطبيق مثبّت';btn.disabled=true}
if(standalone)installed();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
addEventListener('appinstalled',installed);
function showInstallHelp(){const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 $('installText').innerHTML=ios?'على الآيفون: دوس زرار المشاركة ⬆️ تحت في Safari، وبعدين «إضافة إلى الشاشة الرئيسية»، وبعدين «إضافة».<br><br>على الأندرويد: من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».':'على الأندرويد: من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». لو الاختيار مش ظاهر، حدّث الصفحة وجرّب من Chrome.<br><br>على الآيفون: من Safari دوس المشاركة ⬆️ وبعدين «إضافة إلى الشاشة الرئيسية».';
 $('installModal').classList.remove('hidden')}
btn.onclick=async()=>{
 if(deferred){try{const pr=deferred.prompt();if(pr&&pr.catch)pr.catch(()=>{});const choice=await deferred.userChoice.catch(()=>null);deferred=null;if(choice&&choice.outcome==='accepted')return}catch(e){deferred=null}showInstallHelp();return}
 showInstallHelp();
};
/* Visitor counter: hide the line if the badge is blocked/fails, never leave it empty */
(function(){const img=$('visitsImg'),line=$('visitsLine');if(!img||!line)return;
 let visitsOk=false;
 function hideVisits(){visitsOk=false;line.classList.add('hidden')}
 function checkVisits(){if(img.complete&&img.naturalWidth>=10){visitsOk=true;line.classList.remove('hidden')}else hideVisits()}
 img.addEventListener('error',hideVisits);
 img.addEventListener('load',checkVisits);
 checkVisits();
 document.addEventListener('DOMContentLoaded',checkVisits);
 addEventListener('load',checkVisits);
 [1000,3000,8000].forEach(ms=>setTimeout(()=>{if(!visitsOk)checkVisits()},ms))})();
if('serviceWorker' in navigator){let swReg=null,updateShown=false,reloading=false;
 function notifyUpdate(){try{if('Notification' in window&&Notification.permission==='granted'&&swReg)swReg.showNotification('✨ فيه تحديث جديد في YA ثانوية!',{body:'أنا نزلت تحديث جديد، افتح الموقع وحدّث عشان تشوف الجديد.',icon:'icon-192.png',badge:'icon-192.png',tag:'ya-update'})}catch(e){}}
 function showUpdate(worker){if(updateShown||!navigator.serviceWorker.controller)return;updateShown=true;const b=$('updateBanner');if(b)b.classList.remove('hidden');notifyUpdate();
  const later=$('updateLater');if(later)later.onclick=()=>{const bb=$('updateBanner');if(bb)bb.classList.add('hidden');updateShown=false};const btn=$('updateBtn');if(btn)btn.onclick=()=>{btn.disabled=true;btn.textContent='بحدّث…';worker.postMessage({type:'SKIP_WAITING'})}}
 function checkUpdate(){if(swReg&&navigator.onLine)swReg.update().catch(()=>{})}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(reloading)return;reloading=true;location.reload()});
 navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{swReg=reg;
  if(reg.waiting)showUpdate(reg.waiting);
  reg.addEventListener('updatefound',()=>{const nw=reg.installing;if(!nw)return;nw.addEventListener('statechange',()=>{if(nw.state==='installed'&&reg.waiting)showUpdate(reg.waiting)})});
  checkUpdate();
  setInterval(checkUpdate,15*60*1000);
 }).catch(()=>{});
 /* As soon as internet returns or the app is reopened, check for a new version */
 window.addEventListener('online',checkUpdate);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')checkUpdate()});
}

/* رسالة رأي الطلبة: تظهر مرة، ولو اتقفلت أو اتبعتت ما تزعجش الطالب كل مرة */
(function(){
 const KEY='yaFeedbackPopupV21',DAY=86400000;
 const modal=$('feedbackModal');if(!modal)return;
 function saved(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){return null}}
 function remember(state){try{localStorage.setItem(KEY,JSON.stringify({state:state,at:Date.now()}))}catch(e){}}
 function close(state){modal.classList.add('hidden');if(state)remember(state)}
 function shouldShow(){const v=saved();if(!v||!v.at)return true;const wait=v.state==='sent'?30*DAY:7*DAY;return Date.now()-v.at>wait}
 document.querySelectorAll('[data-feedback-chip]').forEach(b=>b.onclick=()=>{const t=$('feedbackText');if(!t)return;const chip=b.getAttribute('data-feedback-chip');const prefixes=['محتاج مادة أو باب: ','عايز تعديل في: ','عندي اقتراح: '];let rest=t.value;for(const p of prefixes){if(rest.startsWith(p)){rest=rest.slice(p.length);break}}t.value=chip+rest;t.focus()});
 const closeBtn=$('feedbackClose'),laterBtn=$('feedbackLater'),sendBtn=$('feedbackSend');
 if(closeBtn)closeBtn.onclick=()=>close('dismissed');
 if(laterBtn)laterBtn.onclick=()=>close('dismissed');
 modal.addEventListener('click',e=>{if(e.target===modal)close('dismissed')});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!modal.classList.contains('hidden'))close('dismissed')});
 if(sendBtn)sendBtn.onclick=()=>{
  const t=$('feedbackText'),msg=$('feedbackMsg'),val=t?t.value.trim():'';
  if(val.length<3){if(msg)msg.textContent='اكتب طلبك الأول يا بطل، حتى لو سطر واحد ❤️';if(t)t.focus();return}
  let name='';try{if(profile&&profile.name)name='\nاسمي: '+profile.name}catch(e){}
  const text='سلام يا يوسف، أنا طالب في موقع YA ثانوية عامة وعندي طلب:'+name+'\n'+val;
  const copied=navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(text).then(()=>true).catch(()=>false):Promise.resolve(false);
  const w=window.open('https://t.me/youssef_alaidy?text='+encodeURIComponent(text),'_blank','noopener');
  if(!w){copied.then(ok=>{if(msg)msg.textContent=ok?'📋 المتصفح منع فتح تيليجرام، بس رسالتك اتنسخت — افتح تيليجرام والصقها وابعتها لي.':'⚠️ المتصفح منع فتح تيليجرام ومقدرناش ننسخ الرسالة، انسخها بنفسك وابعتها لي.'});return}
  if(msg)msg.textContent='✅ هتلاقي الرسالة مكتوبة في تيليجرام، دوس إرسال بس.';
  remember('sent');setTimeout(()=>close(),900);
 };
 window.__maybeFeedback=()=>{const home=$('home');if(shouldShow()&&document.visibilityState==='visible'&&home&&!home.classList.contains('hidden'))modal.classList.remove('hidden')};
 setTimeout(window.__maybeFeedback,1200);
})();

/* تصويت فيديوهات الشرح: صوت واحد لكل جهاز، بيتحفظ في Supabase بتوكن مجهول (الهاش بس اللي بيتخزن) والنتيجة عدد الصفوف بالظبط */
(function(){
 const KEY='yaVideoPollV30',OLD_KEY='yaVideoPollV29',TOK='yaVideoPollTokenV30';
 const card=$('videoPoll');if(!card)return;
 const btns=[...card.querySelectorAll('[data-poll-vote]')],msg=$('videoPollMsg'),thanks=$('videoPollThanks'),wrap=$('videoPollBtns');
 function saved(){try{return localStorage.getItem(KEY)||localStorage.getItem(OLD_KEY)||''}catch(e){return ''}}
 function token(){try{let t=localStorage.getItem(TOK);if(t&&/^[0-9a-f]{64}$/.test(t))return t;const a=new Uint8Array(32);crypto.getRandomValues(a);t=[...a].map(x=>x.toString(16).padStart(2,'0')).join('');localStorage.setItem(TOK,t);return t}catch(e){return ''}}
 function showThanks(v){if(wrap)wrap.classList.add('hidden');if(msg)msg.textContent='';if(thanks){thanks.textContent='شكرًا يا بطل ❤️ صوتك اتسجل: '+(v==='yes'?'✅ موافق على فيديوهات الشرح':'❌ مش موافق على فيديوهات الشرح');thanks.classList.remove('hidden')}}
 const prev=saved();if(prev==='yes'||prev==='no'){showThanks(prev);return}
 let busy=false;
 btns.forEach(b=>b.onclick=async()=>{
  if(busy||saved())return;busy=true;
  const v=b.getAttribute('data-poll-vote'),t=token();
  btns.forEach(x=>x.disabled=true);if(msg)msg.textContent='⏳ بسجّل صوتك…';
  let serverErr=false;
  try{
   if(!t)throw 0;
   const r=await fetch(SB_URL+'/rest/v1/rpc/cast_thanaweya_video_vote',{method:'POST',headers:{apikey:SB_KEY,Authorization:'Bearer '+SB_KEY,'Content-Type':'application/json'},body:JSON.stringify({p_token:t,p_choice:v})});
   if(!r.ok){serverErr=true;throw 0}
   const d=await r.json(),row=Array.isArray(d)?d[0]:d,voted=row&&(row.voted_choice||row.choice);
   if(voted!=='yes'&&voted!=='no'){serverErr=true;throw 0}
   try{localStorage.setItem(KEY,voted)}catch(e){}
   showThanks(voted);
  }catch(e){
   busy=false;btns.forEach(x=>x.disabled=false);
   if(msg)msg.textContent=(!serverErr&&!navigator.onLine)?'⚠️ صوتك ما اتسجلش، شكلك أوفلاين — جرّب تاني وانت على النت.':'⚠️ صوتك ما اتسجلش، حصلت مشكلة — جرّب تاني.';
  }
 });
})();
