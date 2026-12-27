const C='ya-thanaweya-v94';
const CORE=['./','index.html','about.html','contact.html','privacy.html','style.css','pages.css','math-format.css','math-format.js','vendor/katex/katex.min.css','vendor/katex/katex.min.js','vendor/katex/fonts/KaTeX_AMS-Regular.woff2','vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2','vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2','vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2','vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2','vendor/katex/fonts/KaTeX_Main-Bold.woff2','vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2','vendor/katex/fonts/KaTeX_Main-Italic.woff2','vendor/katex/fonts/KaTeX_Main-Regular.woff2','vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2','vendor/katex/fonts/KaTeX_Math-Italic.woff2','vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2','vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2','vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2','vendor/katex/fonts/KaTeX_Script-Regular.woff2','vendor/katex/fonts/KaTeX_Size1-Regular.woff2','vendor/katex/fonts/KaTeX_Size2-Regular.woff2','vendor/katex/fonts/KaTeX_Size3-Regular.woff2','vendor/katex/fonts/KaTeX_Size4-Regular.woff2','vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2','questions.js','basic-core1.js','basic-core2.js','basic-azhar.js','basic-bac.js','basic-extra.js','tracks.js','app.js','rating.css','rating.js','remembrance.css','remembrance.js','manifest.json','favicon.ico','favicon-32.png','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','questions/arabic.js','questions/english.js','questions/physics.js','questions/chemistry.js','questions/biology.js','questions/math.js','questions/math-applied.js','questions/history.js','questions/geography.js','questions/philosophy.js','questions/psychology.js','questions/geology.js','questions/french.js','questions/statistics.js'];
/* أنا بنزّل الملفات من الشبكة على طول وقت التثبيت عشان كاش المتصفح القديم ميدخلش النسخة الجديدة */
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(async c=>{const rs=await Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))));const miss=CORE.filter((u,i)=>rs[i].status==='rejected');if(miss.length){const r2=await Promise.allSettled(miss.map(u=>c.add(new Request(u,{cache:'reload'}))));const miss2=miss.filter((u,i)=>r2[i].status==='rejected');if(miss2.length)throw new Error('core cache incomplete: '+miss2.join(','))}}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('ya-thanaweya-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 /* Cross-origin (visitor counter): network only, fail quietly offline, never cache */
 if(url.origin!==self.location.origin)return;
 /* الفيديوهات والكتب من الشبكة بس: طلبات Range والتخزين بيبوظوا التشغيل ويملى الكاش */
 if(/\.(?:mp4|pdf)$/.test(url.pathname))return;
 const isCode=/\.(?:html|js|css|json)$/.test(url.pathname)||url.pathname.endsWith('/');
 if(e.request.mode==='navigate'||isCode){
  /* الشبكة الأول لملفات الكود والصفحة عشان أي تحديث يوصل على طول، والكاش للأوفلاين بس */
  const navKey=url.pathname.endsWith('/')?'index.html':url.pathname.split('/').pop();e.respondWith(fetch(e.request,{cache:'no-cache'}).then(async r=>{if(r&&r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(e.request.mode==='navigate'?navKey:(url.origin+url.pathname),c)));return r}const m=await caches.match(e.request.mode==='navigate'?navKey:e.request,{ignoreSearch:true});return m||r}).catch(async()=>await caches.match(e.request.mode==='navigate'?navKey:e.request,{ignoreSearch:true})||caches.match('index.html')));
  return;
 }
 /* الصور والأيقونات: كاش الأول، وتتحدث في الخلفية */
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(m=>{
  const f=fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();e.waitUntil(caches.open(C).then(x=>x.put(url.origin+url.pathname,c)))}return r}).catch(()=>m);
  return m||f;
 }));
});
self.addEventListener('periodicsync',e=>{if(e.tag==='ya-study-reminder')e.waitUntil(self.registration.showNotification('📚 وقت المذاكرة يا بطل!',{body:'راجع باب واحد والعب 10 أسئلة واجمع نقط 🏆',icon:'icon-192.png',badge:'icon-192.png',tag:'ya-study-reminder'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
