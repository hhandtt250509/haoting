var CACHE_NAME = 'ht-shell-v20270101-audiofix1';
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE_NAME).then(function(c){
      return Promise.allSettled([c.add('./'), c.add('apple-touch-icon.png')]);
    })
  );
});
self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.map(function(k){ if (k !== CACHE_NAME) return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});
self.addEventListener('fetch', function(e){
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {
    e.respondWith(
      caches.open(CACHE_NAME).then(function(c){
        return c.match('./').then(function(cached){
          var net = fetch(req).then(function(resp){
            if (resp && resp.ok) { try{ c.put('./', resp.clone()); }catch(err){} }
            return resp;
          }).catch(function(){ return cached || Response.error(); });
          return cached || net;
        });
      })
    );
  }
});
