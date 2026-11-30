/* Admin analytics dashboard (admins only). Reads atlas_admin_stats. */
(function(){
var css='.ad-w{padding:14px 14px 28px;display:flex;flex-direction:column;gap:14px}.ad-k{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.ad-t{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px;box-shadow:0 2px 8px rgba(20,40,80,.06)}.ad-t b{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:26px;color:var(--ink);margin-top:6px}.ad-t span{font-size:12px;color:var(--mut)}.ad-t i{display:inline-block;width:8px;height:8px;border-radius:50%;background:#22c55e}.ad-t em{font-style:normal;font-size:12px;font-weight:700;background:#d9f5e3;color:#14703a;border-radius:99px;padding:3px 9px}.ad-t em.dn{background:#fde4e4;color:#a12b2b}.ad-c{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px;box-shadow:0 2px 8px rgba(20,40,80,.06)}.ad-h{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;font-weight:700;color:var(--ink)}.ad-h small{font-weight:400;color:var(--mut);font-size:12px}.ad-tb{width:100%;border-collapse:collapse;font-size:13px}.ad-tb th{background:var(--pink);color:var(--mut);font-weight:600;text-align:start;padding:8px}.ad-tb td{padding:9px 8px;border-top:1px solid var(--line);color:var(--ink);vertical-align:middle}.ad-tb td.nm{display:flex;align-items:center;gap:8px}.ad-av{flex:none;width:22px;height:22px;border-radius:50%;color:#fff;font-size:11px;font-weight:700;display:inline-flex;align-items:center;justify-content:center}.ad-sv{font-weight:700;font-size:12px}.ad-p{white-space:nowrap;display:inline-block;padding:2px 10px;border-radius:99px;font-size:12px;background:#eef1f7;color:var(--mut)}.ad-p.on{background:#d9f5e3;color:#14703a}.ad-e{color:var(--mut);font-size:13px;padding:10px 0;text-align:center}.ad-tip{position:absolute;pointer-events:none;background:#fff;border:1px solid var(--line);border-radius:8px;padding:5px 10px;font-size:12px;color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.15);white-space:nowrap}.ad-tip b{margin-inline-end:6px}.ad-tip small{display:block;color:var(--mut)}.ad-dv{width:14px;height:14px;vertical-align:-2px;color:var(--mut)}'
+'html[data-theme="dark"] .ad-t,html[data-theme="dark"] .ad-c{background:#141e33;box-shadow:none}html[data-theme="dark"] .ad-tip{background:#0e1523}html[data-theme="dark"] .ad-p{background:#1d2945}html[data-theme="dark"] .ad-p.on,html[data-theme="dark"] .ad-t em{background:#0f3a25;color:#7be3a6}html[data-theme="dark"] .ad-t em.dn{background:#40181b;color:#f2a1a1}'
+'@media(max-width:767px){.ad-tb{font-size:12px}.ad-tb td,.ad-tb th{padding:8px 5px}}@media(min-width:768px){.ad-w{max-width:980px;margin:0 auto}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
function ar(n){return String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
var COL=['#3b6fe0','#7c5ce0','#e0527a','#2fae6b','#14a3b8'];
var PH='<svg class="ad-dv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/></svg>',DT='<svg class="ad-dv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>';
function dayLbl(s){var d=new Date(String(s).slice(0,10)+'T12:00:00');try{return d.toLocaleDateString('ar-EG',{day:'numeric',month:'long',weekday:'long'})}catch(e){return String(s).slice(0,10)}}
function ago(t){var s=(Date.now()-new Date(t).getTime())/1000;if(s<90)return 'الآن';if(s<3600)return 'قبل '+ar(Math.round(s/60))+' دقائق';return 'قبل '+ar(Math.round(s/3600))+' ساعة'}
window.AtlDash=function(c){var h=c.h,d=h('div');d.appendChild(c.top('تسجيلات الدخول','للأدمن بس',function(){c.go('admin')}));
 var w=h('div',{class:'ad-w'},[h('div',{class:'atl-note warn'},['جاري التحميل...'])]);d.appendChild(w);
 var pr=c.pr;if(!pr||!pr.dh){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['سجل دخول بحساب الأدمن']));return d}
 c.rpc('atlas_admin_stats',{p_name:pr.name,p_pin:pr.dh}).then(function(r){w.innerHTML='';
  if(!r||r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},[r&&r.status==='locked'?'الحساب مقفول مؤقتاً':'مفيش صلاحية']));return}
  function tile(l,v,x){return h('div',{class:'ad-t'},[h('span',{},[l]),h('b',{},[ar(v)].concat(x||[]))])}
  var pc=null;if(r.visitors_prev7>0)pc=Math.round((r.visitors7-r.visitors_prev7)*100/r.visitors_prev7);
  var pe=pc==null?null:h('em',{class:pc<0?'dn':''},[(pc>=0?'+':'-')+ar(Math.abs(pc))+'%']);
  w.appendChild(h('div',{class:'ad-k'},[tile('الزوار (٧ أيام)',r.visitors7,pe?[pe]:[]),tile('متصل الآن',r.online,[h('i')]),tile('دخول اليوم',r.today)]));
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
  var tc=h('div',{class:'ad-c'});tc.appendChild(h('div',{class:'ad-h'},[h('span',{},['آخر تسجيلات الدخول']),h('small',{style:'cursor:pointer;color:var(--r)',onclick:function(){c.go('adminlogins')}},['عرض الكل ‹'])]));
  if(!rows.length)tc.appendChild(h('div',{class:'ad-e'},['لسه مفيش نشاط النهاردة']));
  else{var tb=h('table',{class:'ad-tb'});var hd=h('tr');['الاسم','الجهاز','الوقت','الحل · دخل على','الحالة'].forEach(function(t){hd.appendChild(h('th',{},[t]))});tb.appendChild(hd);
   rows.forEach(function(u,j){var nm=u.name||'';var td0=h('td',{class:'nm'},[h('span',{class:'ad-av',style:'background:'+COL[j%COL.length]},[nm.charAt(0)||'؟']),h('span',{},[nm])]);
    var dv=h('td');dv.innerHTML=u.device==='phone'?PH:DT;
    var sv=u.solved>0?h('td',{},[h('span',{class:'ad-sv'},['حل '+ar(u.solved)]),' · '+(u.mode==='random'?'اختبار عشوائي':(u.subject?'أسئلة '+u.subject:'مواد'))]):h('td',{},['—']);
    var tr=h('tr');tr.appendChild(td0);tr.appendChild(dv);tr.appendChild(h('td',{},[ago(u.last_at)]));tr.appendChild(sv);
    tr.appendChild(h('td',{},[h('span',{class:'ad-p'+(u.online?' on':'')},[u.online?'متصل':'غير متصل'])]));tb.appendChild(tr)});tc.appendChild(tb)}
  w.appendChild(tc)}).catch(function(){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['مفيش اتصال']))});
 return d}})();
