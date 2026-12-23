/* أنا نسّقت الرياضيات هنا لوحدها: القسمة كسر مكدّس بسطر، وجذور وقوى، وكلها معزولة الاتجاه عشان ما تتلخبطش وسط العربي. */
(function(){
 function sqrtHtml(inner){return '<span class="sqrt" dir="ltr"><span class="sqrt-sign">√</span><span class="sqrt-in">'+inner+'</span></span>'}
 function partHtml(p){
  p=p.trim().replace(/^\((.*)\)$/,'$1');
  var m=p.match(/^√\((.*)\)$/);if(m)return sqrtHtml(fmtInner(m[1]));
  m=p.match(/^√(.+)$/);if(m)return sqrtHtml(m[1]);
  return fmtInner(p);
 }
 function fmtInner(s){
  var hasHtml=s.indexOf('<span')>=0;
  if(!hasHtml){
  /* مسافات حوالين العلامات الأول، قبل ما ندخل أي HTML */
  s=s.replace(/\s*([=×÷≤≥≠≈])\s*/g,' $1 ');
  s=s.replace(/([\d\)])\s*([+\-−])\s*(?=[\d\(√])/g,'$1 $2 ');
  /* القسمة كسر مكدّس: بسط فوق سطر ومقام تحت، أرقام/جذور/حروف/أقواس */
  var part='(?:√\\([^()]*\\)|\\([^()]*\\)|√\\d+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?|[A-Za-z]|[ء-ي][²³]?)';
  var re=new RegExp('('+part+')\\s*\\/\\s*('+part+')(?![\\dA-Za-z])','g');
  s=s.replace(re,function(all,n,d){
   if(n==='م'&&d==='ث')return all; /* وحدة م/ث تفضل زي ما هي */
   return '<span class="frac" dir="ltr"><span class="frac-n">'+partHtml(n)+'</span><span class="frac-d">'+partHtml(d)+'</span></span>';
  });
  }
  /* جذور باقية */
  s=s.replace(/√\(([^()]*)\)/g,function(_,i){return sqrtHtml(fmtInner(i))});
  s=s.replace(/√(\d+(?:\.\d+)?|[A-Za-z])/g,function(_,i){return sqrtHtml(i)});
  /* قوى */
  s=s.replace(/\^\{?(-?\d+)\}?/g,'<sup>$1</sup>');
  s=s.replace(/([0-9A-Za-zء-ي\)\]])([²³⁴⁵⁶⁷⁸⁹⁰⁻]+)/g,function(_,b,e){
   var map={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'−'};
   return b+'<sup>'+e.split('').map(function(c){return map[c]||c}).join('')+'</sup>';
  });
  /* أرقام سفلية */
  s=s.replace(/([0-9A-Za-zء-ي\)\]])([₀₁₂₃₄₅₆₇₈₉]+)/g,function(_,b,e){
   var map={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
   return b+'<sub>'+e.split('').map(function(c){return map[c]||c}).join('')+'</sub>';
  });
  return s;
 }
 window.fmtMath=function(escaped){
  return fmtInner(String(escaped)).replace(/\n/g,'<br>');
 };
})();
