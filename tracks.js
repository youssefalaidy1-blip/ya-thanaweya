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
 const sci=g3.filter(s=>s.branch==='مشترك'||s.branch==='علمي').map(s=>s.id);
 const arts=g3.filter(s=>s.branch==='مشترك'||s.branch==='أدبي').map(s=>s.id);
 if(system==='regular'){
  if(grade==='1')return G1.concat(['b-religion']);
  if(grade==='2')return track==='arts'
   ?['b-arabic','b-english','b-french','b-history','b-geography','b-philosophy','b-psychology','b-math','b-religion']
   :['b-arabic','b-english','b-french','b-math','b-physics','b-chemistry','b-biology','b-history','b-religion'];
  return track==='arts'?arts:sci;
 }
 if(system==='bac'){
  if(grade==='1')return G1.concat(['b-religion']);
  if(grade==='2'){
   const opt={med:['b-physics','b-math'],eng:['b-chemistry','b-programming'],business:['bac-accounting','bac-business'],arts:['b-psychology','b-french']}[track]||[];
   return ['b-arabic','b-english','b-history'].concat(opt,['bac-finance']);
  }
  const t3={med:['biology','chemistry'],eng:['math','math-applied','physics'],business:['bac-economics','math'],arts:['geography','statistics']}[track]||[];
  return t3.concat(['b-religion']);
 }
 if(system==='azhar'){
  if(grade==='1')return AZ1;
  if(grade==='2')return AZ.concat(track==='arts'
   ?['b-english','b-history','b-geography','b-philosophy','b-psychology','b-french']
   :['b-english','b-physics','b-chemistry','b-biology','b-math']);
  return AZ.concat(track==='arts'
   ?['english','history','geography','philosophy','psychology','french']
   :['english','physics','chemistry','biology','math','math-applied']);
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
window.BASIC_VIDEOS=["az-adab", "az-balagha", "az-fiqh", "az-hadith", "az-nahw", "az-quran", "az-sarf", "az-tafsir", "az-tawhid", "b-arabic", "b-biology", "b-chemistry", "b-english", "b-french", "b-geography", "b-history", "b-integrated", "b-math", "b-philosophy", "b-physics", "b-programming", "b-psychology", "b-religion", "b-statistics", "bac-accounting", "bac-business", "bac-economics", "bac-finance"];
