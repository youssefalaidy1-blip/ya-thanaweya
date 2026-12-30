const $=id=>document.getElementById(id);
let branch='الكل',cur=null,baseCur=null,qi=0,score=0,hearts=3,heartsLimit=false,roundPhase='open',lastChoice=null,restoringRound=false,streak=0,answered=0,correctCount=0,mistakes=[],timer=null,timeLeft=60,locked=false,hintUsed=false,isRetry=false,selectedChapter=-1,selectedDiff='medium',modeLabel='',sessionPointsAdded=false,examMode=false,examEnd=0,examTotalSec=0,challenge=null,qStart=0,qTimes=[],qDeadline=0,examAdvanceTimer=null,_lastRoundSave=0;const DATA_VER=96;let _halfReminded=false;function remind(kind,name){try{document.dispatchEvent(new CustomEvent('ya-remembrance',{detail:{kind:kind,name:name||''}}))}catch(e){}}function remindHalf(){try{if(!_halfReminded&&cur&&cur.questions&&cur.questions.length>=4&&answered>=Math.ceil(cur.questions.length/2)&&answered<cur.questions.length){_halfReminded=true;remind('half')}}catch(e){}}
/* اختيار الصف والنظام والقسم — بيتحفظ على الجهاز */
const GRADE3_DATA=DATA.slice();
const BASIC_DATA=(window.BASIC_SUBJECTS||[]).map(x=>Object.assign({},x,{basic:true,qcount:(x.questions||[]).length}));
let trackSel={grade:'3',system:'regular',track:'science'};
try{const t=JSON.parse(localStorage.getItem('yaThanaweyaTrack')||'null');if(t&&['1','2','3'].includes(t.grade)&&(window.TRACK_SYSTEMS||[]).some(x=>x.id===t.system))trackSel={grade:t.grade,system:t.system,track:t.track||'science'}}catch(e){}
function trackSections(){return trackSel.grade==='1'?[]:(window.TRACK_SECTIONS[trackSel.system]||[])}
function applyTrack(){
 const secs=trackSections();
 if(secs.length&&!secs.some(x=>x.id===trackSel.track))trackSel.track=secs[0].id;
 const ids=window.trackSubjectIds(trackSel.grade,trackSel.system,trackSel.track,GRADE3_DATA);
 const pool={};GRADE3_DATA.concat(BASIC_DATA).forEach(x=>pool[x.id]=x);
 DATA.length=0;ids.forEach(id=>{if(pool[id])DATA.push(pool[id])});
 branch='الكل';
 try{localStorage.setItem('yaThanaweyaTrack',JSON.stringify(trackSel))}catch(e){}
 renderTrackCard();
}
function trackLabel(){
 const g=(window.TRACK_GRADES.find(x=>x.id===trackSel.grade)||{}).name||'';
 const sy=(window.TRACK_SYSTEMS.find(x=>x.id===trackSel.system)||{}).name||'';
 const sec=trackSections().find(x=>x.id===trackSel.track);
 return g+' · '+sy+(sec?' · '+sec.name:'');
}
function renderTrackCard(){
 const mk=(el,items,cur,fn)=>{const e=$(el);if(!e)return;e.innerHTML=items.map(x=>'<button type="button" aria-pressed="'+(x.id===cur)+'" class="'+(x.id===cur?'on':'')+'" onclick="'+fn+"('"+x.id+"')\">"+x.name+'</button>').join('')};
 mk('trackGrade',window.TRACK_GRADES,trackSel.grade,'setTrackGrade');
 mk('trackSystem',window.TRACK_SYSTEMS,trackSel.system,'setTrackSystem');
 mk('trackSection',trackSections(),trackSel.track,'setTrackSection');
 const n=$('trackNow');if(n)n.textContent='إنت دلوقتي: '+trackLabel()+' — '+DATA.length+' مادة';
}
function setTrackGrade(g){trackSel.grade=g;applyTrack();goHome()}
function setTrackSystem(sy){trackSel.system=sy;applyTrack();goHome()}
function setTrackSection(t){trackSel.track=t;applyTrack();goHome()}
/* لينك تحدي/مادة أو جولة محفوظة لمادة بره المسار الحالي: بدّل للمسار اللي فيه المادة بدل ما اللينك يقع بصمت */
function ensureSubjectTrack(id){if(DATA.some(s=>s.id===id))return true;const grades=[trackSel.grade,'3','2','1'].filter((g,i,a)=>a.indexOf(g)===i);const systems=[trackSel.system].concat((window.TRACK_SYSTEMS||[]).map(s=>s.id)).filter((s,i,a)=>a.indexOf(s)===i);for(const g of grades)for(const sy of systems){const secs=g==='1'?[{id:'science'}]:(window.TRACK_SECTIONS[sy]||[]);for(const sec of secs){if(window.trackSubjectIds(g,sy,sec.id,GRADE3_DATA).includes(id)){trackSel={grade:g,system:sy,track:sec.id};applyTrack();return DATA.some(s=>s.id===id)}}}return false}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function esc(t){return String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
/* الموقع عربي بس. */
let LANG='ar';try{localStorage.removeItem('yaThanaweyaLang')}catch(e){}
function tr(ar,en){return LANG==='en'?en:ar}
const I18N={brandSub:['ملخصات وأسئلة أولى وتانية وتالتة ثانوي','Summaries & questions for secondary school'],heroTitle:['مِنَصَّة حلمك','مِنَصَّة حلمك'],stSubjects:['مادة','subjects'],stQuestions:['سؤال','questions'],stDone:['مادة خلصتها','subjects finished'],stBest:['أفضل نقط','best points'],nameTitle:[' اكتب اسمك واجمع نقط',' Write your name and earn points'],saveName:['حفظ الاسم','Save name'],howTitle:[' إزاي تذاكر هنا؟',' How to study here?'],statsTitle:[' إحصائيات على الجهاز ده',' Stats on this device'],statsNote:['دي فتحات المواد على الجهاز ده بس، مش إحصائيات كل الزوار.','Subject opens on this device only, not all visitors.'],allSubjects:['⬅ كل المواد','⬅ All subjects'],allSubjectsPlain:['كل المواد','All subjects'],chaptersTitle:[' مراجعة كل باب',' Review by chapter'],diffTitle:[' اختار صعوبة الأسئلة',' Choose difficulty'],summaryTitle:[' الملخص السريع',' Quick summary'],masteryTitle:[' تقدمك في كل باب (على الجهاز ده)',' Your progress per chapter (this device)'],exit:['⬅ خروج','⬅ Exit'],updateText:[' أنا نزلت تحديث جديد للموقع! حدّث دلوقتي عشان تشوف الجديد.',' I released a new site update! Update now to see what is new.'],updateBtn:['حدّث دلوقتي','Update now'],retryBtn:[' راجع الغلطات بس',' Review mistakes only'],shareBtn:[' شارك نتيجتك',' Share your result'],
heroDesc:['أولى وتانية وتالتة ثانوي — عادي وبكالوريا وأزهر: أسئلة بشرح بسيط وملخصات وفيديوهات. اجمع نقط وقلوب ونجوم ','I prepared 14 subjects for both Science and Literary sections: quick summaries + questions with simple explanations + ministry-style and quick exams, plus applied and essay questions with model answers. French here is an optional second language (German/Spanish are not on the site yet). Earn points, hearts and stars, and try the chemistry lab I made for you.'],
reminderTitle:[' تذكير مذاكرة يومي',' Daily study reminder'],
reminderDesc:['اختار معاد، وهنفكّرك تراجع باب وتجمع نقط. التفعيل اختياري وتقدر توقفه في أي وقت.','Pick a time and we will remind you to review a chapter and earn points. It is optional and you can stop it anytime.'],
reminderTime:['المعاد','Time'],
deviceNote:[' تقدمك محفوظ على جهازك بس. وأسئلة « بنمط امتحانات سابقة» بأسلوب الامتحانات، مش نص رسمي.',' Your progress and points are saved on this device, so opening on another phone starts fresh there. Questions marked “ past-exam style” follow the exam style; they are not official copied text.'],
howSummary:['الطريقة الصح','The right way'],
how1:['اقرأ ملخص المادة الأول (٥ دقايق).','Read the subject summary first (5 minutes).'],
how2:['العب الأسئلة، وكل غلطة اقرأ شرحها البسيط.','Play the questions, and read the simple explanation for every mistake.'],
how3:['خلصت المادة؟ ارجع لها بعد يومين عشان تثبت.','Finished a subject? Come back after two days so it sticks.'],
how4:['الكيمياء فيها معمل: اختيارك الصح يشغّل التجربة، والغلط يبوّظها.','Chemistry has a lab: a correct choice runs the experiment, a wrong one ruins it.'],
chapterIntro:['اختار باب أو راجع المادة كلها. وزن الباب تقريبي، مش رسمي.','Pick one chapter to review, or review the whole subject. The weight beside each chapter is my approximation to help you start, not an official weight.'],
pastNote:[' الأسئلة المعلّمة «بنمط امتحانات سابقة» بنفس أسلوب الامتحانات، مش نص رسمي منقول.',' Questions marked “past-exam style” follow the exam style; they are not official copied text.'],
yourName:[' اسمك',' Your name'],
save:['حفظ','Save'],
labTitle:[' معمل الكيمياء ثلاثي الأبعاد — اختار الصح وشوف التجربة',' 3D chemistry lab — pick correctly and watch the experiment'],
labHint:['حرّك الماوس أو صباعك فوق المعمل عشان تشوفه من زاوية تانية ','Move your mouse or finger over the lab to see it from another angle '],
installTitle:[' تثبيت التطبيق',' Install the app'],
ok:['تمام','OK'],
brandName:['منصة حلمك','منصة حلمك']};
const SUBJECT_EN={arabic:'Arabic',english:'English',physics:'Physics',chemistry:'Chemistry',biology:'Biology',math:'Pure Mathematics','math-applied':'Applied Mathematics',history:'History',geography:'Geography',philosophy:'Philosophy & Logic',psychology:'Psychology & Sociology',geology:'Geology & Environment',french:'Second Language (French)'};
const SUBJECT_DESC_EN={arabic:'I prepared literature, reading, grammar and spelling for you — the base of your total.',english:'I prepared grammar, vocabulary, reading and The Count of Monte Cristo for you.',physics:'I prepared electricity, magnetism, AC, semiconductors and modern physics, with step-by-step solved problems.',chemistry:'I prepared 5 chapters: transition elements, analysis, equilibrium, electrochemistry and organic + an interactive lab your choice runs.',biology:'I prepared 5 chapters: support & movement, hormonal coordination, reproduction, immunity, and molecular biology.',math:'I prepared binomial theorem, complex numbers, spatial geometry and calculus — on its own.',"math-applied":'I prepared statics, dynamics and projectiles — on its own.',history:'I prepared modern Egyptian history and the Arab world.',geography:'I prepared political and economic geography: the state, borders, blocs and alliances.',philosophy:'I prepared applied & environmental philosophy, bioethics, and inductive & symbolic logic.',psychology:'I prepared psychology & sociology: learning, intelligence, personality and socialization.',geology:'I prepared rocks, minerals, earthquakes, environment and resources.',french:'I prepared French as an optional second language: Le club des sportifs, Le club des gourmands, Le club des explorateurs, Le club des voyageurs.'};
function subjDesc(s){return LANG==='en'?(SUBJECT_DESC_EN[s.id]||s.desc):s.desc}
function branchName(b){return LANG==='en'?({'مشترك':'Common','علمي':'Science','أدبي':'Literary'}[b]||b):b}
function subjName(s){return LANG==='en'?(SUBJECT_EN[s.id]||s.name):s.name}
function applyLang(){document.documentElement.lang=LANG==='en'?'en':'ar';document.documentElement.dir=LANG==='en'?'ltr':'rtl';
 document.querySelectorAll('[data-i18n]').forEach(el=>{const v=I18N[el.dataset.i18n];if(v)el.textContent=LANG==='en'?v[1]:v[0]});
 const ib=$('installBtn');if(ib&&!ib.disabled)ib.textContent=tr(' ثبّت التطبيق',' Install app');
 const sn=$('subjectName');if(sn)sn.placeholder=tr('اكتب اسمك قبل ما تبدأ…','Write your name before you start…');
 updateOffline();renderStats();renderPlayer();if(typeof renderReminder==='function')renderReminder();
 const av=$('appVersion');if(av&&typeof DATA!=='undefined')av.textContent=tr('النسخة v106 · ','Version v106 · ')+allQ()+tr(' سؤال',' questions')}
function setLang(l){LANG=l;try{localStorage.setItem('yaThanaweyaLang',l)}catch(e){}applyTrack();applyLang();renderHome();if(baseCur&&!$('subjectView').classList.contains('hidden'))openSubject(baseCur.id,true,true)}
/* علامة أوفلاين */
function updateOffline(){const b=$('offlineBanner');if(!b)return;b.textContent=tr(' انت أوفلاين، نقطك محفوظة على جهازك',' You are offline, your points are saved on this device');b.classList.toggle('hidden',navigator.onLine)}
addEventListener('offline',updateOffline);addEventListener('online',updateOffline);
/* عدّ محلي لفتحات المواد على الجهاز ده بس */
let opens={};try{opens=JSON.parse(localStorage.getItem('yaThanaweyaOpens')||'{}')}catch(e){}
function recordOpen(id){opens[id]=(opens[id]||0)+1;try{localStorage.setItem('yaThanaweyaOpens',JSON.stringify(opens))}catch(e){}renderStats()}
function renderStats(){const el=$('localStats');if(!el||typeof DATA==='undefined')return;
 const rows=DATA.map(s=>({s,n:opens[s.id]||0})).sort((a,b)=>b.n-a.n);
 el.innerHTML=rows.map(r=>'<div class="masteryRow"><span>'+esc(subjName(r.s))+'</span><b>'+r.n+' '+tr('فتحة','opens')+'</b></div>').join('')}
/* تحميل أسئلة المادة عند فتحها بس، وكلها متخزنة كاش للأوفلاين */
const _qLoading={};
function loadQuestions(sub){if(sub.basic){if(!sub._loaded){sub.questions.forEach(q=>{q._chapter=q[9];q._diff=q[10]});sub._loaded=true}return Promise.resolve(sub)}if(sub._loaded)return Promise.resolve(sub);if(_qLoading[sub.id])return _qLoading[sub.id];
 _qLoading[sub.id]=new Promise((resolve,reject)=>{const sc=document.createElement('script');sc.src='questions/'+sub.id+'.js?v=106';
  sc.onload=()=>{const qs=(window.__YA_Q||{})[sub.id];if(!qs){delete _qLoading[sub.id];reject(new Error('no questions'));return}
   sub.questions=qs.map(q=>{q._chapter=q[9];q._diff=q[10];return q});sub.qcount=sub.questions.length;sub._loaded=true;const sq=$('stQuestions');if(sq)sq.textContent=totalQ();resolve(sub)};
  sc.onerror=()=>{delete _qLoading[sub.id];reject(new Error('load failed'))};document.head.appendChild(sc)});
 return _qLoading[sub.id]}
function modelText(q){return q[3].replace(/^(الإجابة النموذجية:|Model answer:)\s*\n?/,'')}
function updateTimer(){const el=$('hudTimer');const warn=timeLeft<=10;el.textContent='الوقت: '+timeLeft+(warn&&timeLeft>0?' الوقت بيخلص!':'');el.classList.toggle('warn',warn)}
function clearExamAdvance(){if(examAdvanceTimer){clearTimeout(examAdvanceTimer);examAdvanceTimer=null}}
/* المعمل للكيمياء بس: q[5] في مواد تانية معادلة عادية ومش لازم تشغّل معمل الكيمياء */
function isLabQ(q){return!!(q&&q[5]&&baseCur&&baseCur.id==='chemistry')}
let progress={};try{progress=JSON.parse(localStorage.getItem('yaThanaweya')||'{}')}catch(e){}
function save(){try{localStorage.setItem('yaThanaweya',JSON.stringify(progress))}catch(e){}}
let profile={name:'',totalPoints:0};try{profile=Object.assign(profile,JSON.parse(localStorage.getItem('yaThanaweyaProfile')||'{}'))}catch(e){}
let board=[];try{board=JSON.parse(localStorage.getItem('yaThanaweyaBoard')||'[]')}catch(e){}
function saveProfile(){try{localStorage.setItem('yaThanaweyaProfile',JSON.stringify(profile));localStorage.setItem('yaThanaweyaBoard',JSON.stringify(board))}catch(e){}}
function boardEntry(name){let e=board.find(x=>x.name===name);if(!e){e={name:name,points:0,plays:0,correct:0,answered:0};board.push(e)}return e}
function renderPlayer(){
 const sn=$('subjectName');
 if(sn&&document.activeElement!==sn&&(profile.name||!sn.value))sn.value=profile.name||'';
 renderNameUI();
}
/* الاسم بيتكتب مرة واحدة ويتحفظ، وبعدها الخانة بتختفي خالص ويفضل زرار تعديل صغير */
function renderNameUI(){
 const saved=!!(profile.name&&profile.name.trim().length>=2);
 [['subject','subjectName']].forEach(([where,inputId])=>{
  const wrap=$(where+'NameWrap'),savedBox=$(where+'NameSaved'),editBox=$(where+'NameEdit');
  const editing=editBox&&!editBox.classList.contains('hidden');
  if(wrap)wrap.classList.toggle('hidden',saved);
  if(savedBox)savedBox.classList.toggle('hidden',!saved||editing);
  if(!saved&&editBox)editBox.classList.add('hidden');
  const nameEl=$(where+'SavedName');if(nameEl)nameEl.textContent=profile.name||'';
  const editBtn=$(where+'EditNameBtn');if(editBtn)editBtn.textContent=tr(' تعديل الاسم',' Edit name');
  const saveBtn=$(where+'SaveEditBtn');if(saveBtn)saveBtn.textContent=tr('حفظ','Save');
  const cancelBtn=$(where+'CancelEditBtn');if(cancelBtn)cancelBtn.textContent=tr('إلغاء','Cancel');
 });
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
['subjectName'].forEach(id=>{const el=$(id);if(el){el.addEventListener('input',()=>clearNameMsg(id));el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveName(id)}})}});
['subject'].forEach(where=>{const el=$(where+'NameEditInput');if(el){el.addEventListener('input',()=>{const m=$(where+'NameEditMsg');if(m)m.textContent='';el.classList.remove('nameError');el.removeAttribute('aria-invalid')});el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();saveNameEdit(where)}else if(e.key==='Escape')cancelNameEdit(where)})}});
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
function addPoints(points){const e=boardEntry(profile.name);e.points+=points;e.plays++;e.correct+=correctCount;e.answered+=answered;profile.totalPoints=e.points;saveProfile();renderPlayer();return e}
const DIFFS=[['medium','متوسط'],['hard','صعب']];
function diffName(d){return d==='hard'?'صعب':'متوسط'}
/* الصعب مقفول لحد ما الطالب يخلص كل أسئلة المتوسط في المادة (تقدمه محفوظ على الجهاز) */
let hardJustUnlocked=false;
function mediumTotal(sub){return sub&&sub.questions?sub.questions.filter(q=>q._diff==='medium').length:0}
function mediumDoneCount(sub){const pr=progress[sub.id]||{};if(pr.done||pr.mediumComplete)return mediumTotal(sub);return Array.isArray(pr.mediumAnswered)?new Set(pr.mediumAnswered).size:0}
function hardUnlocked(sub){if(!sub||!sub.questions||!sub.questions.length)return false;const pr=progress[sub.id]||{};return!!(pr.done||pr.mediumComplete||mediumDoneCount(sub)>=mediumTotal(sub))}
function recordDifficultyProgress(q){try{if(!baseCur||!q||q._diff!=='medium')return;const idx=baseCur.questions.indexOf(q);if(idx<0)return;const pr=progress[baseCur.id]=progress[baseCur.id]||{};pr.mediumAnswered=Array.isArray(pr.mediumAnswered)?pr.mediumAnswered:[];const was=hardUnlocked(baseCur);if(!pr.mediumAnswered.includes(idx))pr.mediumAnswered.push(idx);if(mediumDoneCount(baseCur)>=mediumTotal(baseCur))pr.mediumComplete=true;save();if(!was&&hardUnlocked(baseCur))hardJustUnlocked=true}catch(e){}}
const CHAPTER_WEIGHTS={"arabic":[25,26,26,23],"english":[22,22,20,16,10,10],"physics":[16,15,12,12,10,8,10,9,8],"chemistry":[14,16,17,17,14,8,7,7],"biology":[14,15,31,12,14,14],"math":[25,24,23,28],"math-applied":[34,37,29],"history":[12,12,13,13,12,12,13,13],"geography":[20,20,20,20,8,12],"philosophy":[26,24,26,24],"psychology":[32,32,20,16],"geology":[27,28,17,14,14],"french":[30,30,20,20],"statistics":[18,18,22,22,20]};
const EXAM_SPECS={arabic:[50,180],english:[37,180],physics:[46,180],chemistry:[46,180],biology:[46,180],math:[20,120],'math-applied':[20,120],history:[46,180],geography:[46,180],philosophy:[46,180],psychology:[46,180],geology:[46,180],french:[37,120],statistics:[46,180]};
/* المواد الأساسية بنكها صغير: الامتحان على قد الأسئلة المتاحة فعلًا وبوقت قصير، مش ٣ ساعات */
function examPool(sub){return sub.questions.filter(q=>q[6]!=='essay'&&(hardUnlocked(sub)||q._diff==='medium'))}
function examSpecFor(sub){if(sub.basic)return[Math.max(1,examPool(sub).length),15];return EXAM_SPECS[sub.id]||[40,180]}
let mastery={};try{mastery=JSON.parse(localStorage.getItem('yaThanaweyaMastery')||'{}')}catch(e){}
function recordMastery(q,ok){try{const sid=baseCur.id,ci=(q._chapter==null?0:q._chapter);mastery[sid]=mastery[sid]||{};const m=mastery[sid][ci]=mastery[sid][ci]||{a:0,c:0};m.a++;if(ok)m.c++;localStorage.setItem('yaThanaweyaMastery',JSON.stringify(mastery))}catch(e){}}
function masteryPct(sid,ci){const m=(mastery[sid]||{})[ci];return m&&m.a?Math.round(m.c/m.a*100):null}
function renderMastery(){const el=$('masteryBoard');if(!el||!baseCur)return;
 const rows=baseCur.chapters.map((name,i)=>{const p=masteryPct(baseCur.id,i);const w=(CHAPTER_WEIGHTS[baseCur.id]||[])[i];
  return {name,i,p,w,need:p===null?999:(100-p)+(w||0)}}).sort((a,b)=>b.need-a.need);
 el.innerHTML=rows.map((r,idx)=>`<div class="masteryRow"><span>${idx===0?tr(' ابدأ بده: ',' Start here: '):''}${tr('باب','Chapter')} ${r.i+1}: ${r.name}</span><b>${r.p===null?tr('لسه ما جربتش','Not tried yet'):r.p+tr('% إتقان','% mastery')}${r.w?' · '+tr('وزن تقريبي','approx. weight')+' '+r.w+'%':''}</b></div>`).join('')
 +'<p style="color:#47617f">'+tr('أنا حسبت الإتقان من محاولاتك على الجهاز ده، والوزن تقريبي مني مش رسمي.','I calculated mastery from your attempts on this device; the weight is my approximation, not official.')+'</p>'}
