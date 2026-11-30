/* ATLAS 19 · إدارة المحتوى (أقسام + ملفات أسئلة)
   Admin screens behind two permissions:
     sections — تعديل الأقسام وترتيبها وإنشاء قسم جديد
     files    — رفع ملف أسئلة واستخراج أسئلته وإضافتها
   Text, JSON and DOCX files are read and parsed in the browser (nothing leaves the device).
   No external service and no AI: PDF files are refused and the admin is asked to convert. */
(function(){
'use strict';
var CSS=[
'.ct-w{padding:14px 14px 30px;display:flex;flex-direction:column;gap:12px;max-width:860px;margin:0 auto;box-sizing:border-box;width:100%}',
'.ct-row{background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-sizing:border-box;max-width:100%}',
'.ct-em{flex:none;width:40px;height:40px;border-radius:12px;background:#e8efff;display:flex;align-items:center;justify-content:center;font-size:21px;line-height:1}',
'.ct-nm{flex:1;min-width:130px}',
'.ct-nm b{display:block;font-size:15px;color:var(--ink)}',
'.ct-nm span{display:block;font-size:12px;color:var(--mut);margin-top:2px}',
'.ct-acts{display:flex;gap:6px;flex-wrap:wrap}',
'.ct-b{border:1px solid var(--line);background:#fff;color:var(--ink);border-radius:10px;padding:7px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;line-height:1.2}',
'.ct-b:disabled{opacity:.4}',
'.ct-b.p{background:var(--r);border-color:var(--r);color:#fff}',
'.ct-b.d{color:#b3253a;border-color:#f0c3cb}',
'.ct-chip{font-size:11.5px;font-weight:700;border-radius:99px;padding:3px 9px;background:var(--pink);color:var(--mut)}',
'.ct-chip.a{background:#fff1d6;color:#8a5a0a}',
'.ct-chip.g{background:#d9f5e3;color:#14703a}',
'.ct-f{display:flex;flex-direction:column;gap:8px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px}',
'.ct-f>label{font-size:12.5px;font-weight:700;color:var(--ink)}',
'.ct-2{display:grid;grid-template-columns:1fr 84px;gap:8px}',
'.ct-ck{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--ink);padding:6px 0}',
'.ct-q{background:#fff;border:1px solid var(--line);border-radius:14px;padding:10px 12px;display:flex;gap:10px;align-items:flex-start}',
'.ct-q .n{flex:none;width:26px;height:26px;border-radius:8px;background:var(--pink);color:var(--mut);font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center}',
'.ct-q .t{flex:1;min-width:0;font-size:13.5px;color:var(--ink);direction:ltr;text-align:start;unicode-bidi:plaintext}',
'.ct-q .t small{display:block;color:var(--mut);font-size:11.5px;margin-top:3px}',
'.ct-x{border:0;background:none;color:#b3253a;font-size:18px;cursor:pointer;line-height:1;padding:2px 4px}',
'.ct-file{display:block;border:2px dashed var(--line);border-radius:16px;padding:18px;text-align:center;color:var(--mut);font-size:13px;cursor:pointer;background:#fff}',
'.ct-file b{display:block;color:var(--ink);font-size:14px;margin-bottom:4px}',
'.ct-h{display:flex;justify-content:space-between;align-items:center;gap:8px}',
'.ct-h b{font-size:15px;color:var(--ink)}',
'.ct-tabs{display:flex;gap:6px;background:rgba(120,140,180,.14);border-radius:12px;padding:3px}',
'.ct-tabs button{flex:1;border:0;background:none;color:var(--mut);font:700 12.5px inherit;padding:7px;border-radius:9px;cursor:pointer}',
'.ct-tabs button.on{background:var(--r);color:#fff}',
'.ct-lg{font-size:12px;color:var(--mut);line-height:1.7}',
'html[data-theme="dark"] .ct-row,html[data-theme="dark"] .ct-q,html[data-theme="dark"] .ct-f,html[data-theme="dark"] .ct-file{background:#141e33}',
'html[data-theme="dark"] .ct-b{background:#141e33;color:#dbe5f7}',
'html[data-theme="dark"] .ct-b.p{background:#3d78f5;border-color:#3d78f5;color:#fff}',
'html[data-theme="dark"] .ct-em{background:#16284d}',
'@media(max-width:767px){.ct-nm{min-width:0;flex:1 1 55%}.ct-acts{width:100%;justify-content:flex-start}}',
'@media(min-width:768px){.ct-row{padding:14px 16px}.ct-f{padding:16px 18px}}'
].join('');
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

/* ---------- small helpers ---------- */
function AR(n){return String(n==null?0:n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]})}
function bytes(n){if(n>1048576)return (Math.round(n/104857.6)/10)+' ميجا';return Math.max(1,Math.round(n/1024))+' كيلو'}
function txt(s){return String(s==null?'':s)}

