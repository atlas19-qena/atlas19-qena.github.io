/* ATLAS 19 · إدارة المحتوى (أقسام + ملفات أسئلة)
   Admin screens behind two permissions:
     sections — تعديل الأقسام وترتيبها وإنشاء قسم جديد
     files    — رفع ملف أسئلة واستخراج أسئلته وإضافتها
   Text, JSON and DOCX files are read and parsed in the browser (nothing leaves the device).
   PDF is read on the device by a bundled pdf.js (21-pdf.js). No external service and no AI. */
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
 var lines=raw.split('\n'),cur=null,last='',entries=[],inKey=false,keyAns={};
 var reQ=/^\s*(?:س(?:ؤال)?|Q(?:uestion)?)?\s*(\d{1,3})\s*[\.\)\-–:]\s*(.*)$/i;
 var reO=/^\s*[\(\[]?([A-Ea-e]|[أ-ي])\s*[\)\]\.\-–:]\s*(.+)$/;
 var reA=/^\s*(?:answer|correct(?:\s*answer)?|ans|الإجابة(?:\s*الصحيحة)?|الاجابة(?:\s*الصحيحة)?)\s*[:\-–]?\s*[\(\[]?([A-Ea-e]|[1-5]|[أ-ي])(?=$|[\s.,،\)\]:\-–])/i;
 var reE=/^\s*(?:explanation|why|reason|التفسير|الشرح|سبب)\s*[:\-–]?\s*(.*)$/i;
 var reKey=/^\s*(?:answer\s*key|answer\s*sheet|answers|الإجابات|الاجابات|مفتاح\s+الإجابات|مفتاح\s+الاجابات|مفتاح\s+الإجابة|مفتاح\s+الاجابة)\s*[:\-–]?\s*$/i;
 var reKA=/^\s*(\d{1,3})\s*[\.\)\-–:]\s*[\(\[]?([A-Ea-e]|[1-5]|[أ-ي])(?=[\)\]\.\-–:\s]|$)/;
 function keyLetter(v){
  var L=String(v).toUpperCase();if(AR_LETTERS[v])L=AR_LETTERS[v];
  if(/^[1-5]$/.test(L))L=LETTERS.charAt(+L-1);
  return /^[A-E]$/.test(L)?L:''}
 function flush(){if(!cur)return;entries.push(cur);cur=null}
 lines.forEach(function(ln){
  var m;
  if(!norm(ln))return;
  if(inKey){if((m=ln.match(reKA))){var kl=keyLetter(m[2]);if(kl&&!keyAns[m[1]])keyAns[m[1]]=kl}return}
  if(reKey.test(ln)){flush();inKey=true;return}
  if((m=ln.match(reA))&&cur){cur.a=keyLetter(m[1])||m[1];last='a';return}
  if((m=ln.match(reE))&&cur){cur.e=m[2];last='e';return}
  if((m=ln.match(reO))&&cur&&cur.o.length<5&&!/^\s*\d/.test(ln)){
   var L=m[1].toUpperCase();if(AR_LETTERS[m[1]])L=AR_LETTERS[m[1]];
   if(LETTERS.indexOf(L)>=0){cur.o.push(norm(m[2]));last='o';return}}
  if((m=ln.match(reQ))){flush();cur={q:norm(m[2]),o:[],a:'',e:'',n:m[1]};last='q';return}
  if(cur){
   if(last==='o'&&cur.o.length)cur.o[cur.o.length-1]=norm(cur.o[cur.o.length-1]+' '+ln);
   else if(last==='e')cur.e=norm(cur.e+' '+ln);
   else if(!cur.o.length)cur.q=norm(cur.q+' '+ln);
   else cur.o[cur.o.length-1]=norm(cur.o[cur.o.length-1]+' '+ln);
  }
 });
 flush();
 entries.forEach(function(en){
  if(!en.a&&en.n!=null&&keyAns[en.n]){en.a=keyAns[en.n];delete keyAns[en.n]}
  /* PDF: the highlighted option (marked by 21-pdf.js) is the correct answer */
  var hls=[];en.o.forEach(function(v,k){if(String(v).indexOf('\uE000')>=0)hls.push(k)});
  en.o=en.o.map(function(v){return String(v).replace(/\uE000/g,'').trim()});en.q=String(en.q).replace(/\uE000/g,'');
  if(hls.length===1){var hl=LETTERS.charAt(hls[0]);if(en.a&&en.a!==hl)issues.push('سؤال '+(en.n||'')+': الإجابة المكتوبة غير الإجابة المظللة، اتاخدت المظللة');en.a=hl}
  else if(hls.length>1)issues.push('سؤال '+(en.n||'')+': أكتر من إجابة مظللة'+(en.a?'':'، راجعه'));
  var it=toItem({q:en.q,o:en.o,a:en.a,e:en.e});
  if(it)out.push(it);
  else if(norm(en.q).length>=3)issues.push('سؤال "'+norm(en.q).slice(0,42)+'…" ناقص (خيارات '+en.o.length+'، إجابة '+(en.a||'؟')+')')});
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
 src=src.filter(function(s){var r=byId[s.id];if(r&&r.hidden&&window.__ATLADM&&window.__ATLADM()){s.name=s.name+' · مخفي عن الطلبة';return true}return !(r&&r.hidden)});
 src.sort(function(a,b){var A=typeof a.sort==='number'?a.sort:1000,B=typeof b.sort==='number'?b.sort:1000;return A-B});
 /* Mid / Final sections are kept out of the Practical subject list */
 var MODS=Array.isArray(d.modules)?d.modules.filter(function(m){return m&&m.id}):[];
 window.__ATLMODS=MODS;
 var PP=['hm-mid','hm-fin','v3-fin'].concat(MODS.map(function(m){return 'bm-'+m.id})),part={};
 try{rebuildGroups(MODS)}catch(e){}
 src=src.filter(function(s){var m=null;PP.forEach(function(p){if(String(s.id).indexOf(p+'-')===0)m=p});if(!m)return true;(part[m]=part[m]||[]).push(s);return false});
 window.__ATLPART=part;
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
 Object.keys(part).forEach(function(p){part[p].forEach(function(s){var k=(s.quizzes&&s.quizzes[0])||s.id;if(SETS[k])SETS[k].back='part:'+p})});
 window.__ATLSEC=rows;
 window.__ATLIMP=Array.isArray(d.imports)?d.imports:[]}

/* ---------- views ---------- */
function view(name,c){
 return name==='sections'?sectionsView(c):filesView(c)}

function note(h,k,t){return h('div',{class:'atl-note '+(k||'warn')},[t])}

