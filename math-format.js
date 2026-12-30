/* أنا نسّقت الرياضيات هنا لوحدها: KaTeX محلي (vendor/katex) بيرسم المسائل زي الكتاب،
   بالترميز العربي (س ص ع، جا جتا ظا، نهـا، تكامل)، ولو KaTeX مش متاح
   بيرجع للتنسيق القديم (كسر مكدّس وجذور وقوى) عشان النص ما يبوظش. */
(function(){
 'use strict';
 /* ---------- التنسيق القديم (احتياطي) ---------- */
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
  s=s.replace(/\s*([=×÷≤≥≠≈])\s*/g,' $1 ');
  s=s.replace(/([\d\)])\s*([+\-−])\s*(?=[\d\(√])/g,'$1 $2 ');
  s=s.replace(/\^\(([^()]*)\)/g,'<sup>$1</sup>');
  s=s.replace(/\^([ء-يA-Za-z])/g,'<sup>$1</sup>');
  var part='(?:√\\([^()ء-ي]*\\)|\\([^()ء-ي]*\\)|√\\d+(?:\\.\\d+)?|\\d+(?:\\.\\d+)?|[A-Za-z](?:[²³])?)';
  var re=new RegExp('(?<![ء-ي])('+part+')\\s*\\/\\s*('+part+')(?![\\dA-Za-zء-ي])','g');
  s=s.replace(re,function(all,n,d){
   return '<span class="frac" dir="ltr"><span class="frac-n">'+partHtml(n)+'</span><span class="frac-d">'+partHtml(d)+'</span></span>';
  });
  }
  s=s.replace(/√\(([^()]*)\)/g,function(_,i){return sqrtHtml(fmtInner(i))});
  s=s.replace(/√(\d+(?:\.\d+)?|[A-Za-z])/g,function(_,i){return sqrtHtml(i)});
  s=s.replace(/\^\{?(-?\d+)\}?/g,'<sup>$1</sup>');
  s=s.replace(/([0-9A-Za-zء-ي\)\]])([¹²³⁴⁵⁶⁷⁸⁹⁰⁻]+)/g,function(_,b,e){
   var map={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'−'};
   return b+'<sup>'+e.split('').map(function(c){return map[c]||c}).join('')+'</sup>';
  });
  s=s.replace(/([0-9A-Za-zء-ي\)\]])([₀₁₂₃₄₅₆₇₈₉]+)/g,function(_,b,e){
   var map={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
   return b+'<sub>'+e.split('').map(function(c){return map[c]||c}).join('')+'</sub>';
  });
  return s;
 }
 function escHtml(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 function unesc(s){return String(s).replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&')}

 /* ---------- تحويل تعبير رياضي عربي إلى TeX ---------- */
 var SUP={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁻':'-','⁺':'+'};
 var SUB={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9'};
 var ARDIG={'٠':'0','١':'1','٢':'2','٣':'3','٤':'4','٥':'5','٦':'6','٧':'7','٨':'8','٩':'9'};
 function normDigits(s){return s.replace(/[٠-٩]/g,function(c){return ARDIG[c]})}
 function supRun(s){return s.split('').map(function(c){return SUP[c]||c}).join('')}
 function subRun(s){return s.split('').map(function(c){return SUB[c]||c}).join('')}

 /* استخراج ذرة (atom) من آخر/أول النص حوالين شرطة الكسر */
 function leftAtom(s){
  s=s.replace(/\s+$/,'');
  var m;
  if(/\)$/.test(s)){var d=0;for(var i=s.length-1;i>=0;i--){if(s[i]===')')d++;else if(s[i]==='('){d--;if(d===0){
    var pre=s.slice(0,i);
    var fm=pre.match(/(جا|جتا|ظا|قتا|ظتا|لو|sin|cos|tan|√)$/);
    if(fm)return{atom:s.slice(i-fm[1].length),rest:pre.slice(0,pre.length-fm[1].length)};
    return{atom:s.slice(i),rest:pre};
  }}}return null}
  m=s.match(/((?:جا|جتا|ظا|قتا|ظتا|لو)[²³]?\s*(?:\d+(?:\.\d+)?°?|[A-Za-zء-ي]θ?|θ)|√\d+(?:\.\d+)?|√[A-Za-zء-ي]|\d+(?:\.\d+)?(?:π|θ)?|[A-Za-zء-ي](?:[¹²³⁴⁵⁶⁷⁸⁹⁰⁻]+)?|\d+(?:\.\d+)?[A-Za-zء-ي](?:[¹²³⁴⁵⁶⁷⁸⁹⁰⁻]+)?|[νφλθπτμρΩ](?:[¹²³⁴⁵⁶⁷⁸⁹⁰⁻]+)?|π|θ|∞|هـ(?:\^\([^()]*\))?)$/);
  if(m)return{atom:m[1],rest:s.slice(0,s.length-m[1].length)};
  return null;
 }
 function rightAtom(s){
  s=s.replace(/^\s+/,'');
  var m;
  if(/^\(/.test(s)){var d=0;for(var i=0;i<s.length;i++){if(s[i]==='(')d++;else if(s[i]===')'){d--;if(d===0)return{atom:s.slice(0,i+1),rest:s.slice(i+1)}}}return null}
  m=s.match(/^(√\([^()]*\)|√\d+(?:\.\d+)?|√[A-Za-zء-يνφλθπτμρΩ]|(?:جا|جتا|ظا|قتا|ظتا|لو|sin|cos|tan)\([^()]*\)|\d+(?:\.\d+)?(?:π|θ)?|[A-Za-zء-يνφλθπτμρΩ](?:[¹²³⁴⁵⁶⁷⁸⁹⁰⁻]+)?|π|θ|∞)/);
  if(m)return{atom:m[1],rest:s.slice(m[1].length)};
  return null;
 }
 function stripParens(s){s=s.trim();if(/^\(.*\)$/.test(s)){var d=0,ok=true;for(var i=0;i<s.length;i++){if(s[i]==='(')d++;else if(s[i]===')'){d--;if(d===0&&i<s.length-1)ok=false}}if(ok)return s.slice(1,-1)}return s}

 var PROTECTED=[];
 function protect(tex){PROTECTED.push(tex);return '\u0003'+(PROTECTED.length-1)+'\u0004'}
 function restoreTex(s){return s.replace(/\u0003(\d+)\u0004/g,function(_,n){return restoreTex(PROTECTED[+n])})}
 function toTex(expr){PROTECTED=[];return restoreTex(convert(expr))}
 function convert(expr){
  var s=normDigits(String(expr)).trim();
  if(/^\(.*\)$/.test(s)&&stripParens(s)!==s&&stripParens(s).indexOf('/')>=0)s=stripParens(s);
  s=s.replace(/−/g,'-').replace(/–/g,'-');
  /* مشتقات دم/دز وأخواتها */
  s=s.replace(/د(نق|[مزنقع])\s*\/\s*د([زسن])/g,function(_,a,b){return protect('\\frac{\\text{د'+a+'}}{\\text{د'+b+'}}')});
  /* توافيق وتباديل بالترميز العربي */
  s=s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)ق([₀₁₂₃₄₅₆₇₈₉]+)/g,function(_,n,r){return protect('\\binom{'+supRun(n)+'}{'+subRun(r)+'}')});
  s=s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)ل([₀₁₂₃₄₅₆₇₈₉]+)/g,function(_,n,r){return protect('{}^{'+supRun(n)+'}\\text{ل}_{'+subRun(r)+'}')});
  s=s.replace(/\^?nق\(ر\)/g,function(){return protect('\\binom{\\text{ن}}{\\text{ر}}')});
  s=s.replace(/ⁿق\(ر\)/g,function(){return protect('\\binom{\\text{ن}}{\\text{ر}}')});
  s=s.replace(/\bC\((\d+),(\d+)\)/g,function(_,n,r){return protect('\\binom{'+n+'}{'+r+'}')});
  s=s.replace(/(سم|مم|كم|كجم|جم|مول|لتر|راديان)([²³])?\/(ث|سم|مم|لتر|مول)/g,function(_,u,e,d){return protect('\\text{'+u+'}'+(e?'^{'+supRun(e)+'}':'')+'/\\text{'+d+'}')});
  /* وحدات فيزيائية مركبة تفضل وحدة واحدة LTR، مش كسر مكدس ولا تتقلب في RTL */
  s=s.replace(/(kg·m\/s|J·s|N·m|Ω·m²|Ω·m|Ω\/m|W\/m²|eV·nm|rad\/s|m\/s|A·m)/g,function(u){
   var tex=u.replace(/·/g,'\\cdot ').replace('²','^{2}').replace(/Ω/g,'\\Omega ');
   return protect('\\mathrm{'+tex+'}');
  });
  /* E(eV) و1240/λ(nm): الوحدة بين قوسين جزء من الرمز */
  s=s.replace(/(\d+)\/([A-Za-zλ])\((eV|nm|Hz)\)/g,function(_,n,v,u){
   return protect('\\frac{'+n+'}{'+(v==='λ'?'\\lambda ':v)+'(\\mathrm{'+u+'})}');
  });
  s=s.replace(/([A-Za-zλν])\((eV|nm|Hz|J|m|s)\)/g,function(_,v,u){
   var vv=v==='λ'?'\\lambda ':v==='ν'?'\\nu ':v;
   return protect(vv+'(\\mathrm{'+u+'})');
  });
  s=s.replace(/\bKmax\b/g,'K_{\\max} ').replace(/\bEmax\b/g,'E_{\\max} ')
     .replace(/λmin/g,'\\lambda_{\\min} ').replace(/\bIrms\b/g,'I_{\\mathrm{rms}} ')
     .replace(/\bVrms\b/g,'V_{\\mathrm{rms}} ');
  s=s.replace(/\(([^()+\-]*\/[^()+\-]*)\)/g,function(_,i){return protect('('+convert(i)+')')});
  /* كسور: شرطة بين ذرتين بس، والوحدات العربية تفضل نص */
  for(var guard=0;guard<12;guard++){
   var idx=-1,d=0;
   for(var i=0;i<s.length;i++){var ch=s[i];if(ch==='(')d++;else if(ch===')')d--;else if(ch==='/'&&d===0){idx=i;break}}
   if(idx<0)break;
   var L=leftAtom(s.slice(0,idx)),R=rightAtom(s.slice(idx+1));
   if(!L||!R)break;
   s=L.rest+protect('\\frac{'+convert(stripParens(L.atom))+'}{'+convert(stripParens(R.atom))+'}')+R.rest;
  }
  /* جذور */
  s=s.replace(/√\(([^()]*)\)/g,function(_,i){return protect('\\sqrt{'+convert(i)+'}')});
  s=s.replace(/√(\d+(?:\.\d+)?|[A-Za-zء-ي])/g,function(_,i){return protect('\\sqrt{'+convert(i)+'}')});
  /* أسس */
  s=s.replace(/\^\(([^()]*)\)/g,function(_,i){return '^{'+convert(i)+'}'});
  s=s.replace(/\^(-?\d+|[A-Za-zء-ي])/g,function(_,i){return '^{'+convert(i)+'}'});
  s=s.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+)/g,function(_,e){return '^{'+supRun(e)+'}'});
  s=s.replace(/([₀₁₂₃₄₅₆₇₈₉]+)/g,function(_,e){return '_{'+subRun(e)+'}'});
  /* دوال مثلثية ولوغاريتم بالعربي */
  s=s.replace(/\bsin\b/g,'جا').replace(/\bcos\b/g,'جتا').replace(/\btan\b/g,'ظا').replace(/\bln\b/g,'لو').replace(/\blog\b/g,'لو');
  s=s.replace(/(جتا|قتا|ظتا|جا|ظا|لو)(?:(\^\{[^}]*\})|(?![ء-ي]))/g,function(_,m,pw){return protect('\\text{\u200c'+m+'\u200c}'+(pw||'')+'\\,')});
  /* متغيرات لاتينية أساسية تتحول للترميز العربي */
  s=s.replace(/\bdx\b/g,'دس').replace(/\bdy\b/g,'دص');
  s=s.replace(/(?<![A-Za-z\\])x(?![A-Za-z])/g,'س').replace(/(?<![A-Za-z\\])y(?![A-Za-z])/g,'ص');
  /* رموز */
  s=s.replace(/λ0(?![0-9])/g,'\\lambda_0 ').replace(/ν0(?![0-9])/g,'\\nu_0 ').replace(/[μµ]0(?![0-9])/g,'\\mu_0 ');
  s=s.replace(/×/g,'\\times ').replace(/÷/g,'\\div ').replace(/π/g,'\\pi ').replace(/θ/g,'\\theta ')
     .replace(/λ/g,'\\lambda ').replace(/Δ/g,'\\Delta ').replace(/∞/g,'\\infty ')
     .replace(/ν/g,'\\nu ').replace(/φ/g,'\\phi ').replace(/Φ/g,'\\Phi ').replace(/τ/g,'\\tau ')
     .replace(/[μµ]/g,'\\mu ').replace(/ρ/g,'\\rho ').replace(/ω/g,'\\omega ').replace(/Ω/g,'\\Omega ')
     .replace(/α/g,'\\alpha ').replace(/β/g,'\\beta ').replace(/γ/g,'\\gamma ').replace(/δ/g,'\\delta ')
     .replace(/ε/g,'\\epsilon ').replace(/η/g,'\\eta ').replace(/κ/g,'\\kappa ').replace(/σ/g,'\\sigma ')
     .replace(/·/g,'\\cdot ')
     .replace(/≤/g,'\\le ').replace(/≥/g,'\\ge ').replace(/≠/g,'\\ne ').replace(/≈/g,'\\approx ')
     .replace(/→/g,'\\to ').replace(/←/g,'\\leftarrow ').replace(/±/g,'\\pm ')
     .replace(/°/g,'^{\\circ}').replace(/′/g,"'").replace(/%/g,'\\%')
     .replace(/↑/g,'\\uparrow ').replace(/↓/g,'\\downarrow ');
  s=s.replace(/([ء-ي])\s+(?=[ء-ي\u0003])/g,'$1\\,');
  /* حروف عربية (متغيرات ووحدات) جوه المعادلة */
  s=s.replace(/(هـ|جـ|[ء-ي]+)/g,function(w,_,off){
   if(s.slice(Math.max(0,off-6),off)==='\\text{')return w;
   return '\\text{\u200c'+w+'\u200c}';
  });
  /* صيغ كيميائية لاتينية: حروف كبيرة/صغيرة متصلة تبقى رومانية */
  s=s.replace(/(?<![A-Za-z\\])([A-Z][a-z]?(?:\d|_\{\d+\})*(?:[A-Z][a-z]?(?:\d|_\{\d+\})*)+)/g,'\\mathrm{$1}');
  s=s.replace(/\s+/g,' ');
  return s.trim();
 }

 function renderTex(tex,fallbackText){
  if(window.katex&&window.katex.renderToString){
   try{
    var html=window.katex.renderToString(tex,{throwOnError:false,strict:false,trust:false,displayMode:false});
    if(html.indexOf('katex-error')<0)
     return '<span class="math-tex" dir="ltr" role="math" aria-label="'+escHtml(String(fallbackText).replace(/\^\(([^()]*)\)/g,' أس ($1)').replace(/\^/g,' أس '))+'">'+html+'</span>';
   }catch(e){}
  }
  return '<span class="math-tex" dir="ltr">'+fmtInner(escHtml(fallbackText))+'</span>';
 }

 /* ---------- التعرف على المقاطع الرياضية جوه النص العربي ---------- */
 var FUNCS=['جتا','قتا','ظتا','جا','ظا','لو','نهـا'];
 var UNITS=['سم','مم','كم','كجم','جم','مول','لتر','نيوتن','جول','وات','أمبير','فولت','أوم','هرتز','راديان','ث','م','دقيقة','ساعة'];
 var VARS='سصع نركمدتأبجهـط'.replace(/ /g,'');
 function coreTok(t){return t.replace(/^[«»"“”'([{]+/,'').replace(/[»"“”')\]}،.:؛؟!]+$/,'')}
 function isMathTok(tok){
  var raw=String(tok).replace(/[،.:؛؟!]+$/,'');
  if(/^[A-Za-zλν]\((?:eV|nm|Hz|J|m|s)\)$/.test(raw))return true;
  if(/^\d+\/[A-Za-zλ]\((?:eV|nm|Hz)\)$/.test(raw))return true;
  var t=coreTok(tok);if(!t)return false;
  /* معادلة ملزوقة من غير مسافات زي 2س−ص+3ع=5 أو د(س)=س³−3س:
     دي مسألة واحدة، مش كلمات عربي، ولازم تترسم في مربعها */
  if(t.indexOf('=')>=0&&/[0-9٠-٩ء-يA-Za-z]/.test(t)&&!/^https?:/i.test(t))return true;
  if(/^\([^()]*[+\-−×÷][^()]*\)[¹²³⁴⁵⁶⁷⁸⁹⁰⁻]*$/.test(raw))return true;
  if(/^(نق|سم|مم|كم|كجم|جم|مول|لتر)[¹²³⁴⁵⁶⁷⁸⁹⁰⁻₀₁₂₃₄₅₆₇₈₉]*$/.test(t))return true;
  if(/^[=+\-−–×÷\/^√∫πθλΔ∞≤≥≠≈→←±°%!|′']+$/.test(t))return true;
  if(/^[()[\],.:;]+$/.test(t))return true;
  if(FUNCS.indexOf(t)>=0)return true;
  if(/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+[قل][₀₁₂₃₄₅₆₇₈₉]+$/.test(t))return true;
  if(t.indexOf('/')>=0&&/[ء-ي]{3,}\//.test(t)&&!/[=×π]/.test(t))return false;
  if(t.indexOf('/')>=0&&/\/[ء-ي]{3,}/.test(t)&&!/[=×π]/.test(t))return false;
  if(/^و[0-9٠-٩]+$/.test(t))return false;
  if(UNITS.indexOf(t)>=0)return 'unit';
  if(/^[0-9٠-٩]+(?:[.,][0-9٠-٩]+)?(?:[²³⁴⁵⁶⁷⁸⁹⁰⁻₀₁₂₃₄₅₆₇₈₉%°])?$/.test(t))return 'num';
  if(/^[A-Za-z]{1,3}$/.test(t))return true;
  if(/^(sin|cos|tan|log|ln|lim|dx|dy)$/.test(t))return true;
  if(/^[A-Z][a-z]?(?:[0-9₀₁₂₃₄₅₆₇₈₉]+)?(?:[A-Z][a-z]?(?:[0-9₀₁₂₃₄₅₆₇₈₉]+)?)*[+\-]?$/.test(t)&&/[A-Z]/.test(t))return true;
  /* عربي: متغير مفرد أو متغير مع قوة/رقم/دالة ملزوقة */
  if(/^[ء-ي]ـ?$/.test(t)&&VARS.indexOf(t[0])>=0)return true;
  if(/^[ء-ي]ـ?(?:[²³⁴⁵⁶⁷⁸⁹⁰⁻₀₁₂₃₄₅₆₇₈₉]+|\^\([^()]*\))$/.test(t))return true;
  if(/^(د[سصعمنز]|دم|دز)$/.test(t))return true;
  if(/^(جا|جتا|ظا|قتا|ظتا|لو)(?:[²³]|[0-9٠-٩])?(?:[ء-ي]|\d|θ|\(.*\))$/.test(t))return true;
  if(/^[A-Z][a-z]?(?:[0-9₀₁₂₃₄₅₆₇₈₉]+)?(?:[A-Z][a-z]?(?:[0-9₀₁₂₃₄₅₆₇₈₉]+)?)*[↑↓]$/.test(t))return true;
  if(/^[0-9٠-٩]+[ء-يA-Za-zπθ](?:[¹²³⁴⁵⁶⁷⁸⁹⁰⁻]+)?$/.test(t))return true;
  if(/^[ء-يA-Za-z][0-9٠-٩]+$/.test(t))return true;
  if(/[=×÷\/^√∫πθλΔ∞≤≥≠≈→±]/.test(t)&&!/^[ء-ي]{3,}$/.test(t.replace(/[^ء-ي]/g,'')))return true;
  if(/^[()[\]0-9٠-٩,.\-+×÷\/^√πθ=<>|]+$/.test(t))return true;
  if(/^[ء-يA-Za-z0-9٠-٩²³⁴⁵⁶⁷⁸⁹⁰⁻₀₁₂₃₄₅₆₇₈₉()+\-×÷\/^√πθ=<>|.,:;°%!′']+$/.test(t)&&/[0-9٠-٩=×÷\/^√πθ²³]/.test(t))return true;
  /* فيزياء: حروف يونانية (hν، φ، τ، Ω) ووحدات مركبة (J·s، kg·m/s) ورموز مسماة */
  if(/^(Kmax|Emax|Irms|Vrms|emf|λmin|E_lower|E_upper)$/.test(t))return true;
  if(/^[A-Za-zλν]\((?:eV|nm|Hz|J|m|s)\)$/.test(t))return true;
  if(/^\d+\/[A-Za-zλ]\((?:eV|nm|Hz)\)$/.test(t))return true;
  if(/^(?:\d+(?:\.\d+)?)?[A-Za-zΩ]+(?:·[A-Za-zΩ]+)+(?:\/[A-Za-z]+)?[²³]?$/.test(t))return true;
  if(/[νφΦτμµρτωΩαβγδεηκσ]/.test(t))return true;
  return false;
 }
 function strongRun(run){
  return /[=×÷\/^√∫πθλΔ∞≤≥≠≈→←±²³⁴⁵⁶⁷⁸⁹₀₁₂₃₄₅₆₇₈₉°νφΦτμµρτωΩαβγδεηκσ·]/.test(run)
   ||/\b(Kmax|Emax|Irms|Vrms|emf)\b/.test(run)
   ||/(جا|جتا|ظا|قتا|ظتا|لو)(?![ء-ي])/.test(run)
   ||/\b(sin|cos|tan|log|ln)\b/.test(run)
   ||/[0-9٠-٩][ء-يA-Za-zνφΩμµλθ]|[ء-يA-Za-zνφΩμµλθ][0-9٠-٩]/.test(run)
   ||/^[A-Za-z]{1,3}$/.test(run.trim())
   ||/^\d+(?:\.\d+)?\s+(?:nm|eV|Hz|kg|kV|keV|mJ|mW|J|m|s|V|A|W|Ω)$/.test(run.trim());
 }

 /* عبارات خاصة: تكامل ونهاية بصياغة عربية */
 function specialPhrases(text,out){
  var s=text;
  /* و الملزوقة في رمز لاتيني/يوناني/رقم (وc، وXL=10، و3Ω) حرف عطف بره المعادلة،
     عشان ما تدخلش جوه عزل LTR وتظهر على شمالها */
  s=s.replace(/(^|\s)و(?=[A-Za-z0-9νφλΩμµτ])/g,'$1و ');
  /* ثوابت فيزيائية: المعادلة كلها وحدة LTR واحدة عشان = والفاصلة ما يتقلبوش */
  s=s.replace(/\b([A-Za-z])\s*=\s*(\d+(?:\.\d+)?×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)\s+([A-Za-zΩµ]+(?:[·\/][A-Za-zΩµ]+)*)/g,
   function(all,v,num,unit){
    var tex=v+' = '+toTex(num)+'\\ \\mathrm{'+unit.replace(/·/g,'\\cdot ').replace(/Ω/g,'\\Omega ')+'}';
    out.push(renderTex(tex,all));return '\u0001'+(out.length-1)+'\u0002';
   });
  s=s.replace(/\b(\d+(?:\.\d+)?)\s+(eV)\s*=\s*(\d+(?:\.\d+)?×10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)\s+([A-Za-z]+)/g,
   function(all,n,u,num,unit){
    var tex=n+'\\ \\mathrm{'+u+'} = '+toTex(num)+'\\ \\mathrm{'+unit+'}';
    out.push(renderTex(tex,all));return '\u0001'+(out.length-1)+'\u0002';
   });
  /* قيمة ∫ من 0 إلى 1 لـ(3س²+2س) دس / ∫ من ٠ إلى π/2 لجا س دس */
  s=s.replace(/∫\s*من\s+([^\s]+)\s+إلى\s+([^\s]+)\s+لـ?\s*([^\n،؛]+?)(?=\s+(?:تساوي|يساوي|هي|:|،|؛|\.|$))/g,
   function(all,a,b,body){
    var tex='\\int_{'+toTex(a)+'}^{'+toTex(b)+'} '+toTex(body);
    if(!/دس|دص|دع/.test(body))tex+='\\,\\text{دس}';
    out.push(renderTex(tex,all));return '\u0001'+(out.length-1)+'\u0002';
   });
  /* ∫₀³ س² دس */
  s=s.replace(/∫([₀₁₂₃₄₅₆₇₈₉0-9]+)([⁰¹²³⁴⁵⁶⁷⁸⁹]+)\s*([^\s،؛]+(?:\s+[^\s،؛]+)?\s*د[سصع])/g,
   function(all,a,b,body){
    var tex='\\int_{'+subRun(normDigits(a))+'}^{'+supRun(b)+'} '+toTex(body);
    out.push(renderTex(tex,all));return '\u0001'+(out.length-1)+'\u0002';
   });
  /* نهاية جا(5س)/س عندما س→0 */
  s=s.replace(/نهاية\s+([^\n،؛]+?)\s+عندما\s+([^\s،؛]+)/g,
   function(all,body,cond){
    var tex='\\underset{'+toTex(cond)+'}{\\text{نهـا}}\\, '+toTex(body);
    out.push(renderTex(tex,all));return '\u0001'+(out.length-1)+'\u0002';
   });
  return s;
 }

 function fmtText(text){
  var placeholders=[];
  var s=specialPhrases(text,placeholders).replace(/(\u0001\d+\u0002)/g,' $1 ');
  /* تقسيم لكلمات مع الحفاظ على المسافات */
  var parts=s.split(/(\s+)/);
  var html='',i=0;
  while(i<parts.length){
   var kind=isMathTok(parts[i]);
   if(kind){
    var j=i,run='';
    while(j<parts.length){
     if(/^\s+$/.test(parts[j])){ /* مسافة: أكمل بس لو اللي بعدها رياضي */
      if(j+1<parts.length&&isMathTok(parts[j+1])){run+=parts[j];j++;continue}
      break;
     }
     if(isMathTok(parts[j])){run+=parts[j];j++;continue}
     break;
    }
    var trimmed=run.trim();
    /* قص علامات ترقيم من الطرفين وارجعها نص */
    var lead=trimmed.match(/^[«"“”']+/);
    var trail=trimmed.match(/[»"“”'،.:؛؟!]+$/);
    /* القوس الختامي جزء من المعادلة لو فيه قوس فتح مقابل */
    if(trail&&trail[0].indexOf(')')>=0&&(trimmed.match(/\(/g)||[]).length>=(trimmed.match(/\)/g)||[]).length)trail=null;
    var core=trimmed.slice(lead?lead[0].length:0,trail?trimmed.length-trail[0].length:undefined);
    if(core&&strongRun(core)){
     html+=(lead?escHtml(lead[0]):'')+renderTex(toTex(core),core)+(trail?escHtml(trail[0]):'');
    }else{
     html+=escHtml(run).replace(/\n/g,'<br>');
    }
    i=j;
   }else{
    html+=escHtml(parts[i]).replace(/\n/g,'<br>');i++;
   }
  }
  html=html.replace(/\u0001(\d+)\u0002/g,function(_,n){return placeholders[+n]});
  return html;
 }

 window.fmtMath=function(escaped){
  var text=unesc(String(escaped));
  /* لو فيه HTML جاهز (جداول الملخصات): نسّق النصوص بس وسيب الوسوم */
  if(text.indexOf('<')>=0){
   return text.split(/(<[^>]+>)/g).map(function(chunk){
    return chunk.charAt(0)==='<'?chunk:fmtText(chunk);
   }).join('');
  }
  return fmtText(text);
 };
 /* للاختبار */
 window.__fmtMathTex=toTex;
})();