/* ---------- DOCX text (zip → word/document.xml), no libraries ---------- */
function zipEntry(buf,name){
 var u8=new Uint8Array(buf),dv=new DataView(buf),i,eocd=-1;
 for(i=u8.length-22;i>=Math.max(0,u8.length-66000);i--){if(dv.getUint32(i,true)===0x06054b50){eocd=i;break}}
 if(eocd<0)throw new Error('zip');
 var n=dv.getUint16(eocd+10,true),p=dv.getUint32(eocd+16,true),k,method,csize,fnLen,exLen,cmLen,local,fn,lfn,lex,start;
 for(k=0;k<n;k++){
  if(dv.getUint32(p,true)!==0x02014b50)break;
  method=dv.getUint16(p+10,true);csize=dv.getUint32(p+20,true);
  fnLen=dv.getUint16(p+28,true);exLen=dv.getUint16(p+30,true);cmLen=dv.getUint16(p+32,true);
  local=dv.getUint32(p+42,true);
  fn=new TextDecoder().decode(u8.subarray(p+46,p+46+fnLen));
  if(fn===name){lfn=dv.getUint16(local+26,true);lex=dv.getUint16(local+28,true);start=local+30+lfn+lex;
   return {data:u8.subarray(start,start+csize),method:method}}
  p+=46+fnLen+exLen+cmLen}
 throw new Error('no '+name)}
function inflate(data,method){
 if(method===0)return Promise.resolve(new TextDecoder().decode(data));
 if(!window.DecompressionStream)return Promise.reject(new Error('deflate'));
 var s=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
 return new Response(s).arrayBuffer().then(function(b){return new TextDecoder().decode(b)})}