/* ---------- hierarchy: big section → part → units ---------- */
var CSS2=[
'.ct-big{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px;display:flex;gap:12px;align-items:center;width:100%;text-align:start;font:inherit;cursor:pointer;box-sizing:border-box}',
'.ct-big .ct-em{width:44px;height:44px;font-size:23px}',
'.ct-big .bx{flex:1;min-width:0}',
'.ct-big b{display:block;font-size:15px;color:var(--ink)}',
'.ct-big span.s{display:block;font-size:12px;color:var(--mut);margin-top:3px}',
'.ct-big .ar{margin-inline-start:auto;color:var(--mut);font-size:18px;line-height:1}',
'html[data-theme="dark"] .ct-big{background:#141e33}',
'.ct-crumb{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12.5px;color:var(--mut);padding:0 2px}',
'.ct-crumb button{border:0;background:none;color:var(--r);font:inherit;font-weight:700;cursor:pointer;padding:0}'
].join('');
var st2=document.createElement('style');st2.textContent=CSS2;document.head.appendChild(st2);

var SUBJIDS=['patho','micro','para','physio','pharma','histo','anat','bio'];
var GROUPS=[
 {id:'heme',name:'Blood Module',ar:'هيماتولوجي',emoji:'🩸',lbl:'هيماتولوجي · Blood Module',tracks:[
   {id:'prac',name:'Practical',ar:'العملي',kind:'subjects'},
   {id:'mid',name:'Mid',ar:'الميد',kind:'prefix',pfx:'hm-mid'},
   {id:'fin',name:'Final',ar:'النهائي',kind:'prefix',pfx:'hm-fin'}]},
 {id:'v3',name:'Vertical 3',ar:'فيرتيكال',emoji:'🩺',lbl:'فيرتيكال 3 · Vertical 3',tracks:[
   {id:'mid',name:'Mid',ar:'الميد',kind:'sets',sets:['v3mid1','v3mid2','v3mid3','v3aq1','v3aq2']},
   {id:'prac',name:'Practical',ar:'العملي',kind:'subjects'},
   {id:'fin',name:'Final',ar:'النهائي',kind:'prefix',pfx:'v3-fin'}]}
];
var BASEG=GROUPS.slice();
function rebuildGroups(mods){
 GROUPS.length=0;BASEG.forEach(function(g){GROUPS.push(g)});
 (mods||[]).slice().sort(rowSort).forEach(function(m){
  GROUPS.push({id:'bm-'+m.id,mod:m,name:m.name,ar:m.name,emoji:'',logo:m.logo||'',lbl:m.name,tracks:[{id:'all',name:'الأقسام',ar:'الأقسام',kind:'prefix',pfx:'bm-'+m.id}]})})}
var OTHER={id:'other',name:'أقسام مستقلة',ar:'مستقلة',emoji:'📚',lbl:'أقسام مستقلة',tracks:[{id:'all',name:'الكل',ar:'الكل',kind:'other'}]};
function allRows(c){try{return (c.sections?c.sections():[]).slice()}catch(e){return []}}
function rowSort(a,b){var A=typeof a.sort==='number'?a.sort:1000,B=typeof b.sort==='number'?b.sort:1000;return A-B}
function hasPfx(g,id){return g.tracks.some(function(t){return t.kind==='prefix'&&String(id).indexOf(t.pfx)===0})}
function otherUnits(c){return allRows(c).filter(function(r){return SUBJIDS.indexOf(r.id)<0&&!GROUPS.some(function(g){return hasPfx(g,r.id)})}).sort(rowSort)}
function trackUnits(c,g,t){
 if(t.kind==='subjects')return allRows(c).filter(function(r){return SUBJIDS.indexOf(r.id)>=0}).sort(rowSort);
 if(t.kind==='other')return otherUnits(c);
 if(t.kind==='sets')return (t.sets||[]).map(function(k){var st=c.SETS[k];return {id:k,name:st?st.title:k,code:true,q:[k],emoji:'📄',dyn:false,base:false}});
 if(t.kind==='prefix')return allRows(c).filter(function(r){return String(r.id).indexOf(t.pfx)===0}).sort(rowSort);
 return []}
function unitQ(c,u){var n=0;(u.q||[]).forEach(function(k){var st=c.SETS[k];if(st)n+=st.items.length});return n}
function qCount(c,us){var n=0;us.forEach(function(u){n+=unitQ(c,u)});return n}
function groupTotal(c,g){var n=0;g.tracks.forEach(function(t){n+=qCount(c,trackUnits(c,g,t))});return n}
function groupById(id){var r=null;GROUPS.concat([OTHER]).forEach(function(x){if(x.id===id)r=x});return r}

var SECP={g:null,t:null};

