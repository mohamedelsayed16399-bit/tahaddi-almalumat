/* تحدي المعلومات — الواجهة */
(function(){
'use strict';
var E=window.ENGINE,QB=window.QB;
/* تنظيف: شيل نسختين قديمتين (بدون مصدر) من أسئلة مكررة، والاحتفاظ بالنسختين المصدرتين (ids 2089 و 2094) */
if(QB&&QB.q){QB.q=QB.q.filter(function(x){return x.id!==958&&x.id!==1275;});}
var app=document.getElementById('app');

/* ===== التخزين ===== */
var store={
  get:function(k,d){try{var v=localStorage.getItem('tahaddi.'+k);return v?JSON.parse(v):d}catch(e){return d}},
  set:function(k,v){try{localStorage.setItem('tahaddi.'+k,JSON.stringify(v))}catch(e){}}
};

/* ===== الصوت ===== */
var AC=null,muted=store.get('mute',false),light=store.get('light',false);
document.documentElement.classList.toggle('light',light);
function beep(f,t,delay,type,g){
  if(muted)return;
  try{
    AC=AC||new (window.AudioContext||window.webkitAudioContext)();
    var o=AC.createOscillator(),gn=AC.createGain();
    o.type=type||'sine';o.frequency.value=f;gn.gain.setValueAtTime(g||0.12,AC.currentTime+delay);
    gn.gain.exponentialRampToValueAtTime(0.001,AC.currentTime+delay+t);
    o.connect(gn);gn.connect(AC.destination);o.start(AC.currentTime+delay);o.stop(AC.currentTime+delay+t);
  }catch(e){}
}
var SFX={
  ok:function(){beep(620,.12,0,'sine',.14);beep(880,.2,.1,'sine',.14)},
  okRising:function(n){var k=Math.min(n||1,12);var f=560*(1+k*0.055);beep(f,.12,0,'sine',.14);beep(f*1.414,.18,.09,'sine',.13);if(n>=5&&n%5===0){[784,988,1175,1568].forEach(function(x,i){beep(x,.11,.17+i*.07,'triangle',.11)})}},
  bad:function(){beep(180,.28,0,'sawtooth',.09)},
  tick:function(){beep(1100,.05,0,'square',.05)},
  win:function(){[523,659,784,1046].forEach(function(f,i){beep(f,.22,i*.13,'sine',.13)})},
  lose:function(){[392,311,262,196].forEach(function(f,i){beep(f,.24,i*.16,'sine',.1)})},
  streak:function(){[660,880,1175].forEach(function(f,i){beep(f,.09,i*.07,'triangle',.11)})},
  card:function(){beep(520,.08,0,'triangle',.1);beep(760,.12,.07,'triangle',.1)},
  click:function(){beep(700,.06,0,'sine',.07)}
};
function vibrate(ms){if(navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}

/* ===== المستويات والخبرة ===== */
var LVLS=[
  {n:'مبتدئ',e:'🌱',x:0},
  {n:'متعلّم',e:'📗',x:100},
  {n:'باحث',e:'🔎',x:260},
  {n:'قارئ نهم',e:'📚',x:480},
  {n:'خبير صغير',e:'🎓',x:760},
  {n:'عقل نشيط',e:'🧠',x:1100},
  {n:'موسوعة صغيرة',e:'🗺️',x:1500},
  {n:'محترف',e:'🏅',x:1960},
  {n:'سريع البديهة',e:'⚡',x:2480},
  {n:'منجم معلومات',e:'💎',x:3060},
  {n:'كبير العارفين',e:'🧭',x:3700},
  {n:'أسطورة صاعدة',e:'🚀',x:4400},
  {n:'نجم المعرفة',e:'🌟',x:5160},
  {n:'عبقري',e:'🔥',x:5980},
  {n:'حكيم',e:'🧙',x:6860},
  {n:'أسطورة التحدي',e:'🏆',x:7800},
  {n:'موسوعة حية',e:'🌌',x:8800},
  {n:'حارس المعرفة',e:'🛡️',x:9860},
  {n:'عبقري خارق',e:'💠',x:10980},
  {n:'إمبراطور المعلومات',e:'🏛️',x:12160}
];
function xpInfo(xp){
  xp=xp||0;var lvl=1,i;
  for(i=0;i<LVLS.length;i++){if(xp>=LVLS[i].x)lvl=i+1}
  var cur=LVLS[lvl-1],nxt=LVLS[lvl]||null;
  var base=cur.x,top=nxt?nxt.x:cur.x;
  var pct=nxt?Math.max(0,Math.min(100,Math.round((xp-base)/(top-base)*100))):100;
  return {lvl:lvl,name:cur.n,icon:cur.e,next:nxt,pct:pct,curXp:Math.max(0,xp-base),need:nxt?(top-base):Math.max(1,xp-base),toNext:nxt?(top-xp):0};
}
function xpCardHtml(xp,gain,fillId,opt){
  opt=opt||{};
  var xi=xpInfo(xp);
  var tag=opt.tag||'div',idAttr=opt.id?' id="'+opt.id+'"':'',cls=opt.cls?' '+opt.cls:'';
  return '<'+tag+' class="xpcard'+cls+'"'+idAttr+'>'+
   '<div class="xpi"><span class="lvcirc">'+N(xi.lvl)+'</span></div>'+
   '<div class="xpmain"><div class="xptop"><b>المستوى '+N(xi.lvl)+' من '+N(LVLS.length)+'</b><span>'+esc(xi.name)+'</span>'+(gain?'<em class="xgain">+'+N(gain)+' XP</em>':'')+'</div>'+
   '<div class="xpbar"><i id="'+fillId+'"></i></div>'+
   '<div class="xpb"><span>'+(xi.next?'باقي '+N(xi.toNext)+' XP للمستوى '+N(xi.lvl+1):'وصلت أعلى مستوى 👑')+'</span><span>'+(xi.pct>0?N(xi.pct)+'٪':'')+'</span></div></div></'+tag+'>';
}

/* ===== الأوسمة ===== */
var BADGES=[
  {id:'first',e:'🎯',n:'الانطلاقة',d:'العب أول جولة',f:function(s){return s.st.rounds>=1}},
  {id:'s1k',e:'⭐',n:'ألف نقطة',d:'سجل 1000 نقطة في جولة واحدة',f:function(s){return s.st.best>=1000}},
  {id:'s3k',e:'🌟',n:'ثلاثة آلاف',d:'سجل 3000 نقطة في جولة واحدة',f:function(s){return s.st.best>=3000}},
  {id:'perfect',e:'💯',n:'العلامة الكاملة',d:'جاوب كل أسئلة جولة صح (10 أو أكتر)',f:function(s){return s.perfect}},
  {id:'d3',e:'🔥',n:'ثلاثة أيام نار',d:'سلسلة تحدي يومي 3 أيام',f:function(s){return s.daily.streak>=3}},
  {id:'d7',e:'🚀',n:'أسبوع كامل',d:'سلسلة تحدي يومي 7 أيام',f:function(s){return s.daily.streak>=7}},
  {id:'m20',e:'🏃',n:'عداء الماراثون',d:'20 إجابة صح في ماراثون واحد',f:function(s){return s.marathon20}},
  {id:'champ',e:'🏆',n:'بطل البطولة',d:'أكمل بطولة كاملة (3 جولات)',f:function(s){return s.tourney}},
  {id:'weekly',e:'🌍',n:'محارب الأسبوع',d:'أكمل تحدي الأسبوع',f:function(s){return s.weekly}},
  {id:'expl',e:'🧭',n:'المستكشف',d:'العب في 8 فئات مختلفة',f:function(s){return s.cats>=8}},
  {id:'vet',e:'🎖️',n:'المحارب القديم',d:'العب 50 جولة',f:function(s){return s.st.rounds>=50}},
  {id:'share',e:'📣',n:'السفير',d:'شارك اللعبة أو نتيجتك 3 مرات',f:function(s){return s.shares>=3}},
  {id:'clean',e:'🧼',n:'المُصحّح',d:'صحّح 10 أخطاء في جولة مراجعة واحدة',f:function(s){return s.reviewer}},
  {id:'qotd5',e:'📆',n:'المثابر',d:'سلسلة سؤال اليوم 5 أيام متتالية',f:function(s){return s.qotdStreak>=5}},
  {id:'puzzler',e:'🧩',n:'حلّال الألغاز',d:'جاوب 20 لغز صح في فئة ألغاز وذكاء',f:function(s){return s.puzzCorrect>=20}},
  {id:'sniper',e:'🎯',n:'قناص الدقة',d:'دقة 90% أو أكتر بعد 50 إجابة',f:function(s){return s.st.total>=50&&s.st.correct/s.st.total>=0.9}},
  {id:'r100',e:'💎',n:'المئوية',d:'العب 100 جولة',f:function(s){return s.st.rounds>=100}},
  {id:'blitz15',e:'⚡',n:'أسرع من البرق',d:'15 إجابة صح في جولة بليتز واحدة',f:function(s){return s.blitz15}},
  {id:'expert2k',e:'😈',n:'عبقري الخبراء',d:'سجل 2000 نقطة في تحدي الخبراء',f:function(s){return s.expert2k}},
  {id:'streak10',e:'🔗',n:'سلسلة ذهبية',d:'10 إجابات صح ورا بعض في جولة واحدة',f:function(s){return s.streak10flag}},
  {id:'lv5',e:'🎖️',n:'خمس مستويات',d:'اوصل للمستوى 5',f:function(s){return xpInfo(s.xp).lvl>=5}},
  {id:'lv10',e:'💠',n:'عشر مستويات',d:'اوصل للمستوى 10',f:function(s){return xpInfo(s.xp).lvl>=10}},
  {id:'lv15',e:'🧙',n:'حكيم المعرفة',d:'اوصل للمستوى 15',f:function(s){return xpInfo(s.xp).lvl>=15}}
];
function checkBadges(){
  var st=store.get('stats',{rounds:0,best:0});
  var fl=store.get('flags',{});
  var ctx={st:st,daily:store.get('daily',{streak:0}),perfect:!!fl.perfect,marathon20:!!fl.marathon20,tourney:!!fl.tourney,weekly:!!fl.weekly,cats:Object.keys(store.get('catStats',{})).length,shares:store.get('shares',0),reviewer:!!fl.reviewer,qotdStreak:(store.get('qotd',{}).streak||0),puzzCorrect:(store.get('catStats',{})['ألغاز وذكاء']||{c:0}).c,blitz15:!!fl.blitz15,expert2k:!!fl.expert2k,streak10flag:!!fl.streak10,xp:store.get('xp',0)};
  var un=store.get('badges',{});var changed=false;
  BADGES.forEach(function(b){
    if(!un[b.id]&&b.f(ctx)){un[b.id]=Date.now();changed=true;toast('وسام جديد: '+b.n+'!');SFX.streak()}
  });
  if(changed)store.set('badges',un);
}
function badgesScreen(){
  var un=store.get('badges',{});
  var h='<div class="scr"><div class="topbar"><button class="back" id="bk">→ رجوع</button><div class="h">🏅 أوسمتي ('+Object.keys(un).length+'/'+BADGES.length+')</div></div><div class="badgegrid">';
  BADGES.forEach(function(b){
    var got=!!un[b.id];
    h+='<div class="badgecard'+(got?' got':'')+'"><b>'+b.e+'</b><span>'+b.n+'</span><small>'+b.d+'</small></div>';
  });
  h+='</div><p class="hint">الأوسمة بتتفتح لوحدها وانت بتلعب 🏅</p></div>';
  app.innerHTML=h;
  document.getElementById('bk').onclick=home;
}

/* ===== أدوات ===== */
function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
function toast(msg){var t=el('<div class="toast">'+esc(msg)+'</div>');document.body.appendChild(t);setTimeout(function(){t.remove()},2600)}

/* ===== الأرقام العربية المشرقية (٠١٢٣) ===== */
var arnum=store.get('arnum',false);
var ARD='٠١٢٣٤٥٦٧٨٩';
function arConv(s){return s.replace(/[0-9]/g,function(d){return ARD[+d]})}
function N(x){return arnum?arConv(String(x)):String(x)}
function walkNums(n){
  if(!arnum)return;
  if(n.nodeType===3){if(/[0-9]/.test(n.data))n.data=arConv(n.data);return}
  if(n.nodeType!==1||n.tagName==='SCRIPT'||n.tagName==='STYLE')return;
  var w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),t;
  while(t=w.nextNode()){if(/[0-9]/.test(t.data))t.data=arConv(t.data)}
}
var numObs=new MutationObserver(function(muts){
  if(!arnum)return;
  muts.forEach(function(m){
    if(m.type==='characterData'){var t=m.target;if(/[0-9]/.test(t.data))t.data=arConv(t.data)}
    else{for(var i=0;i<m.addedNodes.length;i++)walkNums(m.addedNodes[i])}
  });
});
numObs.observe(document.body,{childList:true,subtree:true,characterData:true});
function confetti(n){
  var colors=['#ffc93c','#8b5cf6','#34d399','#22d3ee','#fb5f7a'];
  for(var i=0;i<(n||40);i++){
    var c=el('<div class="confetti"></div>');
    c.style.right=Math.random()*100+'vw';c.style.background=colors[i%5];
    c.style.animationDuration=(1.6+Math.random()*1.6)+'s';c.style.animationDelay=(Math.random()*0.6)+'s';
    c.style.borderRadius=Math.random()<0.5?'50%':'2px';
    document.body.appendChild(c);setTimeout(function(x){return function(){x.remove()}}(c),3800);
  }
}
function todayStr(){var d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function weekStrOf(d){var t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));var day=(t.getUTCDay()+6)%7;t.setUTCDate(t.getUTCDate()-day+3);var first=new Date(Date.UTC(t.getUTCFullYear(),0,4));var wk=1+Math.round((t-first)/6048e5);return t.getUTCFullYear()+'-W'+wk}
function weekStr(){return weekStrOf(new Date())}
function b64enc(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
function b64dec(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return JSON.parse(decodeURIComponent(escape(atob(s))))}

var CATS_META={
  'الكل':{e:'🌍',d:'خليط من كل الفئات'},
  'جغرافيا':{e:'🗺️',d:'عواصم وعملات ودول العالم'},
  'تاريخ':{e:'🏺',d:'أحداث وشخصيات عبر الزمن'},
  'علوم':{e:'🔬',d:'فضاء وجسم الإنسان واكتشافات'},
  'رياضة':{e:'⚽',d:'كرة قدم وأولمبياد وأرقام قياسية'},
  'أدب وثقافة':{e:'📚',d:'شعراء وروايات ولغات'},
  'دين':{e:'🕌',d:'قرآن وسيرة وأركان'},
  'فن وترفيه':{e:'🎭',d:'سينما وموسيقى ونجوم'},
  'تكنولوجيا':{e:'💻',d:'شركات وبرمجة وإنترنت'},
  'طبيعة وحيوان':{e:'🦁',d:'كائنات وظواهر طبيعية'},
  'معلومات عامة':{e:'💡',d:'معالم وحقائق متنوعة'},
  'رياضيات':{e:'🧮',d:'أسئلة حساب لا تنتهي'},
  'ألغاز وذكاء':{e:'🧩',d:'منطق وأنماط وأرقام'}
};

/* ===== راجع أخطاءك ===== */
function startReview(){
  var ids=store.get('wrongs',[]);
  var byId={};QB.q.forEach(function(x){byId[x.id]=x});
  var qs=ids.map(function(id){return byId[id]}).filter(Boolean);
  if(!qs.length){toast('مفيش أخطاء مسجلة — برافو عليك! 👏');return}
  qs=E.shuffle(qs.slice(),E.mulberry32(Date.now())).slice(0,20);
  startGame({mode:'review',cat:'الكل',qs:qs,seed:Date.now()});
}

/* ===== سلّم المستويات ===== */
function levelsScreen(){
  var xp=store.get('xp',0),xi=xpInfo(xp);
  var groups=[],GS=5;
  for(var g=0;g<LVLS.length;g+=GS)groups.push(LVLS.slice(g,g+GS).map(function(l,i){return {l:l,n:g+i+1}}));
  var rows=groups.map(function(grp,gi){
    var first=grp[0].n,last=grp[grp.length-1].n;
    var open=(xi.lvl>=first&&xi.lvl<=last);
    var got=grp.filter(function(o){return xp>=o.l.x}).length;
    var inner=grp.map(function(o){
      var on=xp>=o.l.x,cur=o.n===xi.lvl;
      return '<div class="lvrow'+(on?' on':'')+(cur?' cur':'')+'">'+
        '<div class="lvn"><span class="lvcirc sm">'+N(o.n)+'</span></div>'+
        '<div class="lvt"><b>'+N(o.n)+' • '+esc(o.l.n)+'</b><small>'+(on?'مفتوح':('محتاج '+N(o.l.x)+' XP'))+'</small></div>'+
        (cur?'<span class="lvnow">إنت هنا</span>':'')+'</div>';
    }).join('');
    return '<details class="lvg"'+(open?' open':'')+'><summary><b>المستويات '+N(first)+'–'+N(last)+'</b><span>'+N(got)+'/'+N(grp.length)+(open?' • إنت هنا':'')+'</span></summary><div class="lvlist">'+inner+'</div></details>';
  }).join('');
  app.innerHTML='<div class="scr"><div class="topbar"><button class="back" id="bk">رجوع</button><div class="h">المستويات</div><div style="width:44px"></div></div>'+
    xpCardHtml(xp,0,'lvxpfill')+
    '<div class="card" style="text-align:right"><b>سلّم المستويات ('+N(LVLS.length)+')</b>'+rows+'</div>'+
    '<p class="hint">بتكسب خبرة من كل جولة: كل 10 نقاط = 1 XP. جولات المراجعة والأرشيف وجولات اللاعبين بنص الخبرة.</p></div>';
  var lf=document.getElementById('lvxpfill');
  if(lf){var lp=xi.pct;lf.style.width='0%';requestAnimationFrame(function(){lf.style.width=lp+'%'})}
  document.getElementById('bk').onclick=function(){SFX.click();home()};
}

/* ===== سؤال اليوم ===== */
function qotdItem(){
  var rnd=E.mulberry32(E.hashStr('qotd-'+todayStr()));
  var item=QB.q[Math.floor(rnd()*QB.q.length)];
  var opts=E.shuffle([item.a].concat(item.w).slice(0,4),rnd);
  return {item:item,opts:opts};
}
function qotdHtml(){
  var st=store.get('qotd',{date:'',pick:'',ok:false,streak:0});
  var q=qotdItem();
  var answered=st.date===todayStr();
  var streakN=st.streak||0;
  var h='<div class="card qotd"><div class="qotd-head">❓ سؤال اليوم <small style="color:var(--mut);font-weight:400">• نفس السؤال للجميع</small>'+(streakN>=2?'<span class="flame" style="position:static;margin-right:8px">🔥 '+streakN+'</span>':'')+'</div><div class="qotd-q">'+esc(q.item.q)+'</div>';
  q.opts.forEach(function(o){
    var cls='qotd-opt';
    if(answered){
      if(o===q.item.a)cls+=' ok';
      else if(o===st.pick)cls+=' bad';
      else cls+=' dim';
    }
    h+='<button class="'+cls+'" data-o="'+esc(o)+'"'+(answered?' disabled':'')+'>'+esc(o)+'</button>';
  });
  if(answered)h+='<div class="hint" style="margin-top:8px">'+(st.ok?'✅ إجابة صحيحة! ارجع بكرة لسؤال جديد':'❌ الإجابة الصحيحة هي: '+esc(q.item.a)+' • سؤال جديد بكرة')+'</div><button class="btn sm" id="qotdShare" style="margin-top:10px">📣 شارك نتيجتك في سؤال اليوم</button>';
  h+='</div>';
  return h;
}
function shareQotd(){
  SFX.click();
  var st=store.get('qotd',{date:'',ok:false,streak:0});
  if(st.date!==todayStr())return;
  var txt=(st.ok?'✅ جاوبت سؤال اليوم صح':'❌ سؤال اليوم كان صعب عليا')+' في تحدي المعلومات!'+(st.streak>=2?' سلسلتي 🔥 '+N(st.streak)+' يوم.':'')+' نفس السؤال مستنيك — تقدر تجاوب صح؟';
  var url=location.origin+location.pathname;
  if(navigator.share){navigator.share({title:'سؤال اليوم',text:txt,url:url}).catch(function(){})}
  else if(navigator.clipboard){navigator.clipboard.writeText(txt+' '+url).then(function(){toast('✅ اتنسخ! ابعته لأصحابك')})}
  bumpShare();
}
function bindQotd(){
  document.querySelectorAll('.qotd-opt').forEach(function(b){
    b.onclick=function(){
      var q=qotdItem();var pick=b.dataset.o;var ok=pick===q.item.a;
      var prev=store.get('qotd',{date:'',pick:'',ok:false,streak:0});
      var streak=prev.streak||0;
      if(ok){
        var y=new Date();y.setDate(y.getDate()-1);
        var ystr=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
        streak=(prev.lastOk===ystr)?streak+1:(prev.lastOk===todayStr()?streak:1);
      }
      store.set('qotd',{date:todayStr(),pick:pick,ok:ok,streak:streak,lastOk:ok?todayStr():prev.lastOk});
      if(ok){SFX.ok();vibrate(30);if(streak>=2)setTimeout(function(){toast('🔥 سلسلة سؤال اليوم: '+streak+' يوم!')},700)}else{SFX.bad();vibrate(80)}
      home();
      setTimeout(function(){var c=document.querySelector('.qotd');if(c)c.scrollIntoView({behavior:'smooth',block:'center'})},60);
    };
  });
  var sh=document.getElementById('qotdShare');if(sh)sh.onclick=shareQotd;
}

/* ===== مهام اليوم ===== */
function todayPts(){var t=store.get('today',{date:'',pts:0});return t.date===todayStr()?(t.pts||0):0}
function dailyTasks(){
  var q=store.get('qotd',{date:''});
  var d=store.get('daily',{last:''});
  return [
    {e:'❓',n:'جاوب على سؤال اليوم',ok:q.date===todayStr()},
    {e:'📅',n:'العب التحدي اليومي',ok:d.last===todayStr()&&!!d.officialDone},
    {e:'⭐',n:'اكسب 500 نقطة النهارده',ok:todayPts()>=500,prog:Math.min(500,todayPts())+'/500'}
  ];
}
function tasksHtml(){
  var ts=dailyTasks();
  var done=ts.filter(function(t){return t.ok}).length;
  var h='<div class="card tasks"><div class="qotd-head">🎯 مهام النهارده <small style="color:var(--mut);font-weight:400">'+done+'/3</small></div>';
  ts.forEach(function(t){
    h+='<div class="task"><span class="tick">'+(t.ok?'✅':'⬜')+'</span><span class="tn'+(t.ok?' done':'')+'">'+t.n+(t.prog&&!t.ok?' <small style="color:var(--mut)">'+t.prog+'</small>':'')+'</span></div>';
  });
  h+='</div>';
  return h;
}

/* ===== الشاشة الرئيسية ===== */
function streakChip(daily,streak){
  if(!(streak>0))return '';
  var done=(daily.last===todayStr()&&daily.officialDone);
  var hour=new Date().getHours();
  if(done)return '<div class="card scc" style="text-align:center;padding:9px 12px"><b style="font-size:17px;color:var(--gold)">🔥 '+N(streak)+'</b><div class="hint" style="margin:0;font-size:12px">محفوظة النهارده — كمّلها بكرة</div></div>';
  if(hour>=21)return '<div class="card scc" style="text-align:center;border:1px solid #fb5f7a66;padding:14px 12px"><b style="font-size:28px;color:#fb5f7a">🔥 '+N(streak)+'</b><div class="hint" style="margin:2px 0 0">سلسلتك في خطر — العب قبل ١٢ بالليل</div></div>';
  return '<div class="card scc" style="text-align:center;padding:9px 12px"><b style="font-size:17px;color:var(--tx)">🔥 '+N(streak)+'</b><div class="hint" style="margin:0;font-size:12px">لسه مالعبتش النهارده</div></div>';
}
function home(){
  var st=store.get('stats',{rounds:0,best:0,correct:0,total:0});
  var daily=store.get('daily',{streak:0,last:''});
  var streak=daily.streak||0;
  var wkly=store.get('weekly',{week:'',score:0});
  var wScore=(wkly.week===weekStr()&&wkly.officialDone)?wkly.score:0;
  app.innerHTML=
  '<div class="scr center">'+
    '<button class="iconbtn" id="muteBtn">'+(muted?'🔇':'🔊')+'</button>'+
    '<button class="iconbtn" id="themeBtn" style="left:58px">'+(light?'🌙':'☀️')+'</button>'+
    '<button class="iconbtn" id="numBtn" style="left:106px" title="شكل الأرقام" aria-label="شكل الأرقام"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 4v16M16 4v16M4 9h16M4 15h16"/></svg><span class="numstate">'+(arnum?'١٢٣':'123')+'</span></button>'+
    '<div class="topspace"></div>'+
    '<div class="logo">🏆</div>'+
    '<h1 class="title">تحدي المعلومات</h1>'+
    '<p class="sub">'+N((window.QCOUNT&&window.QCOUNT['الكل'])||window.QB.q.length)+' سؤال • تحدٍ يومي • نافس أصدقاءك برابط</p>'+
    streakChip(daily,streak)+
    qotdHtml()+
    '<button class="btn startnow" id="startNow">ابدأ تحدي سريع</button>'+
    '<div style="height:4px"></div>'+
    (st.rounds>0?
    '<div class="stats">'+
      '<div class="stat"><b>'+st.best+'</b><small>أفضل نتيجة</small></div>'+
      '<div class="stat"><b>'+st.rounds+'</b><small>جولة لعبتها</small></div>'+
      '<div class="stat"><b>'+N(st.total?Math.round(st.correct/st.total*100):0)+'٪</b><small>نسبة الإصابة</small></div>'+
    '</div>'
    :'<p class="firstrun">جاوب سؤال اليوم واكسب نقاط، وحافظ على سلسلتك</p>')+
    xpCardHtml(store.get('xp',0),0,'hxpfill',{tag:'button',id:'xpBtn'})+
    tasksHtml()+
    '<div class="modes">'+
      '<button class="mode" data-m="quick"><b>⚡</b><h3>تحدي سريع</h3><p>أسئلة بفئة وعدد تختارهما والوقت يجري</p></button>'+
      '<button class="mode" data-m="daily"><b>📅</b><h3>التحدي اليومي</h3><p>نفس الأسئلة للجميع اليوم'+(streak?' • سلسلتك: '+streak+' 🔥':'')+'</p>'+(streak?'<span class="flame">🔥 '+streak+'</span>':'')+'</button>'+
      '<button class="mode" data-m="weekly"><b>🌍</b><h3>تحدي الأسبوع</h3><p>25 سؤال متوسط وصعب • محاولة رسمية واحدة'+(wScore?' • نتيجتك: '+wScore+' 🏅':'')+'</p></button>'+
      '<button class="mode" data-m="marathon"><b>🏃</b><h3>الماراثون</h3><p>أسئلة لا تنتهي... عندك 3 قلوب فقط</p></button>'+
      '<button class="mode" data-m="blitz"><b>⚡</b><h3>بليتز ٦٠ ثانية</h3><p>دقيقة واحدة: جاوب على أكبر عدد ممكن</p></button>'+
      '<button class="mode" data-m="tourney"><b>🏆</b><h3>البطولة</h3><p>3 جولات من فئات مختلفة والنقاط تتجمع</p></button>'+
      '<button class="mode" data-m="friends"><b>📩</b><h3>تحدي الأصدقاء</h3><p>العب جولة وابعت رابطها لمن تتحداه</p></button>'+
      '<button class="mode" data-m="pvp"><b>👥</b><h3>لاعبان على الجهاز</h3><p>5 أسئلة ليك و5 لصاحبك على نفس الموبايل</p></button>'+
      '<button class="mode" data-m="zen"><b>🧘</b><h3>تدريب هادئ</h3><p>نفس التحدي السريع بس من غير عداد وقت</p></button>'+
      '<button class="mode" data-m="expert"><b>😈</b><h3>تحدي الخبراء</h3><p>15 سؤال صعب بس • نقاط ونص • مفيش مساعدات</p></button>'+
    '</div>'+
    '<button class="btn ghost" id="lbBtn">👑 لوحة المتصدرين</button>'+
    '<button class="btn ghost" id="statsBtn" style="margin-top:10px">📊 إحصائياتي في كل فئة</button>'+
    '<button class="btn ghost" id="archBtn" style="margin-top:10px">🗓️ أرشيف التحدي اليومي</button>'+
    '<button class="btn ghost" id="warchBtn" style="margin-top:10px">🌍 أرشيف الأسبوعي</button>'+
    '<button class="btn ghost" id="badgeBtn" style="margin-top:10px">🏅 أوسمتي</button>'+
    '<button class="btn ghost" id="meBtn" style="margin-top:10px">😀 شخصيتك: '+esc(store.get('avatar','🧑'))+' '+esc(store.get('name','زائر'))+'</button>'+
    (store.get('wrongs',[]).length?'<button class="btn ghost" id="wrongBtn" style="margin-top:10px">راجع أخطاءك ('+store.get('wrongs',[]).length+')</button>':'')+
    '<button class="btn ghost" id="shareAppBtn" style="margin-top:10px">📣 شارك اللعبة مع أصحابك</button>'+
    '<button class="btn ghost install" id="installBtn" style="margin-top:10px">📲 ثبّت اللعبة على هاتفك</button>'+
    '<p class="hint" style="margin-top:14px">كل إجابة صحيحة = 100 نقطة + بونص السرعة + بونص السلسلة.<br>العب التحدي اليومي كل يوم عشان سلسلتك ما تتقطعش 🔥</p>'+
    '<p class="foot">تحدي المعلومات • تعمل بدون إنترنت بعد أول تحميل</p>'+
  '</div>';
  var hxp=document.getElementById('hxpfill');
  if(hxp){var hp=xpInfo(store.get('xp',0)).pct;hxp.style.width='0%';requestAnimationFrame(function(){hxp.style.width=hp+'%'})}
  document.querySelectorAll('.mode').forEach(function(b){
    b.onclick=function(){SFX.click();
      var m=b.dataset.m;
      if(m==='quick')pickCat('quick');
      else if(m==='daily')startDaily();
      else if(m==='weekly')startWeekly();
      else if(m==='marathon')startGame({mode:'marathon',cat:'الكل'});
      else if(m==='blitz')startGame({mode:'blitz',cat:'الكل'});
      else if(m==='tourney')startTourney();
      else if(m==='friends')pickCat('friends');
      else if(m==='pvp')startPvp();
      else if(m==='zen')pickCat('zen');
      else if(m==='expert')startGame({mode:'expert',cat:'الكل',n:15,dif:3});
    };
  });
  bindQotd();
  document.getElementById('startNow').onclick=function(){SFX.click();pickCat('quick')};
  document.getElementById('lbBtn').onclick=function(){SFX.click();leaderboard()};
  document.getElementById('statsBtn').onclick=function(){SFX.click();statsScreen()};
  document.getElementById('archBtn').onclick=function(){SFX.click();dailyArchive()};
  document.getElementById('warchBtn').onclick=function(){SFX.click();weeklyArchive()};
  document.getElementById('badgeBtn').onclick=function(){SFX.click();badgesScreen()};
  document.getElementById('meBtn').onclick=function(){SFX.click();meScreen()};
  var xb=document.getElementById('xpBtn');if(xb)xb.onclick=function(){SFX.click();levelsScreen()};
  var wb=document.getElementById('wrongBtn');if(wb)wb.onclick=function(){SFX.click();startReview()};
  checkBadges();
  var tsAll=dailyTasks().every(function(t){return t.ok});
  var td=store.get('tasksDone',{date:''});
  if(tsAll&&td.date!==todayStr()){
    store.set('tasksDone',{date:todayStr()});
    setTimeout(function(){confetti(50);toast('🎉 خلّصت كل مهام النهارده! بطل')},400);
  }
  document.getElementById('shareAppBtn').onclick=function(){
    SFX.click();
    var txt='🏆 تحدي المعلومات: '+N(window.QB.q.length)+' سؤال في '+Object.keys(CATS_META).length+' فئة + تحدي يومي + ماراثون. العب وتحداني! '+location.origin+location.pathname;
    if(navigator.share){navigator.share({title:'تحدي المعلومات',text:txt,url:location.origin+location.pathname}).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){toast('✅ اتنسخ! ابعته لأصحابك')})}
  };
  document.getElementById('muteBtn').onclick=function(){muted=!muted;store.set('mute',muted);home()};
  document.getElementById('themeBtn').onclick=function(){light=!light;store.set('light',light);document.documentElement.classList.toggle('light',light);this.textContent=light?'🌙':'☀️'};
  document.getElementById('numBtn').onclick=function(){SFX.click();arnum=!arnum;store.set('arnum',arnum);home();toast(arnum?'الأرقام دلوقتي بالصيغة العربية ٠١٢٣':'الأرقام دلوقتي بالصيغة الإنجليزية 123')};
  var wg=document.getElementById('welcGo');if(wg)wg.onclick=function(){SFX.click();store.set('welcomed',true);home()};
  var ib=document.getElementById('installBtn');
  if(window.__deferredInstall){ib.style.display='block';ib.onclick=function(){window.__deferredInstall.prompt();window.__deferredInstall=null;ib.style.display='none'}}
}

