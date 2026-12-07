/* لودر البيانات: الفئة من الهاش الأول، والباقي في الخلفية */
(function(){
  var CATMAP={'أدب وثقافة':'adab','ألغاز وذكاء':'alghaz','تاريخ':'tarikh','تكنولوجيا':'tech','جغرافيا':'geo','دين':'din','رياضة':'riyada','طبيعة وحيوان':'tabia','علوم':'oloom','فن وترفيه':'fan','معلومات عامة':'general'};
  function dec(s){s=s.replace(/-/g,'+').replace(/_/g,'/');while(s.length%4)s+='=';return JSON.parse(decodeURIComponent(escape(atob(s))))}
  function catFromHash(){try{if(location.hash.indexOf('#u=')!==0)return null;var p=dec(location.hash.slice(3));return p&&p.c?p.c:null}catch(e){return null}}
  function load(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.async=true;s.onload=function(){res(src)};s.onerror=function(){rej(src)};document.head.appendChild(s)})}
  function pool(cat){var n=0,q=window.QB.q;for(var i=0;i<q.length;i++)if(q[i].c===cat)n++;return n}
  var cat=catFromHash();
  var first=(cat&&CATMAP[cat])?('q/'+CATMAP[cat]+'.js'):null;
  window.__challengeFailed=false;
  window.__log=[];
  function log(m){window.__log.push(m+':'+Math.round(performance.now()))}
  log('boot');
  var ready;
  if(first){
    var need=Math.min(20,(window.QCOUNT&&window.QCOUNT[cat])||20);
    var chain=load(first).then(function(){log('chunk'); if(pool(cat)<need) throw new Error('pool'); return true;});
    var timeout=new Promise(function(res,rej){setTimeout(function(){rej(new Error('timeout'))},8000)});
    ready=Promise.race([chain,timeout]).catch(function(){window.__challengeFailed=true;log('fail');return null});
  }else{
    ready=Promise.resolve(null);
  }
  window.__ready=ready.then(function(){
    log('ready');
    var rest=[];for(var k in CATMAP){if(Object.prototype.hasOwnProperty.call(CATMAP,k)){var f='q/'+CATMAP[k]+'.js';if(f!==first)rest.push(f)}}
    var i=0;
    function step(){if(i>=rest.length)return;load(rest[i++]).then(step,step)}
    setTimeout(step,900);
    return true;
  });
})();