function sectionsView(c){
 var h=c.h,w=h('div',{class:'ct-w'}),d=h('div'),pr=c.pr;
 var g=SECP.g?groupById(SECP.g):null,t=null;
 if(g&&SECP.t)g.tracks.forEach(function(x){if(x.id===SECP.t)t=x});
 if(!g)SECP.t=null;
 function back(){
  if(t){SECP.t=null}
  else if(g){SECP.g=null;SECP.t=null}
  else{c.go('admin');return}
  c.render()}
 var title=t?('الأقسام · '+t.ar):(g?('الأقسام · '+g.lbl):'الأقسام');
 var sub=t?('الأقسام اللي جوه '+g.lbl+' · '+t.name):(g?'اختار الجزء اللي عايز تعدله':'اختار القسم الكبير الأول، وبعدها الجزء اللي جواه');
 d.appendChild(c.top(title,sub,back));
 d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(note(h,'bad','سجل دخول بحساب الأدمن'));return d}
 if(!c.hasPerm('sections')){w.appendChild(note(h,'bad','مفيش صلاحية. الصلاحية المطلوبة: "الأقسام".'));return d}
 var msg=h('div',{class:'atl-note',style:'display:none'});
 function say(tx,bad){msg.className='atl-note '+(bad?'bad':'ok');msg.textContent=tx;msg.style.display='block';msg.scrollIntoView({block:'nearest'})}
 var editing=null;
 var nm=h('input',{class:'atl-in',type:'text',maxlength:'40',placeholder:'اسم القسم زي ما هيظهر للطلبة'});
 var em=h('input',{class:'atl-in',type:'text',maxlength:'4',placeholder:'📘',style:'text-align:center'});
 var soon=h('input',{type:'checkbox'}),hid=h('input',{type:'checkbox'});
 var form=h('div',{class:'ct-f',style:'display:none'});
 var formTitle=h('b',{style:'font-size:14px;color:var(--ink)'},['قسم جديد']);
 var saveB=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['إنشاء القسم']);
 function newId(tk){
  var pfx=tk&&tk.pfx?tk.pfx+'-':'sec';
  return pfx+Date.now().toString(36)}
 function openForm(sec,tk){
  editing=sec?sec.id:null;
  formTitle.textContent=sec?('تعديل "'+sec.name+'"'):('قسم جديد في '+(tk?tk.ar:''));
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
  var id=editing||newId(t);
  saveB.disabled=true;say('جاري الحفظ...');
  c.rpc('atlas_section_save',{p_name:pr.name,p_pin:pr.dh,p_id:id,p_title:n,p_emoji:e,p_soon:soon.checked,p_hidden:hid.checked,p_new:!editing})
   .then(function(r){saveB.disabled=false;
    if(r&&r.status==='ok'){say(editing?'اتحفظ التعديل.':'اتعمل القسم "'+n+'". تقدر تضيف له أسئلة من "ملفات الأسئلة".');
     form.style.display='none';editing=null;reload()}
    else if(r&&r.status==='denied')say('مفيش صلاحية.',1);
    else say('ماتحفظش، جرّب تاني.',1)})
   .catch(function(){saveB.disabled=false;say('مفيش اتصال.',1)})});
 function reload(){c.refreshContent(true).then(function(){c.render()})}

 function crumb(parts){
  var b=h('div',{class:'ct-crumb'});
  parts.forEach(function(p,i){
   if(i)b.appendChild(h('span',{},['‹']));
   if(p[1])b.appendChild(h('button',{type:'button',onclick:p[1]},[p[0]]));
   else b.appendChild(h('b',{style:'color:var(--ink)'},[p[0]]))});
  return b}


 /* ---------- big sections (modules) editor ---------- */
 var mEd=null,mLogo='';
 var mNm=h('input',{class:'atl-in',type:'text',maxlength:'40',placeholder:'اسم القسم الكبير زي ما هيظهر للطلبة'});
 var mSoon=h('input',{type:'checkbox'}),mHid=h('input',{type:'checkbox'});
 var mImg=h('img',{alt:'',style:'width:64px;height:64px;object-fit:cover;border-radius:14px;background:#e8efff;display:none'});
 var mFile=h('input',{type:'file',accept:'image/*',style:'display:none'});
 var mFB=h('button',{type:'button',class:'ct-b'},['اختار لوجو من الموبايل']);
 var mClr=h('button',{type:'button',class:'ct-b'},['شيل اللوجو']);
 var mSave=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['إنشاء القسم الكبير']);
 var mTitle=h('b',{style:'font-size:14px;color:var(--ink)'},['قسم كبير جديد']);
 var mForm=h('div',{class:'ct-f',style:'display:none'});
 function showLogo(){mImg.style.display=mLogo?'block':'none';if(mLogo)mImg.src=mLogo}
 function fitLogo(file){return new Promise(function(res,rej){
  var fr=new FileReader();fr.onerror=function(){rej()};
  fr.onload=function(){var im=new Image();im.onerror=function(){rej()};
   im.onload=function(){var S=128,cv=document.createElement('canvas');cv.width=cv.height=S;var cx=cv.getContext('2d');
    var sd=Math.min(im.width,im.height),sx=(im.width-sd)/2,sy=(im.height-sd)/2;
    cx.drawImage(im,sx,sy,sd,sd,0,0,S,S);
    var out=cv.toDataURL('image/webp',.85);if(out.indexOf('data:image/webp')!==0)out=cv.toDataURL('image/jpeg',.85);
    res(out)};
   im.src=fr.result};
  fr.readAsDataURL(file)})}
 mFB.addEventListener('click',function(){mFile.click()});
 mFile.addEventListener('change',function(){var f=mFile.files&&mFile.files[0];if(!f)return;
  fitLogo(f).then(function(u){mLogo=u;showLogo()}).catch(function(){say('الصورة مش مفهومة، جرّب صورة تانية.',1)});mFile.value=''});
 mClr.addEventListener('click',function(){mLogo='';showLogo()});
 mForm.appendChild(mTitle);
 mForm.appendChild(h('label',{},['الاسم']));mForm.appendChild(mNm);
 mForm.appendChild(h('label',{},['اللوجو (صورة من الموبايل)']));
 mForm.appendChild(mImg);
 mForm.appendChild(h('div',{class:'ct-acts'},[mFB,mClr]));mForm.appendChild(mFile);
 mForm.appendChild(h('label',{class:'ct-ck'},[mSoon,h('span',{},['قريبًا (يظهر للطلبة كقسم جاي)'])]));
 mForm.appendChild(h('label',{class:'ct-ck'},[mHid,h('span',{},['مخفي عن الطلبة'])]));
 mForm.appendChild(h('div',{class:'ct-acts'},[mSave,h('button',{type:'button',class:'ct-b',onclick:function(){mForm.style.display='none';mEd=null}},['إلغاء'])]));
 function modForm(){return mForm}
 function openMod(m){
  mEd=m?m.id:null;mTitle.textContent=m?('تعديل "'+m.name+'"'):'قسم كبير جديد';
  mNm.value=m?m.name:'';mLogo=m?(m.logo||''):'';mSoon.checked=m?!!m.soon:false;mHid.checked=m?!!m.hidden:false;
  mSave.textContent=m?'حفظ التعديل':'إنشاء القسم الكبير';showLogo();
  mForm.style.display='flex';mNm.focus();mForm.scrollIntoView({block:'nearest'})}
 mSave.addEventListener('click',function(){
  var n=mNm.value.trim();if(n.length<2){say('اكتب اسم القسم الكبير',1);return}
  var id=mEd||('m'+Date.now().toString(36));
  var cur=null;(window.__ATLMODS||[]).forEach(function(x){if(x.id===id)cur=x});
  mSave.disabled=true;say('جاري الحفظ...');
  c.rpc('atlas_module_save',{p_name:pr.name,p_pin:pr.dh,p_id:id,p_title:n,p_logo:mLogo,p_soon:mSoon.checked,p_hidden:mHid.checked,p_new:!mEd})
   .then(function(r){mSave.disabled=false;
    if(r&&r.status==='ok'){say(mEd?'اتحفظ التعديل.':'اتعمل القسم الكبير "'+n+'". ادخل عليه وضيف له أقسام.');mForm.style.display='none';mEd=null;reload()}
    else if(r&&r.status==='denied')say('مفيش صلاحية.',1);
    else say('ماتحفظش، جرّب تاني.',1)})
   .catch(function(){mSave.disabled=false;say('مفيش اتصال.',1)})});
 function modBar(m){
  var acts=h('div',{class:'ct-acts'});
  var eb=h('button',{type:'button',class:'ct-b'},['تعديل الاسم واللوجو']);
  eb.addEventListener('click',function(){openMod(m);window.scrollTo(0,0)});
  var list=(window.__ATLMODS||[]).slice().sort(rowSort);
  function mv(delta){var ids=list.map(function(x){return x.id}),i=ids.indexOf(m.id),j=i+delta;if(i<0||j<0||j>=ids.length)return;
   var t=ids[i];ids[i]=ids[j];ids[j]=t;say('جاري الترتيب...');
   c.rpc('atlas_modules_order',{p_name:pr.name,p_pin:pr.dh,p_ids:ids}).then(function(r){if(r&&r.status==='ok'){say('اتغير الترتيب.');reload()}else say('ماتحفظش، جرّب تاني.',1)}).catch(function(){say('مفيش اتصال.',1)})}
  var up=h('button',{type:'button',class:'ct-b','aria-label':'قبل'},['↑']),dn=h('button',{type:'button',class:'ct-b','aria-label':'بعد'},['↓']);
  up.addEventListener('click',function(){mv(-1)});dn.addEventListener('click',function(){mv(1)});
  var db=h('button',{type:'button',class:'ct-b d'},['حذف القسم الكبير']);
  db.addEventListener('click',function(){
   if(!db.dataset.arm){db.dataset.arm='1';db.textContent='متأكد؟';setTimeout(function(){delete db.dataset.arm;db.textContent='حذف القسم الكبير'},4000);return}
   db.disabled=true;say('جاري الحذف...');
   c.rpc('atlas_module_delete',{p_name:pr.name,p_pin:pr.dh,p_id:m.id}).then(function(r){
    if(r&&r.status==='ok'){say('اتحذف القسم الكبير.');SECP.g=null;SECP.t=null;reload()}
    else{db.disabled=false;say(r&&r.status==='notempty'?'القسم فيه أقسام. امسحها أو اخفيه بدل الحذف.':'ماتحذفش، جرّب تاني.',1)}})
    .catch(function(){db.disabled=false;say('مفيش اتصال.',1)})});
  acts.appendChild(eb);acts.appendChild(up);acts.appendChild(dn);acts.appendChild(db);
  var box=h('div',{class:'ct-row'},[h('div',{class:'ct-nm'},[h('b',{},['القسم الكبير ده']),h('span',{},[(m.soon?'قريبًا · ':'')+(m.hidden?'مخفي · ':'')+'تقدر تغير الاسم واللوجو والترتيب'])]),acts]);
  return h('div',{},[mForm,box])}

 function drawGroups(){
  w.appendChild(crumb([['كل الأقسام الكبيرة',null]]));
  var addM=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['+ قسم كبير جديد']);
  addM.addEventListener('click',function(){openMod(null)});
  w.appendChild(addM);
  var list=h('div',{style:'display:flex;flex-direction:column;gap:10px'});
  GROUPS.concat(otherUnits(c).length?[OTHER]:[]).forEach(function(gg){
   var n=groupTotal(c,gg),parts=gg.tracks.length;
   var card=h('button',{type:'button',class:'ct-big',onclick:function(){SECP.g=gg.id;SECP.t=null;c.render()}},[
    h('span',{class:'ct-em'},[gg.logo?h('img',{src:gg.logo,alt:'',style:'width:100%;height:100%;object-fit:cover;border-radius:12px'}):(gg.emoji||'📘')]),
    h('span',{class:'bx'},[h('b',{},[gg.lbl]),h('span',{class:'s'},[(parts>1?AR(parts)+' أجزاء · ':'')+(n?AR(n)+' سؤال':'من غير أسئلة')])]),
    h('span',{class:'ar'},['‹'])]);
   list.appendChild(card)});
  w.appendChild(list);
  w.appendChild(modForm());
  w.appendChild(h('div',{class:'ct-lg'},['التعديل بيمشي من الأكبر للأصغر: القسم الكبير (هيماتولوجي أو فيرتيكال) → الجزء اللي جواه (عملي / ميد / فاينل) → الأقسام اللي جوه الجزء.']));
 }

 function drawTracks(){
  w.appendChild(crumb([['كل الأقسام الكبيرة',function(){SECP.g=null;SECP.t=null;c.render()}],[g.lbl,null]]));
  var list=h('div',{style:'display:flex;flex-direction:column;gap:10px'});
  g.tracks.forEach(function(tk){
   var us=trackUnits(c,g,tk),n=qCount(c,us);
   var card=h('button',{type:'button',class:'ct-big',onclick:function(){SECP.t=tk.id;c.render()}},[
    h('span',{class:'ct-em'},[tk.ar==='العملي'?'🔬':(tk.ar==='الميد'?'📋':'📝')]),
    h('span',{class:'bx'},[h('b',{},[tk.ar+' · '+tk.name]),h('span',{class:'s'},[(n?AR(n)+' سؤال':'من غير أسئلة')+' · '+AR(us.length)+' قسم'])])]);
   if(!n)card.appendChild(h('span',{class:'ct-chip'},['فاضي']));
   card.appendChild(h('span',{class:'ar'},['‹']));
   list.appendChild(card)});
  w.appendChild(list);
  if(g.mod)w.appendChild(modBar(g.mod));
  w.appendChild(h('div',{class:'ct-lg'},['"العملي" فيه مواد العملي (Patho وMicro وPara…) وبتظهر في الموديولين. "الميد" و"الفاينل" بتتحط فيهم أقسام خاصة بيهم.']));
 }

 function drawUnits(){
  w.appendChild(crumb([['كل الأقسام الكبيرة',function(){SECP.g=null;SECP.t=null;c.render()}],[g.lbl,function(){SECP.t=null;c.render()}],[t.ar,null]]));
  var rows=trackUnits(c,g,t);
  var addB=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['+ قسم جديد في '+t.ar]);
  addB.addEventListener('click',function(){openForm(null,t)});
  if(t.kind!=='other'&&t.kind!=='sets')w.appendChild(addB);
  w.appendChild(form);
  w.appendChild(h('div',{class:'ct-h'},[h('b',{},['أقسام '+t.ar])]));
  var list=h('div',{style:'display:flex;flex-direction:column;gap:8px'});
  if(!rows.length)list.appendChild(note(h,'warn','مفيش أقسام في الجزء ده. اضغط "+ قسم جديد في '+t.ar+'".'));
  rows.forEach(function(s,idx){
   var qn=unitQ(c,s);
   var kids=[h('span',{class:'ct-em'},[s.emoji||(s.code?'📄':'📘')]),
    h('div',{class:'ct-nm'},[h('b',{},[s.name]),h('span',{},[qn?AR(qn)+' سؤال':'من غير أسئلة'])])];
   if(s.soon)kids.push(h('span',{class:'ct-chip a'},['قريبًا']));
   if(s.hidden)kids.push(h('span',{class:'ct-chip'},['مخفي']));
   if(s.dyn)kids.push(h('span',{class:'ct-chip g'},['جديد']));
   var acts=h('div',{class:'ct-acts'});
   if(!s.code){
    var up=h('button',{type:'button',class:'ct-b',title:'فوق','aria-label':'فوق'},['↑']);
    var dn=h('button',{type:'button',class:'ct-b',title:'تحت','aria-label':'تحت'},['↓']);
    function move(delta){
     var ids=allRows(c).sort(rowSort).map(function(x){return x.id});
     var mine=rows.map(function(x){return x.id});
     var pos=mine.indexOf(s.id),tgt=mine[pos+delta];
     if(pos<0||tgt===undefined)return;
     var i=ids.indexOf(s.id),j=ids.indexOf(tgt);
     if(i<0||j<0)return;
     ids[i]=tgt;ids[j]=s.id;
     up.disabled=dn.disabled=true;say('جاري الترتيب...');
     c.rpc('atlas_sections_order',{p_name:pr.name,p_pin:pr.dh,p_ids:ids}).then(function(r){
      if(r&&r.status==='ok'){say('اتغير الترتيب.');reload()}else{up.disabled=dn.disabled=false;say('ماتحفظش، جرّب تاني.',1)}})
      .catch(function(){up.disabled=dn.disabled=false;say('مفيش اتصال.',1)})}
    up.addEventListener('click',function(){move(-1)});
    dn.addEventListener('click',function(){move(1)});
    acts.appendChild(up);acts.appendChild(dn);
    var eb=h('button',{type:'button',class:'ct-b'},['تعديل']);
    eb.addEventListener('click',function(){openForm(s,t)});
    acts.appendChild(eb);
    if(s.dyn){
     var db=h('button',{type:'button',class:'ct-b d'},['حذف']);
     db.addEventListener('click',function(){
      if(!db.dataset.arm){db.dataset.arm='1';db.textContent='متأكد؟';setTimeout(function(){delete db.dataset.arm;db.textContent='حذف'},4000);return}
      db.disabled=true;say('جاري الحذف...');
      c.rpc('atlas_section_delete',{p_name:pr.name,p_pin:pr.dh,p_id:s.id}).then(function(r){
       if(r&&r.status==='ok'){say('اتحذف القسم.');reload()}else{db.disabled=false;say(r&&r.status==='base'?'الأقسام الأساسية بتتخفي مش بتتحذف.':'ماتحذفش، جرّب تاني.',1)}})
       .catch(function(){db.disabled=false;say('مفيش اتصال.',1)})});
     acts.appendChild(db)}}
   else{
    var qb=h('button',{type:'button',class:'ct-b'},['الأسئلة']);
    qb.addEventListener('click',function(){c.go('qed:'+s.id)});
    acts.appendChild(qb)}
   kids.push(acts);
   list.appendChild(h('div',{class:'ct-row'},kids))});
  w.appendChild(list);
  w.appendChild(h('div',{class:'ct-lg'},['الترتيب هنا هو نفسه اللي الطلبة بيشوفوه. القسم الجديد بيبدأ فاضي، وبعدها ترفع له ملف أسئلة من شاشة "ملفات الأسئلة".']));
 }

 w.appendChild(msg);
 if(!g)drawGroups();
 else if(!t)drawTracks();
 else drawUnits();
 return d}

