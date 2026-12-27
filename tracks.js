/* مسارات منصة حلمك: الصف × النظام × القسم — المواد حسب المعلن رسميًا للبكالوريا والبكالوريا الأزهرية */
window.TRACK_SYSTEMS=[
 {id:'regular',name:'عادي (ثانوية عامة)'},
 {id:'bac',name:'بكالوريا'},
 {id:'azhar',name:'أزهر'},
 {id:'azbac',name:'بكالوريا أزهرية'}
];
window.TRACK_GRADES=[
 {id:'1',name:'أولى ثانوي'},
 {id:'2',name:'تانية ثانوي'},
 {id:'3',name:'تالتة ثانوي'}
];
window.TRACK_SECTIONS={
 regular:[{id:'science',name:'علمي'},{id:'arts',name:'أدبي'}],
 bac:[{id:'med',name:'الطب وعلوم الحياة'},{id:'eng',name:'الهندسة وعلوم الحاسب'},{id:'business',name:'الأعمال'},{id:'arts',name:'الآداب والفنون'}],
 azhar:[{id:'science',name:'علمي'},{id:'arts',name:'أدبي'}],
 azbac:[{id:'med',name:'الطب وعلوم الحياة'},{id:'eng',name:'الهندسة وعلوم الحاسب'},{id:'artsbiz',name:'الآداب وإدارة الأعمال'}]
};
const AZ=['az-quran','az-fiqh','az-tawhid','az-tafsir','az-hadith','az-nahw','az-sarf','az-balagha','az-adab'];
const G1=['b-arabic','b-english','b-math','b-integrated','b-history','b-philosophy','b-french','b-programming'];
const AZ1=AZ.concat(['b-integrated','b-history','b-math','b-philosophy','b-english','b-french','b-programming']);
window.trackSubjectIds=function(grade,system,track,g3){
 const EXTRA3=['geology','philosophy','psychology','math-applied'];
 const sci=g3.filter(s=>(s.branch==='مشترك'||s.branch==='علمي')&&!EXTRA3.includes(s.id)).map(s=>s.id);
 const arts=g3.filter(s=>(s.branch==='مشترك'||s.branch==='أدبي')&&!EXTRA3.includes(s.id)).map(s=>s.id);
 if(system==='regular'){
  if(grade==='1')return G1.concat(['b-religion','b-national','b-sports']);
  if(grade==='2')return (track==='arts'
   ?['b-arabic','b-english','b-french','b-history','b-geography','b-psychology','b-math','b-religion']
   :['b-arabic','b-english','b-french','b-math','b-physics','b-chemistry','b-history','b-religion']).concat(['b-national','b-sports']);
  return (track==='arts'?arts:sci).concat(['b-religion','b-national','b-sports']);
 }
 if(system==='bac'){
  if(grade==='1')return G1.concat(['b-religion','b-national','b-sports']);
  if(grade==='2'){
   const opt={med:['b-physics','b-math'],eng:['b-chemistry','b-programming'],business:['bac-accounting','bac-business'],arts:['b-psychology','b-french']}[track]||[];
   return ['b-arabic','bac2-arabic-poetry','b-english','b-history'].concat(opt,['bac-finance','b-religion','b-national','b-sports']);
  }
  const t3={med:['biology','chemistry'],eng:['math','physics'],business:['bac-economics','math'],arts:['geography','statistics']}[track]||[];
  return ['arabic','english'].concat(t3,['b-religion','b-national','b-sports']);
 }
 if(system==='azhar'){
  if(grade==='1')return AZ1;
  if(grade==='2')return AZ.concat(track==='arts'
   ?['b-english','b-history','b-geography','b-psychology','b-french']
   :['b-english','b-physics','b-chemistry','b-math']);
  return AZ.concat(track==='arts'
   ?['english','history','geography','french']
   :['english','physics','chemistry','biology','math']);
 }
 /* بكالوريا أزهرية */
 if(grade==='1')return AZ1;
 if(grade==='2'){
  const opt={med:['b-math','b-physics'],eng:['b-chemistry','b-programming'],artsbiz:['bac-accounting','bac-business','b-psychology','b-french']}[track]||[];
  return AZ.concat(['b-english','b-history'],opt);
 }
 const t3={med:['biology','chemistry'],eng:['math','physics'],artsbiz:['bac-economics','math','geography','statistics']}[track]||[];
 return AZ.concat(t3);
};
window.BASIC_VIDEOS=["az-adab", "az-balagha", "az-fiqh", "az-hadith", "az-nahw", "az-quran", "az-sarf", "az-tafsir", "az-tawhid", "b-arabic", "b-chemistry", "b-english", "b-french", "b-geography", "b-history", "b-integrated", "b-math", "b-philosophy", "b-physics", "b-programming", "b-psychology", "b-religion", "bac-accounting", "bac-business", "bac-economics", "bac-finance", "b-national", "b-sports", "bac2-arabic-poetry", "b-biology", "b-statistics"];