function diffLabel(d){return d==='hard'?'صعب':'متوسط'}
function diffMult(q){return q._diff==='hard'?2:1.5}
function filteredQuestions(){if(!baseCur)return[];const d=(selectedDiff==='hard'&&hardUnlocked(baseCur))?'hard':'medium';return baseCur.questions.filter(q=>(selectedChapter<0||q._chapter===selectedChapter)&&q._diff===d)}
function renderSubjectControls(){if(!baseCur)return;['examBtn','quickBtn','review20Btn','printBtn','challengeBtn'].forEach(x=>{const el=$(x);if(el)el.disabled=false});renderPlayer();renderResumeBanner();
 if(selectedDiff==='hard'&&!hardUnlocked(baseCur))selectedDiff='medium';const allCount=baseCur.questions.filter(q=>q._diff===selectedDiff).length;
 let html=`<button aria-pressed="${selectedChapter<0}" class="chapterBtn ${selectedChapter<0?'on':''}" onclick="selectChapter(-1)"><b> ${tr('المادة كلها','Whole subject')}</b><span>${allCount} ${tr('سؤال بالصعوبة المختارة','questions at this difficulty')}</span></button>`;
 html+=baseCur.chapters.map((name,i)=>{const n=baseCur.questions.filter(q=>q._chapter===i&&q._diff===selectedDiff).length;
  const w=(CHAPTER_WEIGHTS[baseCur.id]||[])[i];const pr=w>=30?tr('أولوية عالية','High priority'):w>=20?tr('أولوية متوسطة','Medium priority'):tr('أولوية أقل','Lower priority');const mp=masteryPct(baseCur.id,i);return `<button aria-pressed="${selectedChapter===i}" class="chapterBtn ${selectedChapter===i?'on':''}" onclick="selectChapter(${i})"><b>${tr('باب','Chapter')} ${i+1}: ${name}</b><span>${n} ${tr('سؤال مراجعة','review questions')}${w?' · '+tr('وزن تقريبي','approx. weight')+' '+w+'% · '+pr:''}${mp!==null?' · '+tr('إتقانك','mastery')+' '+mp+'%':''}</span></button>`}).join('');
 $('chapterGrid').innerHTML=html;
 const mTot=mediumTotal(baseCur),mDone=mediumDoneCount(baseCur),unlocked=hardUnlocked(baseCur);
 $('diffRow').innerHTML=DIFFS.map(d=>{const n=baseCur.questions.filter(q=>(selectedChapter<0||q._chapter===selectedChapter)&&q._diff===d[0]).length;const lockedHard=d[0]==='hard'&&!unlocked;
  return `<button aria-pressed="${selectedDiff===d[0]}" class="${selectedDiff===d[0]?'on':''}" ${(!n||lockedHard)?'disabled':''} title="${lockedHard?'خلص أسئلة المتوسط الأول عشان تفتح الصعب':''}" onclick="selectDiff('${d[0]}')">${lockedHard?'مقفل: ':''}${diffName(d[0])} (${n})</button>`}).join('');
 const dn=$('diffNote');if(dn)dn.textContent=unlocked?' عاش! خلصت المتوسط وفتحت الصعب في المادة دي.':(' تقدمك في المتوسط: '+mDone+' من '+mTot+' سؤال — خلصهم كلهم عشان يفتح الصعب ('+Math.max(0,mTot-mDone)+' فاضل).');
 const total=filteredQuestions().length;
 const chapterName=selectedChapter<0?tr('المادة كلها','Whole subject'):tr('باب ','Chapter ')+(selectedChapter+1)+': '+baseCur.chapters[selectedChapter];
 const dName=diffName(selectedDiff);
 renderMastery();
 const spec=examSpecFor(baseCur);const mcq=examPool(baseCur).length;const medMcq=baseCur.questions.filter(q=>q[6]!=='essay'&&q._diff==='medium').length;
 $('examBtn').textContent=(baseCur.basic?' امتحان المادة: ':' امتحان بنمط الوزارة: ')+Math.min(spec[0],mcq)+' سؤال اختيار من متعدد في '+(spec[1]>=60?Math.round(spec[1]/60)+' ساعات (تقريبي، من غير مقالي)':spec[1]+' دقيقة (من غير مقالي)');
 $('quickBtn').textContent=' امتحان سريع: '+Math.min(10,mcq)+' أسئلة في 5 دقايق';$('review20Btn').textContent=' مراجعة قبل الامتحان: أهم '+Math.min(20,mcq)+' سؤال في 5 دقايق';$('printBtn').textContent=' اطبع '+Math.min(20,total)+' سؤال من اختيارك + نموذج الإجابة PDF';$('challengeBtn').textContent=' تحدي صديق: '+Math.min(10,medMcq)+' أسئلة، وابعتله اللينك يشوف مين أعلى';
 const hn=$('heartsNote');if(hn)hn.textContent=selectedChapter<0?('مراجعة المادة كلها ('+total+' سؤال) من غير حد قلوب افتراضيًا عشان تكملها للآخر، وتقدر تفعّل وضع القلوب لو عايز تحدي.'):('المراجعة من غير حد قلوب افتراضيًا عشان تكملها للآخر، وتقدر تفعّل وضع القلوب لو عايز تحدي.');
 $('startBtn').disabled=!total;
 $('startBtn').textContent=total?(' '+tr('ابدأ مراجعة','Start review')+' '+chapterName+' · '+dName+' · '+total+' '+tr('سؤال','questions')):tr('مفيش أسئلة بالاختيار ده','No questions for this choice');
}
function selectChapter(i){selectedChapter=i;renderSubjectControls();if(i>=0&&baseCur)remind('chapter','باب '+(i+1)+': '+baseCur.chapters[i])}
function selectDiff(d){if(d==='hard'&&!hardUnlocked(baseCur)){selectedDiff='medium'}else selectedDiff=d==='hard'?'hard':'medium';renderSubjectControls()}
/* العدد بيتحسب تلقائي: طول الأسئلة المحمّلة لو المادة اتفتحت، وإلا qcount اللي في بيانات المادة */
function totalQ(){return DATA.reduce((a,s)=>a+((s._loaded&&s.questions.length)?s.questions.length:(s.qcount||s.questions.length)),0)}
function allQ(){const pool={};GRADE3_DATA.concat(BASIC_DATA).forEach(x=>pool[x.id]=x);const seen={};let total=0;['1','2','3'].forEach(g=>{(window.TRACK_SYSTEMS||[]).forEach(sy=>{const secs=g==='1'?[{id:'science'}]:(window.TRACK_SECTIONS[sy.id]||[]);secs.forEach(sec=>{window.trackSubjectIds(g,sy.id,sec.id,GRADE3_DATA).forEach(id=>{if(pool[id]&&!seen[id]){seen[id]=1;total+=(pool[id].qcount||(pool[id].questions||[]).length)}})})})});return total}
function renderTabs(active){const t=$('subjectTabs');if(!t)return;t.innerHTML='<button aria-pressed="'+(!active)+'" class="'+(!active?'on':'')+'" onclick="goHome()"> '+tr('الرئيسية','Home')+'</button>'+DATA.map(s=>'<button aria-pressed="'+(s.id===active)+'" class="'+(s.id===active?'on':'')+'" onclick="openSubject(\''+s.id+'\')\">'+subjName(s)+'</button>').join('');const on=t.querySelector('button.on');if(on)on.scrollIntoView({block:'nearest',inline:'center'})}
function renderFilters(){const f=$('filters');if(f)f.innerHTML='';return;const bs=['الكل','مشترك','علمي','أدبي'];const bl={'الكل':tr('الكل','All'),'مشترك':tr('مشترك','Common'),'علمي':tr('علمي','Science'),'أدبي':tr('أدبي','Literary')};$('filters').innerHTML=bs.map(b=>`<button aria-pressed="${b===branch}" class="${b===branch?'on':''}" onclick="setBranch('${b}')">${bl[b]}</button>`).join('')}
function setBranch(b){branch=b;renderHome()}

