const C='ya-thanaweya-v16';
const CORE=['./','index.html','style.css','questions.js','app.js','manifest.json','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png','questions/arabic.js','questions/english.js','questions/physics.js','questions/chemistry.js','questions/biology.js','questions/math.js','questions/math-applied.js','questions/history.js','questions/geography.js','questions/philosophy.js','questions/psychology.js','questions/geology.js','questions/french.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 /* Cross-origin (Supabase leaderboard, visitor counter): network only, fail quietly offline, never cache */
 if(url.origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put('index.html',c));return r}).catch(()=>caches.match('index.html',{ignoreSearch:true})));
  return;
 }
 /* Same-origin assets: cache first (full offline), refresh in background when online */
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(m=>{
  const f=fetch(e.request).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(C).then(x=>x.put(e.request,c))}return r}).catch(()=>m);
  return m||f;
 }));
});
self.addEventListener('periodicsync',e=>{if(e.tag==='ya-study-reminder')e.waitUntil(self.registration.showNotification('📚 وقت المذاكرة يا بطل!',{body:'راجع باب واحد والعب 10 أسئلة واجمع نقط 🏆',icon:'icon-192.png',badge:'icon-192.png',tag:'ya-study-reminder'}))});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if('focus' in c)return c.focus()}return clients.openWindow('./')}))});
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
