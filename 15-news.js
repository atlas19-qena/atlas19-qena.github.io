/* Admin news: write a news item that shows in the bell and on home for every student.
   Server: atlas_admin_news_list / _add / _edit / _delete (db/atlas_news.sql). */
(function(){
window.AtlNews=function(c){
 var h=c.h,pr=c.pr,go=c.go,rpc=c.rpc,w=h('div',{class:'atl-wrap',style:'padding-top:14px'}),d=h('div');
 d.appendChild(c.top('الأخبار',null,function(){go('admin')}));
 d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(h('div',{class:'atl-note bad'},['سجل دخول بحساب الأدمن']));return d}
 if(!(c.hasPerm('news')||c.hasPerm('manage_admins'))){w.appendChild(h('div',{class:'atl-note bad'},['مفيش صلاحية. الصلاحية المطلوبة: "كتابة الأخبار".']));return d}

 var note=h('div',{class:'atl-note warn',style:'display:none'});
 function say(t,ok){note.className='atl-note '+(ok?'ok':'warn');note.textContent=t;note.style.display='block'}

 var editing=null;
 var ti=h('input',{class:'atl-in',placeholder:'عنوان الخبر (مطلوب)'});
 var tb=h('textarea',{class:'atl-in',style:'min-height:92px',placeholder:'تفاصيل (اختياري)'});
 var LINK=[['','بدون'],['home','الرئيسية'],['study','المذاكرة']],link='';
 var chips=h('div',{style:'display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 2px'});
 function drawChips(){
  chips.innerHTML='';
  LINK.forEach(function(x){
   var on=x[0]===link;
   chips.appendChild(h('button',{type:'button',class:'atl-btn',style:'flex:none;padding:7px 14px;font-size:13px'+(on?';background:#2f6df0;color:#fff;border-color:#2f6df0':''),onclick:function(){link=x[0];drawChips()}},[x[1]]))})}
 drawChips();

 var pubB=h('button',{type:'button',class:'atl-btn p'},['نشر الخبر']);
 var cancelB=h('button',{type:'button',class:'atl-btn',style:'display:none'},['إلغاء التعديل']);
 var listBox=h('div');

 var form=h('div',{class:'atl-lcard',style:'margin-bottom:14px'},[
  h('h2',{class:'atl-lt'},['خبر جديد']),
  h('p',{class:'atl-sm'},['بيظهر في جرس الإشعارات عند كل الطلبة، وفي الرئيسية.']),
  ti,tb,
  h('div',{class:'atl-sm',style:'margin-top:8px'},['يفتح على']),chips,
  h('div',{style:'display:flex;gap:10px;margin-top:12px'},[pubB,cancelB])
 ]);

 function reset(){editing=null;ti.value='';tb.value='';link='';drawChips();cancelB.style.display='none';pubB.textContent='نشر الخبر'}
 cancelB.addEventListener('click',reset);

 function save(published){
  var t=(ti.value||'').trim();
  if(!t){say('اكتب عنوان الخبر',false);try{ti.focus()}catch(e){};return}
  pubB.disabled=true;say('جاري الحفظ...',true);
  var a={p_name:pr.name,p_pin:pr.dh,p:{title:t,body:(tb.value||'').trim(),link:link,published:published}};
  if(editing)a.p_id=editing;
  rpc(editing?'atlas_admin_news_edit':'atlas_admin_news_add',a).then(function(r){
   pubB.disabled=false;
   if(r&&r.id){var wasEd=editing;say(published?'اتنشر ✓':'اتحفظ كمسودة ✓',true);if(published&&!wasEd&&window.AtlPushSend){window.AtlPushSend(pr,t,(tb.value||'').trim()).then(function(x){if(x&&x.ok)say('اتنشر ✓ واتبعت إشعار لـ '+x.sent+' جهاز',true)})}reset();load();if(window.AtlNewsPull)window.AtlNewsPull(true)}
   else{say('ماتحفظش (مفيش صلاحية أو اتصال)',false)}
  }).catch(function(){pubB.disabled=false;say('مفيش اتصال، جرب تاني',false)})}
 pubB.addEventListener('click',function(){save(true)});

 function fdate(s){return String(s||'').slice(0,10)}
 function load(){
  listBox.innerHTML='';listBox.appendChild(h('div',{class:'atl-note warn'},['جاري التحميل...']));
  rpc('atlas_admin_news_list',{p_name:pr.name,p_pin:pr.dh}).then(function(r){
   listBox.innerHTML='';
   if(!r||r.status!=='ok'){listBox.appendChild(h('div',{class:'atl-note bad'},[r&&r.status==='noperm'?'مفيش صلاحية':'مفيش اتصال']));return}
   var items=r.items||[];
   listBox.appendChild(h('h2',{class:'atl-lt',style:'margin-bottom:6px'},['المنشور']));
   if(!items.length){listBox.appendChild(h('div',{class:'atl-note warn'},['مفيش أخبار لسه.']));return}
   items.forEach(function(x){
    var row=h('div',{style:'padding:10px 0;border-top:1px solid var(--line)'},[
     h('div',{style:'display:flex;gap:8px;align-items:flex-start;justify-content:space-between'},[
      h('b',{style:'font-size:14px;line-height:1.6'},[(x.pinned?'📌 ':'')+x.title]),
      h('span',{class:'ad-chip'+(x.published?'':' amber')},[x.published?'منشور':'مسودة'])
     ]),
     h('div',{class:'atl-sm'},[fdate(x.created_at)+(x.created_by?' · '+x.created_by:'')]),
     h('div',{style:'display:flex;gap:8px;margin-top:8px;flex-wrap:wrap'},[
      h('button',{type:'button',class:'atl-btn',style:'flex:none;padding:6px 14px;font-size:13px',onclick:function(){editing=x.id;ti.value=x.title||'';tb.value=x.body||'';link=x.link||'';drawChips();pubB.textContent='حفظ التعديل';cancelB.style.display='';window.scrollTo(0,0);say('اتحمّل في الفورم فوق',true)}},['تعديل']),
      h('button',{type:'button',class:'atl-btn',style:'flex:none;padding:6px 14px;font-size:13px',onclick:function(){
        var nb=x.published?'إلغاء النشر':'نشر';
        rpc('atlas_admin_news_edit',{p_name:pr.name,p_pin:pr.dh,p_id:x.id,p:{title:x.title,body:x.body||'',link:x.link||'',published:!x.published}}).then(function(rr){
         if(rr&&rr.id){if(!x.published&&window.AtlPushSend){window.AtlPushSend(pr,x.title,x.body||'').then(function(y){if(y&&y.ok)say('اتنشر واتبعت إشعار لـ '+y.sent+' جهاز',true)})}load();if(window.AtlNewsPull)window.AtlNewsPull(true)}else{say('ماتحفظش، جرب تاني',false)}})}},[x.published?'إلغاء النشر':'نشر']),
      h('button',{type:'button',class:'atl-btn',style:'flex:none;padding:6px 14px;font-size:13px',onclick:function(){
        var bb=this;bb.disabled=true;
        rpc('atlas_admin_news_pin',{p_name:pr.name,p_pin:pr.dh,p_id:x.id,p_pinned:!x.pinned}).then(function(rr){
         if(rr&&rr.status==='ok'){say(x.pinned?'اتشال التثبيت ✓':'اتثبت ✓ وهيظهر الأول في كارت الأخبار',true);load();if(window.AtlNewsPull)window.AtlNewsPull(true)}else{bb.disabled=false;say('ماتثبتش، جرب تاني',false)}}).catch(function(){bb.disabled=false;say('مفيش اتصال، جرب تاني',false)})}},[x.pinned?'إلغاء التثبيت':'📌 تثبيت']),
      h('button',{type:'button',class:'atl-btn',style:'flex:none;padding:6px 14px;font-size:13px;color:#b23b3b',onclick:function(){
        var b=this;
        if(!b.dataset.arm){b.dataset.arm='1';b.textContent='متأكد؟ دوس تاني';setTimeout(function(){delete b.dataset.arm;b.textContent='حذف'},4000);return}
        b.disabled=true;
        rpc('atlas_admin_news_delete',{p_name:pr.name,p_pin:pr.dh,p_id:x.id}).then(function(rr){
         if(rr&&rr.id){load();if(window.AtlNewsPull)window.AtlNewsPull(true)}else{b.disabled=false;say('ماتمسحش، جرب تاني',false)}})}},['حذف'])
     ])
    ]);
    listBox.appendChild(row)});
  }).catch(function(){listBox.innerHTML='';listBox.appendChild(h('div',{class:'atl-note bad'},['مفيش اتصال']))})}

 w.appendChild(note);w.appendChild(form);w.appendChild(listBox);load();return d};
})();