function xmlToText(x){
 return String(x).replace(/<w:tab[^>]*\/>/g,'\t').replace(/<w:br[^>]*\/>/g,'\n').replace(/<\/w:p>/g,'\n')
  .replace(/<[^>]+>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'")
  .replace(/&amp;/g,'&').replace(/&#(\d+);/g,function(m,d){return String.fromCharCode(+d)})}
function docxText(buf){
 return Promise.resolve().then(function(){var e=zipEntry(buf,'word/document.xml');return inflate(e.data,e.method)}).then(xmlToText)}

/* ---------- question parser (text) ---------- */
var LETTERS='ABCDE',AR_LETTERS={'أ':'A','ا':'A','ب':'B','ج':'C','د':'D','ه':'E','ة':'E','و':'E'};
function norm(s){return String(s==null?'':s).replace(/\u00a0/g,' ').replace(/[ \t]+/g,' ').trim()}
function toItem(x){
 if(!x||typeof x!=='object')return null;
 var q=norm(x.q||x.question||x.text),o=x.o||x.options||x.choices,a=norm(x.a||x.answer||x.correct),e=norm(x.e||x.explanation||x.why||''),s=norm(x.s||x.section||x.topic||'');
 if(!Array.isArray(o))return null;
 o=o.map(function(v){return norm(typeof v==='object'&&v?(v.text||v.t||''):v)}).filter(Boolean);
 if(q.length<3||o.length<2||o.length>5)return null;
 a=String(a).toUpperCase().replace(/[^A-E0-5]/g,'');
 if(/^[1-5]$/.test(a))a=LETTERS.charAt(+a-1);
 if(!/^[A-E]$/.test(a))return null;
 if(a.charCodeAt(0)-64>o.length)return null;
 return {q:q,o:o,a:a,e:e||undefined,s:s||undefined}}
function parseQuestions(text){
 var raw=String(text||'').replace(/\r\n?/g,'\n'),out=[],issues=[],i,t=raw.trim();
 if(t.charAt(0)==='['||t.charAt(0)==='{'){
  try{var j=JSON.parse(t),arr=Array.isArray(j)?j:(j.questions||j.items||j.data||[]);
   if(Array.isArray(arr)&&arr.length){arr.forEach(function(x,k){var it=toItem(x);if(it)out.push(it);else issues.push('عنصر '+(k+1)+' ناقص أو مش مفهوم')});return {items:out,issues:issues}}}catch(e){}}
 var lines=raw.split('\n'),cur=null,last='';
 var reQ=/^\s*(?:س(?:ؤال)?|Q(?:uestion)?)?\s*(\d{1,3})\s*[\.\)\-–:]\s*(.*)$/i;
 var reO=/^\s*[\(\[]?([A-Ea-e]|[أ-ي])\s*[\)\]\.\-–:]\s*(.+)$/;
 var reA=/^\s*(?:answer|correct(?:\s*answer)?|ans|الإجابة(?:\s*الصحيحة)?|الاجابة(?:\s*الصحيحة)?)\s*[:\-–]?\s*[\(\[]?([A-Ea-e]|[1-5]|[أ-ي])\b/i;
 var reE=/^\s*(?:explanation|why|reason|التفسير|الشرح|سبب)\s*[:\-–]?\s*(.*)$/i;
 function flush(){
  if(!cur)return;
  var it=toItem({q:cur.q,o:cur.o,a:cur.a,e:cur.e});
  if(it)out.push(it);
  else if(norm(cur.q).length>=3)issues.push('سؤال "'+norm(cur.q).slice(0,42)+'…" ناقص (خيارات '+cur.o.length+'، إجابة '+(cur.a||'؟')+')');
  cur=null}
 lines.forEach(function(ln){
  var m;
  if(!norm(ln))return;
  if((m=ln.match(reA))&&cur){cur.a=m[1];last='a';return}
  if((m=ln.match(reE))&&cur){cur.e=m[2];last='e';return}
  if((m=ln.match(reO))&&cur&&cur.o.length<5&&!/^\s*\d/.test(ln)){
   var L=m[1].toUpperCase();if(AR_LETTERS[m[1]])L=AR_LETTERS[m[1]];
   if(LETTERS.indexOf(L)>=0){cur.o.push(norm(m[2]));last='o';return}}
  if((m=ln.match(reQ))){flush();cur={q:norm(m[2]),o:[],a:'',e:''};last='q';return}
  if(cur){
   if(last==='o'&&cur.o.length)cur.o[cur.o.length-1]=norm(cur.o[cur.o.length-1]+' '+ln);
   else if(last==='e')cur.e=norm(cur.e+' '+ln);
   else if(!cur.o.length)cur.q=norm(cur.q+' '+ln);
   else cur.o[cur.o.length-1]=norm(cur.o[cur.o.length-1]+' '+ln);
  }
 });
 flush();
 if(!out.length&&!issues.length)issues.push('مفيش أسئلة مفهومة في الملف. اتأكد إن كل سؤال فيه خيارات وسطر Answer.');
 return {items:out,issues:issues}}

/* ---------- content merge (called by 1-app.js) ---------- */
var BASESUB=null;
function apply(SUBJECTS,SETS,d){
 if(!d||typeof d!=='object')return;
 if(!BASESUB)BASESUB=JSON.parse(JSON.stringify(SUBJECTS));
 var rows=Array.isArray(d.sections)?d.sections:[],byId={};
 rows.forEach(function(r){if(r&&r.id)byId[r.id]=r});
 var src=BASESUB.map(function(x){return JSON.parse(JSON.stringify(x))});
 src.forEach(function(s){var r=byId[s.id];if(r){if(r.name)s.name=r.name;if(r.emoji)s.emoji=r.emoji;if(typeof r.soon==='boolean')s.soon=r.soon;if(typeof r.sort==='number')s.sort=r.sort;s.base=true}});
 rows.forEach(function(r){
  if(!r||!r.id||src.some(function(s){return s.id===r.id}))return;
  src.push({id:r.id,name:r.name||r.id,emoji:r.emoji||'📘',quizzes:r.set_id?[r.set_id]:[],pages:[],soon:!!r.soon,sort:(typeof r.sort==='number'?r.sort:null),dyn:true})});
 src=src.filter(function(s){var r=byId[s.id];return !(r&&r.hidden)});
 src.sort(function(a,b){var A=typeof a.sort==='number'?a.sort:1000,B=typeof b.sort==='number'?b.sort:1000;return A-B});
 SUBJECTS.length=0;src.forEach(function(s){SUBJECTS.push(s)});
 var sets=Array.isArray(d.sets)?d.sets:[],items=d.items||{};
 sets.forEach(function(st){
  if(!st||!st.id||st.hidden)return;
  if(SETS[st.id]){if(st.title)SETS[st.id].title=st.title}
  else SETS[st.id]={id:st.id,title:st.title||st.id,items:[],key:true,dyn:true}});
 Object.keys(items).forEach(function(k){
  var arr=Array.isArray(items[k])?items[k]:[],st=SETS[k];
  if(!st)return;
  if(st.dyn){st.items=arr.slice();return}
  var have={};st.items.forEach(function(it){have[it.n]=1});
  arr.forEach(function(it){if(it&&typeof it.n==='number'&&!have[it.n]){st.items.push(it);have[it.n]=1}})});
 window.__ATLSEC=rows;
 window.__ATLIMP=Array.isArray(d.imports)?d.imports:[]}

/* ---------- views ---------- */
function view(name,c){
 return name==='sections'?sectionsView(c):filesView(c)}

function note(h,k,t){return h('div',{class:'atl-note '+(k||'warn')},[t])}

function sectionsView(c){
 var h=c.h,w=h('div',{class:'ct-w'}),d=h('div'),pr=c.pr;
 d.appendChild(c.top('الأقسام','تعديل وترتيب وإنشاء أقسام',function(){c.go('admin')}));
 d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(note(h,'bad','سجل دخول بحساب الأدمن'));return d}
 if(!c.hasPerm('sections')){w.appendChild(note(h,'bad','مفيش صلاحية. الصلاحية المطلوبة: "الأقسام".'));return d}
 var msg=h('div',{class:'atl-note',style:'display:none'});
 function say(t,bad){msg.className='atl-note '+(bad?'bad':'ok');msg.textContent=t;msg.style.display='block';msg.scrollIntoView({block:'nearest'})}
 var editing=null;
 var nm=h('input',{class:'atl-in',type:'text',maxlength:'40',placeholder:'اسم القسم زي ما هيظهر للطلبة'});
 var em=h('input',{class:'atl-in',type:'text',maxlength:'4',placeholder:'📘',style:'text-align:center'});
 var soon=h('input',{type:'checkbox'}),hid=h('input',{type:'checkbox'});
 var form=h('div',{class:'ct-f',style:'display:none'});
 var formTitle=h('b',{style:'font-size:14px;color:var(--ink)'},['قسم جديد']);
 var saveB=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['إنشاء القسم']);
 function openForm(sec){
  editing=sec?sec.id:null;
  formTitle.textContent=sec?('تعديل "'+sec.name+'"'):'قسم جديد';
  nm.value=sec?sec.name:'';em.value=sec?(sec.emoji||''):'';
  soon.checked=sec?!!sec.soon:false;hid.checked=sec?!!sec.hidden:false;
  saveB.textContent=sec?'حفظ التعديل':'إنشاء القسم';
  form.style.display='flex';nm.focus()}
 form.appendChild(formTitle);
 form.appendChild(h('label',{},['الاسم']));
 form.appendChild(nm);
 form.appendChild(h('label',{},['الأيقونة (إيموجي، اختياري)']));
 form.appendChild(em);
 form.appendChild(h('label',{class:'ct-ck'},[soon,h('span',{},['قريبًا (يظهر للطلبة كقسم جاي)'])]));
 form.appendChild(h('label',{class:'ct-ck'},[hid,h('span',{},['مخفي عن الطلبة'])]));
 form.appendChild(h('div',{class:'ct-acts'},[saveB,h('button',{type:'button',class:'ct-b',onclick:function(){form.style.display='none';editing=null}},['إلغاء'])]));
 saveB.addEventListener('click',function(){
  var n=nm.value.trim(),e=em.value.trim();
  if(n.length<2){say('اكتب اسم القسم',1);return}
  var id=editing||('sec'+Date.now().toString(36));
  saveB.disabled=true;say('جاري الحفظ...');
  c.rpc('atlas_section_save',{p_name:pr.name,p_pin:pr.dh,p_id:id,p_title:n,p_emoji:e,p_soon:soon.checked,p_hidden:hid.checked,p_new:!editing})
   .then(function(r){saveB.disabled=false;
    if(r&&r.status==='ok'){say(editing?'اتحفظ التعديل.':'اتعمل القسم "'+n+'". تقدر تضيف له أسئلة من "ملفات الأسئلة".');
     form.style.display='none';editing=null;reload()}
    else if(r&&r.status==='denied')say('مفيش صلاحية.',1);
    else say('ماتحفظش، جرّب تاني.',1)})
   .catch(function(){saveB.disabled=false;say('مفيش اتصال.',1)})});
 var list=h('div',{style:'display:flex;flex-direction:column;gap:8px'});
 var addB=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['+ قسم جديد']);
 addB.addEventListener('click',function(){openForm(null)});
 function reload(){c.refreshContent(true).then(function(){draw()})}
 function draw(){
  list.innerHTML='';
  var rows=(c.sections?c.sections():[]).slice();
  rows.sort(function(a,b){var A=typeof a.sort==='number'?a.sort:1000,B=typeof b.sort==='number'?b.sort:1000;return A-B});
  if(!rows.length){list.appendChild(note(h,'warn','مفيش أقسام.'));return}
  rows.forEach(function(s,idx){
   var qn=0;(s.q||[]).forEach(function(k){var st=c.SETS[k];if(st)qn+=st.items.length});
   var kids=[h('span',{class:'ct-em'},[s.emoji||'📘']),
    h('div',{class:'ct-nm'},[h('b',{},[s.name]),h('span',{},[qn?AR(qn)+' سؤال':'من غير أسئلة'+(s.pages?' · شرائح':'')])])];
   if(s.soon)kids.push(h('span',{class:'ct-chip a'},['قريبًا']));
   if(s.hidden)kids.push(h('span',{class:'ct-chip'},['مخفي']));
   if(s.dyn)kids.push(h('span',{class:'ct-chip g'},['جديد']));
   var acts=h('div',{class:'ct-acts'});
   var up=h('button',{type:'button',class:'ct-b',title:'فوق','aria-label':'فوق',disabled:idx===0?'':false},['↑']);
   var dn=h('button',{type:'button',class:'ct-b',title:'تحت','aria-label':'تحت',disabled:idx===rows.length-1?'':false},['↓']);
   function move(delta){
    var ids=rows.map(function(x){return x.id}),j=idx+delta;
    if(j<0||j>=ids.length)return;
    var t=ids[idx];ids[idx]=ids[j];ids[j]=t;
    up.disabled=dn.disabled=true;say('جاري الترتيب...');
    c.rpc('atlas_sections_order',{p_name:pr.name,p_pin:pr.dh,p_ids:ids}).then(function(r){
     if(r&&r.status==='ok'){say('اتغير الترتيب.');reload()}else{up.disabled=dn.disabled=false;say('ماتحفظش، جرّب تاني.',1)}})
     .catch(function(){up.disabled=dn.disabled=false;say('مفيش اتصال.',1)})}
   up.addEventListener('click',function(){move(-1)});
   dn.addEventListener('click',function(){move(1)});
   var eb=h('button',{type:'button',class:'ct-b'},['تعديل']);
   eb.addEventListener('click',function(){openForm(s)});
   acts.appendChild(up);acts.appendChild(dn);acts.appendChild(eb);
   if(s.dyn){
    var db=h('button',{type:'button',class:'ct-b d'},['حذف']);
    db.addEventListener('click',function(){
     if(!db.dataset.arm){db.dataset.arm='1';db.textContent='متأكد؟';setTimeout(function(){delete db.dataset.arm;db.textContent='حذف'},4000);return}
     db.disabled=true;say('جاري الحذف...');
     c.rpc('atlas_section_delete',{p_name:pr.name,p_pin:pr.dh,p_id:s.id}).then(function(r){
      if(r&&r.status==='ok'){say('اتحذف القسم.');reload()}else{db.disabled=false;say(r&&r.status==='base'?'الأقسام الأساسية بتتخفي مش بتتحذف.':'ماتحذفش، جرّب تاني.',1)}})
      .catch(function(){db.disabled=false;say('مفيش اتصال.',1)})});
    acts.appendChild(db)}
   kids.push(acts);
   list.appendChild(h('div',{class:'ct-row'},kids))})}
 w.appendChild(msg);w.appendChild(addB);w.appendChild(form);
 w.appendChild(h('div',{class:'ct-h'},[h('b',{},['كل الأقسام'])]));
 w.appendChild(list);
 w.appendChild(h('div',{class:'ct-lg'},['الترتيب هنا هو نفسه اللي الطلبة بيشوفوه. القسم الجديد بيبدأ فاضي، وبعدها ترفع له ملف أسئلة من شاشة "ملفات الأسئلة".']));
 draw();return d}

function filesView(c){
 var h=c.h,w=h('div',{class:'ct-w'}),d=h('div'),pr=c.pr;
 d.appendChild(c.top('ملفات الأسئلة','ارفع ملف والأسئلة تتضاف للقسم',function(){c.go('admin')}));
 d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(note(h,'bad','سجل دخول بحساب الأدمن'));return d}
 if(!c.hasPerm('files')){w.appendChild(note(h,'bad','مفيش صلاحية. الصلاحية المطلوبة: "ملفات الأسئلة".'));return d}
 var msg=h('div',{class:'atl-note',style:'display:none'});
 function say(t,bad){msg.className='atl-note '+(bad?'bad':'ok');msg.textContent=t;msg.style.display='block'}
 /* target set */
 var sel=h('select',{class:'atl-in'});
 function fillTargets(){
  sel.innerHTML='';
  var rows=(c.sections?c.sections():[]).filter(function(s){return !s.hidden});
  rows.forEach(function(s){
   (s.q||[]).forEach(function(k){var st=c.SETS[k];if(!st)return;
    var o=document.createElement('option');o.value=k;
    var tt=String(st.title||'');if(tt.length>26)tt=tt.slice(0,26)+'…';
    o.textContent=s.name+' · '+tt+' ('+st.items.length+')';sel.appendChild(o)})});
  if(!sel.options.length){var o2=document.createElement('option');o2.value='';o2.textContent='مفيش أقسام';sel.appendChild(o2)}}
 fillTargets();
 /* tabs */
 var tab='file',tabFile=h('button',{type:'button',class:'on'},['ملف']),tabPaste=h('button',{type:'button'},['لصق نص']);
 var paneFile=h('div'),panePaste=h('div',{style:'display:none'});
 function setTab(t){tab=t;tabFile.className=t==='file'?'on':'';tabPaste.className=t==='paste'?'on':'';
  paneFile.style.display=t==='file'?'':'none';panePaste.style.display=t==='paste'?'':'none'}
 tabFile.addEventListener('click',function(){setTab('file')});tabPaste.addEventListener('click',function(){setTab('paste')});
 /* file picker */
 var fi=h('input',{type:'file',accept:'.docx,.txt,.json,text/plain,application/json',style:'display:none'});
 var drop=h('label',{class:'ct-file'},[h('b',{},['اختار ملف الأسئلة']),h('span',{},['DOCX أو TXT أو JSON · لحد 10 ميجا'])]);
 drop.addEventListener('click',function(e){e.preventDefault();fi.click()});
 fi.addEventListener('change',function(){var f=fi.files&&fi.files[0];if(f)handle(f)});
 paneFile.appendChild(drop);paneFile.appendChild(fi);
 var ta=h('textarea',{class:'atl-in',rows:'7',placeholder:'1) نص السؤال\nA) خيار\nB) خيار\nC) خيار\nAnswer: B',style:'direction:ltr;text-align:start'});
 var pasteB=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['اقرأ الأسئلة']);
 pasteB.addEventListener('click',function(){if(!ta.value.trim()){say('الصق الأسئلة الأول',1);return}var r=parseQuestions(ta.value);showResult(r,'نص ملصوق')});
 panePaste.appendChild(ta);panePaste.appendChild(pasteB);
 /* result */
 var res=h('div',{style:'display:flex;flex-direction:column;gap:8px'}),pending=[],lastName='';
 function clearRes(){pending=[];res.innerHTML=''}
 function showResult(r,label){
  clearRes();lastName=label||'';
  pending=r.items.slice();
  var head=h('div',{class:'ct-h'},[h('b',{},[AR(r.items.length)+' سؤال جاهز']),h('span',{class:'ct-chip g'},[label])]);
  if(r.items.length)say('اتقرأ الملف: '+AR(r.items.length)+' سؤال. راجعهم وبعدين دوس إضافة.');
  res.appendChild(head);
  if(r.issues&&r.issues.length){
   res.appendChild(note(h,'warn',AR(r.issues.length)+' حاجة محتاجة مراجعة: '+r.issues.slice(0,3).join(' · ')+(r.issues.length>3?' …':'')))}
  if(!r.items.length){say('مفيش أسئلة اتقرأت. جرّب ملف تاني أو الصق النص.',1);return}
  r.items.slice(0,80).forEach(function(it,i){
   var row=h('div',{class:'ct-q'},[
    h('span',{class:'n'},[AR(i+1)]),
    h('div',{class:'t'},[it.q,h('small',{},[AR(it.o.length)+' خيارات · الإجابة '+it.a+(it.e?' · فيه تفسير':'')])]),
    h('button',{type:'button',class:'ct-x','aria-label':'شيل السؤال',onclick:function(){pending=pending.filter(function(x){return x!==it});row.remove();head.firstChild.textContent=AR(pending.length)+' سؤال جاهز'}},['×'])]);
   res.appendChild(row)});
  if(r.items.length>80)res.appendChild(note(h,'warn','بيتعرض أول ٨٠ سؤال بس. هيتضاف كلهم.'));
  var imp=h('button',{type:'button',class:'ct-b p',style:'min-height:46px'},['إضافة الأسئلة للقسم']);
  imp.addEventListener('click',function(){
   var set=sel.value;if(!set){say('اختار القسم الأول',1);return}
   if(!pending.length){say('مفيش أسئلة متبقية',1);return}
   imp.disabled=true;say('جاري الإضافة...');
   c.rpc('atlas_questions_import',{p_name:pr.name,p_pin:pr.dh,p_set:set,p_items:pending,p_filename:lastName}).then(function(rr){
    imp.disabled=false;
    if(rr&&rr.status==='ok'){
     var secRow=(c.sections?c.sections():[]).filter(function(s){return (s.q||[]).indexOf(set)>=0})[0];
     say('اتضاف '+AR(rr.added)+' سؤال. هتلاقيهم في القسم دلوقتي.');
     clearRes();
     c.refreshContent(true).then(function(){drawHistory()});
     if(secRow)res.appendChild(h('button',{type:'button',class:'ct-b',onclick:function(){c.go('sub:'+secRow.id)}},['افتح القسم']))
    }else if(rr&&rr.status==='denied')say('مفيش صلاحية.',1);
    else if(rr&&rr.status==='baditems')say('في أسئلة ناقصة، شيلها وجرّب تاني.',1);
    else say('ماتضافوش، جرّب تاني.',1)})
    .catch(function(){imp.disabled=false;say('مفيش اتصال.',1)})});
  res.appendChild(imp);
  res.scrollIntoView({block:'nearest'})}
 /* read a file */
 function handle(f){
  if(f.size>10*1048576){say('الملف أكبر من ١٠ ميجا.',1);return}
  var nm=f.name.toLowerCase();
  say('جاري قراءة الملف...');
  if(/\.json$/.test(nm)||/\.txt$/.test(nm)||/^text\//.test(f.type)){
   var rd=new FileReader();rd.onload=function(){showResult(parseQuestions(String(rd.result||'')),f.name)};
   rd.onerror=function(){say('معرفتش أقرأ الملف.',1)};rd.readAsText(f);return}
  if(/\.docx$/.test(nm)){
   f.arrayBuffer().then(docxText).then(function(t){showResult(parseQuestions(t),f.name)})
    .catch(function(){say('معرفتش أفتح الـ DOCX. جرّب تحفظه TXT أو الصق الأسئلة في التاب التاني.',1)});return}
  if(/\.pdf$/.test(nm)){say('ملفات PDF مش مدعومة دلوقتي. حوّل الملف لـ DOCX أو TXT، أو الصق الأسئلة في التاب التاني.',1);return}
  say('نوع الملف ده مش مدعوم. استخدم DOCX أو TXT أو JSON، أو الصق الأسئلة في التاب التاني.',1)}
 /* history */
 var hist=h('div',{style:'display:flex;flex-direction:column;gap:8px'});
 function drawHistory(){
  hist.innerHTML='';
  var rows=(window.__ATLIMP||[]).slice(0,10);
  hist.appendChild(h('div',{class:'ct-h'},[h('b',{},['آخر الملفات'])]));
  if(!rows.length){hist.appendChild(note(h,'warn','لسه مفيش ملفات اترفعت.'));return}
  function secOf(id){var r=(c.sections?c.sections():[]).filter(function(s){return (s.q||[]).indexOf(id)>=0})[0];return r?r.name:''}
  rows.forEach(function(x){
   var meta=AR(x.n)+' سؤال'+(x.by_name?' · '+x.by_name:'')+(x.at?' · '+c.ago(x.at):'');
   hist.appendChild(h('div',{class:'ct-row'},[
    h('span',{class:'ct-em'},['📄']),
    h('div',{class:'ct-nm'},[h('b',{},[x.filename||'ملف']),h('span',{},[meta])]),
    h('span',{class:'ct-chip'},[secOf(x.set_id)||'—'])]));
  })}
 /* assemble */
 w.appendChild(msg);
 var targetBox=h('div',{class:'ct-f'},[h('label',{},['الأسئلة هتتضاف لقسم']),sel]);
 w.appendChild(targetBox);
 w.appendChild(h('div',{class:'ct-tabs'},[tabFile,tabPaste]));
 w.appendChild(paneFile);w.appendChild(panePaste);
 w.appendChild(res);
 w.appendChild(hist);
 w.appendChild(h('div',{class:'ct-lg'},['TXT وJSON وDOCX بيتقروا على جهازك من غير إنترنت ومن غير أي خدمة خارجية. ملفات PDF لسه مش مدعومة، حوّلها DOCX أو TXT. الأسئلة بتظهر للمراجعة قبل ما تتضاف، وتقدر تشيل أي سؤال مش عاجبك.']));
 drawHistory();return d}

window.AtlContent={apply:apply,view:view,parseQuestions:parseQuestions,docxText:docxText};
})();