/* ===== مستويات الإتقان ===== */
var MASTERY=[
 {at:0,e:'🌱',n:'مبتدئ'},
 {at:25,e:'⚔️',n:'متمرس'},
 {at:75,e:'🎯',n:'محترف'},
 {at:150,e:'👑',n:'خبير'},
 {at:300,e:'🏆',n:'أسطورة'}
];
function mastery(correct){
 var i=0;
 for(var k=0;k<MASTERY.length;k++){if(correct>=MASTERY[k].at)i=k}
 var cur=MASTERY[i],nxt=MASTERY[i+1]||null;
 var pct=nxt?Math.round((correct-cur.at)/(nxt.at-cur.at)*100):100;
 return {i:i,e:cur.e,n:cur.n,next:nxt,pct:Math.max(0,Math.min(100,pct)),correct:correct};
}

/* ===== اختيار الفئة ===== */
function pickCat(flow){
  window.__qcount=window.__qcount||10;
  var cats=['الكل'].concat(E.ALLCATS).concat(['رياضيات']);
  var cs=store.get('catStats',{});
  var h='<div class="scr"><div class="topbar"><button class="back" id="bk">→ رجوع</button><div class="h">'+(flow==='friends'?'اختر فئة التحدي اللي هتبعتها':'اختر الفئة')+'</div></div><div class="cats">';
  cats.forEach(function(c){
    var meta=CATS_META[c]||{e:'❓',d:''};
    var isMath=(c==='رياضيات');
    var n=isMath?'':((window.QCOUNT&&window.QCOUNT[c])?window.QCOUNT[c]:(c==='الكل'?QB.q.length:QB.q.filter(function(x){return x.c===c}).length));
    var bcv=store.get('bestCat',{})[c];
    if(bcv)n+=' • أفضل: '+bcv;
    var mhtml='';
    if(c!=='الكل'&&cs[c]&&cs[c].c>0){
      var m=mastery(cs[c].c);
      var mtxt=m.next?(N(m.correct)+'/'+N(m.next.at)):'';
      mhtml='<div class="mrow"><span class="mchip'+(mtxt?'':' nocount')+'">'+m.e+' <span class="mlvl">'+m.n+'</span>'+(mtxt?' '+mtxt:'')+'</span><div class="mbar"><div style="width:'+m.pct+'%"></div></div></div>';
    }
    h+='<button class="cat" data-c="'+esc(c)+'"><b>'+meta.e+'</b><div class="ctxt"><span>'+esc(c)+'</span><small>'+(isMath?'أسئلة تتولّد':n+' سؤال')+'</small></div>'+mhtml+'</button>';
  });
  h+='</div><div class="card" style="display:flex;align-items:center;gap:8px"><b style="font-size:14px">عدد الأسئلة:</b><div id="cntChips" style="display:flex;gap:6px"></div></div>'+
  '<div class="card" style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><b style="font-size:14px">المستوى:</b><div id="difChips" style="display:flex;gap:6px"></div><small class="hint" style="margin:0">لو الفئة فيها أسئلة قليلة بالمستوى ده، الجولة هتبقى أقصر</small></div></div>';
  app.innerHTML=h;
  var counts=[10,15,20];
  var cntBox=document.getElementById('cntChips');
  counts.forEach(function(n){
    var c=el('<button class="pill" style="cursor:pointer;border:1px solid var(--line)">'+n+'</button>');
    if(n===window.__qcount)c.style.cssText+=';background:var(--gold);color:#2a1500;border-color:var(--gold)';
    c.onclick=function(){window.__qcount=n;pickCat(flow)};
    cntBox.appendChild(c);
  });
  window.__qdif=window.__qdif||0;
  var difBox=document.getElementById('difChips');
  [['مختلط',0],['سهل',1],['متوسط',2],['صعب',3]].forEach(function(pair){
    var c=el('<button class="pill" style="cursor:pointer;border:1px solid var(--line)">'+pair[0]+'</button>');
    if(pair[1]===window.__qdif)c.style.cssText+=';background:var(--gold);color:#2a1500;border-color:var(--gold)';
    c.onclick=function(){window.__qdif=pair[1];pickCat(flow)};
    difBox.appendChild(c);
  });
  document.getElementById('bk').onclick=home;
  document.querySelectorAll('.cat').forEach(function(b){
    b.onclick=function(){SFX.click();startGame({mode:flow==='friends'?'friends':flow==='zen'?'zen':'quick',cat:b.dataset.c,n:window.__qcount,dif:window.__qdif})};
  });
}

