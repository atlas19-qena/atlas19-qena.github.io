/* Early data: start the server requests now, while the scripts download. The app reuses them (same call, once) instead of asking again. */
(function(){try{var C=localStorage.getItem('atlas.cur')||'';if(!C||C==='~guest')return;var p=JSON.parse(localStorage.getItem('atlas.profiles')||'{}')[C];if(!p||!p.dh)return;
var U='https://aohuvtnukfkbebyrzdol.supabase.co/rest/v1/rpc/',K='sb_publishable_oK96E2HQQHbbleN-ZNnZSA_JHfcefWV',E=window.__early={};
function go(fn,b){var k=fn+JSON.stringify(b),q={t:Date.now()};q.p=fetch(U+fn,{method:'POST',headers:{apikey:K,'Content-Type':'application/json'},body:JSON.stringify(b)}).then(function(r){if(!r.ok)throw new Error('http'+r.status);return r.json()});q.p.catch(function(){});E[k]=q}
go('atlas_login',{p_name:p.name,p_pin:p.dh,p_create:false});go('atlas_news_get',{});go('atlas_content_get',{p_name:p.name,p_pin:p.dh});go('atlas_modules_get',{p_name:p.name,p_pin:p.dh});go('atlas_q_edits_get',{p_name:p.name,p_pin:p.dh})}catch(e){}})();
