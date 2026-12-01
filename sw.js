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