/* ===== وضع اللاعبين على نفس الجهاز ===== */
function startPvp(){
  var seed=Date.now();
  var qs=E.pickQuestions('الكل',10,seed);
  G={mode:'pvp1',cat:'الكل',qs:qs.slice(0,5),i:0,score:0,streak:0,correct:0,wrong:0,lives:3,answers:[],seed:seed,ch:null,fifty:false,deadline:null,p2qs:qs.slice(5)};
  nextQ();
}
function pvpHandoff(g){
  var p1={score:g.score,correct:g.correct};
  var p2qs=g.p2qs,seed=g.seed+7;
  app.innerHTML='<div class="scr center"><div class="grade">🔄</div>'+
  '<h2 class="title" style="font-size:26px">سلّم الموبايل للاعب التاني!</h2>'+
  '<p class="hint">اللاعب الأول خلّص: <b style="color:var(--gold)">'+p1.score+'</b> نقطة ('+p1.correct+'/5 صح)<br>دلوقتي دور اللاعب التاني — 5 أسئلة جديدة.</p>'+
  '<div style="height:16px"></div><button class="btn" id="p2go">🙋 أنا اللاعب التاني — يلا!</button></div>';
  document.getElementById('p2go').onclick=function(){SFX.click();
    G={mode:'pvp2',cat:'الكل',qs:p2qs,i:0,score:0,streak:0,correct:0,wrong:0,lives:3,answers:[],seed:seed,ch:null,fifty:false,deadline:null,p1:p1};
    nextQ();
  };
}
function pvpResult(g){
  var p1=g.p1,p2={score:g.score,correct:g.correct};
  var win=p1.score===p2.score?0:(p1.score>p2.score?1:2);
  confetti(win?70:30);if(win)SFX.win();
  app.innerHTML='<div class="scr center"><div class="grade">'+(win===0?'🤝':'🏆')+'</div>'+
  '<h2 class="title" style="font-size:28px">'+(win===0?'تعادل!':'اللاعب '+win+' هو الكسبان!')+'</h2>'+
  '<div class="vs">'+
   '<div class="p'+(win===1?' win':'')+'"><div class="av">🧑</div><div class="nm">اللاعب 1</div><div class="sc" id="pv1sc">0</div><small style="color:var(--mut)">'+p1.correct+'/5 صح</small></div>'+
   '<div class="x">VS</div>'+
   '<div class="p'+(win===2?' win':'')+'"><div class="av">🦸</div><div class="nm">اللاعب 2</div><div class="sc" id="pv2sc">0</div><small style="color:var(--mut)">'+p2.correct+'/5 صح</small></div>'+
  '</div>'+
  (win===0?'':'<div class="hint" style="text-align:center">الفرق: '+Math.abs(p1.score-p2.score)+' نقطة</div>')+
  '<div style="height:16px"></div>'+
  '<button class="btn" id="pvAgain">🔁 جولة تانية</button><div style="height:9px"></div>'+
  '<button class="btn ghost" id="pvHome">الرئيسية</button></div>';
  countUp(document.getElementById('pv1sc'),p1.score);
  countUp(document.getElementById('pv2sc'),p2.score);
  document.getElementById('pvAgain').onclick=function(){SFX.click();startPvp()};
  document.getElementById('pvHome').onclick=home;
}