/* v74: ملخصات كصفحات كتاب ملونة حسب نوع النقطة */
function summaryPointType(p){
 const s=String(p||'');
 if(/مثال محلول|مثال تطبيقي|^مثال[:：]/.test(s))return['example','مثال محلول'];
 if(/خطأ شائع|أخطاء شائعة|^احذر|غلطة شائعة/.test(s))return['mistake','خطأ شائع'];
 if(/طريقة حل|طريقة الحل|خطوة بخطوة|طريقة مذاكرة|طريقة المذاكرة|إزاي تحل|ازاي تحل|تأسيس وطريقة حل/.test(s))return['method','طريقة حل'];
 if(/قانون|معادلة|العلاقة[:：]|علاقة رياضية|يتناسب|حاصل ضرب|مجموع.*=|=\s*[^=]{1,40}$/.test(s)&&/[=×÷√π]/.test(s)||/قانون|معادلة/.test(s))return['law','قانون'];
 if(/ملحوظة|ملاحظة|^انتبه|^تذكّر|^تذكر|نقطة مهمة|خلي بالك|^لاحظ|الأهم[:：]|مهم جدًا|مهم جدا/.test(s))return['note','ملحوظة'];
 if(/تعريف|المقصود بـ|المقصود ب|يُقصد|يقصد/.test(s))return['def','تعريف'];
 const head=s.split(/[:：]/)[0];
 if(s.includes(':')&&head.length>=2&&head.length<=42&&!/https?$/.test(head))return['def','تعريف وفكرة'];
 return['explain','شرح'];
}
function summaryPointHtml(p){
 const [cls,label]=summaryPointType(p);
 let body=fmtStudyText(esc(p));
 /* إبراز المصطلح قبل أول نقطتين كعنوان صغير داخل الفقرة */
 body=body.replace(/^([^:：<]{2,42})([:：])\s*/,'<b class="sumTerm">$1$2</b> ');
 return `<li class="sumPoint sum-${cls}"><span class="sumTag">${label}</span><p dir="auto">${body}</p></li>`;
}
function videoBlock(src,label){return `<div class="chapterVideo"><h4>${label}</h4><video controls preload="none" playsinline src="${src}?v=106"></video></div>`}
function summariesHtml(summaries,chapters){
 const legend=`<div class="sumLegend" aria-label="دليل ألوان الملخص"><span class="sum-def">تعريف</span><span class="sum-law">قانون</span><span class="sum-example">مثال محلول</span><span class="sum-mistake">خطأ شائع</span><span class="sum-method">طريقة حل</span><span class="sum-note">ملحوظة</span></div>`;
 const basicsMap={physics:[['videos/physics-basics.mp4','أساسيات الفيزياء ١'],['videos/physics-basics2.mp4','أساسيات الفيزياء ٢']],chemistry:[['videos/chemistry-basics.mp4','أساسيات الكيمياء ١'],['videos/chemistry-basics2.mp4','أساسيات الكيمياء ٢']],math:[['videos/math-basics.mp4','أساسيات الرياضيات']],biology:[['videos/biology-basics.mp4','أساسيات الأحياء']],arabic:[['videos/arabic-basics.mp4','أساسيات العربي']],english:[['videos/english-basics.mp4','أساسيات الإنجليزي']],french:[['videos/french-basics.mp4','أساسيات الفرنساوي']],geography:[['videos/geography-basics.mp4','أساسيات الجغرافيا']],history:[['videos/history-basics.mp4','أساسيات التاريخ']],'math-applied':[['videos/math-applied-basics.mp4','أساسيات الرياضيات التطبيقية']],statistics:[['videos/statistics-basics.mp4','أساسيات الإحصاء']],geology:[['videos/geology-basics.mp4','أساسيات الجيولوجيا']],philosophy:[['videos/philosophy-basics.mp4','أساسيات الفلسفة والمنطق']],psychology:[['videos/psychology-basics.mp4','أساسيات علم النفس والاجتماع']]};
 const bl=baseCur.basic?((window.BASIC_VIDEOS||[]).includes(baseCur.id)?[['videos/'+baseCur.id+'-basics.mp4','فيديو أساسيات '+baseCur.name]]:[]):(basicsMap[baseCur.id]||[]);
 const basics=bl.length?`<details class="bookPage" open><summary><span class="bookChapter">أساسيات</span> أساسيات ${esc(baseCur.name)} قبل ما تبدأ</summary>${bl.map(v=>videoBlock(v[0],v[1])).join('')}</details>`:'';
 const book=(baseCur.basic&&!['b-national','b-sports','b-religion','bac2-arabic-poetry'].includes(baseCur.id))?'':`<div class="videoSoon" style="margin:10px 0"><a href="books/${baseCur.id}.pdf" target="_blank" rel="noopener">حمّل كتاب ملخص ${esc(baseCur.name)} PDF</a></div>`;
 return book+basics+legend+summaries.map((s,i)=>`<details class="bookPage" ${i===0?'open':''}><summary><span class="bookChapter">باب ${i+1}</span> ${esc(chapters[i]||s[0])}</summary>${baseCur.basic?'':videoBlock('videos/'+baseCur.id+'-'+(i+1)+'.mp4','فيديو ١: شرح الباب')+videoBlock('videos/'+baseCur.id+'-'+(i+1)+'-solve.mp4','فيديو ٢: حل مسائل')+videoBlock('videos/'+baseCur.id+'-'+(i+1)+'-quiz.mp4','فيديو ٣: أسئلة وتدريب')}<button type="button" class="btn ghost printSummaryBtn" onclick="printSummary(${i})">اطبع ملخص الباب ده</button><ul class="sumList">${s[1].map(summaryPointHtml).join('')}</ul></details>`).join('');
}
function printSummary(i){
 const s=baseCur.summaries[i];if(!s)return;
 const w=window.open('','_blank');if(!w){alert('اسمح بالنوافذ المنبثقة عشان تطبع الملخص');return}
 const pts=s[1].map(p=>'<li>'+fmtStudyText(esc(p))+'</li>').join('');
 w.document.write('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>ملخص '+esc(baseCur.name)+' باب '+(i+1)+'</title><link rel="stylesheet" href="vendor/katex/katex.min.css?v=106"><link rel="stylesheet" href="math-format.css?v=106"><link rel="stylesheet" href="study-text.css?v=106"><style>body{font-family:system-ui,sans-serif;line-height:2;padding:24px;color:#0f2a52}h1{color:#0b63ce;border-bottom:3px solid #0b63ce;padding-bottom:8px}li{margin:8px 0;background:#f4f8ff;border-inline-start:5px solid #0b63ce;padding:8px 12px;border-radius:8px}footer{margin-top:24px;color:#64748b}</style></head><body><h1>'+esc(baseCur.name)+' — باب '+(i+1)+': '+esc(baseCur.chapters[i]||s[0])+'</h1><ol>'+pts+'</ol><footer>منصة حلمك — يوسف العايدي</footer><script>window.onload=()=>window.print()<\/script></body></html>');
 w.document.close();
}
const _homeMeta=(document.querySelector('meta[name="description"]')||{}).content||'';
function renderHome(){
 const _md=document.querySelector('meta[name="description"]');if(_md&&_homeMeta)_md.setAttribute('content',_homeMeta);
 renderTabs(null);renderFilters();renderPlayer();renderResumeBanner();
 renderTrackCard();const hd=document.querySelector('[data-i18n="heroDesc"]');if(hd)hd.textContent=trackLabel()+': '+DATA.length+' مادة — أسئلة بشرح بسيط وملخصات لكل باب. اجمع نقط وقلوب ونجوم';
 $('stSubjects').textContent=DATA.length;$('stQuestions').textContent=totalQ();
 const av0=$('appVersion');if(av0)av0.textContent=tr('النسخة v106 · ','Version v106 · ')+allQ()+tr(' سؤال',' questions');
 $('stDone').textContent=DATA.filter(s=>progress[s.id]&&progress[s.id].done).length;
 $('stBest').textContent=Object.values(progress).reduce((a,p)=>Math.max(a,p.best||0),0);
 $('subjects').innerHTML=DATA.filter(s=>branch==='الكل'||s.branch===branch).map(s=>{
  const p=progress[s.id]||{};const pct=p.done?100:0;
  return `<div class="card"><span class="tag">${branchName(s.branch)}</span><h3>${subjName(s)}</h3><p>${subjDesc(s)}</p>
  <p>${s.qcount||s.questions.length} ${tr('سؤال','questions')} · ${s.summaries.length} ${tr('ملخصات','summaries')} ${p.done?'· '+tr('خلصتها','finished'):''} ${p.best?'· '+tr('أفضل نقط','best')+' '+p.best:''}</p>
  <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${pct}%"></i></div>
  <button class="btn" aria-label="${tr('افتح','Open')} ${subjName(s)}" onclick="openSubject('${s.id}')">${tr('افتح المادة','Open subject')}</button></div>`}).join('');
}
function show(id){['home','subjectView','quizView','resultView'].forEach(x=>$(x).classList.toggle('hidden',x!==id));window.scrollTo(0,0)}
function goHome(){_openReq++;clearInterval(timer);clearExamAdvance();examMode=false;try{history.replaceState(null,'','#')}catch(e){}show('home');renderHome();if(window.__maybeFeedback)setTimeout(window.__maybeFeedback,600)}
let _openReq=0;async function openSubject(id,keepSel,skipRecord){const _req=++_openReq;clearInterval(timer);clearExamAdvance();baseCur=DATA.find(s=>s.id===id);cur=baseCur;if(!cur)return;if(!keepSel){selectedChapter=-1;selectedDiff='medium'}try{history.replaceState(null,'','#'+id)}catch(e){}renderTabs(id);if(!skipRecord)recordOpen(id);$('subTitle').textContent=subjName(cur);$('subDesc').textContent=tr('بجهز الأسئلة…','Loading questions…');if(challenge&&challenge.subjectId!==id){challenge=null;const cn=$('challengeNote');if(cn)cn.textContent=''}['chapterGrid','diffRow','summaries','diffNote','heartsNote','masteryBoard'].forEach(x=>{const el=$(x);if(el)el.innerHTML=''});['startBtn','examBtn','quickBtn','review20Btn','printBtn','challengeBtn'].forEach(x=>{const el=$(x);if(el)el.disabled=true});const ht=$('heartsToggle');if(ht)ht.checked=false;show('subjectView');renderResumeBanner();try{await loadQuestions(cur)}catch(e){if(_req!==_openReq)return;$('subDesc').innerHTML=tr('مش قادر أحمّل أسئلة المادة، جرّب تاني وانت أونلاين. ','Could not load questions, try again online. ')+'<button class="btn" onclick="openSubject(\''+id+'\')">حاول تاني</button>';return}if(_req!==_openReq)return;$('subDesc').textContent=subjDesc(cur)+' ('+cur.questions.length+' '+tr('سؤال','questions')+' · '+cur.chapters.length+' '+tr('أبواب','chapters')+')';
 $('summaries').innerHTML=summariesHtml(cur.summaries,baseCur.chapters);
 const md=document.querySelector('meta[name="description"]');if(md)md.setAttribute('content','أنا جهزت لك '+cur.name+' ('+trackLabel()+') على منصة حلمك: ملخصات وأسئلة بشرح بسيط وامتحان بنمط الوزارة ومراجعة أخطاء.');
 renderSubjectControls();if(!skipRecord)remind('subject',cur.name)}
$('startBtn').onclick=()=>{if(!confirmOverwriteRound())return;if(!ensureName())return;const qs=filteredQuestions();if(!qs.length)return;
 clearRound();heartsLimit=!!($('heartsToggle')&&$('heartsToggle').checked);
 cur=Object.assign({},baseCur,{questions:shuffle(qs)});
 modeLabel=(selectedChapter<0?'المادة كلها':'باب '+(selectedChapter+1)+': '+baseCur.chapters[selectedChapter])+' · '+diffName(selectedDiff)+(heartsLimit?' · ٣ قلوب':' · من غير حد قلوب');
 isRetry=false;examMode=false;challenge=null;sessionPointsAdded=false;_halfReminded=false;qi=0;score=0;hearts=3;streak=0;answered=0;correctCount=0;mistakes=[];qTimes=[];roundPhase='open';lastChoice=null;show('quizView');renderQ()};
function pickExamQuestions(n){const pool=baseCur.questions.filter(q=>q[6]!=='essay'&&(hardUnlocked(baseCur)||q._diff==='medium'));const weights=CHAPTER_WEIGHTS[baseCur.id]||baseCur.chapters.map(()=>1);
 let picked=[],used=new Set();
 baseCur.chapters.forEach((_,ci)=>{const quota=Math.max(1,Math.round(n*(weights[ci]||0)/100));const qs=shuffle(pool.filter(q=>q._chapter===ci));qs.slice(0,quota).forEach(q=>{if(picked.length<n&&!used.has(q)){used.add(q);picked.push(q)}})});
 shuffle(pool).forEach(q=>{if(picked.length<n&&!used.has(q)){used.add(q);picked.push(q)}});
 return shuffle(picked).slice(0,Math.min(n,pool.length))}
function startExam(n,minutes,label,qsOverride,pendingChallenge){if(!confirmOverwriteRound())return false;if(!ensureName())return false;const qs=qsOverride||pickExamQuestions(n);if(!qs.length)return false;challenge=pendingChallenge||null;
 clearRound();heartsLimit=false;
 cur=Object.assign({},baseCur,{questions:qs});modeLabel=label;isRetry=false;examMode=true;examTotalSec=minutes*60;examEnd=Date.now()+examTotalSec*1000;
 sessionPointsAdded=false;_halfReminded=false;qi=0;score=0;hearts=3;streak=0;answered=0;correctCount=0;mistakes=[];qTimes=[];roundPhase='open';lastChoice=null;show('quizView');renderQ();return true}
