/* Admin analytics dashboard (admins only). Reads atlas_admin_stats. */
(function(){
var css='.ad-w{padding:14px 14px 28px;display:flex;flex-direction:column;gap:14px}.ad-k{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.ad-k:has(.ad-t:nth-child(4)){grid-template-columns:repeat(2,1fr)}@media(min-width:768px){.ad-k:has(.ad-t:nth-child(4)){grid-template-columns:repeat(4,1fr)}}.ad-sub{font-size:11px;color:var(--mut);margin-top:2px}.ad-t{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(20,40,80,.06)}.ad-t b{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:26px;color:var(--ink);margin-top:6px}.ad-t span{font-size:12px;color:var(--mut)}.ad-t i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e}.ad-t em{font-style:normal;font-size:12px;font-weight:700;background:#d9f5e3;color:#14703a;border-radius:99px;padding:3px 9px}.ad-t em.dn{background:#fde4e4;color:#a12b2b}.ad-c{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px;box-shadow:0 2px 8px rgba(20,40,80,.06)}.ad-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-weight:700;color:var(--ink)}.ad-h small{font-weight:400;color:var(--mut);font-size:12px}.ad-tb{width:100%;border-collapse:collapse;font-size:13px}.ad-tb th{background:var(--pink);color:var(--mut);font-weight:600;text-align:start;padding:8px}.ad-tb td{padding:9px 8px;border-top:1px solid var(--line);color:var(--ink);vertical-align:middle}.ad-tb td.nm{display:flex;align-items:center;gap:8px}.ad-av{flex:none;width:22px;height:22px;border-radius:50%;color:#fff;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}.ad-sv{font-weight:700;font-size:12px}.ad-p{white-space:nowrap;display:inline-block;padding:2px 10px;border-radius:99px;font-size:12px;background:#eef1f7;color:var(--mut)}.ad-p.on{background:#d9f5e3;color:#14703a}.ad-e{color:var(--mut);font-size:13px;padding:10px 0;text-align:center}.ad-tip{position:absolute;pointer-events:none;background:#fff;border:1px solid var(--line);border-radius:8px;padding:5px 10px;font-size:12px;color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.15);white-space:nowrap}.ad-tip b{margin-inline-end:6px}.ad-tip small{display:block;color:var(--mut)}.ad-dv{width:14px;height:14px;vertical-align:-2px;color:var(--mut)}'
+'html[data-theme="dark"] .ad-t,html[data-theme="dark"] .ad-c{background:#141e33;box-shadow:none}html[data-theme="dark"] .ad-tip{background:#0e1523}html[data-theme="dark"] .ad-p{background:#1d2945}html[data-theme="dark"] .ad-p.on,html[data-theme="dark"] .ad-t em{background:#0f3a25;color:#7be3a6}html[data-theme="dark"] .ad-t em.dn{background:#40181b;color:#f2a1a1}'
+'@media(max-width:767px){.ad-tb{font-size:12px}.ad-tb td,.ad-tb th{padding:8px 5px}}@media(min-width:768px){.ad-w{max-width:980px;margin:0 auto}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
var COL=['#3b6fe0','#7c5ce0','#e0527a','#2fae6b','#14a3b8'];
var PH='<svg class="ad-dv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',DT='<svg class="ad-dv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>';
function dayLbl(s){var d=new Date(String(s).slice(0,10)+'T12:00:00');try{return d.toLocaleDateString('ar-EG',{day:'numeric',month:'long',weekday:'long'})}catch(e){return String(s).slice(0,10)}}
function ago(t){var s=(Date.now()-new Date(t).getTime())/1000;if(s<90)return 'الآن';if(s<3600)return 'قبل '+ar(Math.round(s/60))+' دقائق';return 'قبل '+ar(Math.round(s/3600))+' ساعة'}

var css2='.ad-menu{display:grid;grid-template-columns:1fr;gap:12px}.ad-menu>.ad-k{margin-bottom:2px}.ad-mc{position:relative}.ad-mc .atl-ico{font-size:0!important;width:44px;height:44px;display:inline-flex;align-items:center;justify-content:center;border-radius:12px;background:#e8efff;color:#2f6df0;border:1px solid rgba(47,109,240,.25)}.ad-mc .atl-ico svg{width:22px;height:22px}.ad-mc-reports .atl-ico{background:#ffe6ee;color:#e0527a;border-color:rgba(224,82,122,.3)}.ad-mc-hinbox .atl-ico{background:#e1f7ea;color:#2fae6b;border-color:rgba(47,174,107,.3)}.ad-mc-qed .atl-ico{background:#fff1d6;color:#e29a1b;border-color:rgba(226,154,27,.35)}'
+'.ad-chip{flex:none;font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;background:#e8edf7;color:#27406f}.ad-chip.amber{background:#fff1d6;color:#8a5a0a}.ad-s{width:100%;margin-bottom:12px;padding:12px 14px;border-radius:14px}'
+'html[data-theme="dark"] .ad-mc .atl-ico{background:#16284d;border-color:rgba(100,150,255,.3)}html[data-theme="dark"] .ad-mc-reports .atl-ico{background:#3a1a2a}html[data-theme="dark"] .ad-mc-hinbox .atl-ico{background:#123a2a}html[data-theme="dark"] .ad-mc-qed .atl-ico{background:#3a2c12}html[data-theme="dark"] .ad-chip{background:#1d2945;color:#c9d9f7}html[data-theme="dark"] .ad-chip.amber{background:#3a2c12;color:#f2c879}'
+'.ad-shell{display:flex;gap:18px;align-items:flex-start;max-width:1180px;margin:0 auto;padding:0 var(--dk-pad,24px)}.ad-shell>.ad-main{flex:1;min-width:0}.ad-side{flex:none;width:208px;position:sticky;top:96px;background:linear-gradient(180deg,#1f3a68,#14264a);border-radius:18px;padding:16px 10px;display:flex;flex-direction:column;gap:6px;margin-top:18px}.ad-side .lg{align-self:center;width:54px;height:54px;border-radius:50%;border:2px solid #e6c88f;color:#e6c88f;font-weight:800;display:flex;align-items:center;justify-content:center;margin-bottom:8px}.ad-side a{display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:10px;color:#dbe5f7;font-size:13px;font-weight:600;cursor:pointer;text-decoration:none;border:0;background:none;text-align:start}.ad-side a:hover{background:rgba(255,255,255,.08)}.ad-side a.on{background:#2f5fb0;color:#fff}.ad-side svg{width:16px;height:16px;flex:none}'
+'html[data-theme="dark"] .ad-side{background:linear-gradient(180deg,#14213d,#0b1424)}'
+'@media(min-width:768px){.ad-menu{grid-template-columns:repeat(2,minmax(0,1fr))}.ad-menu>.ad-k{grid-column:1/-1}.ad-shell .ad-main .atl-wrap:has(>.ad-set){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.ad-shell .ad-main .atl-wrap:has(>.ad-set)>:not(.ad-set){grid-column:1/-1}}';
var st2=document.createElement('style');st2.textContent=css2;document.head.appendChild(st2);
var IC={clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',flag:'<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',chat:'<path d="M21 12a8 8 0 0 1-11.5 7.2L4 20l1-4.5A8 8 0 1 1 21 12z"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>',home:'<path d="M3 11l9-8 9 8M5 10v10h14V10"/>'};
function svg(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+IC[k]+'</svg>'}
var NAV=[['admin','لوحة الأدمن','home'],['admdash','تسجيلات الدخول','clock'],['reports','بلاغات الأسئلة','flag'],['hinbox','رسائل المساعدة','chat'],['qed','محرر الأسئلة','pen']];
window.AtlDash=function(c){var h=c.h,d=h('div');d.appendChild(c.top('تسجيلات الدخول','للأدمن بس',function(){c.go('admin')}));
 var w=h('div',{class:'ad-w'},[h('div',{class:'atl-note warn'},['جاري التحميل...'])]);d.appendChild(w);
 var pr=c.pr;if(!pr||!pr.dh){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['سجل دخول بحساب الأدمن']));return d}
 Promise.all([c.rpc('atlas_admin_stats',{p_name:pr.name,p_pin:pr.dh}),c.rpc('atlas_admin_list',{p_name:pr.name,p_pin:pr.dh}).catch(function(){return null})]).then(function(rr){var r=rr[0],ul=rr[1];w.innerHTML='';
  if(!r||r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},[r&&r.status==='locked'?'الحساب مقفول مؤقتاً':'مفيش صلاحية']));return}
  var users=(ul&&ul.status==='ok')?(ul.users||[]):null;
  function tile(l,v,x){return h('div',{class:'ad-t'},[h('span',{},[l]),h('b',{},[ar(v)].concat(x||[]))])}
  var pc=null;if(r.visitors_prev7>0)pc=Math.round((r.visitors7-r.visitors_prev7)*100/r.visitors_prev7);
  var pe=pc==null?null:h('em',{class:pc<0?'dn':''},[(pc>=0?'+':'-')+ar(Math.abs(pc))+'%']);
  w.appendChild(h('div',{class:'ad-k'},[tile('الزوار (٧ أيام)',r.visitors7,pe?[pe]:[]),tile('متصل الآن',r.online,[h('i')]),tile('دخول اليوم',r.today)].concat(users?[tile('المسجلين',users.length)]:[])));
  var days=(r.daily||[]).map(function(x){return {d:String(x.day).slice(0,10),n:x.n}});if(days.length<2)days=[{d:'',n:0},{d:'',n:0}];
  var mx=Math.max.apply(null,days.map(function(x){return x.n}).concat([1])),W=300,H=90,P=8,PX=18,N=days.length-1,
   pts=days.map(function(x,j){return [PX+j*(W-2*PX)/N,H-P-(x.n/mx)*(H-2*P)]});
  var ln=pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' '),ar2='M'+pts[0][0]+','+(H-P)+' L'+ln.replace(/ /g,' L')+' L'+pts[N][0]+','+(H-P)+'Z';
  var cd=h('div',{class:'ad-c',style:'position:relative'});cd.appendChild(h('div',{class:'ad-h'},[h('span',{},['الزيارات اليومية']),h('small',{},['٧ أيام'])]));
  var svg='<svg viewBox="0 0 '+W+' '+(H+16)+'" width="100%" style="display:block;direction:ltr;max-width:640px;margin:26px auto 0"><defs><linearGradient id="adg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6df0" stop-opacity=".25"/><stop offset="1" stop-color="#2f6df0" stop-opacity="0"/></linearGradient></defs><path d="'+ar2+'" fill="url(#adg)"/><polyline points="'+ln+'" fill="none" stroke="#2f6df0" stroke-width="2"/>'
   +pts.map(function(p,j){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="'+(j===N?4:3)+'" fill="#2f6df0" stroke="#fff" stroke-width="1" data-i="'+j+'" style="cursor:pointer"/>'}).join('')
   +days.map(function(x,j){return '<text x="'+pts[j][0]+'" y="'+(H+11)+'" font-size="9" text-anchor="middle" fill="#8a96ad">'+(x.d?ar(+x.d.slice(8,10))+'/'+ar(+x.d.slice(5,7)):'')+'</text>'}).join('')+'</svg>';
  var holder=h('div');holder.innerHTML=svg;cd.appendChild(holder);var tip=h('div',{class:'ad-tip'});cd.appendChild(tip);
  function show(j){var x=days[j],t=holder.querySelector('circle[data-i="'+j+'"]');tip.innerHTML='<b>'+ar(x.n)+' زائر</b><small>'+(x.d?dayLbl(x.d):'')+'</small>';var b=cd.getBoundingClientRect(),q=t.getBoundingClientRect();tip.style.left=Math.max(4,Math.min(q.left-b.left-tip.offsetWidth+10,b.width-tip.offsetWidth-4))+'px';tip.style.top=Math.max(30,q.top-b.top-tip.offsetHeight-8)+'px'}
  holder.addEventListener('click',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-i')!=null)show(+t.getAttribute('data-i'))});
  w.appendChild(cd);setTimeout(function(){if(cd.isConnected)show(N)},60);
  var rows=r.recent||[];
  var tc=h('div',{class:'ad-c'});tc.appendChild(h('div',{class:'ad-h'},[h('span',{},['آخر تسجيلات الدخول']),h('small',{},['اليوم'])]));
  if(!rows.length)tc.appendChild(h('div',{class:'ad-e'},['لسه مفيش نشاط النهاردة']));
  else{var tb=h('table',{class:'ad-tb'});var hd=h('tr');['الاسم','الجهاز','الوقت','الحل · دخل على','الحالة'].forEach(function(t){hd.appendChild(h('th',{},[t]))});tb.appendChild(hd);
   rows.forEach(function(u,j){var nm=u.name||'';var td0=h('td',{class:'nm'},[h('span',{class:'ad-av',style:'background:'+COL[j%COL.length]},[nm.charAt(0)||'؟']),h('span',{},[nm])]);
    var dv=h('td');dv.innerHTML=u.device==='phone'?PH:DT;
    var sv=u.solved>0?h('td',{},[h('span',{class:'ad-sv'},['حل '+ar(u.solved)]),' · '+(u.mode==='random'?'اختبار عشوائي':(u.subject?'أسئلة '+u.subject:'مواد'))]):h('td',{},['—']);
    var tr=h('tr');tr.appendChild(td0);tr.appendChild(dv);tr.appendChild(h('td',{},[ago(u.last_at)]));tr.appendChild(sv);
    tr.appendChild(h('td',{},[h('span',{class:'ad-p'+(u.online?' on':'')},[u.online?'متصل':'غير متصل'])]));tb.appendChild(tr)});tc.appendChild(tb)}
  w.appendChild(tc);
  if(users){var lc=h('div',{class:'ad-c'});lc.appendChild(h('div',{class:'ad-h'},[h('span',{},['كل المسجلين']),h('small',{},[ar(users.length)+' حساب'])]));
   var qs=h('input',{type:'search',class:'atl-in ad-s',placeholder:'ابحث بالاسم'});lc.appendChild(qs);
   var us2=users.slice().sort(function(a,b){return (b.last_seen?new Date(b.last_seen).getTime():0)-(a.last_seen?new Date(a.last_seen).getTime():0)});
   function ft(t){if(!t)return '—';try{return new Date(t).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}catch(e){return String(t).slice(0,16)}}
   function fd(t){if(!t)return '—';try{return new Date(t).toLocaleDateString('ar-EG',{day:'numeric',month:'short'})}catch(e){return String(t).slice(0,10)}}
   var tb2=h('table',{class:'ad-tb'});var hd2=h('tr');['الاسم','آخر ظهور','التسجيل','دخول','أسئلة','أخطاء'].forEach(function(t){hd2.appendChild(h('th',{},[t]))});tb2.appendChild(hd2);
   us2.forEach(function(u,j){var tot=0;Object.keys(u.counts||{}).forEach(function(k){tot+=u.counts[k]||0});var tr=h('tr',{class:'ad-ur','data-n':(u.name||'').toLowerCase()});
    tr.appendChild(h('td',{class:'nm'},[h('span',{class:'ad-av',style:'background:'+COL[j%COL.length]},[(u.name||'').charAt(0)||'؟']),h('span',{},[(u.name||'')+(u.admin?' · أدمن':'')])]));
    if(u.hidden){tr.appendChild(h('td',{},['مخفي']));[1,2,3,4].forEach(function(){tr.appendChild(h('td',{},['—']))})}
    else{var td=h('td',{},[u.last_seen?c.ago(u.last_seen):'—',h('div',{class:'ad-sub'},[ft(u.last_seen)])]);tr.appendChild(td);tr.appendChild(h('td',{},[fd(u.created_at)]));tr.appendChild(h('td',{},[ar(u.logins||0)]));tr.appendChild(h('td',{},[ar(tot)]));tr.appendChild(h('td',{},[ar(u.mistakes||0)]))}
    tb2.appendChild(tr)});
   qs.addEventListener('input',function(){var q=qs.value.trim().toLowerCase();[].forEach.call(tb2.querySelectorAll('.ad-ur'),function(r){r.style.display=(!q||r.getAttribute('data-n').indexOf(q)>=0)?'':'none'})});
   var sc=h('div',{style:'overflow-x:auto'});sc.appendChild(tb2);lc.appendChild(sc);w.appendChild(lc)}
  }).catch(function(){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['مفيش اتصال']))});
 return d}