/* ===== محرك الجولة ===== */
var G=null;
function startTourney(){
  var cats=E.shuffle(E.ALLCATS.slice(),E.mulberry32(Date.now()));
  var T={round:1,totalRounds:3,cats:cats,score:0,correct:0,total:0,allAnswers:[]};
  tourneyRound(T);
}
function tourneyRound(T){
  var cat=T.cats[(T.round-1)%T.cats.length];
  var seed=Date.now()+T.round*31;
  var qs=E.pickQuestions(cat,7,seed);
  G={mode:'tourney',cat:cat,qs:qs,i:0,score:0,streak:0,correct:0,wrong:0,lives:3,answers:[],seed:seed,ch:null,fifty:true,deadline:null,T:T};
  nextQ();
}
function tourneyBetween(g){
  var T=g.T;
  T.score+=g.score;T.correct+=g.correct;T.total+=g.qs.length;T.allAnswers=T.allAnswers.concat(g.answers);
  if(T.round>=T.totalRounds){
    /* نهاية البطولة: اعرض النتيجة الإجمالية */
    G={mode:'tourneyFinal',cat:'الكل',qs:[],i:0,score:T.score,streak:0,correct:T.correct,wrong:T.total-T.correct,lives:3,answers:T.allAnswers,seed:0,ch:null,fifty:false,deadline:null,T:null};
    G.qs=new Array(T.total); /* لحساب total في finish */
    finish();
    return;
  }
  var h='<div class="scr center">'+
    '<div class="grade">🏆</div>'+
    '<h2 class="title" style="font-size:28px">الجولة '+T.round+' خلصت!</h2>'+
    '<p class="hint">نقاط الجولة: <b style="color:var(--gold)">'+g.score+'</b> • المجموع حتى الآن: <b style="color:var(--gold)">'+T.score+'</b></p>'+
    '<p class="hint">الجولة الجاية: '+esc(T.cats[T.round%T.cats.length])+'</p>'+
    '<div style="height:18px"></div>'+
    '<button class="btn" id="nextR">▶️ ابدأ الجولة '+(T.round+1)+' من '+T.totalRounds+'</button>'+
  '</div>';
  app.innerHTML=h;
  T.round++;
  document.getElementById('nextR').onclick=function(){SFX.click();tourneyRound(T)};
}
function startGame(opt){
  var seed=opt.seed!=null?opt.seed:Date.now();
  var qs;
  if(opt.qs)qs=opt.qs;
  else if(opt.mode==='daily')qs=E.pickDaily(todayStr(),10);
  else if(opt.mode==='weekly')qs=E.pickWeekly(weekStr(),25);
  else qs=E.pickQuestions(opt.cat,opt.mode==='marathon'?30:opt.mode==='blitz'?60:(opt.n||10),seed);
  if(opt.dif>0&&!opt.qs&&opt.cat!=='رياضيات'&&(opt.mode==='quick'||opt.mode==='zen'||opt.mode==='friends'||opt.mode==='expert')){
    var difPool=(opt.cat&&opt.cat!=='الكل')?QB.q.filter(function(x){return x.c===opt.cat&&x.l===opt.dif}):QB.q.filter(function(x){return x.l===opt.dif});
    if(difPool.length>=5)qs=E.shuffle(difPool.slice(),E.mulberry32((typeof seed==='string'?E.hashStr(seed):seed)+opt.dif*991)).slice(0,Math.min(qs.length,difPool.length));
    else toast('مفيش أسئلة كفاية بالمستوى ده في الفئة دي، هتلعب مختلط 😅');
  }
  G={swapLeft:(opt.mode==='quick'||opt.mode==='zen'||opt.mode==='marathon')?1:0,mode:opt.mode,cat:opt.cat||'الكل',qs:qs,i:0,score:0,streak:0,correct:0,wrong:0,lives:3,answers:[],seed:seed,ch:opt.ch||null,fifty:(opt.mode==='quick'||opt.mode==='marathon'||opt.mode==='archive'||opt.mode==='review'||opt.mode==='zen'),deadline:opt.mode==='blitz'?Date.now()+60000:null};
  nextQ();
}

