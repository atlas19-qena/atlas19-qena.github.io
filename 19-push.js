/* Push notifications for news. Student taps once; admin publish triggers atlas-push edge function.
   Server: atlas_push_save / atlas_push_pubkey / atlas_push_del (db) + functions/v1/atlas-push. */
(function(){
var SBH='https://aohuvtnukfkbebyrzdol.supabase.co',SBK='sb_publishable_oK96E2HQQHbbleN-ZNnZSA_JHfcefWV';
function rpc(fn,b){return fetch(SBH+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SBK,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('h'+r.status);return r.json()})}
function u8(s){var p='='.repeat((4-s.length%4)%4),b=(s+p).replace(/-/g,'+').replace(/_/g,'/'),r=atob(b),o=new Uint8Array(r.length);for(var i=0;i<r.length;i++)o[i]=r.charCodeAt(i);return o}
function b64(buf){var a=new Uint8Array(buf),s='';for(var i=0;i<a.length;i++)s+=String.fromCharCode(a[i]);return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
var ua=navigator.userAgent||'',IOS=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
var STANDALONE=(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)||navigator.standalone===true;
var CAN='serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){return null}}
function reg(){return navigator.serviceWorker.register('sw.js').then(function(){return navigator.serviceWorker.ready})}
function saveSub(sub){var j=sub.toJSON(),k=j.keys||{};return rpc('atlas_push_save',{p_endpoint:j.endpoint,p_p256dh:k.p256dh||'',p_auth:k.auth||''})}
function subscribe(){
 return reg().then(function(r){return rpc('atlas_push_pubkey',{}).then(function(key){
  if(!key||typeof key!=='string')throw new Error('nokey');
  return r.pushManager.getSubscription().then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:u8(key)})})
 })}).then(function(s){return saveSub(s).then(function(){ls('atl.push','1');return s})})}
function css(){var s=document.createElement('style');s.textContent='.atl-pb{position:fixed;left:12px;right:12px;bottom:14px;z-index:99999;background:#fff;color:#1a1a1a;border:1px solid #e3e3e3;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.18);padding:12px 14px;display:flex;gap:10px;align-items:center;font:14px/1.6 system-ui,Tahoma,sans-serif;direction:rtl;max-width:460px;margin:0 auto}.atl-pb b{display:block;font-size:14px}.atl-pb span{font-size:12.5px;color:#555}.atl-pb button{border:0;border-radius:10px;padding:9px 14px;font:inherit;font-size:13px;cursor:pointer;flex:none}.atl-pb .y{background:#c8102e;color:#fff}.atl-pb .n{background:transparent;color:#777;padding:9px 6px}@media(min-width:768px){.atl-pb{left:16px;right:auto;bottom:16px;max-width:340px;margin:0}}';document.head.appendChild(s)}
function banner(){
 if(document.querySelector('.atl-pb'))return;css();
 var d=document.createElement('div');d.className='atl-pb';
 var t=document.createElement('div');t.style.flex='1';
 var b1=document.createElement('b');b1.textContent='🔔 عايز إشعار لما ينزل خبر جديد؟';
 var sp=document.createElement('span');
 var y=document.createElement('button');y.className='y';y.textContent='اسمح بالإشعارات';
 var n=document.createElement('button');n.className='n';n.textContent='لاحقًا';
 t.appendChild(b1);t.appendChild(sp);d.appendChild(t);
 function close(){if(d.parentNode)d.parentNode.removeChild(d)}
 n.onclick=function(){ls('atl.push.x',String(Date.now()));close()};
 if(IOS&&!STANDALONE){sp.textContent='على الآيفون: دوس زرار المشاركة في Safari ثم «إضافة إلى الشاشة الرئيسية»، وافتح الموقع من الأيقونة، وبعدها فعّل الإشعارات.';d.appendChild(n)}
 else{sp.textContent='بيوصلك إشعار على موبايلك حتى لو الموقع مقفول.';
  y.onclick=function(){y.disabled=true;y.textContent='...';
   Notification.requestPermission().then(function(p){if(p!=='granted'){sp.textContent='الإشعارات مقفولة. افتحها من إعدادات المتصفح لو غيرت رأيك.';y.style.display='none';return}
    return subscribe().then(function(){b1.textContent='تمام ✓ الإشعارات اشتغلت';sp.textContent='هيجيلك إشعار مع كل خبر جديد.';y.style.display='none';n.textContent='تمام';n.onclick=close;setTimeout(close,4000)})
   }).catch(function(){y.disabled=false;y.textContent='اسمح بالإشعارات';sp.textContent='حصلت مشكلة، جرب تاني بعد شوية.'})};
  d.appendChild(y);d.appendChild(n)}
 document.body.appendChild(d)}
function init(){
 if(IOS&&!STANDALONE){var x=+ls('atl.push.x')||0;if(!x||Date.now()-x>7*864e5)setTimeout(banner,4000);return}
 if(!CAN)return;
 if(Notification.permission==='granted'){subscribe().catch(function(){});return}
 if(Notification.permission==='denied')return;
 var x2=+ls('atl.push.x')||0;if(x2&&Date.now()-x2<3*864e5)return;
 setTimeout(banner,4000)}
window.AtlPushSend=function(pr,title,body){
 return fetch(SBH+'/functions/v1/atlas-push',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:pr.name,pin:pr.dh,title:String(title||'').slice(0,100),body:String(body||'').slice(0,200)})}).then(function(r){return r.json()}).catch(function(){return null})};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