window.AtlDash.wrap=function(v,el,go){if(!window.matchMedia('(min-width:768px)').matches)return el;var act=v==='adminlogins'?'admdash':(v.indexOf('qed')===0?'qed':v);
 var side=document.createElement('nav');side.className='ad-side';side.innerHTML='<div class="lg">A19</div>';
 NAV.forEach(function(n){var a=document.createElement('a');a.setAttribute('role','link');a.tabIndex=0;if(n[0]===act)a.className='on';a.innerHTML=svg(n[2])+'<span>'+n[1]+'</span>';a.addEventListener('click',function(){go(n[0])});a.addEventListener('keydown',function(e){if(e.key==='Enter')go(n[0])});side.appendChild(a)});
 var sh=document.createElement('div');sh.className='ad-shell';var mn=document.createElement('div');mn.className='ad-main';mn.appendChild(el);sh.appendChild(side);sh.appendChild(mn);return sh};
window.AtlDash.menu=function(c,w){var h=c.h;w.classList.add('ad-menu');
 [['admdash','clock'],['reports','flag'],['hinbox','chat'],['qed','pen']].forEach(function(x){var ic=w.querySelector('.ad-mc-'+x[0]+' .atl-ico');if(ic)ic.innerHTML=svg(x[1])});
 function chip(k,t){var b=w.querySelector('.ad-mc-'+k);if(!b)return;var o=b.querySelector('.ad-chip');if(o)o.remove();b.appendChild(h('span',{class:'ad-chip'},[t]))}
 chip('qed',ar(c.nSets)+' مجموعات');
 var pr=c.pr;if(!pr||!pr.dh)return;
 var kw=h('div',{class:'ad-k'});w.insertBefore(kw,w.firstChild);
 function tl(l,v,x){return h('div',{class:'ad-t'},[h('span',{},[l]),h('b',{},[ar(v)].concat(x||[]))])}
 c.rpc('atlas_admin_stats',{p_name:pr.name,p_pin:pr.dh}).then(function(r){if(!r||r.status!=='ok')return;var pc=null;if(r.visitors_prev7>0)pc=Math.round((r.visitors7-r.visitors_prev7)*100/r.visitors_prev7);
  var pe=pc==null?null:h('em',{class:pc<0?'dn':''},[(pc>=0?'+':'-')+ar(Math.abs(pc))+'%']);
  kw.appendChild(tl('الزوار (٧ أيام)',r.visitors7,pe?[pe]:[]));kw.appendChild(tl('متصل الآن',r.online,[h('i')]));kw.appendChild(tl('دخول اليوم',r.today));chip('admdash',ar(r.online)+' متصل')}).catch(function(){});
 c.rpc('atlas_report_list',{p_name:pr.name,p_pin:pr.dh}).then(function(r){if(!r||r.status!=='ok')return;var n=(r.reports||[]).filter(function(x){return x.status==='open'&&!(x.reply&&String(x.reply).trim())}).length;chip('reports',ar(n)+' جديد')}).catch(function(){});
 c.rpc('atlas_help_list',{p_name:pr.name,p_pin:pr.dh}).then(function(r){if(!r||r.status!=='ok')return;var n=(r.msgs||[]).filter(function(x){return !x.reply}).length;chip('hinbox',ar(n)+' رسالة')}).catch(function(){})};
})();
