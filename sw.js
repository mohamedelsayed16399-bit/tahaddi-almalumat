var CACHE='tahaddi-almalumat-v85-124ffab1';
const PREFIX = 'tahaddi-almalumat-';
const LEGACY = ['tahaddi-v54'];
function isOwnCache(k) { return (k.startsWith(PREFIX) || LEGACY.indexOf(k) !== -1) && k !== CACHE; }
var SHELL=['./','./index.html','./style.css','./app.js','./game.js','./manifest.json','./icon-192.png','./icon-512.png','./fonts/cairo-arabic.woff2','./fonts/cairo-latin.woff2'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(isOwnCache).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(function(hit){
    if(hit)return hit;
    return fetch(e.request).then(function(res){
      if(res&&res.status===200){var cl=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,cl)})}
      return res;
    }).catch(function(){return e.request.mode==='navigate'?caches.match('./index.html'):new Response('offline',{status:504,headers:{'Content-Type':'text/plain; charset=utf-8'}})});
  }));
});