$('examBtn').onclick=()=>{const spec=examSpecFor(baseCur);startExam(spec[0],spec[1],baseCur.basic?' امتحان المادة':' امتحان بنمط الوزارة (تقريبي)')};
$('quickBtn').onclick=()=>{const n=Math.min(10,examPool(baseCur).length);startExam(n,5,' امتحان سريع '+n+' أسئلة / 5 دقايق')};
$('review20Btn').onclick=()=>{const pool=baseCur.questions.filter(q=>q[6]!=='essay'&&(hardUnlocked(baseCur)||q._diff==='medium'));
 const weights=CHAPTER_WEIGHTS[baseCur.id]||[];let picked=[],used=new Set();
 const ranked=pool.slice().sort((a,b)=>(((b[8]==='past')-(a[8]==='past'))*10)+((weights[b._chapter]||0)-(weights[a._chapter]||0))+((b._diff==='hard')-(a._diff==='hard'))*5);
 baseCur.chapters.forEach((_,ci)=>{const quota=Math.max(2,Math.round(20*(weights[ci]||10)/100));ranked.filter(q=>q._chapter===ci).slice(0,quota).forEach(q=>{if(picked.length<20&&!used.has(q)){used.add(q);picked.push(q)}})});
 ranked.forEach(q=>{if(picked.length<20&&!used.has(q)){used.add(q);picked.push(q)}});
 startExam(picked.length,5,' مراجعة قبل الامتحان: أهم '+picked.length+' سؤال',shuffle(picked))};
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function challengeQuestions(sid,seed){const sub=DATA.find(s=>s.id===sid);if(!sub)return[];const pool=sub.questions.filter(q=>q[6]!=='essay'&&q._diff==='medium').slice();const rnd=mulberry32(seed);
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}return pool.slice(0,10)}
function encodeChallenge(c){return btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function decodeChallenge(t){try{return JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/')))))}catch(e){return null}}
$('challengeBtn').onclick=async()=>{try{await loadQuestions(baseCur)}catch(e){alert('مش قادر أحمّل أسئلة المادة، جرّب تاني وانت أونلاين.');return}const seed=(challenge&&challenge.seed)||Math.floor(Math.random()*1e9);
 const opp=challenge?challenge:null;const pending={seed:seed,subjectId:baseCur.id,oppName:opp?opp.oppName:null,oppScore:opp?opp.oppScore:null};
 startExam(10,5,' تحدي صديق',challengeQuestions(baseCur.id,seed),pending)};
function isEnglishSubject(sub){return !!sub&&/(^|-)english$/.test(sub.id||'')}
function optionMark(sub,pos){return isEnglishSubject(sub)?'ABCDEFGH'[pos]:'أبجد'[pos]}
$('printBtn').onclick=()=>{const pool=filteredQuestions();if(!pool.length){alert('مفيش أسئلة بالاختيار ده عشان أطبعها');return}
 const qs=shuffle(pool).slice(0,20);const w=window.open('','_blank');
 if(!w){alert('اسمح بالنوافذ المنبثقة عشان أفتح لك نسخة الطباعة');return}
 const chapterName=selectedChapter<0?'المادة كلها':'باب '+(selectedChapter+1)+': '+baseCur.chapters[selectedChapter];
 const sel=chapterName+' · '+diffName(selectedDiff)+' · '+qs.length+' سؤال';
 const body=qs.map((q,i)=>q[6]==='essay'
  ?'<div class="q"><b>'+(i+1)+'. '+fmtStudyText(esc(q[0]))+'</b><div class="lines"><span></span><span></span><span></span><span></span></div></div>'
 :'<div class="q"><b>'+(i+1)+'. '+fmtStudyText(esc(q[0]))+'</b>'+q[1].map((o,pos)=>'<div class="opt">'+optionMark(baseCur,pos)+'. '+fmtStudyText(esc(o))+'</div>').join('')+'</div>').join('');
 const key=qs.map((q,i)=>'<div class="q"><b>'+(i+1)+'.</b> '+(q[6]==='essay'?fmtStudyText(esc(modelText(q))):fmtStudyText(esc(q[1][q[2]]))+' — '+fmtStudyText(esc(q[3])))+'</div>').join('');
 w.document.write('<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>أسئلة '+esc(baseCur.name)+' — منصة حلمك</title><link rel="stylesheet" href="'+location.href.replace(/[^/]*$/,'')+'vendor/katex/katex.min.css"><link rel="stylesheet" href="'+location.href.replace(/[^/]*$/,'')+'math-format.css"><link rel="stylesheet" href="'+location.href.replace(/[^/]*$/,'')+'study-text.css?v=106"><style>body{font-family:sans-serif;line-height:1.9;padding:24px;color:#111}h1{font-size:20px}.sub{color:#444}.q{margin:14px 0;break-inside:avoid;page-break-inside:avoid}.opt{margin-inline-start:18px}.lines span{display:block;border-bottom:1px solid #999;height:30px}.key{break-before:page;page-break-before:always}button{font-size:16px;padding:10px 18px}@media print{button{display:none}body{padding:0}}@page{margin:16mm}</style></head><body><h1>أنا جهزت لك أسئلة '+esc(baseCur.name)+' — '+esc(trackLabel())+'</h1><p class="sub">'+esc(sel)+'</p>'+body+'<div class="key"><h1>نموذج الإجابة</h1>'+key+'</div><button onclick="window.print()">اطبع / احفظ PDF</button></body></html>');
 w.document.close();try{w.focus()}catch(e){}};
function renderQ(){
 qStart=Date.now();
 locked=false;if(!restoringRound){hintUsed=false;roundPhase='open';lastChoice=null}window._essayShown=false;window._essaySnapshot=null;const q=cur.questions[qi];
 const hb=$('hintBtn');hb.disabled=false;hb.textContent=tr(' تلميح (-10 نقط)',' Hint (-10 points)');$('hudTimer').classList.remove('warn');
 $('hudMode').textContent=' '+profile.name+' · '+cur.name+' · '+modeLabel;
 $('hudQ').textContent=`سؤال ${qi+1} / ${cur.questions.length} · ${diffLabel(q._diff)}`;
 updateHud();
 $('qProg').style.width=(qi/cur.questions.length*100)+'%';const pw=$('qProgWrap');if(pw)pw.setAttribute('aria-valuenow',Math.round(qi/cur.questions.length*100));
 const qt=$('qText');qt.innerHTML=fmtStudyText(esc((q[8]==='past'?' بنمط امتحانات سابقة: ':'')+q[0]));qt.dir=window.studyTextDir?studyTextDir(q[0]):'rtl';
 const isLab=isLabQ(q);$('labBox').className=isLab?'lab':'lab hidden';
 if(isLab)resetLab(q);
 $('labMsg').textContent='التجربة مستنية اختيارك…';$('labEq').classList.add('hidden');
 if(q[6]==='essay'){$('opts').innerHTML='<textarea id="essayBox" dir="auto" oninput="essayInput()" placeholder="اكتب إجابتك هنا بكلماتك… (30 حرف و8 كلمات مختلفة على الأقل)"></textarea><div id="essayCount" style="color:#47617f;margin-top:6px">0 / 30 حرف · 0 / 8 كلمات مختلفة — اكتب إجابتك الأول</div><button class="btn" id="showEssayBtn" disabled onclick="showEssay()">شوف الإجابة النموذجية </button>'}
 else{const order=shuffle(q[1].map((o,i)=>i));$('opts').innerHTML=order.map((orig,pos)=>`<button class="opt${isEnglishSubject(baseCur)?' optEnglish':''}" dir="${window.studyTextDir?studyTextDir(q[1][orig]):'rtl'}" aria-label="${isEnglishSubject(baseCur)?'Option '+optionMark(baseCur,pos):tr('اختيار','Option')+' '+optionMark(baseCur,pos)}: ${esc(q[1][orig])}" data-orig="${orig}" onclick="answer(${orig})"><span class="optMark">${optionMark(baseCur,pos)}</span> ${fmtStudyText(esc(q[1][orig]))}</button>`).join('')}
 $('feedback').className='feedback hidden';$('hint').className='feedback hidden';$('nextBtn').classList.add('hidden');$('hintBtn').classList.toggle('hidden',examMode);
 clearInterval(timer);clearExamAdvance();
 if(examMode){const tick=()=>{const remaining=examEnd-Date.now();timeLeft=Math.max(0,Math.ceil(remaining/1000));const mm=String(Math.floor(timeLeft/60)).padStart(2,'0'),ss=String(timeLeft%60).padStart(2,'0');const el=$('hudTimer');el.textContent='الوقت: '+mm+':'+ss;el.classList.toggle('warn',timeLeft<=60);if(remaining<=0){clearInterval(timer);finish()}};tick();if(examEnd>Date.now())timer=setInterval(tick,250)}
 else if(restoringRound&&(roundPhase==='feedback'||roundPhase==='essayShown')){/* استكمال في الفيدباك: مفيش مؤقت سؤال، عشان ما يحصلش timeout تاني على سؤال اتجاوب خلاص */
  timeLeft=qDeadline?Math.max(0,Math.ceil((qDeadline-Date.now())/1000)):(q[6]==='essay'?300:60);updateTimer()}
 else{const dur=q[6]==='essay'?300:60;if(!restoringRound||!qDeadline)qDeadline=Date.now()+dur*1000;const tickQ=()=>{const remaining=qDeadline-Date.now();timeLeft=Math.max(0,Math.ceil(remaining/1000));updateTimer();if(remaining<=0){clearInterval(timer);if(locked||roundPhase==='feedback')return;if(q[6]==='essay'){const f=$('feedback');f.className='feedback no';f.textContent='⏰ خلص الوقت! اكتب إجابتك (30 حرف و8 كلمات مختلفة على الأقل) وبعدين دوس «شوف الإجابة النموذجية» بنفسك.'}else answer(-1)}else if(Date.now()-_lastRoundSave>5000){_lastRoundSave=Date.now();saveRound()}};tickQ();if(qDeadline>Date.now()&&!locked)timer=setInterval(tickQ,500)}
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
function essayInput(){const box=$('essayBox');if(!box)return;const st=essayStats(box.value);const c=$('essayCount');if(c)c.textContent=st.chars+' / 30 حرف · '+st.distinct+' / 8 كلمات مختلفة'+(st.ok?' تقدر تشوف الإجابة النموذجية':' — كمّل كتابة بكلمات مختلفة');const b=$('showEssayBtn');if(b)b.disabled=!st.ok;if(roundPhase==='open')saveRound()}
$('hintBtn').onclick=()=>{if(hintUsed||locked)return;hintUsed=true;const hb=$('hintBtn');hb.disabled=true;hb.textContent=' استخدمت التلميح';const q=cur.questions[qi];$('hint').innerHTML=fmtStudyText(esc(' '+(q[4]||'فكر في الفكرة الأساسية.')));$('hint').classList.remove('hidden');score=Math.max(0,score-10);updateHud();saveRound()};

/* كل نقطة أساسية ليها مرادفات، عشان الإجابة الصح بصياغة تانية تتحسب */
const ESSAY_RUBRIC=[["دور الهرمونات في تنظيم الدورة الشهرية",[["FSH","الهرمون المحفز للحويصلة","الهرمون المنبه للحويصلة","منشط الحويصلة","الهرمون المنشط للحويصلة","fsh","منبه للحويصلات","محفز للحويصلات","الهرمون المنبه","الهرمون المحفز","هرمون تنشيط الحويصلة"],["حويصلة","حويصله","جريب","الحويصلة المبيضية","جريب المبيض","حويصلات","جريب جراف","حويصلة جراف","الجريب","حويصلات المبيض"],["الإستروجين","الاستروجينات","الاستروجين","هرمون الأنوثة","هرمون الإستروجين","هرمونات الأنوثة","estrogen","الإستروجينات"],["بطانة الرحم","بطانه الرحم","جدار الرحم الداخلي","سمك بطانة الرحم","نمو بطانة الرحم","سماكة بطانة الرحم","سمك جدار الرحم","جدار الرحم","بطانة","تجهيز بطانة الرحم","تهيئة بطانة الرحم","إعداد بطانة الرحم","سماكة جدار الرحم"],["LH","الهرمون الملوتن","الهرمون المصفر","هرمون التبويض","الهرمون المنشط للجسم الأصفر","lh","موجة LH","ارتفاع LH","luteinizing","هرمون الإباضة"],["التبويض","خروج البويضة","إطلاق البويضة","تحرر البويضة","انطلاق البويضة","الإباضة","تطلق البويضة","خروج بويضة","تحرر بويضة","انطلاق بويضة","تخرج البويضة"],["الجسم الأصفر","الجسم الاصفر","تكون الجسم الأصفر","جسم أصفر","بقايا الحويصلة"],["البروجسترون","البروجستيرون","هرمون الحمل","هرمون البروجسترون","تثبيت بطانة الرحم","هرمون تثبيت الحمل","progesterone","إفراز البروجسترون"]]],["تكوين الحيوانات المنوية وتكوين البويضات",[["الأنابيب المنوية","الانابيب المنوية","النبيبات المنوية","النبيبات المنوية الملتفة","النبيبات الملتفة","أنابيب منوية","نبيبات منوية","الأنابيب المنوية الملتفة","قنوات منوية"],["الخصية","الخصيه","الخصيتين","داخل الخصية","الخصيتان","خصية","في الخصية"],["أربع","اربع","أربعة","4","أربعة حيوانات منوية","4 حيوانات","أربعة نطاف","أربع نطاف","أربع خلايا منوية","أربعة حيوانات","أربع حيوانات"],["المبيض","المبيضين","داخل المبيض","المبيضان","مبيض","في المبيض"],["بويضة ناضجة واحدة","بويضه واحده","بويضة واحدة","واحدة ناضجة","بويضة واحدة فقط","بيضة ناضجة واحدة","بيضة واحدة","بويضة كبيرة واحدة","بويضة ناضجة","بيضة ناضجة","واحدة كبيرة"],["أجسام قطبية","اجسام قطبية","جسم قطبي","ثلاثة أجسام قطبية","أجسام قطبية صغيرة","جسم قطبي صغير","أجسام قطبية ثلاثة"],["السيتوبلازم","غنية بالسيتوبلازم","كمية كبيرة من السيتوبلازم","غنية بالغذاء","مليئة بالسيتوبلازم","كثيرة السيتوبلازم","قليلة السيتوبلازم","غذاء مخزن","مواد غذائية"],["أحادية","احاديه","الميوزي","أحادية المجموعة","أحادية المجموعة الكروموسومية","نصف العدد","أحادي","أحادية الصبغيات","أحادي الصبغيات","أحادية الكروموسومات","نصف عدد الكروموسومات","انقسام منصف","الانقسام المنصف"]]],["الإخصاب المزدوج",[["حبة اللقاح","أنبوب لقاحي","أنبوبة اللقاح","انبوبة اللقاح","أنبوب اللقاح","أنبوبة لقاح","حبة لقاح","ينبت اللقاح","أنبوبة لقاحية"],["نواتين ذكريتين","نواة ذكرية","نواتان ذكريتان","خليتان ذكريتان","خليتين ذكريتين","جاميتين ذكريتين","نواتي ذكر"],["البويضة","خلية البيضة","خلية بيضة","البيضة","بويضة النبات"],["زيجوت","جنين","لاقحة","الزيجوت","الجنين الناتج","لاقحة ثنائية","جنينا","الزيجوت الثنائي","خلية مخصبة"],["النواتين القطبيتين","النواه القطبيه","نواتا القطب","النواتان القطبيتان","نواة القطب","نواتي القطب","نواتين قطبيتين","نواة قطبية","النوى القطبية"],["إندوسبرم","نسيج مغذ للجنين","اندوسبرم","سويداء","نسيج الإندوسبرم","السويداء","نسيج مغذي","نسيجا مغذيا","نسيج مغذيا","مغذيا للجنين","غذاء للجنين","نسيج غذائي","سويداء مغذية","الإندوسبرم المغذي","غذاء الجنين"],["ثلاثي","ثلاثية المجموعة","ثلاثي المجموعة الكروموسومية","3ن","ثلاثي الصبغيات","ثلاثية الصبغيات","ثلاثي الكروموسومات"],["بذرة","لبذرة","للبذرة","تكوين البذرة","تصبح بذرة","تتحول إلى بذرة","بذور"],["ثمرة","جدار المبيض","تحول المبيض إلى ثمرة","تكوين الثمرة","يصبح ثمرة","يتحول إلى ثمرة","ثمار"]]],["قارن بين التكاثر الجنسي واللاجنسي",[["مشيجين","أمشاج","تزاوج","امشاج","جاميتات","اندماج مشيجين","اتحاد الأمشاج","جاميتان","جاميتين","جاميت","مشيجان","اتحاد جاميتين","اندماج جاميتين","خلايا جنسية"],["أبوين","ابوين","والدين","من أبوين","ذكر وأنثى","من ذكر وأنثى","أب وأم","فردين"],["تنوع وراثي","صفات جديدة","تنوع","اختلاف وراثي","تنوع في الصفات","اختلاف النسل","متنوع الصفات","نسل متنوع","اختلاف الصفات","صفات مختلفة","تنوع جيني","اختلاف جيني"],["فرد واحد","تكاثر خضري","أب واحد","من فرد واحد","أب واحد فقط","والد واحد","كائن واحد","فردا واحدا","من والد واحد"],["دون اندماج","دون إخصاب","بدون إخصاب","لا إخصاب","دون أمشاج","أو إخصاب","من غير إخصاب","دون اندماج أمشاج","بلا إخصاب","من غير اندماج","بدون اندماج","لا يحتاج إخصاب","بلا جاميتات","دون تزاوج"],["يشبه الأم","يشبه الام","مطابق","نسخة من الأم","نسخة مطابقة","نسل مطابق للأم","نسخة طبق الأصل","مطابق للأم","يشبه الوالد","نسل مطابق","صفات الأم نفسها"],["سريع","سرعة","أسرع","تكاثر سريع","أعداد كبيرة بسرعة","انتشار سريع","يتكاثر بسرعة","أعداد كبيرة","سرعة التكاثر","بسرعة"],["تكيف","تغير الظروف","مواجهة التغير","التكيف مع البيئة","تحمل تغير الظروف","التكيف","يتكيف","مواجهة تغير البيئة","تحمل الظروف","البقاء عند تغير الظروف"]]],["الفكرة الرئيسية",[["أقرأ الفقرة كاملة","اقرأ الفقرة كاملة","دون توقف","أقرأ النص كله","قراءة كاملة","أقرأ بتركيز"],["عن ماذا يتحدث","ماذا يريد إثباته","يريد إثباته","الموضوع الأساسي","محور الفقرة","هدف الكاتب","موضوع الفقرة","قضية الفقرة","الفكرة العامة","عن إيه بيتكلم"],["جملة مفتاحية","الجملة الأساسية","الجملة المحورية","أهم جملة","الجملة المفتاحية","عبارة محورية","جملة رئيسية"],["أول الفقرة أو آخرها","أول الفقرة","آخرها","بداية الفقرة","نهاية الفقرة","أول سطر","آخر سطر"],["ألخص","لخص","تلخيص","جملة قصيرة","اختصر","أصيغ باختصار","في عبارة واحدة"],["باقي الجمل تخدمها","تخدمها","الأمثلة تدعمها","تدعم الفكرة","الأمثلة تخدم","التفاصيل تدعم","كل الجمل تدور حولها"]]],["الإحياء والبعث",[["البارودي","شوقي","حافظ","محمود سامي البارودي","أحمد شوقي","حافظ إبراهيم"],["محاكاة القدماء","تقليد القدماء","إحياء التراث","التراث","العودة للتراث","محاكاة الشعر القديم","الأسلوب القديم"],["الديوان","العقاد","شكري","المازني","جماعة الديوان","عبد الرحمن شكري","إبراهيم المازني","عباس العقاد"],["التجديد","الصدق","الوجدان","الذاتية","التعبير عن الذات","العاطفة الصادقة","التجربة الشعورية"],["وحدة القصيدة","الوحدة العضوية","القصيدة العضوية","وحدة الموضوع","ترابط أجزاء القصيدة","القصيدة وحدة واحدة"]]],["معنى كلمة",[["ما قبلها وما بعدها","قبلها وبعدها","حولها","سياق الجملة","من السياق","السياق","ما حول الكلمة","الجمل المجاورة"],["لا أقف عند الكلمة وحدها","لا تقف عند الكلمة","لا أعزل الكلمة","لا آخذها منفردة"],["بديل","مرادف","استبدل","كلمة بديلة","معنى مرادف","أضع مرادفا"],["يناسب السياق","يلائم السياق","يليق بالمعنى","يستقيم المعنى","يستقيم به المعنى","يناسب المقام","يوافق السياق"],["المعنى العام","فهم النص كله","المعنى الإجمالي"],["لا يفسد تركيب الجملة","لا يفسد","سلامة التركيب","لا يكسر الجملة"]]],["عناصر القصة القصيرة",[["شخصيات","شخصية","أبطال القصة","شخوص"],["حدث","أحداث","حبكة","الحبكة","تسلسل الأحداث","وقائع"],["زمان","مكان","البيئة الزمانية","البيئة المكانية","مكان الأحداث"],["صراع","عقدة","العقدة","الصراع الداخلي","الصراع الخارجي"],["نهاية","حل","الخاتمة","انفراج العقدة","حل العقدة"]]],["همزة الوصل",[["الوصل","وصل","همزة وصل"],["تنطق في البدء","أول الكلام","بدء الكلام","تُنطق ابتداء","في أول الكلام","عند البدء بها"],["تسقط","لا تنطق","تختفي في الوصل","لا تُنطق وصلا"],["القطع","قطع","همزة قطع"],["تنطق دائما","دائما","في البدء والوصل","تُنطق دائما","ثابتة نطقا","في البدء والوصل معا"]]],["الممنوع من الصرف",[["لا ينون","من غير تنوين","بدون تنوين","لا يقبل التنوين","ممنوع من التنوين","لا تُنوّن","يمتنع تنوينه"],["يجر بالفتحة","الجر بالفتحة","علامة جره الفتحة","يُجر بالفتحة الظاهرة"],["نيابة عن الكسرة","بدلا من الكسرة","عوضا عن الكسرة"],["مساجد","صيغة منتهى الجموع","مصابيح"],["عرف بأل","بالألف واللام","معرف بأل","معرفا بأل","دخلت عليه أل"],["أضيف","الإضافة","مضاف","مضافا إلى غيره","عند الإضافة"],["يجر بالكسرة","يُجر بالكسرة الظاهرة","رجع للكسرة"]]],["technology wisely",[["plan","schedule","organize"],["short lessons","watch lessons","online questions","practise questions"],["social media"],["wasting hours","waste time","avoid"],["timer"],["breaks","taking breaks"],["useful servant","bad master","in short"]]],["present perfect and past simple",[["past simple"],["finished","known past time","specific time"],["present perfect"],["experience","unfinished time","no exact time"],["yesterday","ago","last year"],["since","for","already","yet","ever"]]],["inviting",[["dear"],["i hope you are well","hope you are well"],["study together","revise together"],["friday","tomorrow","weekend"],["bring your notes","past papers","revise physics"],["looking forward"],["best wishes","see you"]]],["Reading is the key",[["knowledge"],["vocabulary"],["memory"],["understand questions faster","understand faster"],["writes better","write better"],["thinks more clearly","think clearly"],["therefore","in conclusion"]]],["التوازي لا على التوالي",[["التوازي","متوازية","بالتوازي"],["نفس الجهد","جهد واحد","220"],["مسار مستقل","دائرة مستقلة","كل جهاز لوحده","منفصل","مسارًا مستقلًا","مستقلًا"],["التوالي","متسلسلة","بالتوالي"]]],["المحرك الكهربي والدينامو",[["المحرك","موتور"],["ميكانيكية","حركة","دوران"],["الدينامو","مولد"],["الحث","كهرومغناطيسي","مجال مغناطيسي"],["فلمنج","اليد اليسرى","اليد اليمنى"]]],["تردده أقل من التردد الحرج",[["طاقة الفوتون","طاقة الضوء","الفوتون"],["التردد","تردد"],["دالة الشغل","طاقة الربط","اللازمة للخروج"],["الشدة","عدد الفوتونات","السطوع"]]],["قدرة سخان",[["قانون أوم","التيار يساوي الجهد","220 على 44","220/44"],["5 أمبير","التيار 5","5a"],["القدرة تساوي الجهد في التيار","220 في 5","220×5"],["1100 واط","1100w","1.1 كيلووات"],["الطاقة تساوي القدرة في الزمن","الطاقة في ساعتين","القدرة في الزمن"],["2.2 كيلووات ساعة","2.2kwh"]]],["تميز عمليًا بين محلول كبريتات",[["كلوريد الباريوم","باريوم"],["راسب أبيض","راسب ابيض"],["كبريتات الباريوم","baso4"],["نترات الفضة","فضة"],["كلوريد الفضة","agcl"]]],["الخلية الجلفانية وخلية التحليل",[["جلفانية","جلفاني"],["تلقائي","من نفسه"],["تحليلية","تحليل كهربي","مصدر خارجي"],["أنود","القطب السالب","القطب الموجب"],["أكسدة","اكسدة"],["كاثود"],["اختزال"]]],["يزيل الإيثين لون ماء البروم",[["رابطة ثنائية","رابطه مزدوجة","مزدوجة"],["إضافة","اضافة","يضاف","يضيف"],["بروم","ماء البروم"],["إيثان","ايثان"],["مشبع","مشبعة"]]],["زيادة الضغط على اتزان",[["مولات","عدد المولات"],["الأقل","اقل"],["أمونيا","نشادر"],["لوشاتيليه","لو شاتيليه"]]],["المناعة النشطة والمناعة السلبية",[["نشطة","نشطه","مناعة مكتسبة","إيجابية","فعالة","مناعة إيجابية","مناعة فعالة","مناعة نشيطة","يصنعها الجسم","يبنيها الجسم","الجسم يصنع","إنتاج ذاتي"],["أجسام مضادة","اجسام مضاده","أضداد","أضدادا","أجساما مضادة","أجسامًا مضادة","أجسام مضادة ينتجها الجسم","إنتاج الأجسام المضادة","صنع الأجسام المضادة","إنتاج أضداد","أجسام مضادة يصنعها"],["ذاكرة","خلايا ذاكرة","ذاكرة مناعية طويلة","خلايا الذاكرة","خلايا ذاكرة مناعية","ذاكرة مناعية","ذاكرة طويلة","مناعة طويلة الأمد","تدوم طويلا"],["لقاح","تطعيم","إصابة طبيعية","بعد اللقاح","بعد الإصابة","التطعيم","العدوى","إصابة بالمرض","بعد العدوى","اللقاحات"],["سلبية","سلبيه","سالبة","مناعة سلبية جاهزة","مناعة جاهزة","مناعة مؤقتة","قصيرة الأمد"],["مصل","جاهزة","مصل مضاد","أجسام مضادة من الأم","أمصال","أجسام جاهزة","مصل جاهز","أجسام مضادة جاهزة","من الأم للجنين","لبن الأم","حليب الأم","من الأم للرضيع","أجسام الأم","حقن مصل","من المشيمة"]]],["رحلة جين",[["نسخ","استنساخ","نسخ الشفرة الوراثية","نقل الشفرة","النسخ","بناء الرنا","تنسخ","ينسخ","نسخ الحمض النووي","نسخ الجين","عملية النسخ","transcription","بناء نسخة"],["mrna","رنا مرسال","رنا رسول","المرسال","الرنا الرسول","الرنا المرسال","حمض رنا مرسال","RNA مرسال","الرسول","مرسال"],["ريبوسوم","ريبوسومات","على الريبوسوم","الريبوسومات","في السيتوبلازم"],["ترجمة","ترجمه","ترجمة الشفرة","تصنيع البروتين","الترجمة","بناء البروتين","تترجم","يترجم","عملية الترجمة","ترجمة الكودونات","translation","قراءة الكودونات"],["أحماض أمينية","احماض امينية","حمض أميني","ترتيب الأحماض الأمينية","أحماض أمينية مرتبة","يجلب الأحماض","tRNA","رنا ناقل","الناقل"],["بروتين","سلسلة","عديد الببتيد","سلسلة عديد الببتيد","بروتين كامل","سلسلة بروتينية","عديد ببتيد","سلسلة الأحماض الأمينية","بروتينا","طي البروتين"]]],["الانقسام الميتوزي والميوزي",[["ميتوزي","متساوي","انقسام غير مباشر","خلايا جسدية","متساو","انقسام متساو","الانقسام المتساوي","mitosis","خلايا الجسم"],["خليتين","2","خليتان","خليتان بنويتان","خليتين بنويتين","خليتين متطابقتين","خليتين جديدتين"],["46","كامل العدد","ثنائية المجموعة","العدد الكامل","2ن","ستة وأربعون","ثنائية الصبغيات","ثنائي المجموعة","مطابقة للأم"],["ميوزي","اختزالي","خلايا جنسية","منصف","انقسام اختزالي","الانقسام المنصف","meiosis"],["أربع","4","أربعة","أربع خلايا","4 خلايا","أربعة خلايا"],["23","نصف العدد","أحادية المجموعة","نصف العدد الكروموسومي","ن","ثلاثة وعشرون","أحادية الصبغيات","أحادي المجموعة","نصف الكروموسومات"],["مشيج","جاميت","حيوان منوي","بويضة","أمشاج","تكوين الأمشاج","حيوانات منوية وبويضات","جاميتات","خلايا جنسية","نطاف وبويضات","حيوان منوي وبويضة"]]],["الحد العام في مفكوك ذات الحدين",[["الحد العام","ح ر"],["توافيق","اختيار"],["الأس","اس","معامل"],["التباديل","ترتيب"],["دون ترتيب","من غير ترتيب","لا يهم الترتيب"]]],["الصورة المثلثية للعدد المركب",[["المقياس","طول","ل"],["الزاوية","السعة","ثيتا"],["جتا","cos","جتاθ"],["جا","sin","جاθ"],["ديموافر","القوى","الجذور"]]],["المشتقة الأولى والقيم العظمى",[["المشتقة الأولى","المشتقه الاولى"],["نقطة حرجة","نقطه حرجه","تساوي صفر"],["عظمى","صغرى"],["إشارة المشتقة","اشاره المشتقه","تغير الإشارة"],["التكامل المحدود","المساحة تحت المنحنى","مساحه"]]],["شروط اتزان جسم",[["محصلة القوى","مجموع القوى"],["صفر","صفرًا","صفرا"],["العزوم","مجموع العزوم"],["المركبات","س وص"],["الاحتكاك","معامل الاحتكاك"]]],["قانون نيوتن الثاني",[["نيوتن الثاني","قانون نيوتن"],["الكتلة","كتله"],["العجلة","عجله"],["كمية الحركة","كميه الحركه"],["الدفع","التغير في كمية الحركة"]]],["حركة المقذوفات",[["أفقية","افقيه"],["سرعة ثابتة","سرعه ثابته","بسرعة ثابتة"],["رأسية","راسيه"],["الجاذبية","عجلة الجاذبية"],["45","المدى الأقصى","اقصى مدى"]]],["بناء محمد علي للدولة الحديثة",[["محمد علي"],["الجيش","الأسطول"],["التعليم","المدارس","البعثات"],["الزراعة","الصناعة"],["معاهدة لندن","1840"],["الشام","التوسع"]]],["ثورة 1919 وأهدافها",[["سعد زغلول","الوفد"],["الاستقلال","جلاء","الاحتلال"],["نفي","اعتقال"],["تصريح 28 فبراير","1922"],["دستور 1923","1923"]]],["سايكس بيكو ووعد بلفور",[["سايكس بيكو"],["تقسيم","المشرق العربي"],["وعد بلفور","بلفور"],["1917"],["فلسطين"],["وطن قومي","اليهود"]]],["مقومات قيام الدولة",[["إقليم","اقليم","أرض محددة الحدود","رقعة أرض","أرض محددة","مساحة محددة","حدود معروفة","رقعة من الأرض","إقليم محدد","أرض ذات حدود","حدود واضحة","رقعة محددة","أرض الدولة","إقليم الدولة","مساحة من الأرض","أرض","بلد","وطن","نطاق جغرافي","مساحة أرض","جزء من اليابس","أرض لها حدود","إقليم جغرافي","منطقة محددة","أرض معروفة الحدود"],["شعب","مواطنون","سكان الدولة","جماعة بشرية","سكان دائمون","شعب يقيم","سكان دائمين","شعب دائم","مواطنين","سكان يقيمون","جماعة من السكان","الناس","الأهالي","عدد من الناس","جماعة تعيش","سكان يقيمون بصفة دائمة","أفراد الشعب","مواطنو الدولة","سكانها","أهل البلد","تجمع سكاني"],["حكومة","حكومه","سلطة الدولة","سلطة حاكمة","نظام حكم","حكومة منظمة","سلطة سياسية","حكومة مستقلة","سلطة تنفيذية","إدارة الدولة","جهاز حكم","سلطات الدولة","السلطة","جهة تحكم","من يدير شؤون الدولة","إدارة شؤون الدولة","حكم منظم","سلطة عامة","أجهزة الدولة","حكومة تدير","قيادة سياسية","هيئة حاكمة"],["سيادة","سياده","استقلال تام","استقلال","سلطة عليا","لا تخضع لسلطة خارجية","سيادة كاملة","استقلال سياسي","سيادة الدولة","مستقلة","استقلال الدولة","لا تخضع لغيرها","صاحبة القرار","سيادية","مستقلة في قرارها","لا يتدخل أحد في شؤونها","حرة في قرارها","لا تخضع لدولة أخرى","سلطتها على أرضها","تقرر بنفسها","استقلال القرار","لا سيطرة خارجية","حرة مستقلة","لها الكلمة العليا"],["مقومات طبيعية","الموقع","الموارد","المساحة","المناخ","الموقع والموارد الطبيعية","عوامل طبيعية","ثروات طبيعية","الموارد الطبيعية","الموقع الجغرافي","التضاريس","المياه","طبيعية","من الطبيعة","موقعها","مساحتها","مواردها","ثرواتها","شكل الأرض","أنهارها","سواحلها","طقسها"],["مقومات بشرية","الاقتصاد","التنظيم السياسي","عدد السكان","النشاط الاقتصادي","عوامل بشرية","النشاط البشري","التنظيم الاقتصادي","السكان","القوى العاملة","النشاط الزراعي","النشاط الصناعي","التنظيم الاجتماعي","بشرية","من صنع الإنسان","نشاط السكان","زراعة وصناعة","قوة العمل","أيدي عاملة","تنظيم المجتمع","حياة اقتصادية","إنتاج السكان","خدمات ومرافق"]]],["أنواع الحدود السياسية",[["طبيعية","طبيعيه","حدود بحرية","حدود برية","أنهار","جبال","بحار","ظواهر طبيعية","حدود طبيعية","جبال وأنهار","بحيرات","صحارى","حدود جبلية","حدود نهرية","من الطبيعة","نهر","جبل","بحر","بحيرة","صحراء","ساحل","وادي","غابات","معلم طبيعي"],["صناعية","صناعيه","أسوار","علامات","حواجز","حدود صناعية","أسوار وعلامات","من صنع الإنسان","حدود مرسومة","أسلاك شائكة","جدران","علامات حدودية","حدود وضعية","من صنع البشر","سور","جدار","علامة","حاجز","خندق","أعمدة","نقاط حدودية","خط مرسوم على الأرض","حدود اصطناعية"],["هندسية","هندسيه","خطوط وهمية","خطوط الطول","دوائر العرض","خطوط مستقيمة","إحداثيات","حدود هندسية","خطوط الطول والعرض","إحداثيات جغرافية","دوائر عرض","خطوط طول","حدود فلكية","خط مستقيم","على الخريطة","خط عرض","خط طول","إحداثي","فلكية","دوائر وخطوط","شبكة الإحداثيات"],["الترسيم","عدم وضوح","غموض الحدود","اختلاف تفسير الاتفاقيات","غموض الترسيم","اختلاف تفسير الخرائط","عدم دقة الخرائط","اختلاف الخرائط","ترسيم غير واضح","اتفاقيات غامضة","غير واضح","غير محددة بدقة","خلاف على الخريطة","خرائط مختلفة","اتفاق غير واضح","تفسير مختلف","الحدود غير مرسومة بدقة","غموض الاتفاق","لبس في الترسيم","عدم الاتفاق على الخط"],["نزاعات","تنازع بين الدول","مشكلات الحدود","مشكلات","خلافات حدودية","تداخل السكان","الموارد المشتركة","نزاع على الحدود","مشكلات حدودية","خلاف على الموارد","خلافات","نزاع حدودي","ثروات مشتركة","مشاكل حدودية","صراعات حدودية","صراع","خلاف","مشكلة","تنازع","أطماع في الموارد","نفط مشترك","مياه مشتركة","قبائل على الجانبين","سكان مقسمون","ثروة على الحدود"]]],["التكتلات الاقتصادية والأحلاف",[["تكتلات اقتصادية","منطقة تجارة حرة","اتفاقيات تجارية","تكتل اقتصادي","تجمعات اقتصادية","تجمع اقتصادي","اتحاد اقتصادي","منطقة تجارة","تكتلات تجارية","روابط اقتصادية","تعاون اقتصادي","اتحاد تجاري","دول تتكتل اقتصاديا","تكتل","تجمع دول اقتصاديا","اتفاق اقتصادي","سوق اقتصادية","تعاون في الاقتصاد","روابط تجارية","تكتلات"],["الاتحاد الأوروبي","آسيان","الكوميسا","مجلس التعاون الخليجي","مجلس التعاون","اتفاقية التجارة الحرة","النافتا","الاتحاد الاوروبي","أوروبا الموحدة","آسيان جنوب شرق آسيا","كوميسا أفريقيا","مجلس التعاون لدول الخليج","منطقة التجارة الحرة العربية","السوق العربية المشتركة","اتفاقية نافتا","تجمع آسيان","اتحاد أوروبي"],["التجارة","السوق","التكامل الاقتصادي","تبادل تجاري","سوق مشتركة","توسيع التجارة","تحرير التجارة","تكامل اقتصادي","حرية التجارة","سوق واحدة","سوق موحدة","تبادل السلع","إلغاء الرسوم","تخفيض الجمارك","وحدة اقتصادية","تجارة","سوق","تبادل","جمارك أقل","رسوم أقل","حركة سلع","حركة بضائع","استثمار مشترك","اقتصاد متكامل","منفعة اقتصادية"],["أحلاف عسكرية","حلف دفاعي","تعاون عسكري","حلف عسكري","تحالفات عسكرية","تحالف عسكري","اتفاق دفاعي","معاهدة دفاع","تعاون دفاعي","حلف","اتفاق عسكري","دفاع عسكري","تعاون في الدفاع","أحلاف","تحالفات","معاهدة عسكرية","اتفاق أمني","قوات مشتركة"],["الناتو","الدفاع المشترك","أمن جماعي","تعاون أمني","حلف الناتو","دفاع مشترك","حلف شمال الأطلسي","شمال الأطلسي","حماية الأعضاء","الدفاع عن الأعضاء","أمن الأعضاء","ردع العدوان","ناتو","دفاع عن بعضهم","حماية بعضهم","ردع أي عدوان","مساعدة عسكرية","دفاع جماعي","أمن مشترك","حماية جماعية"]]],["أخلاق البيئة ومسؤولية الإنسان",[["أخلاق البيئة","حق الطبيعة في الحماية","اخلاق البيئه","أخلاقيات البيئة","قيمة الطبيعة","قيمة الطبيعة الذاتية","قيمة في ذاتها","للطبيعة قيمة","حق الكائنات","احترام الطبيعة","واجب نحو الطبيعة","احترام البيئة","للبيئة قيمة","الطبيعة لها حق","واجب نحو البيئة","أخلاقيات بيئية","قيمة ذاتية للطبيعة","حق الكائنات الحية","لا نتعامل مع الطبيعة كسلعة","البيئة تستحق الحماية","قيم بيئية"],["مسؤولية","مسئولية","واجب أخلاقي","مسؤول","واجب الإنسان","حماية البيئة واجب","الأمانة","مسؤولية الإنسان","واجب الحماية","واجبا أخلاقيا","واجب أخلاقيا","علينا واجب","مسؤولون","مسئولون","التزام أخلاقي","واجبنا","حمايتها واجب","واجب","مسؤوليتنا","علينا حمايتها","أمانة في أعناقنا","ملتزمون","يجب علينا","دور الإنسان","مسؤولية أخلاقية","واجبنا تجاهها","نحاسب على أفعالنا"],["الطبيعة","البيئة","الكائنات الحية","حماية الطبيعة","البيئة الطبيعية","عناصر الطبيعة","الماء والهواء","بيئة","طبيعة","هواء وماء","نبات وحيوان","كائنات","موارد طبيعية","الأرض","الغابات","البحار","المناخ"],["الأجيال القادمة","الأجيال المقبلة","الاجيال القادمه","أجيال المستقبل","الأحفاد","حقوق الأجيال القادمة","الأجيال التالية","من يأتون بعدنا","أجيال لاحقة","حق الأحفاد","الأبناء والأحفاد","أولادنا وأحفادنا","اللي جايين بعدنا","أجيال بعدنا","مستقبل أولادنا","حق اللي بعدنا","من سيعيش بعدنا","ذرية قادمة","أبناء المستقبل","حقوق من بعدنا"],["التلوث","استنزاف الموارد","الموارد","حفظ الموارد","ترشيد الاستهلاك","حماية البيئة","منع التلوث","استنزاف الثروات","حماية الموارد","الحفاظ على الموارد","تقليل التلوث","الحد من التلوث","ترشيد استخدام الموارد","إهدار الموارد","نقلل التلوث","نحافظ على الموارد","لا نستنزف","نرشد الاستهلاك","نمنع الإهدار","حماية الماء والهواء","تقليل الانبعاثات","إعادة التدوير","عدم إلقاء المخلفات","استخدام رشيد"]]],["أوهام بيكون الأربعة",[["القبيلة","القبيله","أوهام العقل البشري","الجنس البشري","طبيعة العقل","أوهام القبيلة","طبيعة العقل البشري","طبيعة عقول البشر","عقول البشر","من طبيعة الإنسان","عقل الإنسان عموما","ميل البشر للتعميم","حواس الإنسان تخدعه","أخطاء مشتركة بين البشر","طبيعة الجنس البشري","عقولنا كبشر","تعميم سريع","خداع الحواس"],["الكهف","البيئة والتربية","تربية الفرد","تجربة الفرد","أوهام الكهف","تربية الفرد وتجربته","نشأة الفرد","تربية كل فرد","بيئة الفرد","تجارب الفرد","نشأته وتربيته","تربيته","بيئته","تجاربه الشخصية","نشأته","عاداته","ما تعلمه في صغره","ظروفه الخاصة","ميوله الشخصية","خبرته الفردية"],["السوق","غموض اللغة","الألفاظ","سوء استخدام الكلمات","اللغة المضللة","أوهام السوق","غموض الألفاظ","سوء استخدام اللغة","التباس الألفاظ","التباس اللغة","غموض الكلمات","سوء فهم الكلمات","ألفاظ غامضة","كلمات غامضة","لغة مضللة","سوء فهم الألفاظ","التباس المعاني","كلام غير واضح","مصطلحات غامضة","ألفاظ ملتبسة","تعريفات غير دقيقة","لغة تخدعنا"],["المسرح","الأفكار الموروثة","النظريات القديمة","المذاهب","التسليم للنظريات","أوهام المسرح","التسليم للمذاهب القديمة","تقليد المذاهب","تقليد النظريات","اتباع المذاهب","التسليم للقديم","نظريات جاهزة","مذاهب قديمة","تقليد القدماء","أفكار موروثة","تصديق بلا نقد","اتباع أعمى","سلطة الفلاسفة القدامى","مسلمات قديمة","أفكار جاهزة"],["التفكير العلمي","الملاحظة","التجربة","النقد","بلا نقد","الملاحظة والتجربة","التفكير النقدي","يعوق التفكير","تعوق التفكير","منهج علمي","بحث علمي","الاستقراء","تمنع العلم","تعطل البحث","نقبل بلا دليل","دون تجربة","دون ملاحظة","دون نقد","تفكير غير علمي","أحكام مسبقة","تحيز","يمنع الوصول للحقيقة"]]],["الاتفاق والاختلاف عند مل",[["الاتفاق","توافق الحالات","اشتراك الحالات في عامل","عامل واحد مشترك","العامل المشترك الوحيد","طريقة الاتفاق","عامل مشترك وحيد","تشترك الحالات","عامل وحيد","العامل الوحيد المشترك","تشابه الحالات في عامل","عامل مشترك","المشترك الوحيد","اشتركت في عامل","كل الحالات فيها نفس العامل","عامل واحد موجود في الكل","اتفقت الحالات","نفس العامل في كل حالة","عامل يتكرر","المشترك بين الحالات"],["الاختلاف","تباين الحالات","اختلاف حالة واحدة","غياب العامل","اختفاء العامل","طريقة الاختلاف","غياب العامل يغيب الظاهرة","تختفي بغيابه","وجود العامل وغيابه","حالة بوجود العامل","اختفاء الظاهرة","عامل مختلف","حالة فيها وحالة لا","يظهر ويختفي","غيابه يلغي الظاهرة","وجوده يظهرها","فرق واحد","اختلفت في عامل واحد","حالتان متشابهتان إلا عاملا","حضور وغياب"],["العلة","السبب","سبب الظاهرة","عامل مؤثر","العامل المسبب","العلة الحقيقية","السبب المرجح","العامل المسؤول","سبب حدوث الظاهرة","العلة المرجحة","سبب","علة","المسبب","المسؤول عنها","سببها","عاملها","ما أحدثها","المؤثر الحقيقي","سبب حدوثها"],["الظاهرة","الظاهره","الحدث","حدوث الظاهرة","حدوثها","وقوع الظاهرة","الظاهرة المدروسة","ظاهرة","حدث","ما يحدث","وقوعها","الأثر","النتيجة","ما ندرسه","الشيء الحادث"],["حالات","مقارنة","مواقف متشابهة","مقارنة الحالات","حالات متشابهة","مقارنة الحالتين","الحالتين","حالات الظاهرة","حالتين","مواقف","أمثلة","نقارن بينها","مقارنة دقيقة","أوضاع مختلفة"]]],["نظريات التعلم عند بافلوف",[["بافلوف","شرطي"],["ثورندايك","محاولة وخطأ"],["سكنر","إجرائي","التعزيز"],["باندورا","الملاحظة","النموذج"],["الخبرة","الممارسة"]]],["مفهوم الذكاء",[["الذكاء"],["التكيف","حل المشكلات"],["العامل العام","سبيرمان"],["ذكاءات متعددة","جاردنر"],["قياس","اختبارات","يقاس","باختبارات"]]],["التنشئة الاجتماعية والضبط الاجتماعي",[["التنشئة الاجتماعية","التنشئه الاجتماعيه"],["الأسرة","الاسره"],["المدرسة","الإعلام"],["الضبط الاجتماعي"],["القانون","العادات"]]],["أنواع الصخور",[["نارية","ناريه"],["الصهارة","الماجما"],["رسوبية","رسوبيه"],["الترسيب","الرواسب"],["متحولة","متحوله"],["الحرارة والضغط"]]],["حركة الصفائح التكتونية",[["الصفائح التكتونية","الصفائح"],["تيارات الحمل"],["الزلازل"],["البراكين"],["الجبال","التصادم","الانزلاق"]]],["الأحافير المرشدة",[["الأحافير المرشدة","الاحافير المرشده"],["عمر الطبقات","عمر الطبقة","عمر محدد للطبقات"],["انتشار واسع","واسعة الانتشار","انتشارا واسعا","انتشرت"],["عمر زمني قصير","فترة قصيرة","فترة زمنية قصيرة"],["الزمن الجيولوجي","الحقب"]]],["importance du sport pour la santé",[["sport","activité physique"],["santé","sante"],["corps","muscles"],["énergie","energie","forme"],["régulièrement","chaque semaine","souvent"]]],["protéger l’environnement",[["environnement"],["pollution","déchets","dechets"],["recycler","tri"],["eau","énergie","energie"],["arbres","nature"]]],["journée à l’école",[["école","ecole"],["matin"],["cours","classe"],["amis","professeur"],["apprendre","étudier","etudier"]]]];
function normText(t){return (t||'').toLowerCase().replace(/[\u064B-\u0652\u0640]/g,'').replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[إأآ]/g,'ا').replace(/[^\p{L}\p{N}]+/gu,' ').replace(/\s+/g,' ').trim()}
function normWords(t){return normText(t).split(' ').filter(Boolean).map(w=>{w=w.replace(/^(وال|فال|بال|كال|ال)/,'').replace(/^(و|ف)/,'');/* لام الجر: لبذرة/لثمرة/لجنين تتحسب بذرة/ثمرة/جنين، وبشرط طول الكلمة عشان كلمات زي لقاح وليدج ما تتكسرش */if(/^لل.{3,}/.test(w))w=w.slice(2);else if(/^ل.{4,}/.test(w))w=w.slice(1);return w})}
function essayRubric(q,text){const row=ESSAY_RUBRIC.find(r=>q[0].indexOf(r[0])>=0);if(!row)return null;
 const raw=String(text||'');
 const words=normWords(raw),distinct=new Set(words);
 const nw=' '+words.join(' ')+' ';
 const has=alt=>{const a=normWords(alt).join(' ');if(!a)return false;if(nw.indexOf(' '+a+' ')>=0)return true;if(a.length<3)return false;const pre=['ب','ك','ل','وب','ول','فب'],suf=['ها','هم','هن','نا','ه'];return pre.some(p=>nw.indexOf(' '+p+a+' ')>=0)||suf.some(s=>nw.indexOf(' '+a+s+' ')>=0)};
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
function showEssay(){if(locked||window._essayShown)return;const box=$('essayBox');if(!box||!essayStats(box.value).ok){essayInput();return}window._essayShown=true;window._essaySnapshot=box.value;box.disabled=true;const sb=$('showEssayBtn');if(sb)sb.disabled=true;roundPhase='essayShown';if(!examMode)clearInterval(timer);$('hudTimer').classList.remove('warn');const q=cur.questions[qi];
 const f=$('feedback');f.className='model';
 const rub=essayRubric(q,box.value);const pts=essayPoints(rub);
 f.innerHTML=(rub?('<b>✓ غطيت '+rub.pct+'% من النقط الأساسية ('+rub.hit.length+' من '+(rub.hit.length+rub.miss.length)+')</b> — المرادفات بتتحسب. التصحيح بالكلمات، مش بيقيس الفهم.'+(rub.hit.length?'<br>✓ موجود: '+rub.hit.map(esc).join('، '):'')+(rub.miss.length?'<br>✕ ناقص: '+rub.miss.map(esc).join('، '):'')+'<br> لو قيّمت نفسك «صح» هتاخد <b>'+pts+' من 150 نقطة</b>.'+(rub.listLike?'<br>دي قائمة كلمات مش جملة شارحة، فالنقط بسقف 40% رغم تغطيتك '+rub.pct+'%. اكتبها جملة شارحة المرة الجاية.':'')+(rub.pct>=60&&!rub.listLike?'<br>إجابتك قريبة من النموذجية، راجعها وقيّم نفسك بصدق.':rub.pct<60?'<br>لسه ناقصك نقط أساسية، كمّلها من النموذج تحت.':'')+'<br><br>'):('<b>ملحوظة:</b> السؤال ده مالوش تصحيح آلي — قارن بالنموذج وقيّم نفسك للمراجعة بس.<br><br>'))+'<b> الإجابة النموذجية:</b><br>'+fmtStudyText(esc(modelText(q)))+'<br><br>قارن إجابتك بيها: جبت النقط الأساسية؟<div class="gradeRow"><button class="btn" onclick="gradeEssay(true)">✓ إجابتي صح (+'+pts+' نقطة)</button><button class="btn ghost" onclick="gradeEssay(false)">✕ لسه ناقصاني</button></div>';
 $('hintBtn').classList.add('hidden');saveRound();}
function gradeEssay(ok){if(locked)return;locked=true;answered++;remindHalf();roundPhase='feedback';lastChoice=null;const q=cur.questions[qi];const box=$('essayBox');
 const rub=essayRubric(q,window._essaySnapshot!=null?window._essaySnapshot:(box?box.value:''));const pts=ok?essayPoints(rub):0;
 const effectiveOk=ok&&!!rub&&rub.qualityOk&&rub.pct>=50;
 recordMastery(q,effectiveOk);recordDifficultyProgress(q);qTimes.push((Date.now()-qStart)/1000);
 if(effectiveOk){correctCount++;streak++}else{streak=0;if(heartsLimit)hearts--;mistakes.push({q:q[0],correct:'راجع الإجابة النموذجية تحت',explain:modelText(q),ref:q})}
 score+=pts;
 const f=$('feedback');f.className='feedback '+(effectiveOk?'ok':'no');
 f.innerHTML=(effectiveOk?'✓ عاش! ':'راجعها تاني. ')+'<b>+'+pts+' من 150 نقطة</b>'+(rub?' (غطيت '+rub.pct+'% من النقط الأساسية، والمرادفات اتحسبت'+(rub.listLike?'، والنقط بسقف 40% عشان دي قائمة كلمات':'')+')':' (مفيش نقط آلية عشان مفيش معايير كلمات للسؤال ده)')+(ok&&!effectiveOk?'<br>خدت نقط جزئية على قد تغطيتك، بس السؤال اتحسب للمراجعة عشان '+(rub&&rub.listLike?'الإجابة قائمة كلمات مش جملة شارحة.':'النقط الأساسية اللي ظهرت أقل من النص.'):'')+'<br><b>الإجابة النموذجية:</b><br>'+fmtStudyText(esc(modelText(q)))+(heartsLimit?`<br>قلوب باقية: ${hearts}`:'<br>مفيش حد قلوب في المراجعة دي، كمّل للآخر.');
 updateHud();
 $('nextBtn').classList.remove('hidden');
 $('nextBtn').textContent=((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)?tr('شوف النتيجة ','See result '):tr('التالي ⬅','Next ⬅');saveRound();}
function answer(i){
 if(locked)return;locked=true;answered++;remindHalf();
 const q=cur.questions[qi],ok=i===q[2];recordMastery(q,ok);recordDifficultyProgress(q);qTimes.push((Date.now()-qStart)/1000);
 roundPhase='feedback';lastChoice=i;
 if(examMode){if(ok){correctCount++;score+=20}else{mistakes.push({q:q[0],correct:q[1][q[2]],explain:q[3],ref:q})}
  document.querySelectorAll('.opt').forEach(b=>b.disabled=true);updateHud();saveRound();
  const _qi=qi;clearExamAdvance();examAdvanceTimer=setTimeout(()=>{examAdvanceTimer=null;if($('quizView').classList.contains('hidden')||qi!==_qi||roundPhase!=='feedback')return;if(qi>=cur.questions.length-1)finish();else{qi++;renderQ()}},200);return}
 clearInterval(timer);
 document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const orig=+b.dataset.orig;if(orig===q[2])b.classList.add('correct');if(orig===i&&!ok)b.classList.add('wrong')});
 if(ok){correctCount++;streak++;score+=Math.round((100+Math.min(10,Math.max(0,Math.ceil(timeLeft/6))))*diffMult(q))}else{if(heartsLimit)hearts--;streak=0;mistakes.push({q:q[0],correct:q[1][q[2]],explain:q[3],ref:q})}
 if(isLabQ(q)){const lab=$('labBox');lab.classList.add(ok?'success':'fail');
  $('labMsg').innerHTML=ok?'✓ التجربة نجحت! شوف الناتج:':'✕ التجربة باظت! الاختيار ده غلط، والناتج الصح:';
  $('labEq').innerHTML=fmtStudyText(esc(q[5]));$('labEq').classList.remove('hidden');
  makeBubbles(ok?26:4,ok)}
 const f=$('feedback');f.className='feedback '+(ok?'ok':'no');
 const others=q[1].filter((o,idx)=>idx!==q[2]);
 f.innerHTML=(ok?'✓ إجابة صح! ':'✕ غلط. ')+'<b>الإجابة الصح:</b> '+fmtStudyText(esc(q[1][q[2]]))+'<br><b>ليه دي صح؟</b> '+fmtStudyText(esc(q[3]))+'<br><b>ليه الباقي غلط؟</b> لأن ('+others.map(o=>fmtStudyText(esc(o))).join(' / ')+') لا تحقق شرط السؤال ولا تتفق مع الشرح اللي فوق.'+(heartsLimit?`<br>قلوب باقية: ${hearts}`:'<br>مفيش حد قلوب في المراجعة دي، كمّل للآخر.');
 updateHud();
 $('hintBtn').classList.add('hidden');$('nextBtn').classList.remove('hidden');
 $('nextBtn').textContent=((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)?tr('شوف النتيجة ','See result '):tr('التالي ⬅','Next ⬅');
 saveRound();
}
$('nextBtn').onclick=()=>{if((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)finish();else{qi++;renderQ()}};
function finish(){
 clearInterval(timer);clearExamAdvance();clearRound();const total=cur.questions.length,doneAll=answered>=total;
 const pct=examMode?(total?correctCount/total:0):(answered?correctCount/answered:0);
 const stars=(!examMode&&heartsLimit&&hearts<=0)?0:(pct>=0.9?3:pct>=0.7?2:pct>=0.5?1:0);
 $('resTitle').textContent=examMode?(' نتيجتك: '+Math.round(pct*100)+'%'):(heartsLimit&&hearts<=0?' خلصت القلوب':doneAll?' خلصت '+cur.name:' وقفت الجولة قبل ما تخلص');
 $('resStars').textContent='★'.repeat(stars)+'☆'.repeat(3-stars);
 $('resText').textContent=examMode?`${profile.name} · ${cur.name} · ${modeLabel} — جبت ${correctCount} صح من أصل ${countPhrase(total)} (${Math.round(pct*100)}%) · جاوبت ${countPhrase(answered)}${challenge&&challenge.oppScore!=null?(' · '+(challenge.oppName||'صاحبك')+' جاب '+challenge.oppScore+' صح من أصل '+countPhrase(total)+' — '+(correctCount>challenge.oppScore?'إنت كسبت ':correctCount===challenge.oppScore?'تعادل ':'هو كسب، جرّب تاني ')):''}`:`${profile.name} · ${cur.name} · ${modeLabel} — جاوبت ${countPhrase(answered)} من أصل ${countPhrase(total)} في الجولة، الصح ${correctCount} · غلطات ${mistakes.length} · نقط الجولة ${score}${heartsLimit?' · قلوب باقية '+Math.max(0,hearts):(modeLabel.indexOf('∞')>=0?'':' · من غير حد قلوب')}`;
 if(qTimes.length)$('resText').textContent+=' · متوسط سرعتك '+(qTimes.reduce((a,b)=>a+b,0)/qTimes.length).toFixed(1)+' ثانية للسؤال';
 const clb=$('challengeLinkBox');
 if(challenge){const link=location.origin+location.pathname+'?c='+encodeChallenge({s:baseCur.id,seed:challenge.seed,score:correctCount,name:profile.name,v:DATA_VER});$('challengeLink').value=link;clb.classList.remove('hidden')}else clb.classList.add('hidden');
 if(!isRetry&&!sessionPointsAdded){sessionPointsAdded=true;addPoints(score)}
 $('resPoints').textContent=isRetry?' دي مراجعة غلطات للتدريب، نقطها مش بتتضاف لرصيدك.':(' +'+score+' نقطة اتضافت باسم '+profile.name+' · مجموع نقطك دلوقتي '+(profile.totalPoints||0));
 $('mistakes').innerHTML=mistakes.length?'<h3> مراجعة الغلطات ('+mistakes.length+')</h3>'+mistakes.map(m=>`<div class="mistakeCard"><div>${fmtStudyText(esc(m.q))}</div><div>✓ الصح: <b>${fmtStudyText(esc(m.correct))}</b></div><div style="color:#2c4a6b">الفكرة بسيطة: ${fmtStudyText(esc(m.explain))}</div></div>`).join(''):'<p>مفيش أخطاء، عاش! </p>';
 $('retryBtn').classList.toggle('hidden',!mistakes.length);
 if(!isRetry&&!examMode){const p=progress[baseCur.id]||{};p.best=Math.max(p.best||0,score);p.modes=p.modes||{};const mk=selectedChapter+'_'+selectedDiff;p.modes[mk]=Math.max(p.modes[mk]||0,score);if(!examMode&&selectedChapter<0&&selectedDiff==='medium'&&doneAll&&(!heartsLimit||hearts>0)){p.mediumComplete=true;if(hardUnlocked(baseCur))p.done=true}progress[baseCur.id]=p;save()}
 if(hardJustUnlocked){$('resText').textContent+=' · مبروك! خلصت المتوسط وفتحت أسئلة الصعب في المادة دي.';hardJustUnlocked=false}
 show('resultView');remind(examMode?'examDone':(selectedChapter>=0&&doneAll?'chapterDone':'roundDone'),selectedChapter>=0&&baseCur?('باب '+(selectedChapter+1)+': '+baseCur.chapters[selectedChapter]):'');
}
$('retryBtn').onclick=()=>{if(!mistakes.length)return;clearRound();examMode=false;heartsLimit=false;challenge=null;const qs=mistakes.map(m=>m.ref);cur=Object.assign({},baseCur,{questions:qs});modeLabel=' مراجعة الغلطات';isRetry=true;qi=0;score=0;hearts=3;streak=0;answered=0;correctCount=0;mistakes=[];roundPhase='open';lastChoice=null;show('quizView');renderQ()};
$('shareBtn').onclick=async()=>{const cl=$('challengeLink');const t=challenge&&cl&&cl.value?`${profile.name} جاب ${correctCount} من ${cur.questions.length} في تحدي ${cur.name} تقدر تعديه؟ العب نفس الـ10 أسئلة: ${cl.value}`:`${profile.name} جاوب ${countPhrase(answered)} من أصل ${countPhrase(cur.questions.length)} في ${cur.name}، الصح ${correctCount} (${modeLabel}) وجمع ${score} نقطة على منصة حلمك ${location.origin+location.pathname}`;
 if(navigator.share){try{await navigator.share({text:t})}catch(e){}}else if(navigator.clipboard&&navigator.clipboard.writeText){try{await navigator.clipboard.writeText(t);alert('اتنسخت النتيجة، ابعتها لصحابك')}catch(e){prompt('انسخ النتيجة دي وابعتها لصحابك:',t)}}else prompt('انسخ النتيجة دي وابعتها لصحابك:',t)};
function reportProblem(btn){
 let ctx='';
 try{
  if(profile&&profile.name)ctx+='\nاسمي: '+profile.name;
  if(cur&&!$('quizView').classList.contains('hidden')&&cur.questions[qi])ctx+='\nالمادة: '+cur.name+'\nالسؤال: '+cur.questions[qi][0];
  else if(baseCur&&!$('subjectView').classList.contains('hidden'))ctx+='\nالمادة: '+baseCur.name;
 }catch(e){}
 const text='السلام عليكم ورحمة الله وبركاته يا يوسف، عندي مشكلة / اقتراح تعديل في منصة حلمك:'+ctx+'\nالمشكلة أو التعديل اللي بقترحه: ';
 const w=window.open('https://t.me/youssef_alaidy?text='+encodeURIComponent(text),'_blank');if(w){try{w.opener=null}catch(e){}}
 const copied=navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(text).then(()=>true).catch(()=>false):Promise.resolve(false);
 copied.then(ok=>{if(btn){const old=btn.textContent;btn.textContent=w?' البلاغ مكتوب في تيليجرام — دوس إرسال بس':(ok?' المتصفح منع فتح تيليجرام، بس البلاغ اتنسخ — الصقه في تيليجرام وابعت':' المتصفح منع فتح تيليجرام ومقدرناش ننسخ البلاغ');setTimeout(()=>btn.textContent=old,6000)}});
}

/* استكمال الجولة: الحالة بتتخزن بعد كل سؤال، ولو عملت reload ترجع لنفس السؤال بالنقط والتقدم */
function qNoun(n){return n===1?'سؤال':n===2?'سؤالين':(n>=3&&n<=10)?'أسئلة':n>=100?'سؤال':'سؤالًا'}
function countPhrase(n){return n===0?'ولا سؤال':n===1?'سؤال واحد':n===2?'سؤالين':n+' '+qNoun(n)}
function confirmOverwriteRound(){const st=readRound();if(!st)return true;const sub=DATA.find(s=>s.id===st.subjectId)||GRADE3_DATA.concat(BASIC_DATA).find(s=>s.id===st.subjectId);
 return confirm(' عندك جولة لسه مخلصتش'+(sub?' في '+sub.name:'')+(st.modeLabel?' ('+st.modeLabel+')':'')+' — واصل لسؤال '+Math.min((st.qi||0)+1,st.qIndices.length)+' / '+st.qIndices.length+' ومعاك '+(st.score||0)+' نقطة.\n\nلو بدأت جديد، الجولة دي هتتمسح.\nOK = امسح وابدأ · Cancel = خليها وأكملها.')}
const ROUND_KEY='yaThanaweyaRound';
function heartsText(){return examMode?'من غير قلوب':heartsLimit?('♥'.repeat(Math.max(0,hearts))+'♡'.repeat(3-Math.max(0,hearts))):('من غير حد قلوب · غلطات '+mistakes.length)}
function updateHud(){if(!cur)return;$('hudScore').textContent=examMode?('جاوبت '+answered+' / '+cur.questions.length):'نقط: '+score;$('hudHearts').textContent=heartsText();$('hudStreak').textContent=streak>1?'سلسلة ×'+streak:''}
function qIndex(q){return baseCur?baseCur.questions.indexOf(q):-1}
function saveRound(){if(!cur||!baseCur||!cur.questions||!cur.questions.length)return;
 try{const st={v:1,dataVer:DATA_VER,qDeadline:qDeadline,qRemainingMs:examMode?null:(qDeadline?Math.max(0,qDeadline-Date.now()):null),savedAt:Date.now(),subjectId:baseCur.id,qIndices:cur.questions.map(qIndex),qi:qi,score:score,hearts:hearts,heartsLimit:heartsLimit,streak:streak,answered:answered,correctCount:correctCount,mistakes:mistakes.map(m=>({qi:qIndex(m.ref),q:m.q,correct:m.correct,explain:m.explain})),modeLabel:modeLabel,examMode:examMode,examEnd:examEnd,examTotalSec:examTotalSec,challenge:challenge,isRetry:isRetry,selectedChapter:selectedChapter,selectedDiff:selectedDiff,qTimes:qTimes,sessionPointsAdded:sessionPointsAdded,phase:roundPhase,lastChoice:lastChoice,hintUsed:hintUsed,essayText:($('essayBox')?$('essayBox').value:''),feedbackHTML:roundPhase==='feedback'?$('feedback').innerHTML:'',feedbackClass:roundPhase==='feedback'?$('feedback').className:''};
 if(st.qIndices.some(i=>i<0))return;
 localStorage.setItem(ROUND_KEY,JSON.stringify(st));
 if(!$('home').classList.contains('hidden')||!$('subjectView').classList.contains('hidden'))renderResumeBanner(st);}catch(e){}}
function readRound(){try{const st=JSON.parse(localStorage.getItem(ROUND_KEY)||'null');
 if(!st||st.v!==1||(st.dataVer&&st.dataVer!==DATA_VER)||!GRADE3_DATA.concat(BASIC_DATA).some(s=>s.id===st.subjectId)||!Array.isArray(st.qIndices)||!st.qIndices.length)return null;
 if(Date.now()-(st.savedAt||0)>7*24*60*60*1000){localStorage.removeItem(ROUND_KEY);return null}
 return st}catch(e){return null}}
function clearRound(){try{localStorage.removeItem(ROUND_KEY)}catch(e){}renderResumeBanner(null)}
function renderResumeBanner(st){if(st===undefined)st=readRound();
 const els=[$('resumeBanner'),$('resumeBannerSubject')].filter(Boolean);if(!els.length)return;
 if(!st){els.forEach(el=>{el.classList.add('hidden');el.innerHTML=''});return}
 const sub=DATA.find(s=>s.id===st.subjectId)||GRADE3_DATA.concat(BASIC_DATA).find(s=>s.id===st.subjectId);
 const html='<b>▶ عندك جولة لسه مخلصتش — كمّلها من مكانك</b><br>'+esc(sub?sub.name:'')+' · '+esc(st.modeLabel||'')+' · سؤال '+Math.min((st.qi||0)+1,st.qIndices.length)+' / '+st.qIndices.length+' · '+(st.score||0)+' نقطة<div class="resumeBtns"><button class="btn" onclick="resumeRound()">▶ كمّل الجولة</button><button class="btn ghost" onclick="cancelRound(true)"> إلغاء الجولة وابدأ جديد</button></div>';
 els.forEach(el=>{el.classList.remove('hidden');el.innerHTML=html})}
async function resumeRound(){clearExamAdvance();const st=readRound();if(!st||!ensureSubjectTrack(st.subjectId)){renderResumeBanner(null);return false}
 baseCur=DATA.find(s=>s.id===st.subjectId);
 try{await loadQuestions(baseCur)}catch(e){alert('مش قادر أحمّل أسئلة الجولة، جرّب تاني وانت أونلاين.');return false}
 if(st.qIndices.some(i=>i<0||i>=baseCur.questions.length)){clearRound();return false}
 cur=Object.assign({},baseCur,{questions:st.qIndices.map(i=>baseCur.questions[i])});
 qi=Math.min(Math.max(0,st.qi||0),cur.questions.length-1);score=st.score||0;hearts=st.hearts==null?3:st.hearts;heartsLimit=!!st.heartsLimit;streak=st.streak||0;answered=st.answered||0;correctCount=st.correctCount||0;
 mistakes=(st.mistakes||[]).map(m=>({q:m.q,correct:m.correct,explain:m.explain,ref:baseCur.questions[m.qi]})).filter(m=>m.ref);
 modeLabel=st.modeLabel||'';examMode=!!st.examMode;examEnd=st.examEnd||0;examTotalSec=st.examTotalSec||0;challenge=st.challenge||null;isRetry=!!st.isRetry;
 const _qRem=(st.qRemainingMs!=null&&isFinite(st.qRemainingMs))?Math.max(0,+st.qRemainingMs):(st.qDeadline?Math.max(0,st.qDeadline-(st.savedAt||Date.now())):0);qDeadline=(st.qRemainingMs!=null||st.qDeadline)?Date.now()+_qRem:0;selectedChapter=st.selectedChapter==null?-1:st.selectedChapter;selectedDiff=st.selectedDiff==='hard'?'hard':'medium';qTimes=st.qTimes||[];sessionPointsAdded=!!st.sessionPointsAdded;
 roundPhase=st.phase||'open';lastChoice=st.lastChoice;hintUsed=!!st.hintUsed;
 restoringRound=true;show('quizView');if(examMode&&examEnd&&Date.now()>=examEnd){restoringRound=false;finish();return true}renderQ();restoringRound=false;
 {const box=$('essayBox');if(box&&st.essayText){box.value=st.essayText;essayInput()}}
 if(roundPhase==='essayShown'){window._essayShown=false;showEssay()}
 else if(roundPhase==='feedback'){locked=true;if(!examMode)clearInterval(timer);
  document.querySelectorAll('.opt').forEach(b=>{b.disabled=true;const orig=+b.dataset.orig;const q=cur.questions[qi];if(orig===q[2])b.classList.add('correct');if(orig===lastChoice&&lastChoice!==q[2])b.classList.add('wrong')});
  const f=$('feedback');if(st.feedbackHTML){f.innerHTML=st.feedbackHTML;f.className=st.feedbackClass||'feedback'}
  {const q=cur.questions[qi];if(isLabQ(q)){const ok=lastChoice===q[2];$('labBox').classList.add(ok?'success':'fail');$('labMsg').innerHTML=ok?'✓ التجربة نجحت! شوف الناتج:':'✕ التجربة باظت! الاختيار ده غلط، والناتج الصح:';const le=$('labEq');le.innerHTML=fmtStudyText(esc(q[5]));le.classList.remove('hidden')}}
  $('hintBtn').classList.add('hidden');const nb=$('nextBtn');nb.classList.remove('hidden');
  nb.textContent=((heartsLimit&&hearts<=0)||qi>=cur.questions.length-1)?'شوف النتيجة ':'التالي ⬅';updateHud()}
 else if(hintUsed){const q=cur.questions[qi];$('hint').innerHTML=' '+fmtStudyText(esc(q[4]||'فكر في الفكرة الأساسية.'));$('hint').classList.remove('hidden');const hb=$('hintBtn');hb.disabled=true;hb.textContent=' استخدمت التلميح'}
 saveRound();return true}
function cancelRound(fromBanner){clearInterval(timer);clearExamAdvance();clearRound();examMode=false;challenge=null;roundPhase='open';lastChoice=null;
 if(fromBanner){renderResumeBanner(null);return}
 if(baseCur&&DATA.some(s=>s.id===baseCur.id))openSubject(baseCur.id,true,true);else goHome()}
function exitQuiz(){clearInterval(timer);clearExamAdvance();saveRound();show('home');renderHome();renderResumeBanner()}
/* قبل ما الصفحة تتقفل/تتخفى نحفظ الوقت المتبقي للسؤال، عشان الاستكمال ما يبقاش timeout فوري */
addEventListener('pagehide',()=>{const qv=$('quizView');if(qv&&!qv.classList.contains('hidden'))saveRound()});
document.addEventListener('visibilitychange',()=>{const qv=$('quizView');if(document.visibilityState==='hidden'&&qv&&!qv.classList.contains('hidden'))saveRound()});

applyTrack();applyLang();renderHome();
(function(){const c=new URLSearchParams(location.search).get('c');const ch=c?decodeChallenge(c):null;
 if(ch&&ensureSubjectTrack(ch.s)&&(!ch.v||ch.v===DATA_VER)&&Number.isInteger(ch.seed)){ch.score=Math.min(10,Math.max(0,Math.round(+ch.score||0)));ch.name=String(ch.name||'').slice(0,30);openSubject(ch.s);challenge={seed:ch.seed,subjectId:ch.s,oppName:ch.name,oppScore:ch.score};
  const n=$('challengeNote');if(n)n.textContent=' '+(ch.name||'صاحبك')+' جاب '+ch.score+' من 10 في '+baseCur.name+' وبيتحداك في نفس الأسئلة. '+(profile.name?'دوس «تحدي صديق» عشان تلعب.':'اكتب اسمك ودوس «تحدي صديق» عشان تلعب.');return}
 openFromHash();renderResumeBanner()})();
function openFromHash(){const h=(location.hash||'').slice(1);
 if(h&&ensureSubjectTrack(h)){if(!(baseCur&&baseCur.id===h&&!$('subjectView').classList.contains('hidden')))openSubject(h);return true}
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
 if(st.enabled&&Notification.permission==='granted'){b.textContent=tr('وقّف التذكير ','Stop reminder ');t.textContent=tr('جرّب تنبيه','Test notification');t.classList.remove('hidden');msg.textContent=tr(' التذكير شغال كل يوم الساعة '+st.time+'. هيوصلك وانت فاتح التطبيق، وعلى أجهزة بتدعم التنبيهات الخلفية ممكن يوصلك وانت قافله.',' Reminder is on every day at '+st.time+'. It arrives while the app is open, and on devices with background notifications it may arrive while closed.')}
 else{b.textContent=tr('فعّل التذكير ','Enable reminder ');t.classList.add('hidden');msg.textContent=tr('لسه مش مفعّل. دوس «فعّل التذكير» ووافق على إذن التنبيهات.','Not enabled yet. Tap “Enable reminder” and allow notifications.')}}
async function sendStudyReminder(test){if(!('Notification' in window)||Notification.permission!=='granted')return false;
 const title=' وقت المذاكرة يا بطل!',opts={body:(profile.name?profile.name+'، ':'')+'راجع باب واحد والعب 10 أسئلة واجمع نقط ',icon:'icon-192.png',badge:'icon-192.png',tag:'ya-study-reminder',renotify:true,data:{url:location.href}};
 try{const reg=await navigator.serviceWorker.ready;await reg.showNotification(title,opts)}catch(e){try{new Notification(title,opts)}catch(_){return false}}
 if(test)$('reminderStatus').textContent=' بعتنا تنبيه تجريبي، شوفه فوق.';return true}
async function toggleReminder(){const st=reminderState();
 if(st.enabled){st.enabled=false;saveReminder(st);renderReminder();try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync)await reg.periodicSync.unregister('ya-study-reminder')}catch(e){}return}
 if(!('Notification' in window)){renderReminder();return}
 let perm=Notification.permission;
 if(perm==='default')perm=await Notification.requestPermission();
 if(perm!=='granted'){renderReminder();return}
 st.enabled=true;st.time=$('reminderTime').value||'19:00';st.last='';saveReminder(st);renderReminder();
 try{const reg=await navigator.serviceWorker.ready;if(reg.periodicSync)await reg.periodicSync.register('ya-study-reminder',{minInterval:24*60*60*1000})}catch(e){}
 sendStudyReminder(true)}
function checkReminder(){const st=reminderState();if(!st.enabled||!st.time)return;
 const now=new Date(),hh=String(now.getHours()).padStart(2,'0')+':'+String(now.getMinutes()).padStart(2,'0'),today=now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
 if(hh>=st.time&&st.last!==today){st.last=today;saveReminder(st);sendStudyReminder(false)}}
document.addEventListener('DOMContentLoaded',()=>{const t=$('reminderTime');if(t)t.addEventListener('change',()=>{const st=reminderState();st.time=t.value;st.last='';saveReminder(st);renderReminder()});renderReminder();checkReminder();setInterval(checkReminder,30000)});

/* PWA install */
let deferred=null;const btn=$('installBtn');
const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
function installed(){btn.textContent=' التطبيق مثبّت';btn.disabled=true}
if(standalone)installed();
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e});
addEventListener('appinstalled',installed);
function showInstallHelp(){const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 $('installText').innerHTML=ios?'على الآيفون: دوس زرار المشاركة ⬆ تحت في Safari، وبعدين «إضافة إلى الشاشة الرئيسية»، وبعدين «إضافة».<br><br>على الأندرويد: من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية».':'على الأندرويد: من قائمة المتصفح ⋮ اختار «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». لو الاختيار مش ظاهر، حدّث الصفحة وجرّب من Chrome.<br><br>على الآيفون: من Safari دوس المشاركة ⬆ وبعدين «إضافة إلى الشاشة الرئيسية».';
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
if('serviceWorker' in navigator){let swReg=null,updateShown=false,reloading=false,shownWorker=null,dismissedWorker=null;
 function notifyUpdate(){try{if('Notification' in window&&Notification.permission==='granted'&&swReg)swReg.showNotification(' فيه تحديث جديد في منصة حلمك!',{body:'أنا نزلت تحديث جديد، افتح الموقع وحدّث عشان تشوف الجديد.',icon:'icon-192.png',badge:'icon-192.png',tag:'ya-update'})}catch(e){}}
 function showUpdate(worker){if(!worker||worker===dismissedWorker||worker===shownWorker||!navigator.serviceWorker.controller)return;shownWorker=worker;updateShown=true;const b=$('updateBanner');if(b)b.classList.remove('hidden');notifyUpdate();
  const later=$('updateLater');if(later)later.onclick=()=>{dismissedWorker=worker;const bb=$('updateBanner');if(bb)bb.classList.add('hidden')};const btn=$('updateBtn');if(btn)btn.onclick=()=>{btn.disabled=true;btn.textContent='بحدّث…';worker.postMessage({type:'SKIP_WAITING'})}}
 function checkUpdate(){if(swReg&&swReg.waiting)showUpdate(swReg.waiting);if(swReg&&navigator.onLine)swReg.update().then(()=>{if(swReg.waiting)showUpdate(swReg.waiting)}).catch(()=>{})}
 const hadController=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!hadController||reloading)return;reloading=true;location.reload()});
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
  if(val.length<3){if(msg)msg.textContent='اكتب طلبك الأول يا بطل، حتى لو سطر واحد ';if(t)t.focus();return}
  let name='';try{if(profile&&profile.name)name='\nاسمي: '+profile.name}catch(e){}
  const text='السلام عليكم ورحمة الله وبركاته يا يوسف، أنا طالب في منصة حلمك وعندي طلب:'+name+'\n'+val;
  const copied=navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(text).then(()=>true).catch(()=>false):Promise.resolve(false);
  const w=window.open('https://t.me/youssef_alaidy?text='+encodeURIComponent(text),'_blank');if(w){try{w.opener=null}catch(e){}}
  if(!w){copied.then(ok=>{if(msg)msg.textContent=ok?' المتصفح منع فتح تيليجرام، بس رسالتك اتنسخت — افتح تيليجرام والصقها وابعتها لي.':' المتصفح منع فتح تيليجرام ومقدرناش ننسخ الرسالة، انسخها بنفسك وابعتها لي.'});return}
  if(msg)msg.textContent=' هتلاقي الرسالة مكتوبة في تيليجرام، دوس إرسال بس.';
  remember('sent');setTimeout(()=>close(),900);
 };
 window.__maybeFeedback=()=>{const home=$('home');if(shouldShow()&&document.visibilityState==='visible'&&home&&!home.classList.contains('hidden'))modal.classList.remove('hidden')};
 setTimeout(window.__maybeFeedback,1200);
})();
