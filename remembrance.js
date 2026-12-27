(() => {
  'use strict';
  const card = document.querySelector('[data-remembrance]');
  if (!card) return;
  const textEl = card.querySelector('.remembranceCard__text');
  const sourceEl = card.querySelector('.remembranceCard__source');
  const items = [
    { text: 'أستغفر الله العظيم', source: '' },
    { text: 'اللهم صلِّ وسلِّم على نبينا محمد ﷺ', source: '' },
    { text: '﴿وَقُلِ اعْمَلُوا فَسَيَرَى اللَّهُ عَمَلَكُمْ وَرَسُولُهُ وَالْمُؤْمِنُونَ﴾', source: 'سورة التوبة — الآية 105' },
    { text: '﴿فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ﴾', source: 'سورة البقرة — الآية 152' },
    { text: '﴿إِنَّ مَعَ الْعُسْرِ يُسْرًا﴾', source: 'سورة الشرح — الآية 6' },
    { text: '﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾', source: 'سورة طه — الآية 114' },
    { text: '﴿وَمَا تَوْفِيقِي إِلَّا بِاللَّهِ﴾', source: 'سورة هود — الآية 88' }
  ];
  let index = 0, timer = 0;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function show(i) {
    textEl.textContent = items[i].text;
    sourceEl.textContent = items[i].source;
  }
  function next() {
    index = (index + 1) % items.length;
    if (reduced) { show(index); return; }
    card.classList.add('is-fading');
    setTimeout(() => { show(index); card.classList.remove('is-fading'); }, 560);
  }
  function start() { stop(); timer = setInterval(next, 7000); }
  function stop() { if (timer) clearInterval(timer); timer = 0; }
  show(0); start();
  document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
})();
