/* Early data: start the server requests now, while the scripts download. The app reuses them (same call, once) instead of asking again. */
(function(){try{var C=localStorage.getItem('atlas.cur')||'';if(!C||C==='~guest')return;var p=JSON.parse(localStorage.getItem('atlas.profiles')||'{}')[C];if(!p||!p.dh)return;
var U='https://aohuvtnukfkbebyrzdol.supabase.co/rest/v1/rpc/',K='sb_publishable_oK96E2HQQHbbleN-ZNnZSA_JHfcefWV',E=window.__early={};
function go(fn,b){var k=fn+JSON.stringify(b),q={t:Date.now()};q.p=fetch(U+fn,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('http'+r.status);return r.json()});q.p.catch(function(){});E[k]=q}
go('atlas_login',{p_name:p.name,p_pin:p.dh,p_create:false});go('atlas_news_get',{});go('atlas_content_get',{p_name:p.name,p_pin:p.dh});go('atlas_modules_get',{p_name:p.name,p_pin:p.dh});go('atlas_q_edits_get',{p_name:p.name,p_pin:p.dh})}catch(e){}})();
/* Loading screen progress. Real, measured: counts the site scripts as they finish downloading
   (browser resource timing), holds at 95% until the app has actually drawn, then fades out. */
(function(){
 var o=document.getElementById('atlas-loading');if(!o)return;
 var bar=o.querySelector('.al-bar i'),pct=o.querySelector('.al-pct');
 var n=parseInt(o.getAttribute('data-n'),10)||20,seen={},got=0,shown=0,fin=false,mo=null,po=null,tm=null,t0=Date.now();
 function set(p){p=Math.max(shown,Math.min(100,p));shown=p;if(bar)bar.style.width=p+'%';if(pct)pct.textContent=Math.round(p)+'%'}
 function rendered(){var a=document.getElementById('app');return !!a&&a.children.length>0&&!a.querySelector('.seo-pre')}
 function done(){if(fin)return;fin=true;set(100);if(mo)mo.disconnect();if(po)po.disconnect();clearInterval(tm);
  setTimeout(function(){o.classList.add('done');setTimeout(function(){if(o.parentNode)o.parentNode.removeChild(o)},450)},120)}
 function count(list){for(var i=0;i<list.length;i++){var e=list[i];if(e.initiatorType==='script'&&/\.js(\?|$)/.test(e.name)&&!seen[e.name]){seen[e.name]=1;got++}}
  set(Math.min(95,got/n*95))}
 function check(){if(rendered())done()}
 try{po=new PerformanceObserver(function(l){count(l.getEntries());check()});po.observe({type:'resource',buffered:true})}catch(e){}
 try{count(performance.getEntriesByType('resource'))}catch(e){}
 try{var a=document.getElementById('app')||document.documentElement;mo=new MutationObserver(check);mo.observe(document.documentElement,{childList:true,subtree:true})}catch(e){}
 tm=setInterval(function(){try{count(performance.getEntriesByType('resource'))}catch(e){}check();if(Date.now()-t0>40000){fin=true;clearInterval(tm);if(o.parentNode)o.parentNode.removeChild(o)}},400);
 set(2);
 /* Repeat visits: register the asset cache worker once the page has loaded (so it never competes with first load). */
 try{var sw=o.getAttribute('data-sw'),sc=o.getAttribute('data-swscope');
  if(sw&&'serviceWorker' in navigator){window.addEventListener('load',function(){setTimeout(function(){navigator.serviceWorker.register(sw,sc?{scope:sc}:undefined).then(function(){return navigator.serviceWorker.ready}).then(function(rg){var us=[];performance.getEntriesByType('resource').forEach(function(e){if(e.name.indexOf(location.origin)===0&&/\?v=/.test(e.name))us.push(e.name)});if(rg.active&&us.length)rg.active.postMessage({atlCache:us})}).catch(function(){})},1500)})}}catch(e){}
})();
