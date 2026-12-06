var CACHE='tahaddi-v53';
var SHELL=['./','./index.html','./style.css','./app.js','./game.js','./data.js','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(SHELL)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.map(function(k){return k===CACHE?null:caches.delete(k)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(caches.match(e.request).then(function(hit){
    if(hit)return hit;
    return fetch(e.request).then(function(res){
      if(res&&res.status===200){var cl=res.clone();caches.open(CACHE).then(function(c){c.put(e.request,cl)})}
      return res;
    }).catch(function(){return caches.match('./index.html')});
  }));
});
