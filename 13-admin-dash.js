/* Admin analytics dashboard (admins only). Reads the existing admin list; collects nothing new. */
(function(){
var css='.ad-w{padding:14px 14px 28px;display:flex;flex-direction:column;gap:14px}.ad-k{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.ad-t{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(20,40,80,.06)}.ad-t b{display:block;font-size:26px;color:var(--ink);margin-top:6px}.ad-t span{font-size:12px;color:var(--mut)}.ad-t i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e;margin-inline-start:6px}.ad-c{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px;box-shadow:0 2px 8px rgba(20,40,80,.06)}.ad-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-weight:700;color:var(--ink)}.ad-h small{font-weight:400;color:var(--mut);font-size:12px}.ad-tb{width:100%;border-collapse:collapse;font-size:13px}.ad-tb th{background:var(--pink);color:var(--mut);font-weight:600;text-align:start;padding:8px}.ad-tb td{padding:9px 8px;border-top:1px solid var(--line);color:var(--ink)}.ad-p{white-space:nowrap;display:inline-block;padding:2px 10px;border-radius:99px;font-size:12px;background:#eef1f7;color:var(--mut)}.ad-p.on{background:#d9f5e3;color:#14703a}.ad-e{color:var(--mut);font-size:13px;padding:10px 0;text-align:center}.ad-tip{position:absolute;pointer-events:none;background:#fff;border:1px solid var(--line);border-radius:8px;padding:4px 8px;font-size:12px;color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.15);display:none;white-space:nowrap}'
+'html[data-theme="dark"] .ad-t,html[data-theme="dark"] .ad-c{background:#141e33;box-shadow:none}html[data-theme="dark"] .ad-tip{background:#0e1523}html[data-theme="dark"] .ad-p{background:#1d2945}html[data-theme="dark"] .ad-p.on{background:#0f3a25;color:#7be3a6}'
+'@media(max-width:767px){.ad-tb .ad-hd{display:none}}@media(min-width:768px){.ad-w{max-width:980px;margin:0 auto}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function dkey(t){var d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
window.AtlDash=function(c){var h=c.h,d=h('div');d.appendChild(c.top('لوحة التحليلات','للأدمن بس',function(){c.go('admin')}));
 var w=h('div',{class:'ad-w'},[h('div',{class:'atl-note warn'},['جاري التحميل...'])]);d.appendChild(w);
 var pr=c.pr;if(!pr||!pr.dh){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['سجل دخول بحساب الأدمن']));return d}
 c.rpc('atlas_admin_list',{p_name:pr.name,p_pin:pr.dh}).then(function(r){w.innerHTML='';
  if(!r||r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},[r&&r.status==='locked'?'الحساب مقفول مؤقتاً':'مفيش صلاحية']));return}
  var us=(r.users||[]).filter(function(u){return !u.hidden}),now=Date.now(),on=0,td=0,tk=dkey(now);
  us.forEach(function(u){if(!u.last_seen)return;var s=now-new Date(u.last_seen).getTime();if(s<5*60000)on++;if(dkey(u.last_seen)===tk)td++});
  function tile(l,v,x){return h('div',{class:'ad-t'},[h('span',{},[l]),h('b',{},[ar(v)].concat(x?[h('i')]:[]))])}
  w.appendChild(h('div',{class:'ad-k'},[tile('كل الحسابات',us.length),tile('متصل الآن',on,1),tile('دخلوا النهاردة',td)]));
  /* chart: new accounts per day, last 7 days */
  var days=[],i;for(i=6;i>=0;i--){var dt=new Date(now-i*86400000);days.push({k:dkey(dt),l:dt.getDate()+'/'+(dt.getMonth()+1),n:0})}
  us.forEach(function(u){if(!u.created_at)return;var k=dkey(u.created_at);days.forEach(function(x){if(x.k===k)x.n++})});
  var mx=Math.max.apply(null,days.map(function(x){return x.n}).concat([1])),W=300,H=90,P=8,PX=18,pts=days.map(function(x,j){return [PX+j*(W-2*PX)/6,H-P-(x.n/mx)*(H-2*P)]});
  var ln=pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' '),ar2='M'+pts[0][0]+','+(H-P)+' L'+ln.replace(/ /g,' L')+' L'+pts[6][0]+','+(H-P)+'Z';
  var cd=h('div',{class:'ad-c',style:'position:relative'});cd.appendChild(h('div',{class:'ad-h'},[h('span',{},['حسابات جديدة يومياً']),h('small',{},['آخر ٧ أيام'])]));
  var svg='<svg viewBox="0 0 '+W+' '+(H+16)+'" width="100%" style="display:block;direction:ltr;max-width:560px;margin:0 auto"><defs><linearGradient id="adg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6df0" stop-opacity=".25"/><stop offset="1" stop-color="#2f6df0" stop-opacity="0"/></linearGradient></defs><path d="'+ar2+'" fill="url(#adg)"/><polyline points="'+ln+'" fill="none" stroke="#2f6df0" stroke-width="2"/>'
   +pts.map(function(p,j){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(j===6?4:2.5)+'" fill="#2f6df0" data-i="'+j+'"/>'}).join('')
   +days.map(function(x,j){return '<text x="'+pts[j][0]+'" y="'+(H+11)+'" font-size="9" text-anchor="middle" fill="#8a96ad">'+x.l+'</text>'}).join('')+'</svg>';
  var holder=h('div');holder.innerHTML=svg;cd.appendChild(holder);var tip=h('div',{class:'ad-tip'});cd.appendChild(tip);
  holder.addEventListener('click',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-i')!=null){var x=days[+t.getAttribute('data-i')];tip.textContent=ar(x.n)+' حساب · '+ar(x.l);tip.style.display='block';var b=cd.getBoundingClientRect(),q=t.getBoundingClientRect();tip.style.left=Math.max(4,Math.min(q.left-b.left-30,b.width-tip.offsetWidth-4))+'px';tip.style.top=(q.top-b.top-34)+'px'}else tip.style.display='none'});
  w.appendChild(cd);
  /* table: latest activity */
  var rows=us.filter(function(u){return u.last_seen}).sort(function(a,b){return new Date(b.last_seen)-new Date(a.last_seen)}).slice(0,15);
  var tc=h('div',{class:'ad-c'});tc.appendChild(h('div',{class:'ad-h'},[h('span',{},['آخر النشاط']),h('small',{},['أحدث ١٥'])]));
  if(!rows.length)tc.appendChild(h('div',{class:'ad-e'},['لسه مفيش نشاط']));
  else{var tb=h('table',{class:'ad-tb'});var hd=h('tr');['الاسم','آخر ظهور','أسئلة','دخول','الحالة'].forEach(function(t){hd.appendChild(h('th',{},[t]))});tb.appendChild(hd);
   rows.forEach(function(u){var tot=0;Object.keys(u.counts||{}).forEach(function(k){tot+=u.counts[k]||0});var o=(now-new Date(u.last_seen).getTime())<5*60000;
    var tr=h('tr');tr.appendChild(h('td',{},[u.name+(u.admin?' · أدمن':'')]));tr.appendChild(h('td',{},[c.ago(u.last_seen)]));tr.appendChild(h('td',{},[ar(tot)]));tr.appendChild(h('td',{},[ar(u.logins||0)]));
    tr.appendChild(h('td',{},[h('span',{class:'ad-p'+(o?' on':'')},[o?'متصل':'غير متصل'])]));tb.appendChild(tr)});tc.appendChild(tb)}
  w.appendChild(tc)}).catch(function(){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['مفيش اتصال']))});
 return d}})();
