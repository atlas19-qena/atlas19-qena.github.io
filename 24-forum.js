/* ATLAS 19: anonymous questions forum. DB functions: atlas_forum_list / _post / _del / _recent (db/atlas_forum.sql). Students never receive author identity; only admins get real names from the server. */
(function(){
var H=function(){return window.AtlLbHost||null};
var OPEN=true; // reveal switch: set true to show the forum to all students
var SBS='https://aohuvtnukfkbebyrzdol.supabase.co',SBK='sb_publishable_oK96E2HQQHbbleN-ZNnZSA_JHfcefWV';
var AUMARK='\u{1F399}|'; // voice-reply marker: body = marker + storage path + '|' + seconds
function canSee(){if(OPEN)return true;var h=H();return !!(h&&h.isAdm&&h.isAdm())}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function ok(){var h=H();if(!h)return null;var p=h.pr();if(!p||!p.dh||h.guest())return null;return p}
function call(fn,extra){var h=H(),p=ok();if(!p)return Promise.reject(0);var a={p_name:p.name,p_pin:p.dh};for(var i in extra)a[i]=extra[i];return h.rpc(fn,a).then(function(r){if(!r||r.status!=='ok')throw (r&&r.status)||1;return r})}
function qinfo(qid){var h=H(),i=qid.lastIndexOf('|'),k=qid.slice(0,i),n=parseInt(qid.slice(i+1),10),S=h.sets&&h.sets()||{},st=S[k],it=null;if(st&&st.items)st.items.forEach(function(x){if(x.n===n)it=x});return {k:k,n:n,q:it?it.q:'',set:h.setNm?h.setNm(k):''}}
function ago(t){var s=Math.max(0,(Date.now()-new Date(t).getTime())/1000);if(s<60)return 'دلوقتي';if(s<3600)return 'من '+Math.floor(s/60)+' د';if(s<86400)return 'من '+Math.floor(s/3600)+' س';return 'من '+Math.floor(s/86400)+' يوم'}
function avat(n){var a=el('span','fr-av',''+n),h=(n*67)%360;a.style.background='linear-gradient(145deg,hsl('+h+',45%,55%),hsl('+h+',45%,38%))';return a}
function banner(txt,chip,cls){var b=el('div','fr-anon'+(cls?' '+cls:''));b.appendChild(el('span','',txt));b.appendChild(el('b','fr-chip',chip));return b}
function mmss(s){s=Math.max(0,Math.round(s||0));return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
function parseAudio(body){if(!body||body.indexOf(AUMARK)!==0)return null;var m=/^(msg\/[A-Za-z0-9_.-]{8,60})\|(\d{1,4})$/.exec(body.slice(AUMARK.length));return m?{path:m[1],dur:+m[2]}:null}
function voiceMsg(c,au){
 var p=el('div','fr-vp'),pb=el('button','fr-vplay');pb.type='button';pb.setAttribute('aria-label','تشغيل الرد الصوتي');pb.innerHTML=IC.play;
 var wv=el('span','fr-vwave'),bars=[],BH=[10,18,26,14,22,30,16,24,12,20,28,15,24,32,18,10,22,27,13,19,25,15,9,17];
 for(var i=0;i<BH.length;i++){var b=el('i');b.style.height=BH[i]+'px';wv.appendChild(b);bars.push(b)}
 var tm=el('span','fr-vt',au.dur?mmss(au.dur):'--:--');
 p.appendChild(pb);p.appendChild(wv);p.appendChild(tm);c.appendChild(p);
 var audio=null,playing=false;
 function paint(r){var n=r?Math.round(r*bars.length):0;bars.forEach(function(x,i){x.classList.toggle('heard',i<n)})}
 pb.onclick=function(){
  if(!audio){audio=new Audio(SBS+'/storage/v1/object/public/forum-audio/'+au.path);
   audio.addEventListener('loadedmetadata',function(){if(!au.dur&&isFinite(audio.duration))tm.textContent=mmss(audio.duration)});
   audio.addEventListener('timeupdate',function(){if(audio.duration)paint(audio.currentTime/audio.duration)});
   audio.addEventListener('ended',function(){playing=false;pb.innerHTML=IC.play;paint(0)});
   audio.addEventListener('error',function(){tm.textContent='تعذر التحميل'})}
  if(playing){audio.pause();playing=false;pb.innerHTML=IC.play}
  else{audio.play().catch(function(){});playing=true;pb.innerHTML=IC.pause}}
}
var IC={
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>',
 chats:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10h8M8 14h5"/><path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1L3 21l1.6-4.3A8.5 8.5 0 1 1 21 12z"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
 pen:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
 grid:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
 clock:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
 flame:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4 0 7-2.7 7-6.5 0-3-2-5-3.5-7C14 6.5 13 4.5 13 2c-3 2-5 5-5 8-1-.5-1.7-1.3-2-2.5C4.7 9 4 11 4 13c0 5 4 9 8 9z"/></svg>',
 help:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .8c0 1.7-2.5 2.2-2.5 3.9"/><path d="M12 17h.01"/></svg>',
 trophy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M7 6H4a3 3 0 0 0 3 5M17 6h3a3 3 0 0 1-3 5"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2.5" width="6" height="12" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13l11-6.5z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>',
 stop:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2.5"/></svg>',
 chev:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>'};
function ico(n,c){var s=el('span',c||'fr-i');s.innerHTML=IC[n];return s}
var OV=null;
function close(){if(OV){OV.remove();OV=null;document.documentElement.classList.remove('fr-lock')}}
function shell(title,sub,onBack){close();var o=el('div','fr-ov'),box=el('div','fr-box'),hd=el('div','fr-hd'),b=el('button','fr-x','›');b.type='button';b.setAttribute('aria-label','رجوع');b.onclick=onBack||close;var t=el('div','fr-t');t.appendChild(el('b','',title));if(sub)t.appendChild(el('small','',sub));hd.appendChild(b);hd.appendChild(t);box.appendChild(hd);var body=el('div','fr-body');box.appendChild(body);o.appendChild(box);document.body.appendChild(o);document.documentElement.classList.add('fr-lock');OV=o;return {box:box,body:body}}
function guestNote(host){host.appendChild(el('div','fr-note','سجّل دخول بحسابك عشان تشوف النقاش وتشارك.'))}
/* ---- thread (bubble view) ---- */
function answered(k,n){try{var h=H();var p=JSON.parse(h.lsget('atlas.p.'+h.cur()+'.'+k)||'{}');return !!(p&&p[n]!=null)}catch(e){return false}}
function thread(qid){
 if(!canSee())return;
 var qi=qinfo(qid),s=shell('نقاش السؤال '+qi.n,qi.set,close);
 if(!ok()){guestNote(s.body);return}
 var qb=el('div','fr-q');qb.appendChild(el('span','fr-ql',qi.set||'سؤال'));qb.appendChild(el('p','',qi.q||'سؤال '+qi.n));s.body.appendChild(qb);
 if(!answered(qi.k,qi.n))s.body.appendChild(banner('لسه ما جاوبتش على السؤال ده. النقاش ممكن يحرق عليك الإجابة.','تنبيه','wrn'));
 var anon=banner('كل المشاركات مجهولة. محدش من الطلبة بيشوف اسم حد.','مجهول تماماً');s.body.appendChild(anon);
 var list=el('div','fr-list');s.body.appendChild(list);
 var bar=el('div','fr-bar'),ta=el('textarea','fr-in');ta.rows=2;ta.maxLength=600;ta.placeholder='اكتب سؤال أو نصيحة أو طريقة حفظ...';var sb=el('button','fr-send','إرسال');sb.type='button';sb.disabled=true;sb.style.opacity='.45';var frSync=function(){var v=ta.value.trim();sb.disabled=!v;sb.style.opacity=v?'1':'.45'};ta.addEventListener('input',frSync);bar.appendChild(ta);bar.appendChild(sb);s.box.appendChild(bar);
 var msg=el('div','fr-err');bar.parentNode.insertBefore(msg,bar);
 ;(function(){var hst=H();if(!hst||!hst.isAdm||!hst.isAdm())return;
  var mb=el('button','fr-mic');mb.type='button';mb.title='سجّل رد صوتي';mb.setAttribute('aria-label','سجّل رد صوتي');mb.innerHTML=IC.mic;bar.insertBefore(mb,sb);
  var tv=el('span','fr-rect','0:00');tv.style.display='none';bar.insertBefore(tv,sb);
  var rec=null,chunks=[],t0=0,timer=null,busy=false;
  function stopUI(){mb.classList.remove('rec');mb.innerHTML=IC.mic;tv.style.display='none';if(timer){clearInterval(timer);timer=null}ta.disabled=false;sb.disabled=false}
  mb.onclick=function(){
   if(busy)return;
   if(rec){rec.stop();return}
   if(!navigator.mediaDevices||!window.MediaRecorder){msg.textContent='المتصفح ده مش بيدعم التسجيل الصوتي';return}
   navigator.mediaDevices.getUserMedia({audio:true}).then(function(st){
    var mt=['audio/webm;codecs=opus','audio/webm','audio/mp4'].filter(function(x){return MediaRecorder.isTypeSupported(x)})[0];
    try{rec=new MediaRecorder(st,mt?{mimeType:mt}:{})}catch(e){rec=new MediaRecorder(st)}
    chunks=[];rec.ondataavailable=function(e){if(e.data&&e.data.size)chunks.push(e.data)};
    rec.onerror=function(){st.getTracks().forEach(function(t){t.stop()});rec=null;stopUI();msg.textContent='حصلت مشكلة أثناء التسجيل'};
    rec.onstop=function(){
     st.getTracks().forEach(function(t){t.stop()});
     var dur=Math.round((Date.now()-t0)/1000);stopUI();
     var blob=new Blob(chunks,{type:rec.mimeType||'audio/webm'});rec=null;
     if(dur<1){msg.textContent='التسجيل قصير أوي';return}
     var ext=blob.type.indexOf('mp4')>-1?'m4a':'webm';
     var path='';
     busy=true;mb.disabled=true;msg.textContent='جاري رفع التسجيل...';
     call('atlas_forum_audio_token',{}).then(function(tk){path='msg/'+tk.tok+'.'+ext;return fetch(SBS+'/storage/v1/object/forum-audio/'+path,{method:'POST',headers:{apikey:SBK,Authorization:'Bearer '+SBK,'Content-Type':blob.type,'x-upsert':'false'},body:blob})}).then(function(r){if(!r.ok)throw 1;return call('atlas_forum_post',{p_qid:qid,p_body:AUMARK+path+'|'+dur})}).then(function(){msg.textContent='';busy=false;mb.disabled=false;return load()}).then(function(){list.scrollTop=list.scrollHeight;s.body.scrollTop=s.body.scrollHeight}).catch(function(e){busy=false;mb.disabled=false;msg.textContent=e==='slow'?'براحة شوية، استنى دقيقة وجرّب تاني.':'تعذر إرسال التسجيل. جرّب تاني.'});
    };
    rec.start();t0=Date.now();mb.classList.add('rec');mb.innerHTML=IC.stop;tv.style.display='';tv.textContent='0:00';ta.disabled=true;sb.disabled=true;
    timer=setInterval(function(){var sc=(Date.now()-t0)/1000;tv.textContent=mmss(sc);if(sc>=300&&rec)rec.stop()},500);
   }).catch(function(){msg.textContent='محتاج إذن المايكروفون عشان تسجّل'});
  }})();
 function draw(r,ids){ids=ids||{};list.innerHTML='';if(r.admin){var a=banner('انت أدمن: بتشوف الأسماء الحقيقية. الطلبة مش بيشوفوها.','وضع الأدمن','adm');anon.replaceWith(a);anon=a}
  if(!r.msgs.length){list.appendChild(el('div','fr-note','لسه مفيش نقاش. كن أول واحد يكتب.'));return}
  r.msgs.forEach(function(m){var au=parseAudio(m.body),isV=au&&(m.mine||!!ids[m.id]);if(au&&!isV)au=null;
   var row=el('div','fr-row'+(m.mine?' mine':''));
   if(!m.mine){if(isV){var av=el('span','fr-av fr-avm');av.innerHTML=IC.mic;row.appendChild(av)}else row.appendChild(avat(m.n))}
   var c=el('div','fr-m');var hd=el('div','fr-mh');hd.appendChild(el('b','',m.mine?'أنت':(isV?'الإدارة':'طالب '+m.n)));
   if(isV){var vc=el('span','fr-vchip'),vi=el('span','fr-vci');vi.innerHTML=IC.mic;vc.appendChild(vi);vc.appendChild(document.createTextNode('رد صوتي'));hd.appendChild(vc)}
   if(r.admin&&m.who){hd.appendChild(el('span','fr-who',m.who))}c.appendChild(hd);
   if(isV)voiceMsg(c,au);else c.appendChild(el('div','fr-mb',m.body));
   var ft=el('div','fr-mt');ft.appendChild(el('small','',ago(m.at)));
   if(m.mine||r.admin){var d=el('button','fr-del','حذف');d.type='button';d.onclick=function(){if(!confirm('تحذف الرسالة دي؟'))return;call('atlas_forum_del',{p_id:m.id}).then(load).catch(function(){msg.textContent='تعذر الحذف'})};ft.appendChild(d)}
   c.appendChild(ft);row.appendChild(c);list.appendChild(row)})}
 function load(){return Promise.all([call('atlas_forum_list',{p_qid:qid}),call('atlas_forum_admin_posts',{p_qid:qid}).catch(function(){return{ids:[]}})]).then(function(rs){var ids={};((rs[1]&&rs[1].ids)||[]).forEach(function(i){ids[i]=1});draw(rs[0],ids)}).catch(function(){list.innerHTML='';list.appendChild(el('div','fr-note','تعذر تحميل النقاش. جرّب تاني.'))})}
 sb.onclick=function(){var v=ta.value.trim();if(!v)return;sb.disabled=true;msg.textContent='';call('atlas_forum_post',{p_qid:qid,p_body:v}).then(function(){ta.value='';sb.disabled=false;try{if(window.AtlPts&&AtlPts.fp)AtlPts.fp(qid)}catch(e){}return load()}).then(function(){list.scrollTop=list.scrollHeight;s.body.scrollTop=s.body.scrollHeight}).catch(function(e){sb.disabled=false;msg.textContent=e==='slow'?'براحة شوية، استنى دقيقة وجرّب تاني.':'تعذر الإرسال'})};
 list.appendChild(el('div','fr-note','جاري التحميل...'));load()}
/* ---- new-question picker ---- */
function ask(){
 var s=shell('طرح سؤال جديد','اختار الكويز وبعده رقم السؤال',close);
 if(!ok()){guestNote(s.body);return}
 var hst=H(),S=hst.sets&&hst.sets()||{},ks=Object.keys(S).filter(function(k){return S[k]&&S[k].items&&S[k].items.length});
 if(!ks.length){s.body.appendChild(el('div','fr-note','مفيش أسئلة متاحة.'));return}
 s.body.appendChild(el('div','fr-note','اختار الكويز اللي فيه السؤال:'));
 ks.forEach(function(k){var b=el('button','fr-th');b.type='button';b.appendChild(el('b','',hst.setNm?hst.setNm(k):k));b.appendChild(el('small','fr-ts',S[k].items.length+' سؤال'));
  b.onclick=function(){pickN(k)};s.body.appendChild(b)});
 function pickN(k){var s2=shell('سؤال من '+(hst.setNm?hst.setNm(k):k),'اكتب رقم السؤال',function(){s2&&close();ask()});
  var mx=S[k].items.length;
  var wr=el('div','fr-pick');
  var inp=el('input','fr-in fr-pn');inp.type='number';inp.min='1';inp.max=String(mx);inp.placeholder='رقم السؤال (1 - '+mx+')';inp.inputMode='numeric';
  var lst=el('div','fr-plist');
  var go=el('button','fr-send fr-pgo','افتح النقاش');go.type='button';
  function openN(){var n=parseInt(inp.value,10);if(!n||n<1||n>mx){inp.focus();return}thread(k+'|'+n)}
  go.onclick=openN;inp.addEventListener('keydown',function(e){if(e.key==='Enter')openN()});
  inp.addEventListener('input',function(){lst.innerHTML='';var n=parseInt(inp.value,10);if(!n)return;var it=null;S[k].items.forEach(function(x){if(x.n===n)it=x});if(it){var c=el('div','fr-q fr-pq');c.appendChild(el('p','',it.q||''));lst.appendChild(c)}});
  wr.appendChild(inp);wr.appendChild(go);s2.body.appendChild(wr);s2.body.appendChild(lst);inp.focus()}}
/* ---- feed (home / forum page) ---- */
function feed(host,opts){
 if(!canSee())return;
 opts=opts||{};host.classList.add('fr-feed');host.innerHTML='';
 var authed=!!ok();
 if(!opts.noBanner){var bn=el('div','fr-fb');var art=el('span','fr-fba');art.innerHTML=IC.chats;bn.appendChild(art);
  var tx=el('div','fr-fbt');tx.appendChild(el('b','','منتدى الأسئلة'));tx.appendChild(el('span','fr-fben','Questions Forum'));tx.appendChild(el('small','','اسأل وناقش أسئلة المحاضرات مع زمايلك، من غير ما حد يعرف اسمك'));bn.appendChild(tx);host.appendChild(bn)}
 var srch=null,chipRow=el('div','fr-fc'),list=el('div','fr-fl');
 if(authed){
  var sw=el('div','fr-fs');sw.appendChild(ico('search','fr-fsi'));srch=el('input','fr-fsin');srch.type='search';srch.placeholder='ابحث عن سؤال...';sw.appendChild(srch);host.appendChild(sw);
  var ab=el('button','fr-fa');ab.type='button';ab.appendChild(el('span','','طرح سؤال جديد'));ab.appendChild(ico('pen','fr-fai'));ab.onclick=ask;host.appendChild(ab)}
 var FILT=[['all','الكل','grid'],['new','الأحدث','clock'],['hot','الأكثر تفاعلاً','flame'],['open','غير مجاب عليه','help']];
 var cur='all',DATA=null;
 FILT.forEach(function(f){var c=el('button','fr-fchip'+(f[0]==='all'?' on':''));c.type='button';c.appendChild(ico(f[2],'fr-fci'));c.appendChild(el('span','',f[1]));
  c.onclick=function(){cur=f[0];[].forEach.call(chipRow.children,function(x){x.classList.remove('on')});c.classList.add('on');draw()};
  if(!authed)c.style.display='none';chipRow.appendChild(c)});
 host.appendChild(chipRow);host.appendChild(list);
 if(!authed){guestNote(list)}
 
 function draw(){list.innerHTML='';if(!DATA){list.appendChild(el('div','fr-note','جاري التحميل...'));return}
  var q=(srch&&srch.value||'').trim().toLowerCase();
  var ts=DATA.slice();
  if(cur==='new')ts.sort(function(a,b){return a.last<b.last?1:-1});
  else if(cur==='hot')ts.sort(function(a,b){return b.n-a.n});
  else if(cur==='open')ts=ts.filter(function(t){return t.n<=1});
  if(q)ts=ts.filter(function(t){var qi=qinfo(t.qid);return (qi.q+' '+qi.set+' '+(t.snip||'')).toLowerCase().indexOf(q)>-1});
  if(!ts.length){list.appendChild(el('div','fr-note',q?'مفيش نتائج مطابقة.':(cur==='open'?'كل الأسئلة متجاوب عليها.':'لسه مفيش نقاشات. ابدأ من أي سؤال.')));return}
  if(opts.limit)ts=ts.slice(0,opts.limit);
  ts.forEach(function(t){var qi=qinfo(t.qid),b=el('button','fr-cd');b.type='button';
   var ic=el('span','fr-ci');ic.innerHTML=IC.chat;b.appendChild(ic);
   var mid=el('span','fr-cm');
   mid.appendChild(el('b','fr-ct',qi.q||('سؤال '+qi.n)));
   var meta=el('span','fr-cmeta');
   if(qi.set)meta.appendChild(el('i','fr-tag',qi.set));
   var tm=el('i','fr-tm');tm.appendChild(ico('clock','fr-tmi'));tm.appendChild(el('em','',ago(t.last)));meta.appendChild(tm);
   mid.appendChild(meta);b.appendChild(mid);
   var rp=el('span','fr-cv');rp.appendChild(el('b','',String(t.n)));rp.appendChild(el('small','',t.n>2?'ردود':'رد'));b.appendChild(rp);
   b.onclick=function(){thread(t.qid)};list.appendChild(b)});
  if(opts.limit&&DATA.length>opts.limit){var more=el('button','fr-more','عرض كل النقاشات');more.type='button';more.onclick=function(){open()};list.appendChild(more)}}
 function reload(){return call('atlas_forum_recent',{}).then(function(r){DATA=r.threads||[];draw()}).catch(function(){list.innerHTML='';list.appendChild(el('div','fr-note','تعذر التحميل. جرّب تاني.'))})}
 if(srch)srch.addEventListener('input',draw);
 if(authed)reload()}
/* ---- forum overlay home ---- */
function open(){
 if(!canSee())return;
 var s=shell('منتدى الأسئلة','نقاش مجهول على الأسئلة',close);
 var host=el('div');s.body.appendChild(host);feed(host,{noBanner:true})}
function btn(k,n){if(!ok()||!canSee())return null;var b=el('button','fr-btn');b.type='button';b.appendChild(ico('chat','fr-bi'));b.appendChild(el('span','','نقاش السؤال'));b.onclick=function(){thread(k+'|'+n)};return b}
function recent(){if(!ok()||!canSee())return Promise.reject(0);return call('atlas_forum_recent',{})}
function mark(k,n){if(!ok()||!canSee())return null;var b=el('button','fr-mk');b.type='button';b.title='نقاش السؤال';b.setAttribute('aria-label','نقاش السؤال في المنتدى');b.appendChild(ico('chat','fr-mki'));b.appendChild(el('span','fr-mkt','نقاش'));b.onclick=function(e){e.stopPropagation();thread(k+'|'+n)};return b}
window.AtlForum={open:open,feed:feed,ask:ask,thread:thread,btn:btn,mark:mark,close:close,recent:recent,canSee:canSee};
})();