function fmtDay(ds){
  var dt=new Date(ds+'T12:00:00');
  var wd=['الأحد','الاثنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'][dt.getDay()];
  return wd+' '+dt.getDate()+'/'+(dt.getMonth()+1);
}
function dailyArchive(){
  var d=store.get('daily',{streak:0,last:'',hist:{}});
  var hist=d.hist||{};
  var rows='';
  for(var k=0;k<7;k++){
    var dt=new Date();dt.setDate(dt.getDate()-k);
    var ds=dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');
    var played=hist[ds]!=null;
    var isToday=(ds===todayStr());
    rows+='<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div><b>'+(isToday?'اليوم':k===1?'أمس':fmtDay(ds))+'</b><br><small style="color:var(--mut)">'+(played?'✅ '+hist[ds]+' نقطة':(isToday?'لم تلعب بعد':'فائت'))+'</small></div>'+
      '<button class="btn '+(played?'ghost':'vio')+'" data-d="'+ds+'" style="width:auto;padding:8px 16px;font-size:13px;margin:0">'+(isToday&&!played?'العب الرسمي':'تمرين')+'</button></div>';
  }
  app.innerHTML='<div class="scr"><div class="topbar"><button class="back" id="bk">→ رجوع</button><div class="h">🗓️ أرشيف التحدي اليومي</div></div>'+rows+'<p class="hint">التمرين على الأيام السابقة لا يؤثر على سلسلتك الرسمية 🔥</p></div>';
  document.getElementById('bk').onclick=home;
  document.querySelectorAll('[data-d]').forEach(function(b){
    b.onclick=function(){
      SFX.click();
      var ds=b.dataset.d;
      var dd=store.get('daily',{});
      if(ds===todayStr()&&!(dd.last===todayStr()&&dd.officialDone)){startDaily();return}
      startGame({mode:'archive',cat:'الكل',qs:E.pickDaily(ds,10),seed:E.hashStr('arch'+ds)});
    };
  });
}
function weeklyArchive(){
  var w=store.get('weekly',{week:'',score:0});
  var names=['هذا الأسبوع','الأسبوع اللي فات','قبل أسبوعين','قبل 3 أسابيع'];
  var rows='';
  for(var k=0;k<4;k++){
    var dt=new Date();dt.setDate(dt.getDate()-k*7);
    var ws=weekStrOf(dt);
    var isCur=(k===0);
    var played=isCur&&w.week===ws&&w.officialDone;
    rows+='<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:8px"><div><b>'+names[k]+'</b><br><small style="color:var(--mut)">'+(played?'✅ '+w.score+' نقطة (رسمي)':(isCur?'25 سؤال • محاولة رسمية واحدة':'تمرين حر • 25 سؤال'))+'</small></div>'+
      '<button class="btn '+(played?'ghost':'vio')+'" data-w="'+ws+'" data-cur="'+(isCur?1:0)+'" style="width:auto;padding:8px 16px;font-size:13px;margin:0">'+(isCur&&!played?'العب الرسمي':'تمرين')+'</button></div>';
  }
  app.innerHTML='<div class="scr"><div class="topbar"><button class="back" id="bk">→ رجوع</button><div class="h">🌍 أرشيف التحدي الأسبوعي</div></div>'+rows+'<p class="hint">التمرين على الأسابيع السابقة لا يؤثر على نتيجتك الرسمية 🏅</p></div>';
  document.getElementById('bk').onclick=home;
  document.querySelectorAll('[data-w]').forEach(function(b){
    b.onclick=function(){
      SFX.click();
      var ws=b.dataset.w;
      var ww=store.get('weekly',{});
      if(b.dataset.cur==='1'&&!(ww.week===ws&&ww.officialDone)){startWeekly();return}
      startGame({mode:'archive',cat:'الكل',qs:E.pickWeekly(ws,25),seed:E.hashStr('warch-'+ws)});
    };
  });
}
function startWeekly(){
  var w=store.get('weekly',{week:'',score:0});
  if(w.week===weekStr()&&w.officialDone){
    app.innerHTML='<div class="scr center"><div class="grade">🏅</div><h2>لعبت تحدي الأسبوع ده!</h2><p class="hint">نتيجتك الرسمية: <b style="color:var(--gold)">'+w.score+'</b> نقطة<br>تحدي جديد ينزل بداية الأسبوع الجاي.</p>'+
    '<button class="btn" id="chw">📩 تحدّي صديقك بالنتيجة دي</button><div style="height:10px"></div>'+
    '<button class="btn vio" id="trw">العب تمرين حر</button><div style="height:10px"></div><button class="btn ghost" id="hmw">الرئيسية</button></div>';
    document.getElementById('chw').onclick=function(){shareChallenge(w.score,'quick')};
    document.getElementById('trw').onclick=function(){startGame({mode:'quick',cat:'الكل'})};
    document.getElementById('hmw').onclick=home;
    return;
  }
  startGame({mode:'weekly'});
}
function startDaily(){
  var d=store.get('daily',{streak:0,last:''});
  if(d.last===todayStr()&&d.officialDone){
    app.innerHTML='<div class="scr center"><div class="grade">✅</div><h2>لعبت تحدي النهارده!</h2><p class="hint">نتيجتك الرسمية: <b style="color:var(--gold)">'+d.score+'</b> نقطة • سلسلتك: '+d.streak+' 🔥<br>تقدر تتمرن بحرية لحد بكرة، أو تحدّي صاحبك بنتيجتك.</p>'+
    '<button class="btn" id="ch">📩 تحدّي صديقك بالنتيجة دي</button><div style="height:10px"></div>'+
    '<button class="btn vio" id="tr">العب تمرين حر</button><div style="height:10px"></div>'+
    '<button class="btn ghost" id="arch">🗓️ أرشيف الأسبوع</button><div style="height:10px"></div><button class="btn ghost" id="hm">الرئيسية</button></div>';
    document.getElementById('ch').onclick=function(){shareChallenge(d.score,'daily')};
    document.getElementById('tr').onclick=function(){startGame({mode:'quick',cat:'الكل'})};
    document.getElementById('arch').onclick=dailyArchive;
    document.getElementById('hm').onclick=home;
    return;
  }
  startGame({mode:'daily'});
}

function nextQ(){
  if(!G)return;
  if(G.mode!=='marathon'&&G.i>=G.qs.length)return finish();
  if(G.mode==='marathon'){
    if(G.lives<=0)return finish();
    if(G.i>=G.qs.length){var more=E.pickQuestions('الكل',20,G.seed+G.i);G.qs=G.qs.concat(more)}
  }
  renderQ();
}

function renderQ(){
  var item=G.qs[G.i];
  var total=(G.mode==='marathon'||G.mode==='blitz')?'∞':G.qs.length;
  var TIME=G.mode==='blitz'?Math.max(0,(G.deadline-Date.now())/1000):15;
  var dots='';
  if(G.mode==='blitz'){
    dots='<span class="pill lives">✅ '+G.correct+'</span>';
  }else if(G.mode!=='marathon'){
    for(var i=0;i<G.qs.length;i++){
      var cls=i<G.i?(G.answers[i]&&G.answers[i].ok?'done':'bad'):(i===G.i?'cur':'');
      dots+='<i class="'+cls+'"></i>';
    }
  }else{
    dots='<span class="pill lives">'+'❤️'.repeat(G.lives)+'🖤'.repeat(3-G.lives)+'</span>';
  }
  var meta=CATS_META[item.c]||{e:'❓'};
  app.innerHTML=
  '<div class="scr qwrap">'+
    '<div class="topbar"><button class="back" id="quit">✕</button>'+
    '<div class="h">'+(G.mode==='daily'?'📅 التحدي اليومي':G.mode==='marathon'?'🏃 الماراثون':G.mode==='blitz'?'⚡ بليتز':G.mode==='tourney'?'🏆 جولة '+G.T.round+'/3 • '+esc(item.c):G.mode==='archive'?'🗓️ تمرين تحدي سابق':G.mode==='weekly'?'🌍 تحدي الأسبوع':G.mode==='pvp1'?'👥 اللاعب 1':G.mode==='pvp2'?'👥 اللاعب 2':G.mode==='zen'?'🧘 تدريب هادئ • بدون وقت':G.mode==='expert'?'😈 تحدي الخبراء':meta.e+' '+esc(item.c))+'</div>'+
    (G.streak>=2?'<span class="pill" style="color:#fb5f7a;border-color:#fb5f7a66">🔥 '+G.streak+'</span>':'')+
    '<span class="pill gold">⭐ '+G.score+'</span></div>'+
    '<div class="qmeta"><div class="dots'+(G.qs.length>12?' many':'')+'">'+dots+'</div>'+
    '<span class="pill" style="font-size:11px">'+(item.l===1?'سهل':item.l===2?'متوسط':'صعب')+'</span>'+
    ((G.swapLeft>0)?'<button class="pill" id="swapq" style="font-size:11px;cursor:pointer;border:1px solid var(--cyan);color:var(--cyan);background:transparent">🔄 بدّل السؤال</button>':'')+
    (G.fifty?'<button class="pill" id="fifty" style="font-size:11px;cursor:pointer;border:1px solid var(--gold);color:var(--gold);background:transparent">🪄 ٥٠/٥٠</button>':'')+
    '<div class="timer" id="tmr"><svg width="56" height="56"><circle cx="28" cy="28" r="24" stroke="#ffffff1f" stroke-width="5" fill="none"/><circle id="ring" cx="28" cy="28" r="24" stroke="#ffc93c" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="150.8" stroke-dashoffset="0"/></svg><div class="t" id="tnum">'+N(Math.ceil(TIME))+'</div></div></div>'+
    '<div class="card"><div class="qtext">'+esc(item.q)+'</div>'+
    '<div id="answers"></div></div>'+
  '</div>';
  document.getElementById('quit').onclick=function(){G=null;home()};
  var order=E.shuffle([0,1,2,3],E.mulberry32(G.seed+G.i*7+3));
  var opts=[item.a].concat(item.w);
  var box=document.getElementById('answers');
  var answered=false;
  order.forEach(function(idx){
    var b=el('<button class="ans">'+esc(opts[idx])+'</button>');
    b.onclick=function(){answer(idx===0,b)};
    box.appendChild(b);
  });
  var swapBtn=document.getElementById('swapq');
  if(swapBtn){swapBtn.onclick=function(){
    if(answered||!(G.swapLeft>0))return;
    var used={};G.qs.forEach(function(x){used[x.id]=1});
    var pool=QB.q.filter(function(x){return !used[x.id]&&(G.cat==='الكل'||x.c===item.c)&&x.l===item.l});
    if(!pool.length){toast('مفيش سؤال بديل متاح');return}
    var nq=pool[Math.floor(Math.random()*pool.length)];
    G.qs[G.i]=nq;G.swapLeft=0;SFX.click();lock();renderQ();
  }}
  var fiftyBtn=document.getElementById('fifty');
  if(fiftyBtn){fiftyBtn.onclick=function(){
    if(answered||!G.fifty)return;G.fifty=false;SFX.click();
    var wrongs=Array.prototype.filter.call(box.children,function(b,j){return order[j]!==0});
    E.shuffle(wrongs,E.mulberry32(G.seed+G.i*13+5)).slice(0,2).forEach(function(b){b.disabled=true;b.classList.add('dim')});
    fiftyBtn.remove();
  }}
  var myG=G;
  var left=TIME,t0=Date.now();
  var ring=document.getElementById('ring'),tnum=document.getElementById('tnum'),tmr=document.getElementById('tmr');
  if(G.mode==='zen')tmr.style.display='none';
  var iv=G.mode==='zen'?null:setInterval(function(){
    if(G!==myG){clearInterval(iv);return}
    left=TIME-(Date.now()-t0)/1000;
    if(left<=0){clearInterval(iv);if(G.mode==='blitz'){finish();return}if(!answered)timeout();return}
    var frac=left/(G.mode==='blitz'?60:TIME);
    ring.setAttribute('stroke-dashoffset',String(150.8*(1-frac)));
    ring.setAttribute('stroke',frac<0.33?'#fb5f7a':'#ffc93c');
    var s=Math.ceil(left);
    if(s!==renderQ._lastS){renderQ._lastS=s;tnum.textContent=N(s);if(s<=5)SFX.tick()}
    if(s<=5)tmr.classList.add('low');
  },100);
  function lock(){answered=true;clearInterval(iv)}
  function paint(chosenBtn,ok){
    var btns=box.querySelectorAll('.ans');
    btns.forEach(function(b,j){
      b.disabled=true;
      if(order[j]===0)b.classList.add('correct');
      else if(b===chosenBtn)b.classList.add('wrong');
      else b.classList.add('dim');
    });
  }
  function score(ok){
    if(!ok){G.streak=0;G.wrong++;return 0}
    G.streak++;G.correct++;if(G.streak>(G.maxStreak||0))G.maxStreak=G.streak;
    var tb=Math.round(left/TIME*100);
    var sb=Math.min(G.streak,10)*5;
    var pts=100+tb+sb;
    if(G.mode==='expert')pts=Math.round(pts*1.5);
    var MS={3:['🔥 سلسلة ٣!',25],5:['⚡ سلسلة ٥! مكافأة',50],7:['🚀 سلسلة ٧! مكافأة',75],10:['👑 سلسلة ١٠! أسطوري',100]};
    var ms=MS[G.streak];
    if(ms){
      var bonusOk=['quick','marathon','blitz','tourney','expert','zen'].indexOf(G.mode)>-1;
      if(bonusOk)pts+=ms[1];
      var bn=el('<div class="combo">'+ms[0]+(bonusOk?' +'+N(ms[1]):'')+'</div>');document.querySelector('.qwrap').appendChild(bn);
      setTimeout(function(){bn.remove()},1500);
    }
    G.score+=pts;
    var sf=el('<div class="scorefloat">+'+pts+'</div>');document.querySelector('.qwrap').appendChild(sf);
    return pts;
  }
  function answer(isOk,btn){
    if(answered)return;lock();
    var pts=score(isOk);
    G.answers.push({q:item.q,c:item.c,id:item.id,ok:isOk,pick:isOk?item.a:opts[order[Array.prototype.indexOf.call(box.children,btn)]],a:item.a,pts:pts});
    paint(btn,isOk);
    if(isOk){SFX.okRising(G.streak);vibrate(15)}else{SFX.bad();vibrate(120);if(G.mode==='marathon')G.lives--}
    setTimeout(function(){G.i++;nextQ()},950);
  }
  function timeout(){
    lock();
    G.streak=0;G.wrong++;
    G.answers.push({q:item.q,c:item.c,id:item.id,ok:false,pick:'انتهى الوقت ⏰',a:item.a,pts:0});
    paint(null,false);SFX.bad();vibrate(150);
    if(G.mode==='marathon')G.lives--;
    setTimeout(function(){G.i++;nextQ()},1100);
  }
}

