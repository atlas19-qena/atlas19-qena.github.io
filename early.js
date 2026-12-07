/* Early data: start the server requests now, while the scripts download. The app reuses them (same call, once) instead of asking again. */
(function(){try{var C=localStorage.getItem('atlas.cur')||'';if(!C||C==='~guest')return;var p=JSON.parse(localStorage.getItem('atlas.profiles')||'{}')[C];if(!p||!p.dh)return;
var U='https://aohuvtnukfkbebyrzdol.supabase.co/rest/v1/rpc/',K='sb_publishable_oK96E2HQQHbbleN-ZNnZSA_JHfcefWV',E=window.__early={};
function go(fn,b){var k=fn+JSON.stringify(b),q={t:Date.now()};q.p=fetch(U+fn,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('http'+r.status);return r.json()});q.p.catch(function(){});E[k]=q}
go('atlas_login',{p_name:p.name,p_pin:p.dh,p_create:false});go('atlas_news_get',{});go('atlas_content_get',{p_name:p.name,p_pin:p.dh});go('atlas_modules_get',{p_name:p.name,p_pin:p.dh});go('atlas_q_edits_get',{p_name:p.name,p_pin:p.dh});go('atlas_my_replies',{p_name:p.name,p_pin:p.dh});go('atlas_help_mine',{p_name:p.name,p_pin:p.dh});go('atlas_fav_get',{p_name:p.name,p_pin:p.dh});go('atlas_extra_get',{p_name:p.name,p_pin:p.dh})}catch(e){}})();

/* perf: load only what this screen size needs, and only what this user can use. */
(function(){try{
var W=window,D=document;
/* 1) phone bundle + phone icons: narrow screens only, written here so the parser keeps their defer order */
var narrow=(W.innerWidth||D.documentElement.clientWidth||999)<768;
if(narrow){D.write('<script defer src="12-phone-icons.min.js?v=20261205y1"><\/script><script defer src="6-phone-k9.min.js?v=20261207k9"><\/script>')}
/* 2) screen-specific stylesheets preloaded above, switched on as soon as the document is parsed */
function swap(){var l=D.querySelectorAll('link[data-swap]');for(var i=0;i<l.length;i++){l[i].rel='stylesheet';l[i].removeAttribute('data-swap')}}
if(D.readyState==='loading'){D.addEventListener('DOMContentLoaded',swap)}else{swap()}
/* 3) Jack (admin only): ask the app whether this account is an admin, then load it */
var jack=0;
function maybeJack(){if(jack)return;try{if(W.__ATLADM&&W.__ATLADM()){jack=1;var s=D.createElement('script');s.src='jack-site.js?v=20261208w';s.defer=true;D.head.appendChild(s)}}catch(e){}}
var n=0,t=setInterval(function(){maybeJack();if(jack||++n>60){clearInterval(t)}},500);
D.addEventListener('click',maybeJack,true);
}catch(e){}})();
