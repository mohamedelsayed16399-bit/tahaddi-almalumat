/* تحدي المعلومات — محرك الأسئلة */
(function(){
'use strict';
var QB = window.QB;

function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

function shuffle(arr,rnd){for(var i=arr.length-1;i>0;i--){var j=Math.floor(rnd()*(i+1));var t=arr[i];arr[i]=arr[j];arr[j]=t}return arr}

/* مولد أسئلة الرياضيات — لا نهائي */
function genMath(rnd,lvl){
  var type=Math.floor(rnd()*(lvl>=3?6:(lvl===2?5:3)));
  var q,a,ws=[],i;
  function opts(ans,spread){
    var set={};set[ans]=1;var out=[];
    while(out.length<3){
      var d=ans+Math.round((rnd()-0.5)*2*spread)+(rnd()<0.5?-1:1)*(1+Math.floor(rnd()*spread));
      if(!set[d]&&d>=0){set[d]=1;out.push(d)}
    }
    return out.map(String);
  }
  if(type===0){var x=10+Math.floor(rnd()*80),y=10+Math.floor(rnd()*80);a=x+y;q='كم ناتج '+x+' + '+y+'؟';ws=opts(a,12)}
  else if(type===1){var x2=30+Math.floor(rnd()*60),y2=5+Math.floor(rnd()*25);a=x2-y2;q='كم ناتج '+x2+' − '+y2+'؟';ws=opts(a,10)}
  else if(type===2){var x3=3+Math.floor(rnd()*9),y3=3+Math.floor(rnd()*9);a=x3*y3;q='كم ناتج '+x3+' × '+y3+'؟';ws=opts(a,8)}
  else if(type===3){var y4=2+Math.floor(rnd()*8);a=3+Math.floor(rnd()*12);var x4=a*y4;q='كم ناتج '+x4+' ÷ '+y4+'؟';ws=opts(a,6)}
  else if(type===4){var start=2+Math.floor(rnd()*10),step=2+Math.floor(rnd()*7);var seq=[start,start+step,start+step*2,start+step*3];a=start+step*4;q='أكمل المتتالية: '+seq.join('، ')+'، ...؟';ws=opts(a,6)}
  else{
    /* نسبة: الأساس دايمًا يخلي الناتج عدد صحيح — مفيش كسور عشرية */
    var bases=[4,5,10,20,25,50],base=bases[Math.floor(rnd()*bases.length)];
    var gcd=function(a,b){while(b){var t=a%b;a=b;b=t}return a};
    var step=100/gcd(base,100),kmax=Math.floor(100/step);
    var num=step*(1+Math.floor(rnd()*kmax));
    a=num*base/100;
    q='كم يساوي '+base+'٪ من '+num+'؟';
    var pset={};pset[a]=1;ws=[];var guard=0,spread=Math.min(8,Math.max(2,a));
    while(ws.length<3&&guard++<300){
      var pd=a+(rnd()<0.5?-1:1)*(1+Math.floor(rnd()*spread));
      if(!pset[pd]&&pd>=0){pset[pd]=1;ws.push(String(pd))}
    }
    a=String(a)
  }
  return {c:'رياضيات',q:q,a:String(a),w:ws,l:lvl,id:'m'+Math.floor(rnd()*1e9)};
}

function poolFor(cat){
  if(cat==='الكل'||!cat)return QB.q;
  return QB.q.filter(function(x){return x.c===cat});
}

/* اختيار متوازن: يوزع الأسئلة على الفئات بالتساوي قدر الإمكان */
function pickBalanced(cats,n,rnd,levels){
  var byCat={};
  cats.forEach(function(c){byCat[c]=shuffle(poolFor(c).filter(function(x){return !levels||levels.indexOf(x.l)>-1}),rnd).slice()});
  var out=[],guard=0;
  while(out.length<n&&guard++<n*50){
    var c=cats[out.length%cats.length];
    if(byCat[c]&&byCat[c].length)out.push(byCat[c].pop());
  }
  return out;
}

var ALLCATS=QB.cats.slice();

function pickQuestions(cat,n,seed){
  var rnd=mulberry32(typeof seed==='string'?hashStr(seed):seed);
  if(cat==='رياضيات'){
    var out=[];var seenQ={};
    while(out.length<n){var m=genMath(rnd,1+Math.floor(rnd()*3));if(!seenQ[m.q]){seenQ[m.q]=1;out.push(m)}}
    return out;
  }
  if(cat==='الكل'||!cat){
    return pickBalanced(ALLCATS,n,rnd).map(function(x){return x});
  }
  var pool=shuffle(poolFor(cat).slice(),rnd);
  return pool.slice(0,n);
}

function dailySeed(dateStr){return 'daily-'+dateStr}

function pickDaily(dateStr,n){
  var rnd=mulberry32(hashStr(dailySeed(dateStr)));
  var cats=ALLCATS.slice();
  var out=pickBalanced(cats,n,rnd);
  /* سؤالا رياضيات للتحدي اليومي */
  var m1=genMath(rnd,1+Math.floor(rnd()*2)),m2=genMath(rnd,2+Math.floor(rnd()*2));
  if(out.length>=2){out[out.length-1]=m1;out[out.length-2]=m2}
  return shuffle(out,rnd);
}

function weeklySeed(weekStr){return 'weekly-'+weekStr}

function pickWeekly(weekStr,n){
  var rnd=mulberry32(hashStr(weeklySeed(weekStr)));
  var out=pickBalanced(ALLCATS,n,rnd,[2,3]);
  if(out.length<n){var extra=pickBalanced(ALLCATS,n-out.length,rnd);out=out.concat(extra)}
  var m=genMath(rnd,3);
  if(out.length)out[out.length-1]=m;
  return shuffle(out,rnd);
}

window.ENGINE={mulberry32:mulberry32,hashStr:hashStr,shuffle:shuffle,genMath:genMath,pickQuestions:pickQuestions,pickDaily:pickDaily,pickWeekly:pickWeekly,ALLCATS:ALLCATS};
})();