/* ===== النتيجة ===== */
function gradeFor(ratio){
  if(ratio>=0.9)return{g:'🏆',m:'أسطوري! أنت موسوعة تمشي على رجلين'};
  if(ratio>=0.7)return{g:'🌟',m:'ممتاز! معلوماتك قوية جدا'};
  if(ratio>=0.5)return{g:'👏',m:'كويس! لسه في أحسن من كده'};
  if(ratio>=0.3)return{g:'💪',m:'مش بطال... جرب تاني وهتتحسن'};
  return{g:'📖',m:'البداية صعبة، العب أكتر وهتتعلم'};
}
/* هدف بكرة: رقم شخصي بيتحقق منه — أو مفيش حاجة خالص لو اللاعب جديد */
function goalCard(txt){
  return '<div class="goal"><div class="goall">🎯 هدف بكرة</div><div class="goalt">'+txt+'</div></div>';
}
function goalHtml(g){
  try{
    var st=store.get('stats',{rounds:0,best:0,correct:0,total:0});
    var cs=store.get('catStats',{});
    /* (١) وسام قريب: قناص الدقة — دقة ٩٠٪ بعد ٥٠ إجابة */
    if(st.total>0&&st.total<50&&st.correct/st.total>=0.8){
      var rem=50-st.total;
      if(rem<=10)return goalCard('فاضل '+N(rem)+' إجابة والوسام بتاعك — محتاج دقة '+N(90)+'٪ في '+N(50)+' إجابة');
    }
    /* (٢) أضعف فئة اتلعبت كفاية: رقم حقيقي يقدر يعديه */
    var weak=null;
    for(var c in cs){var v=cs[c];if(v&&v.t>=10){var p=v.c/v.t;if(!weak||p<weak.p)weak={c:c,p:p,k:v.c,t:v.t}}}
    if(weak&&weak.p<0.9)return goalCard('دقتك في '+esc(weak.c)+' '+N(weak.k)+' من '+N(weak.t)+' — تقدر تعديها بكرة؟');
    /* (٣) رقم قياسي في فئة */
    var bc=store.get('bestCat',{}),bk=null,bv=0;
    for(var k in bc){if(bc.hasOwnProperty(k)&&bc[k]>bv){bv=bc[k];bk=k}}
    if(bk&&bv>0)return goalCard('أفضل نتيجة ليك في '+esc(bk)+' '+N(bv)+' — تقدر تكسرها؟');
    return '';
  }catch(e){return ''}
}
function finish(){
  var g=G;G=null;
  if(g.mode==='tourney'){tourneyBetween(g);return}
  var total=(g.mode==='marathon'||g.mode==='blitz')?g.correct+g.wrong:g.qs.length;
  var ratio=total?g.correct/total:0;
  var gr=gradeFor(ratio);
  var stars=ratio>=0.9?3:(ratio>=0.6?2:(ratio>=0.3?1:0));
  /* إحصائيات */
  var st=store.get('stats',{rounds:0,best:0,correct:0,total:0});
  st.rounds++;st.correct+=g.correct;st.total+=total;
  st.maxStreak=Math.max(st.maxStreak||0,g.maxStreak||0);
  var isBest=g.score>st.best;if(isBest)st.best=g.score;
  store.set('stats',st);
  var hist=store.get('hist',[]);
  hist.push({s:g.score,c:g.correct,t:total,m:g.mode,d:Date.now()});
  if(hist.length>20)hist=hist.slice(-20);
  store.set('hist',hist);
  /* الخبرة والمستويات */
  var xpBefore=store.get('xp',0);
  var xpGain=Math.max(0,Math.round(g.score/10));
  if(g.mode==='review'||g.mode==='archive'||g.mode==='pvp1'||g.mode==='pvp2')xpGain=Math.round(xpGain*0.5);
  var xpAfter=xpBefore+xpGain;
  store.set('xp',xpAfter);
  var xpLvlUp=xpInfo(xpAfter).lvl>xpInfo(xpBefore).lvl;
  var xpNow=xpInfo(xpAfter);
  var fl=store.get('flags',{});
  if(g.answers.length>=10&&g.correct===g.answers.length)fl.perfect=true;
  if(g.mode==='marathon'&&g.correct>=20)fl.marathon20=true;
  if(g.mode==='tourneyFinal')fl.tourney=true;
  if(g.mode==='weekly')fl.weekly=true;
  if(g.mode==='review'&&g.correct>=10)fl.reviewer=true;
  if(g.mode==='blitz'&&g.correct>=15)fl.blitz15=true;
  if(g.mode==='expert'&&g.score>=2000)fl.expert2k=true;
  if((g.maxStreak||0)>=10)fl.streak10=true;
  store.set('flags',fl);
  checkBadges();
  var oldCs=store.get('catStats',{});
  var lvlBefore={};
  g.answers.forEach(function(a){var c=a.c||'أخرى';if(!(c in lvlBefore))lvlBefore[c]=mastery(oldCs[c]?oldCs[c].c:0).i});
  var cs=oldCs;
  g.answers.forEach(function(a){
    var c=a.c||'أخرى';
    if(!cs[c])cs[c]={c:0,t:0};
    cs[c].t++;if(a.ok)cs[c].c++;
  });
  store.set('catStats',cs);
  /* نقاط النهارده لمهام اليوم */
  var tp=store.get('today',{date:'',pts:0});
  if(tp.date!==todayStr())tp={date:todayStr(),pts:0};
  tp.pts=(tp.pts||0)+g.score;store.set('today',tp);
  /* أفضل نتيجة لكل فئة */
  var catRecord=false;
  if((g.mode==='quick'||g.mode==='friends')&&g.cat&&g.cat!=='الكل'&&g.cat!=='رياضيات'){
    var bc=store.get('bestCat',{});
    if(bc[g.cat]&&g.score>bc[g.cat])catRecord=true;
    if(!bc[g.cat]||g.score>bc[g.cat]){bc[g.cat]=g.score;store.set('bestCat',bc)}
  }
  /* سجل الأسئلة المخطوء فيها: الصح يشيلها والغلط يضيفها */
  var wrongSet={};
  store.get('wrongs',[]).forEach(function(id){wrongSet[id]=1});
  g.answers.forEach(function(a){
    if(typeof a.id!=='number')return;
    if(a.ok)delete wrongSet[a.id];else wrongSet[a.id]=1;
  });
  var wrongsArr=Object.keys(wrongSet).map(Number);while(wrongsArr.length>120)wrongsArr.shift();
  store.set('wrongs',wrongsArr);
  /* وضع اللاعبين: نصف أول → تسليم، نصف تاني → نتيجة المقارنة */
  if(g.mode==='pvp1'){pvpHandoff(g);return}
  if(g.mode==='pvp2'){pvpResult(g);return}
  /* ترقيات مستوى الإتقان في الجولة دي */
  var lvlUps=[];
  Object.keys(lvlBefore).forEach(function(c){
    if(!cs[c])return;
    var now=mastery(cs[c].c);
    if(now.i>lvlBefore[c])lvlUps.push({c:c,m:now});
  });
  /* التحدي اليومي */
  var dailyNote='';
  if(g.mode==='daily'){
    var d=store.get('daily',{streak:0,last:''});
    var y=new Date();y.setDate(y.getDate()-1);
    var ystr=y.getFullYear()+'-'+String(y.getMonth()+1).padStart(2,'0')+'-'+String(y.getDate()).padStart(2,'0');
    d.streak=(d.last===ystr)?d.streak+1:(d.last===todayStr()?d.streak:1);
    d.last=todayStr();d.score=g.score;d.officialDone=true;
    d.hist=d.hist||{};d.hist[todayStr()]=g.score;
    var hk=Object.keys(d.hist).sort();while(hk.length>30)delete d.hist[hk.shift()];
    store.set('daily',d);
    dailyNote='<p class="dailylock">📅 نتيجة رسمية لليوم • سلسلتك: '+d.streak+' يوم 🔥</p>';
  }
  if(g.mode==='weekly'){
    var w=store.get('weekly',{week:'',score:0});
    if(!(w.week===weekStr()&&w.officialDone)){w.week=weekStr();w.score=g.score;w.officialDone=true;store.set('weekly',w)}
    dailyNote='<p class="dailylock">🌍 نتيجة رسمية لتحدي هذا الأسبوع 🏅</p>';
  }
  if(ratio>=0.6){confetti(ratio>=0.9?80:40);SFX.win()}else if(ratio<0.4){SFX.lose()}
  if(lvlUps.length){setTimeout(function(){confetti(50);SFX.streak()},450);vibrate([40,40,40])}
  var starsHtml='★'.repeat(stars)+'<span style="opacity:.25">'+'★'.repeat(3-stars)+'</span>';
  var acc=Math.round(ratio*100);
  var review='';
  g.answers.forEach(function(a){
    review+='<div class="rv"><div class="q">'+esc(a.q)+'</div><div>إجابتك: <span class="'+(a.ok?'c':'y')+'">'+esc(a.pick)+'</span>'+(a.ok?'':' • الصح: <span class="c">'+esc(a.a)+'</span>')+'</div></div>';
  });
  var h='<div class="scr center"><div class="grade">'+gr.g+'</div>'+
    '<div class="resscore">'+g.score+'</div>'+
    '<div class="resmsg">'+gr.m+'</div>'+
    '<div class="stars">'+starsHtml+'</div>'+
    (g.mode==='daily'?goalHtml(g):'')+
    xpCardHtml(xpAfter,xpGain,'rxpfill',{cls:'res'})+
    (xpLvlUp?'<div class="lvlup big">↑ وصلت المستوى <bdi>'+N(xpNow.lvl)+'</bdi> — '+esc(xpNow.name)+'</div>':'')+
    (isBest?'<p class="dailylock">رقم قياسي جديد ليك!</p>':'')+
    (catRecord?'<p class="dailylock">أعلى نتيجة ليك في "'+esc(g.cat)+'" لحد دلوقتي!</p>':'')+
    lvlUps.map(function(u){return '<p class="lvlup">⬆️ مستواك في "'+esc(u.c)+'" اترقى لـ '+u.m.e+' '+u.m.n+'!</p>'}).join('')+
    dailyNote+
    '<p class="hint">أجبت صح على '+g.correct+' من '+total+' ('+acc+'%)'+((g.maxStreak||0)>=3?' • أطول سلسلة: '+g.maxStreak:'')+(g.mode==='marathon'?' • 🏃 ماراثون':'')+'</p>';
  if(g.ch){
    h+='<div id="compare"></div>'+
       '<button class="btn" id="revenge">ردّ التحدي على '+esc(g.ch.n||'متحديك')+'</button><div style="height:9px"></div>';
  }
  h+='<button class="btn" id="share">تحدّي صديقك بالجولة دي</button><div style="height:9px"></div>'+
     '<a class="btn vio" id="wa" target="_blank" rel="noopener" style="text-decoration:none">شارك النتيجة على واتساب</a><div style="height:9px"></div>'+
     '<button class="btn ghost" id="imgShare">حمّل النتيجة كصورة</button><div style="height:9px"></div>'+
     '<button class="btn vio" id="again">العب تاني</button><div style="height:9px"></div>'+
     '<button class="btn ghost" id="save">سجّل في لوحة المتصدرين</button><div style="height:9px"></div>'+
     '<button class="btn ghost" id="hm">الرئيسية</button>'+
     (g.mode!=='review'&&wrongsArr.length?'<div style="height:9px"></div><button class="btn ghost" id="wr">راجع أخطاءك ('+wrongsArr.length+')</button>':'')+
     '<div class="card" style="text-align:right"><b>مراجعة إجاباتك</b><div class="review">'+review+'</div></div></div>';
  app.innerHTML=h;
  var rf=document.getElementById('rxpfill');
  if(rf){rf.style.width=(xpLvlUp?0:xpInfo(xpBefore).pct)+'%';requestAnimationFrame(function(){rf.style.width=xpNow.pct+'%'})}
  if(xpLvlUp){confetti(60);SFX.streak();vibrate([30,60,30])}
  if(g.ch)renderCompare(g);
  document.getElementById('share').onclick=function(){shareChallenge(g.score,g.mode==='daily'?'daily':'quick',g)};
  var rvb=document.getElementById('revenge');
  if(rvb)rvb.onclick=function(){
    bumpShare();
    var name=store.get('name','')||prompt('اكتب اسمك عشان يظهر في التحدي:')||'متحدٍ مجهول';
    store.set('name',name);
    var payload={s:Date.now(),c:g.cat,sc:g.score,n:name};
    var url=location.origin+location.pathname+'#u='+b64enc(payload);
    var txt='⚔️ يا '+(g.ch.n||'صاحبي')+'، رديت على تحديك وجبت '+g.score+' نقطة في "'+g.cat+'"!\nدلوقتي دورك ترد عليا.. تقدر تكسبني؟ 😏\n'+url;
    if(navigator.share){navigator.share({title:'رد التحدي',text:txt,url:url}).catch(function(){})}
    else if(navigator.clipboard){navigator.clipboard.writeText(txt).then(function(){toast('اتنسخ رد التحدي! ابعته لـ '+(g.ch.n||'متحديك')+' 📋')},function(){prompt('انسخ الرابط:',url)})}
    else prompt('انسخ الرابط:',url);
  };
  var waTxt='🏆 سجلت '+g.score+' نقطة في تحدي المعلومات! تقدر تتفوق عليا؟ '+location.origin+location.pathname;
  document.getElementById('wa').href='https://wa.me/?text='+encodeURIComponent(waTxt);
  document.getElementById('imgShare').onclick=function(){SFX.click();shareResultImage(g,gr,total,acc)};
  document.getElementById('again').onclick=function(){SFX.click();home()};
  document.getElementById('hm').onclick=home;
  document.getElementById('save').onclick=function(){saveScore(g)};
  var wrb=document.getElementById('wr');if(wrb)wrb.onclick=function(){SFX.click();startReview()};
}