function filesView(c){
 var h=c.h,w=h('div',{class:'ct-w'}),d=h('div'),pr=c.pr;
 d.appendChild(c.top('ملفات الأسئلة','ارفع ملف والأسئلة تتضاف للقسم',function(){c.go('admin')}));
 d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(note(h,'bad','سجل دخول بحساب الأدمن'));return d}
 if(!c.hasPerm('files')){w.appendChild(note(h,'bad','مفيش صلاحية. الصلاحية المطلوبة: "ملفات الأسئلة".'));return d}
 var msg=h('div',{class:'atl-note',style:'display:none'});
 function say(t,bad){msg.className='atl-note '+(bad?'bad':'ok');msg.textContent=t;msg.style.display='block'}
 /* target: big section -> part -> section */
 var gsel=h('select',{class:'atl-in'}),tsel=h('select',{class:'atl-in'}),ssel=h('select',{class:'atl-in'});
 function opt(v,t){var o=document.createElement('option');o.value=v;o.textContent=t;return o}
 function curG(){return groupById(gsel.value)||GROUPS[0]}
 function curT(){var g=curG(),r=g.tracks[0];g.tracks.forEach(function(x){if(x.id===tsel.value)r=x});return r}
 function fillG(){gsel.innerHTML='';GROUPS.forEach(function(g){gsel.appendChild(opt(g.id,g.lbl))});fillT()}
 function fillT(){tsel.innerHTML='';var g=curG();g.tracks.forEach(function(t){tsel.appendChild(opt(t.id,t.ar+' · '+t.name))});fillS()}
 function fillS(){ssel.innerHTML='';var g=curG(),t=curT();
  trackUnits(c,g,t).forEach(function(u){var k=(u.q&&u.q[0])||u.id;var st=c.SETS[k];if(!st)return;
   ssel.appendChild(opt(k,g.ar+' · '+t.ar+' · '+(u.name||u.id)+' ('+AR(st.items.length)+')'))});
  if(t.kind!=='sets')ssel.appendChild(opt('NEW','➕ قسم جديد داخل '+g.ar+' · '+t.ar))}
 gsel.addEventListener('change',fillT);tsel.addEventListener('change',fillS);
 fillG();
 /* tabs */
 var tab='file',tabFile=h('button',{type:'button',class:'on'},['ملف']),tabPaste=h('button',{type:'button'},['لصق نص']);
 var paneFile=h('div'),panePaste=h('div',{style:'display:none'});
 function setTab(t){tab=t;tabFile.className=t==='file'?'on':'';tabPaste.className=t==='paste'?'on':'';
  paneFile.style.display=t==='file'?'':'none';panePaste.style.display=t==='paste'?'':'none'}
 tabFile.addEventListener('click',function(){setTab('file')});tabPaste.addEventListener('click',function(){setTab('paste')});
 /* file picker */
 var fi=h('input',{type:'file',accept:'.pdf,.docx,.txt,.json,application/pdf,text/plain,application/json',style:'display:none'});
 var drop=h('label',{class:'ct-file'},[h('b',{},['اختار ملف الأسئلة']),h('span',{},['PDF أو DOCX أو TXT أو JSON · لحد 10 ميجا'])]);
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
   var set=ssel.value;if(!set){say('اختار القسم الأول',1);return}
   if(!pending.length){say('مفيش أسئلة متبقية',1);return}
   imp.disabled=true;say('جاري الإضافة...');
   function done(rr){
    imp.disabled=false;
    if(rr&&rr.status==='ok'){
     var secRow=(c.sections?c.sections():[]).filter(function(s){return (s.q||[]).indexOf(set)>=0})[0];
     say('اتضاف '+AR(rr.added)+' سؤال. هتلاقيهم في القسم دلوقتي.');
     clearRes();
     c.refreshContent(true).then(function(){drawHistory()});
     if(secRow)res.appendChild(h('button',{type:'button',class:'ct-b',onclick:function(){c.go('sub:'+secRow.id)}},['افتح القسم']))
    }else if(rr&&rr.status==='denied')say('مفيش صلاحية.',1);
    else if(rr&&rr.status==='baditems')say('في أسئلة ناقصة، شيلها وجرّب تاني.',1);
    else say('ماتضافوش، جرّب تاني.',1)}
   function doImport(key){
    return c.rpc('atlas_questions_import',{p_name:pr.name,p_pin:pr.dh,p_set:key,p_items:pending,p_filename:lastName})
     .then(done).catch(function(){imp.disabled=false;say('مفيش اتصال.',1)})}
   if(set==='NEW'){
    var g2=curG(),t2=curT();
    var nid=(t2.pfx?t2.pfx+'-':'sec')+Date.now().toString(36);
    c.rpc('atlas_section_save',{p_name:pr.name,p_pin:pr.dh,p_id:nid,p_title:lastName||'قسم جديد',p_emoji:'📘',p_soon:false,p_hidden:false,p_new:true})
     .then(function(r){
      if(!r||r.status!=='ok'){imp.disabled=false;say(r&&r.status==='denied'?'مفيش صلاحية.':'ماتعملش القسم، جرّب تاني.',1);return}
      return c.refreshContent(true).then(function(){
       var row=(c.sections?c.sections():[]).filter(function(x){return x.id===nid})[0];
       var key=(row&&(row.set_id||(row.q&&row.q[0])))||nid;
       return doImport(key)})})
     .catch(function(){imp.disabled=false;say('مفيش اتصال.',1)});
    return}
   doImport(set)});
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
  if(/\.pdf$/.test(nm)||f.type==='application/pdf'){
   if(!window.AtlPdf){say('قارئ الـ PDF مش متاح. حدّث الصفحة وجرّب تاني.',1);return}
   f.arrayBuffer().then(function(b){return window.AtlPdf.extract(b,function(p,n){say('جاري قراءة الـ PDF: صفحة '+AR(p)+' من '+AR(n)+'...')})})
    .then(function(t){var r=parseQuestions(t);if(!r.items.length&&!r.issues.length)r.issues.push('مفيش أسئلة مفهومة في الـ PDF');showResult(r,f.name)})
    .catch(function(){say('معرفتش أقرأ الـ PDF. ممكن يكون ملف صور أو محمي. جرّب DOCX أو TXT.',1)});return}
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
   var meta=AR(x.n)+' سؤال'+(x.at?' · '+c.ago(x.at):'');
   hist.appendChild(h('div',{class:'ct-row'},[
    h('span',{class:'ct-em'},['📄']),
    h('div',{class:'ct-nm'},[h('b',{},[x.filename||'ملف']),h('span',{},[meta])]),
    h('span',{class:'ct-chip'},[secOf(x.set_id)||'—'])]));
  })}
 /* assemble */
 w.appendChild(msg);
 var targetBox=h('div',{class:'ct-f'},[h('label',{},['القسم الكبير']),gsel,h('label',{},['الجزء (عملي / ميد / فاينل)']),tsel,h('label',{},['الأسئلة هتتضاف لقسم']),ssel]);
 w.appendChild(targetBox);
 w.appendChild(h('div',{class:'ct-tabs'},[tabFile,tabPaste]));
 w.appendChild(paneFile);w.appendChild(panePaste);
 w.appendChild(res);
 w.appendChild(hist);
 w.appendChild(h('div',{class:'ct-lg'},['PDF وTXT وJSON وDOCX بيتقروا على جهازك من غير إنترنت ومن غير أي خدمة خارجية. في الـ PDF الإجابة الصح هي الخيار المظلل (أو سطر Answer). الأسئلة بتظهر للمراجعة قبل ما تتضاف، وتقدر تشيل أي سؤال مش عاجبك.']));
 drawHistory();return d}

