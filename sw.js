self.addEventListener('install',function(){self.skipWaiting()});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim())});
self.addEventListener('push',function(e){
 var d={};try{d=e.data?e.data.json():{}}catch(x){try{d={title:'ATLAS 19',body:e.data.text()}}catch(y){}}
 var t=d.title||'ATLAS 19';
 e.waitUntil(self.registration.showNotification(t,{body:d.body||'',lang:'ar',dir:'rtl',tag:'atlas-news',renotify:true,data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick',function(e){
 e.notification.close();
 var u=new URL((e.notification.data&&e.notification.data.url)||'./',self.registration.scope);if(u.origin!==self.location.origin||u.href.indexOf(self.registration.scope)!==0)u=new URL('./',self.registration.scope);u=u.href;
 e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
  for(var i=0;i<l.length;i++){if(l[i].url.indexOf(self.registration.scope)===0&&'focus' in l[i])return l[i].focus()}
  return self.clients.openWindow(u)}));
});

/* Asset cache: versioned files (URL has ?v=) are served from the device cache right away and refreshed in the background.
   Pages, data calls and anything without ?v= always go to the network. */
var AC='atl-assets-2';
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k.indexOf('atl-assets-')===0&&k!==AC}).map(function(k){return caches.delete(k)}))}))});
self.addEventListener('fetch',function(e){
 var r=e.request;if(r.method!=='GET')return;
 var u=new URL(r.url);if(u.origin!==self.location.origin||!u.search||u.search.indexOf('v=')<0)return;
 if(!/\.(js|css|webp|jpg|jpeg|png|svg|woff2?)$/.test(u.pathname))return;
 e.respondWith(caches.open(AC).then(function(c){
  return c.match(r).then(function(hit){
   var net=fetch(r).then(function(res){
    if(res&&res.ok){
     c.keys().then(function(ks){ks.forEach(function(k){var ku=new URL(k.url);if(ku.pathname===u.pathname&&ku.search!==u.search)c.delete(k)})});
     c.put(r,res.clone());
    }
    return res;
   }).catch(function(){return hit});
   if(hit){e.waitUntil(net.catch(function(){}));return hit}
   return net;
  });
 }));
});

/* The page sends the list of versioned files it just loaded; keep them so the next visit starts from the device cache. */
self.addEventListener('message',function(e){
 var d=e.data;if(!d||!d.atlCache||!Array.isArray(d.atlCache))return;
 var list=d.atlCache.slice(0,60).filter(function(x){try{var u=new URL(x);return u.origin===self.location.origin&&u.search.indexOf('v=')>=0&&/\.(js|css|webp|jpg|jpeg|png|svg|woff2?)$/.test(u.pathname)}catch(z){return false}});
 e.waitUntil(caches.open(AC).then(function(c){return Promise.all(list.map(function(x){return c.match(x).then(function(h){return h||c.add(x)}).catch(function(){})}))}));
});