/* عدّاد تصاعدي متحرك للأرقام */
function countUp(el,to,dur){
  if(!el)return;var t0=null;dur=dur||900;
  function step(ts){
    if(!t0)t0=ts;
    var p=Math.min(1,(ts-t0)/dur);
    el.textContent=N(Math.round(to*(1-Math.pow(1-p,3))));
    if(p<1)requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}
function renderCompare(g){
  var myName=store.get('name','أنا');
  var myAv=store.get('avatar','🧑');
  var win=g.score>g.ch.sc,draw=g.score===g.ch.sc;
  document.getElementById('compare').innerHTML=
  '<div class="winban pop '+(draw?'d':(win?'w':'l'))+'">'+(draw?'🤝 تعادل!':(win?'🎉 كسبت التحدي!':'😤 صاحبك كسبك... ردّ عليه!'))+'</div>'+
  '<div class="vs"><div class="p'+(win?' win':'')+'"><div class="av">'+esc(myAv)+'</div><div class="nm">'+esc(myName)+'</div><div class="sc" id="vsMy">0</div></div>'+
  '<div class="x">VS</div>'+
  '<div class="p'+(draw?'':(win?'':' win'))+'"><div class="av">🦸</div><div class="nm">'+esc(g.ch.n||'متحديك')+'</div><div class="sc" id="vsCh">0</div></div></div>'+
  (draw?'':'<div class="hint" style="text-align:center">الفرق: '+Math.abs(g.score-g.ch.sc)+' نقطة</div>');
  confetti(win?60:15);
  countUp(document.getElementById('vsMy'),g.score);
  countUp(document.getElementById('vsCh'),g.ch.sc);
}

/* ===== لوحة المتصدرين ===== */
function saveScore(g){
  var name=store.get('name','');
  app.innerHTML='<div class="scr center"><div class="grade">👑</div><h2>سجّل نتيجتك</h2>'+
  '<input class="nm" id="nm" maxlength="20" placeholder="اكتب اسمك" value="'+esc(name)+'">'+
  '<button class="btn" id="ok">حفظ ('+g.score+' نقطة)</button><div style="height:10px"></div>'+
  '<button class="btn ghost" id="skip">تخطي</button></div>';
  document.getElementById('nm').focus();
  document.getElementById('ok').onclick=function(){
    var v=document.getElementById('nm').value.trim()||'لاعب مجهول';
    store.set('name',v);
    var lb=store.get('lb',[]);
    lb.push({n:v,av:store.get('avatar','🧑'),lv:xpInfo(store.get('xp',0)).lvl,s:g.score,m:g.mode==='daily'?'يومي':(g.mode==='marathon'?'ماراثون':g.mode==='archive'?'أرشيف':g.mode==='weekly'?'أسبوعي':g.mode==='expert'?'خبراء':'سريع'),d:todayStr()});
    lb.sort(function(a,b){return b.s-a.s});lb=lb.slice(0,50);
    store.set('lb',lb);
    toast('تمام! اتسجلت في اللوحة 👑');leaderboard();
  };
  document.getElementById('skip').onclick=home;
}
function statsScreen(){
  var cs=store.get('catStats',{});
  var st=store.get('stats',{rounds:0,best:0,correct:0,total:0});
  var cats=Object.keys(cs).sort(function(a,b){return cs[b].t-cs[a].t});
  var h='<div class="scr"><div class="topbar"><button class="back" id="bk">→ رجوع</button><div class="h">📊 إحصائياتي</div></div>';
  h+='<div class="card" style="text-align:center"><b style="font-size:32px;color:var(--gold)">'+st.best+'</b><div class="hint">أفضل نتيجة • '+st.rounds+' جولة'+((st.maxStreak||0)>=3?' • أطول سلسلة: '+st.maxStreak:'')+' • '+(st.total?Math.round(st.correct/st.total*100):0)+'٪ إصابة عامة</div></div>';
  var hist=store.get('hist',[]);
  if(hist.length>=2){
    var mx=Math.max.apply(null,hist.map(function(x){return x.s}))||1;
    var bars=hist.map(function(x,i){
      var pc=Math.max(5,Math.round(x.s/mx*100));
      var acc=x.t?Math.round(x.c/x.t*100):0;
      return '<div class="hbar" style="height:'+pc+'%;opacity:'+(0.35+0.65*(i+1)/hist.length).toFixed(2)+'" title="'+x.s+' نقطة • '+acc+'٪ إصابة"></div>';
    }).join('');
    h+='<div class="card"><b>📈 تطورك في آخر '+hist.length+' جولة</b><div class="hchart">'+bars+'</div><div class="hint" style="text-align:center">الأحدث على الشمال • مرّر على أي عمود لنتيجته</div></div>';
  }
  var weak=null;
  cats.forEach(function(c){var v=cs[c];if(v.t>=5){var p=v.c/v.t;if(!weak||p<weak.pr)weak={c:c,pr:p,p:Math.round(p*100)}}});
  if(weak&&weak.p<80){
    h+='<div class="card" style="text-align:center"><b>🎯 نقطة ضعفك دلوقتي: '+esc(weak.c)+' ('+weak.p+'٪)</b><div class="hint">شوية تدريب وهتتقنها إن شاء الله</div><button class="btn" id="trainWeak">💪 تدرّب على '+esc(weak.c)+'</button></div>';
  }
  if(!cats.length){
    h+='<div class="card" style="text-align:center"><p class="hint">العب أول جولة وهتظهر هنا قوتك في كل فئة 💪</p></div>';
  }else{
    cats.forEach(function(c){
      var v=cs[c],p=v.t?Math.round(v.c/v.t*100):0;
      var meta=CATS_META[c]||{e:'❓'};
      var m=mastery(v.c);
      var nxtTxt=m.next?('باقي '+(m.next.at-m.correct)+' إجابة صح للمستوى الجاي'):'وصلت أعلى مستوى! 👑';
      h+='<div class="card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px"><b>'+meta.e+' '+esc(c)+'</b><span class="mchip">'+m.e+' '+m.n+'</span></div>'+
         '<div class="hint" style="margin-bottom:6px">'+v.c+' إجابة صح من '+v.t+' ('+p+'٪) • '+nxtTxt+'</div>'+
         '<div style="height:10px;background:#ffffff14;border-radius:99px;overflow:hidden"><div style="height:100%;width:'+m.pct+'%;background:linear-gradient(90deg,var(--gold),#ff9a3c);border-radius:99px"></div></div></div>';
    });
  }
  h+='</div>';
  app.innerHTML=h;
  document.getElementById('bk').onclick=home;
  var tw=document.getElementById('trainWeak');
  if(tw)tw.onclick=function(){SFX.click();startGame({mode:'zen',cat:weak.c,n:10})};
}

var AVATARS=['🧑','👦','👧','🧔','👩','🧕','👱','🧓','😎','🤓','🦸','🥷','🧙','👑','🐺','🦊'];
function meScreen(){
  var cur=store.get('avatar','🧑'),nm=store.get('name','');
  var h='<div class="scr"><div class="topbar"><button class="back" id="bk">→ رجوع</button><div class="h">😀 شخصيتك</div></div>';
  h+='<div class="card center"><div style="font-size:64px" id="avBig">'+cur+'</div>';
  h+='<input id="nmIn" class="in" maxlength="20" placeholder="اكتب اسمك" value="'+esc(nm)+'" style="margin-top:10px">';
  h+='<div class="hint" style="margin-top:6px">اسمك وشخصيتك بيظهروا في لوحة المتصدرين وفي شاشة التحدي</div></div>';
  h+='<div class="card"><b>اختار شخصيتك:</b><div class="avgrid">';
  AVATARS.forEach(function(a){h+='<button class="avpick'+(a===cur?' sel':'')+'" data-a="'+a+'">'+a+'</button>'});
  h+='</div></div><button class="btn" id="saveMe">💾 احفظ</button></div>';
  app.innerHTML=h;
  document.getElementById('bk').onclick=home;
  document.querySelectorAll('.avpick').forEach(function(b){
    b.onclick=function(){SFX.click();document.querySelectorAll('.avpick').forEach(function(x){x.classList.remove('sel')});b.classList.add('sel');document.getElementById('avBig').textContent=b.dataset.a};
  });
  document.getElementById('saveMe').onclick=function(){
    var v=document.getElementById('nmIn').value.trim();
    if(v)store.set('name',v);
    var sel=document.querySelector('.avpick.sel');
    if(sel)store.set('avatar',sel.dataset.a);
    toast('اتحفظت شخصيتك ✅');home();
  };
}
function leaderboard(){
  var lb=store.get('lb',[]);
  var rows=lb.length?'':'<p class="hint center">لسه مفيش نتائج... العب وسجّل أول نتيجة 👑</p>';
  var myName=store.get('name','');
  lb.slice(0,20).forEach(function(r,i){
    rows+='<div class="lb-row'+(r.n===myName?' me':'')+'"><div class="rank">'+(i+1)+'</div><div class="nm">'+esc(r.av||'🧑')+' '+esc(r.n)+' <small>• '+esc(r.m)+' • '+esc(String(r.d||'').slice(5).replace('-','/'))+'</small>'+(r.lv?' <small class="lvb">• مستوى '+r.lv+'</small>':'')+'</div><div class="sc">'+r.s+'</div></div>';
  });
  app.innerHTML='<div class="scr"><div class="topbar"><button class="back" id="bk">→ رجوع</button><div class="h">👑 لوحة المتصدرين (على جهازك)</div></div>'+
  '<div class="card">'+rows+'</div>'+
  '<p class="hint center">نافس أصدقاءك: ابعتلهم رابط تحدي من أي جولة وهيقارنوا نتيجتهم بنتيجتك مباشرة 📩</p>'+
  '<button class="btn ghost" id="clr">🗑️ مسح اللوحة</button></div>';
  document.getElementById('bk').onclick=home;
  document.getElementById('clr').onclick=function(){store.set('lb',[]);leaderboard()};
}

/* ===== تحدي الأصدقاء ===== */
function bumpShare(){var n=store.get('shares',0)+1;store.set('shares',n);checkBadges()}
function shareChallenge(score,mode,g){
  bumpShare();
  var name=store.get('name','')||prompt('اكتب اسمك عشان يظهر في التحدي:')||'متحدٍ مجهول';
  store.set('name',name);
  var seed=(g&&g.seed!=null)?g.seed:Date.now();
  var cat=(mode==='daily')?'daily':((g&&g.cat)?g.cat:'الكل');
  var cc=(g&&g.correct)||0, tt=(g&&g.qs)?g.qs.length:((g&&g.correct!=null&&g.wrong!=null)?(g.correct+g.wrong):0);
  var payload={s:seed,c:cat,sc:score,cc:cc,t:tt,n:name};
  var url=location.origin+location.pathname+'#u='+b64enc(payload);
  var catLbl=(mode==='daily'?'التحدي اليومي':cat);
  var txt;
  if(cc>0){
    txt='🎯 تفتكر تجيب أكتر من '+N(cc)+(tt?' من '+N(tt):'')+' في '+catLbl+'؟\nأنا جبت '+N(cc)+' من '+N(tt)+' — العب نفس الأسئلة بالظبط وخد اللينك:\n'+url;
  }else{
    txt='🎯 '+catLbl+' طلعت أصعب مما توقعت 😅\nجرّب إنت — نفس الأسئلة، وشوف تجيب كام:\n'+url;
  }
  if(navigator.share){
    navigator.share({title:'تحدي المعلومات',text:txt,url:url}).catch(function(){});
  }else if(navigator.clipboard){
    navigator.clipboard.writeText(txt).then(function(){toast('اتنسخ رابط التحدي! ابعته لصاحبك 📋')},function(){prompt('انسخ الرابط:',url)});
  }else prompt('انسخ الرابط:',url);
}
function checkChallengeHash(){
  if(!location.hash||location.hash.indexOf('#u=')!==0)return false;
  if(window.__challengeFailed){history.replaceState(null,'',location.pathname);return false}
  var ch;
  try{ch=b64dec(location.hash.slice(3))}catch(e){return false}
  var catName=(ch.c==='daily'?'التحدي اليومي':esc(ch.c));
  var cLbl=(ch.c==='daily'?'التحدي اليومي':'فئة "'+esc(ch.c)+'"');
  var isZero=!(ch.cc>0);
  var head,line,goLbl;
  if(isZero){
    head=esc(ch.n||'حد ما')+' جرّب '+catName+' وطلع صعب';
    line='تقدر تجيب أحسن من صفر؟<br>جرّب إنت — نفس الأسئلة.';
    goLbl='🎯 جرّب إنت';
  }else{
    head=esc(ch.n||'حد ما')+' بيتحداك!';
    line='جاب <b style="color:var(--gold)">'+N(ch.cc)+'</b>'+(ch.t?' من '+N(ch.t):'')+' في '+cLbl+'<br>تفتكر تجيب أكتر؟ نفس الأسئلة بالظبط.';
    goLbl='⚔️ اقبل التحدي';
  }
  var intro='<div class="scr center" style="min-height:calc(100vh - 74px);display:flex;flex-direction:column;justify-content:center">'+
  '<div class="grade">'+(isZero?'🎯':'⚔️')+'</div>'+
  '<h2>'+head+'</h2>'+
  '<p class="hint">'+line+'</p>'+
  '<button class="btn" id="go">'+goLbl+'</button><div style="height:10px"></div>'+
  '<button class="btn ghost" id="no">العب لوحدك أوّل</button></div>';
  app.innerHTML=intro;
  document.getElementById('go').onclick=function(){
    SFX.click();
    if(ch.c==='daily'){startGame({mode:'quick',cat:'الكل',seed:ch.s,qs:E.pickDaily(todayStr(),10),ch:ch})}
    else startGame({mode:'quick',cat:ch.c,seed:ch.s,ch:ch});
  };
  document.getElementById('no').onclick=function(){history.replaceState(null,'',location.pathname);home()};
  return true;
}

/* ===== تشغيل ===== */
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__deferredInstall=e;var b=document.getElementById('installBtn');if(b)b.style.display='block'});
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(function(){})}
(window.__ready||Promise.resolve()).then(function(){if(!checkChallengeHash())home()});
/* ===== بطاقة نتيجة كصورة ===== */
function roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath()}
function shareResultImage(g,gr,total,acc){
  SFX.card();bumpShare();
  var W=900,H=1200;
  var cv=document.createElement('canvas');cv.width=W;cv.height=H;
  var ctx=cv.getContext('2d');
  var grd=ctx.createLinearGradient(0,0,W,H);
  grd.addColorStop(0,'#1b1145');grd.addColorStop(.6,'#2a1a5e');grd.addColorStop(1,'#120a30');
  ctx.fillStyle=grd;ctx.fillRect(0,0,W,H);
  /* توهج ذهبي */
  var glow=ctx.createRadialGradient(W/2,250,50,W/2,250,420);
  glow.addColorStop(0,'rgba(255,201,60,.35)');glow.addColorStop(1,'rgba(255,201,60,0)');
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,740);
  ctx.textAlign='center';ctx.direction='rtl';
  /* الكأس */
  ctx.font='140px serif';ctx.fillText('🏆',W/2,246);
  /* اللاعب */
  var pname=store.get('name',''),pav=store.get('avatar','');
  if(pname){ctx.fillStyle='#ffffff';ctx.font='bold 42px system-ui,Segoe UI,Arial';ctx.fillText((pav?pav+' ':'')+pname,W/2,326)}
  /* العنوان */
  ctx.fillStyle='#ffc93c';ctx.font='bold 56px system-ui,Segoe UI,Arial';
  ctx.fillText('تحدي المعلومات',W/2,388);
  /* الرقم الكبير: صح من إجمالي */
  ctx.fillStyle='#ffffff';ctx.font='bold 128px system-ui,Segoe UI,Arial';
  ctx.fillText(N(g.correct)+' من '+N(total),W/2,552);
  /* الفئة */
  var modeLbl={daily:'التحدي اليومي',weekly:'تحدي الأسبوع',marathon:'الماراثون',blitz:'بليتز ٦٠ ثانية',tourney:'البطولة',expert:'تحدي الخبراء',zen:'تدريب هادئ',review:'مراجعة الأخطاء',archive:'تمرين أرشيف',pvp1:'لاعب وتحدي',pvp2:'لاعب وتحدي'}[g.mode];
  ctx.fillStyle='#b8aee0';ctx.font='36px system-ui,Segoe UI,Arial';
  ctx.fillText('في '+(modeLbl?modeLbl:g.cat),W/2,620);
  /* التقييم: الإيموجي لوحده فوق الرسالة */
  ctx.fillStyle='#ffffff';ctx.font='60px serif';
  ctx.fillText(gr.g,W/2,712);
  var msg=gr.m, fs=46;
  do{ctx.font='bold '+fs+'px system-ui,Segoe UI,Arial';fs-=2}while(ctx.measureText(msg).width>W-160&&fs>22);
  ctx.fillStyle='#ffffff';
  ctx.fillText(msg,W/2,782);
  /* أطول سلسلة — من غير إيموجي */
  if((g.maxStreak||0)>=3){ctx.fillStyle='#ffc93c';ctx.font='bold 32px system-ui,Segoe UI,Arial';ctx.fillText('أطول سلسلة: '+N(g.maxStreak)+' إجابات ورا بعض',W/2,836)}
  /* سطر صغير: الإصابة والنقط */
  ctx.fillStyle='#b8aee0';ctx.font='32px system-ui,Segoe UI,Arial';
  ctx.fillText('إصابة '+N(acc)+'٪ · '+N(g.score)+' نقطة',W/2,912);
  /* الرابط */
  ctx.fillStyle='#8f83c0';ctx.font='28px system-ui,Segoe UI,Arial';
  ctx.direction='ltr';
  ctx.fillText(location.host+location.pathname,W/2,1052);
  cv.toBlob(function(blob){
    if(!blob){toast('تعذر إنشاء الصورة');return}
    var file=new File([blob],'tahaddi-result.jpg',{type:'image/jpeg'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:'نتيجتي في تحدي المعلومات'}).catch(function(){});
    }else{
      var a=document.createElement('a');
      a.href=URL.createObjectURL(blob);a.download='tahaddi-result.jpg';
      document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){URL.revokeObjectURL(a.href)},4000);
      toast('✅ نزلت الصورة — شاركها مع أصحابك');
    }
  },'image/jpeg',0.85);
}
})();