/* ---------- AI question generator (admin "توليد أسئلة بالذكاء الاصطناعي") ----------
   Reads the file on the device, sends only the text to the server function "ai-questions" (which holds the key),
   shows English MCQs as a draft. Nothing is stored. "إضافة" uses the normal import function. */
function aiView(c){
 var h=c.h,w=h('div',{class:'ct-w'}),d=h('div'),pr=c.pr;
 d.appendChild(c.top('توليد أسئلة بالذكاء الاصطناعي','ارفع المادة واختار العدد والمستوى',function(){c.go('admin')}));
 d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(note(h,'bad','سجل دخول بحساب الأدمن'));return d}
 var isDoom=String(pr.name||'').trim().toLowerCase()==='doom';
 if(!(isDoom||c.hasPerm('ai_gen'))){w.appendChild(note(h,'bad','مفيش صلاحية. الصلاحية دي بيديها Doom بس.'));return d}
 var MAXC=300000,PER=25,TXMAX=60000;
 var msg=h('div',{class:'atl-note',style:'display:none'});
 function say(t,bad){msg.className='atl-note '+(bad?'bad':'ok');msg.textContent=t;msg.style.display='block';msg.scrollIntoView({block:'nearest'})}
 var gsel=h('select',{class:'atl-in'}),tsel=h('select',{class:'atl-in'}),ssel=h('select',{class:'atl-in'});
 function opt(v,t){var o=document.createElement('option');o.value=v;o.textContent=t;return o}
 function curG(){return groupById(gsel.value)||GROUPS[0]}
 function curT(){var g=curG(),r=g.tracks[0];g.tracks.forEach(function(x){if(x.id===tsel.value)r=x});return r}
 function fillG(){gsel.innerHTML='';GROUPS.forEach(function(g){gsel.appendChild(opt(g.id,g.lbl))});fillT()}
 function fillT(){tsel.innerHTML='';var g=curG();g.tracks.forEach(function(t){tsel.appendChild(opt(t.id,t.ar+' · '+t.name))});fillS()}
 function fillS(){ssel.innerHTML='';var g=curG(),t=curT();
  trackUnits(c,g,t).forEach(function(u){var k=(u.q&&u.q[0])||u.id;var st=c.SETS[k];if(!st)return;
   ssel.appendChild(opt(k,g.ar+' · '+t.ar+' · '+(u.name||u.id)+' ('+AR(st.items.length)+')'))})}
 gsel.addEventListener('change',fillT);tsel.addEventListener('change',fillS);fillG();
 /* material */
 var text='',fname='',tab='file';
 var tabFile=h('button',{type:'button',class:'on'},['ملف']),tabPaste=h('button',{type:'button'},['لصق نص']);
 var paneFile=h('div'),panePaste=h('div',{style:'display:none'});
 function setTab(t){tab=t;tabFile.className=t==='file'?'on':'';tabPaste.className=t==='paste'?'on':'';paneFile.style.display=t==='file'?'':'none';panePaste.style.display=t==='paste'?'':'none'}
 tabFile.addEventListener('click',function(){setTab('file')});tabPaste.addEventListener('click',function(){setTab('paste')});
 var info=h('div',{class:'ct-lg'},['']);
 function got(t,n){t=String(t||'').replace(/\uE000/g,'').replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();
  if(t.length<200){text='';say('الملف فيه نص قليل أو مش مقروء. لو صور (سكان) مش هيشتغل.',1);info.textContent='';return}
  fname=n||'';text=t.length>MAXC?t.slice(0,MAXC):t;
  info.textContent='اتقرا: '+AR(t.length)+' حرف'+(t.length>MAXC?' (هيتاخد أول '+AR(MAXC)+' حرف بس)':'');say('المادة جاهزة. اختار العدد والمستوى.')}
 var fi=h('input',{type:'file',accept:'.pdf,.docx,.txt,application/pdf,text/plain',style:'display:none'});
 var drop=h('label',{class:'ct-file'},[h('b',{},['اختار ملف المادة']),h('span',{},['PDF أو DOCX أو TXT · لحد 10 ميجا'])]);
 drop.addEventListener('click',function(e){e.preventDefault();fi.click()});
 fi.addEventListener('change',function(){var f=fi.files&&fi.files[0];if(f)handle(f)});
 function handle(f){
  if(f.size>10*1048576){say('الملف أكبر من ١٠ ميجا.',1);return}
  var nm=f.name.toLowerCase();say('جاري قراءة الملف...');
  if(/\.txt$/.test(nm)||/^text\//.test(f.type)){var rd=new FileReader();rd.onload=function(){got(String(rd.result||''),f.name)};rd.onerror=function(){say('معرفتش أقرأ الملف.',1)};rd.readAsText(f);return}
  if(/\.docx$/.test(nm)){f.arrayBuffer().then(docxText).then(function(t){got(t,f.name)}).catch(function(){say('معرفتش أفتح الـ DOCX. جرّب TXT أو الصق النص.',1)});return}
  if(/\.pdf$/.test(nm)||f.type==='application/pdf'){
   if(!window.AtlPdf){say('قارئ الـ PDF مش متاح. حدّث الصفحة وجرّب تاني.',1);return}
   f.arrayBuffer().then(function(b){return window.AtlPdf.extract(b,function(p,n){say('جاري قراءة الـ PDF: صفحة '+AR(p)+' من '+AR(n)+'...')})})
    .then(function(t){got(t,f.name)}).catch(function(){say('معرفتش أقرأ الـ PDF. ممكن يكون صور أو محمي. جرّب DOCX أو TXT.',1)});return}
  say('نوع الملف ده مش مدعوم. استخدم PDF أو DOCX أو TXT.',1)}
 paneFile.appendChild(drop);paneFile.appendChild(fi);
 var ta=h('textarea',{class:'atl-in',rows:'7',placeholder:'الصق نص المحاضرة هنا',style:'direction:ltr;text-align:start'});
 var pasteB=h('button',{type:'button',class:'ct-b p',style:'min-height:44px'},['استخدم النص']);
 pasteB.addEventListener('click',function(){if(!ta.value.trim()){say('الصق النص الأول',1);return}got(ta.value,'نص ملصوق')});
 panePaste.appendChild(ta);panePaste.appendChild(pasteB);
 /* count + level */
 var count=40,level='medium';
 var cnum=h('b',{},[AR(count)]);
 var rng=h('input',{type:'range',min:'1',max:'100',step:'1',value:String(count),style:'width:100%'});
 rng.addEventListener('input',function(){count=+rng.value;cnum.textContent=AR(count)});
 var LV=[['easy','سهل'],['medium','متوسط'],['hard','صعب']],lvB={};
 var lvRow=h('div',{style:'display:flex;gap:8px'});
 LV.forEach(function(x){var b=h('button',{type:'button',class:'ct-b'+(x[0]===level?' p':''),style:'flex:1;min-height:42px'},[x[1]]);lvB[x[0]]=b;
  b.addEventListener('click',function(){level=x[0];LV.forEach(function(y){lvB[y[0]].className='ct-b'+(y[0]===level?' p':'')})});lvRow.appendChild(b)});
 var genB=h('button',{type:'button',class:'ct-b p',style:'min-height:46px'},['ولّد الأسئلة']);
 var res=h('div',{style:'display:flex;flex-direction:column;gap:8px'}),drafts=[],busy=false,run=0;
 function chunkText(i,nb){ /* text for batch i (0-based) */
  if(text.length<=TXMAX)return {t:text,share:true};
  var sz=Math.ceil(text.length/nb),s=i*sz;return {t:text.slice(s,s+Math.min(sz,TXMAX)),share:false}}
 function call(body){
  return fetch(c.sbu.replace('/rest/v1/rpc/','/functions/v1/ai-questions'),{method:'POST',headers:{apikey:c.sbk,'Content-Type':'application/json'},body:JSON.stringify(body)})
   .then(function(r){return r.json().catch(function(){return {status:'error'}})}).catch(function(){return {status:'net'}})}
 genB.addEventListener('click',function(){
  if(busy)return;
  if(!text){say('اختار الملف أو الصق النص الأول',1);return}
  if(!ssel.value){say('اختار القسم الأول',1);return}
  busy=true;genB.disabled=true;drafts=[];res.innerHTML='';var my=++run;
  var nb=Math.ceil(count/PER),got0=0,i=0,tries=0;
  function step(){
   if(my!==run)return;
   if(i>=nb||drafts.length>=count)return fin();
   var need=Math.min(PER,count-drafts.length,Math.ceil(count/nb)+1);
   var ch=chunkText(i,nb);
   say('جاري التوليد: '+AR(drafts.length)+' من '+AR(count)+' ...');
   call({name:pr.name,pin:pr.dh,text:ch.t,count:need,level:level,part:ch.share?i+1:1,parts:ch.share?nb:1,avoid:drafts.map(function(x){return x.q.slice(0,120)})}).then(function(r){
    if(my!==run)return;
    if(r&&r.status==='ok'&&r.questions){r.questions.forEach(function(q){if(drafts.length<count)drafts.push({q:q.q,o:q.o,a:q.a,e:q.e||''})});tries=0;i++;return step()}
    if(r&&r.status==='busy'&&tries<2){tries++;say('الخدمة مشغولة، بحاول تاني...');return setTimeout(step,6000)}
    if(r&&(r.status==='denied'||r.status==='auth')){say('مفيش صلاحية.',1);return fin(1)}
    if(i+1<nb&&tries<1){tries++;i++;return step()}
    say(r&&r.status==='busy'?'الخدمة مشغولة أو الحد المجاني خلص. جرّب بعد شوية.':(r&&r.status==='net'?'مفيش اتصال.':'حصلت مشكلة في التوليد، جرّب تاني.'),1);fin(1)})}
  function fin(err){busy=false;genB.disabled=false;if(!drafts.length){if(!err)say('ماطلعش أسئلة من المادة دي.',1);return}
   say('اتولد '+AR(drafts.length)+' سؤال'+(drafts.length<count?' (من '+AR(count)+' المطلوبين)':'')+'. راجعهم وبعدين دوس إضافة.');draw()}
  step()});
 function draw(){
  res.innerHTML='';
  var head=h('div',{class:'ct-h'},[h('b',{},[AR(drafts.length)+' سؤال (مسودة، مش ظاهرة للطلبة)']),h('span',{class:'ct-chip g'},['English'])]);
  res.appendChild(head);
  drafts.forEach(function(it,i){
   var row=h('div',{class:'ct-q'});
   function show(){
    row.innerHTML='';
    var opts=it.o.map(function(o,k){return h('div',{style:'direction:ltr;text-align:left;'+('ABCD'[k]===it.a?'color:#1a7f3c;font-weight:700':'')},['ABCD'[k]+') '+o+('ABCD'[k]===it.a?' ✓':'')])});
    var t=h('div',{class:'t',style:'direction:ltr;text-align:left'},[it.q].concat(opts).concat(it.e?[h('small',{style:'display:block;margin-top:4px'},['Explanation: '+it.e])]:[]));
    var ed=h('button',{type:'button',class:'ct-x','aria-label':'تعديل',style:'font-size:13px',onclick:edit},['✎']);
    var rm=h('button',{type:'button',class:'ct-x','aria-label':'شيل السؤال',onclick:function(){drafts=drafts.filter(function(x){return x!==it});draw()}},['×']);
    row.appendChild(h('span',{class:'n'},[AR(i+1)]));row.appendChild(t);row.appendChild(ed);row.appendChild(rm)}
   function edit(){
    row.innerHTML='';
    var q=h('textarea',{class:'atl-in',rows:'3',style:'direction:ltr;text-align:left'});q.value=it.q;
    var os=it.o.map(function(o){var x=h('input',{class:'atl-in',style:'direction:ltr;text-align:left'});x.value=o;return x});
    var as=h('select',{class:'atl-in'});'ABCD'.split('').forEach(function(l){as.appendChild(opt(l,'Correct: '+l))});as.value=it.a;
    var ex=h('textarea',{class:'atl-in',rows:'2',style:'direction:ltr;text-align:left'});ex.value=it.e;
    var ok=h('button',{type:'button',class:'ct-b p',onclick:function(){
     var nq=q.value.trim(),no=os.map(function(x){return x.value.trim()});
     if(nq.length<3||no.some(function(x){return !x})){say('السؤال والخيارات لازم يتملوا',1);return}
     it.q=nq;it.o=no;it.a=as.value;it.e=ex.value.trim();show()}},['حفظ']);
    var cn=h('button',{type:'button',class:'ct-b',onclick:show},['إلغاء']);
    row.appendChild(h('div',{style:'display:flex;flex-direction:column;gap:6px;width:100%'},[q].concat(os).concat([as,ex,h('div',{style:'display:flex;gap:8px'},[ok,cn])])))}
   show();res.appendChild(row)});
  var imp=h('button',{type:'button',class:'ct-b p',style:'min-height:46px'},['إضافة الأسئلة المقبولة للقسم']);
  imp.addEventListener('click',function(){
   var set=ssel.value;if(!set){say('اختار القسم الأول',1);return}
   if(!drafts.length){say('مفيش أسئلة متبقية',1);return}
   imp.disabled=true;say('جاري الإضافة...');
   c.rpc('atlas_questions_import',{p_name:pr.name,p_pin:pr.dh,p_set:set,p_items:drafts.map(function(x){return {q:x.q,o:x.o,a:x.a,e:x.e}}),p_filename:('AI · '+(fname||'text')).slice(0,120)}).then(function(rr){
    imp.disabled=false;
    if(rr&&rr.status==='ok'){say('اتضاف '+AR(rr.added)+' سؤال للقسم.');drafts=[];res.innerHTML='';c.refreshContent(true)}
    else if(rr&&rr.status==='denied')say('مفيش صلاحية الإضافة. محتاج صلاحية "ملفات الأسئلة" كمان.',1);
    else say('ماتضافوش، جرّب تاني.',1)}).catch(function(){imp.disabled=false;say('مفيش اتصال.',1)})});
  res.appendChild(imp);res.scrollIntoView({block:'nearest'})}
 w.appendChild(msg);
 w.appendChild(h('div',{class:'ct-f'},[h('label',{},['القسم الكبير']),gsel,h('label',{},['الجزء (عملي / ميد / فاينل)']),tsel,h('label',{},['الأسئلة هتتضاف لقسم']),ssel]));
 w.appendChild(h('div',{class:'ct-tabs'},[tabFile,tabPaste]));
 w.appendChild(paneFile);w.appendChild(panePaste);w.appendChild(info);
 w.appendChild(h('div',{class:'ct-f'},[h('label',{},['عدد الأسئلة: ',cnum,' (من ١ لـ ١٠٠)']),rng,h('label',{},['المستوى']),lvRow]));
 w.appendChild(note(h,'warn','لغة الأسئلة: English فقط. نص الملف بيتبعت لخدمة Gemini (النسخة المجانية: جوجل ممكن تستخدم النص لتحسين منتجاتها). الأسئلة من الملف بس، وبتظهر كمسودة للمراجعة.'));
 w.appendChild(genB);w.appendChild(res);return d}

window.AtlContent={apply:apply,view:view,aiView:aiView,parseQuestions:parseQuestions,docxText:docxText};
})();
