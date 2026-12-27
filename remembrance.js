(() => {
  'use strict';
  const items = [
    { text: 'أستغفر الله العظيم', source: '' },
    { text: 'اللهم صلِّ وسلِّم على نبينا محمد ﷺ', source: '' },
    { text: '﴿وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ وَرَسُولُهُ وَالْمُؤْمِنُونَ﴾', source: 'سورة التوبة — الآية 105' },
    { text: '﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾', source: 'سورة البقرة — الآية 152' },
    { text: '﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾', source: 'سورة الشرح — الآية 6' },
    { text: '﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾', source: 'سورة طه — الآية 114' },
    { text: '﴿وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ﴾', source: 'سورة هود — الآية 88' },
    { text: 'سبحان الله وبحمده، سبحان الله العظيم', source: '' },
    { text: 'لا حول ولا قوة إلا بالله', source: '' },
    { text: '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾', source: 'سورة الرعد — الآية 28' },
    { text: '﴿وَقُل رَّبِّ اشْرَحْ لِي صَدْرِي * وَيَسِّرْ لِي أَمْرِي﴾', source: 'سورة طه — الآيتان 25، 26' },
    { text: '﴿إِنَّ اللَّهَ مَعَ الصَّابِرِينَ﴾', source: 'سورة البقرة — الآية 153' }
  ];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let index = 0;

  /* البطاقة الثابتة في الصفحة الرئيسية */
  const card = document.querySelector('[data-remembrance]');
  if (card) {
    const textEl = card.querySelector('.remembranceCard__text');
    const sourceEl = card.querySelector('.remembranceCard__source');
    let timer = 0;
    const show = i => { textEl.textContent = items[i].text; sourceEl.textContent = items[i].source; };
    const next = () => {
      index = (index + 1) % items.length;
      if (reduced) { show(index); return; }
      card.classList.add('is-fading');
      setTimeout(() => { show(index); card.classList.remove('is-fading'); }, 560);
    };
    const start = () => { stop(); timer = setInterval(next, 7000); };
    const stop = () => { if (timer) clearInterval(timer); timer = 0; };
    show(0); start();
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
  }

  /* رسائل الذكر عند الأحداث: دخول مادة/باب، نص الجولة، إكمال باب/امتحان، وكل فترة */
  const toast = document.createElement('div');
  toast.className = 'remembranceToast';
  toast.setAttribute('role', 'status');
  toast.setAttribute('aria-live', 'polite');
  toast.innerHTML = '<button type="button" class="remembranceToast__close" aria-label="إغلاق">×</button>' +
    '<span class="remembranceToast__label">✦ ذِكْرٌ وَآيَة ✦</span>' +
    '<p class="remembranceToast__intro"></p>' +
    '<p class="remembranceToast__text"></p>' +
    '<span class="remembranceToast__source"></span>';
  document.body.appendChild(toast);
  const introEl = toast.querySelector('.remembranceToast__intro');
  const toastText = toast.querySelector('.remembranceToast__text');
  const toastSource = toast.querySelector('.remembranceToast__source');
  let hideTimer = 0, lastShownAt = 0, toastIndex = 1;
  const intros = {
    subject: name => 'بدأت ' + (name || 'مادة جديدة') + '، خد نفس واذكر ربنا:',
    chapter: name => 'دخلت ' + (name || 'باب جديد') + '، ربنا يفتح عليك:',
    half: () => 'وصلت لنص الجولة، كمّل واذكر ربنا:',
    chapterDone: name => 'خلصت ' + (name || 'الباب') + '، تقبل الله منك:',
    examDone: () => 'خلصت الامتحان، ربنا يكتب لك الخير:',
    roundDone: () => 'خلصت الجولة، عاش:',
    periodic: () => 'وقفة صغيرة للذكر وانت بتذاكر:'
  };
  function hideToast() {
    toast.classList.remove('is-visible');
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = 0;
  }
  toast.querySelector('.remembranceToast__close').addEventListener('click', hideToast);
  function showToast(kind, name) {
    const now = Date.now();
    /* منع الإزعاج: رسالة واحدة كل 45 ثانية على الأقل، ما عدا إكمال باب/امتحان */
    const important = kind === 'chapterDone' || kind === 'examDone' || kind === 'half' || kind === 'roundDone';
    const entry = kind === 'subject' || kind === 'chapter';
    if (entry && now - lastShownAt < 3000) return;
    if (!important && !entry && now - lastShownAt < 45000) return;
    if (important && now - lastShownAt < 8000) return;
    lastShownAt = now;
    toastIndex = (toastIndex + 1) % items.length;
    introEl.textContent = (intros[kind] || intros.periodic)(name);
    toastText.textContent = items[toastIndex].text;
    toastSource.textContent = items[toastIndex].source;
    toast.classList.add('is-visible');
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(hideToast, 9000);
  }
  window.__remembrance = showToast;
  document.addEventListener('ya-remembrance', e => {
    const d = (e && e.detail) || {};
    showToast(d.kind || 'periodic', d.name || '');
  });

  /* كل 4 دقائق مذاكرة، لو الصفحة ظاهرة */
  setInterval(() => { if (!document.hidden) showToast('periodic'); }, 4 * 60 * 1000);
})();
