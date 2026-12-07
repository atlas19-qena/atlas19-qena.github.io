window.PMI=window.PMI||{};window.PMI['chart-arcs']=window.PMI['chart-arcs']||"<path d=\"M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0\" />\n  <path d=\"M16.924 11.132a5 5 0 1 0 -4.056 5.792\" />\n  <path d=\"M3 12a9 9 0 1 0 9 -9\" />";window.PMI['arrows-shuffle']=window.PMI['arrows-shuffle']||"<path d=\"M18 4l3 3l-3 3\" />\n  <path d=\"M18 20l3 -3l-3 -3\" />\n  <path d=\"M3 7h3a5 5 0 0 1 5 5a5 5 0 0 0 5 5h5\" />\n  <path d=\"M21 7h-5a4.978 4.978 0 0 0 -3 1m-4 8a4.984 4.984 0 0 1 -3 1h-3\" />";
/* Phone layer (max-width 767px). Built by hand from a design reference. Icons: Tabler (MIT) and Health Icons (CC0), see 12-phone-icons.js. */
window.__PMX=function(A){
 var I=window.PMI||{},MM=window.PMM||{};
 function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
 function ti(n,sz,sw){sz=sz||24;sw=sw||1.6;return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round" style="flex:none" aria-hidden="true">'+(I[n]||'')+'</svg>'}
 function modsvg(n,sz){var m=MM[n];if(!m)return '';return '<svg viewBox="'+m[0]+'" width="'+(sz||34)+'" height="'+(sz||34)+'" aria-hidden="true">'+m[1]+'</svg>'}
 I.camera='<path d="M5 7h1a2 2 0 0 0 2 -2a1 1 0 0 1 1 -1h6a1 1 0 0 1 1 1a2 2 0 0 0 2 2h1a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2" /><path d="M9 13a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />';I.pencil='<path d="M4 20h4l10.5 -10.5a2.828 2.828 0 1 0 -4 -4l-10.5 10.5v4" /><path d="M13.5 6.5l4 4" />';I['question-mark']='<path d="M8 8a3.5 3 0 0 1 3.5 -3h1a3.5 3 0 0 1 3.5 3a3 3 0 0 1 -2 3a3 4 0 0 0 -2 4" /><path d="M12 19l0 .01" />';I['calendar-time']=I['calendar-time']||'<path d="M11.795 21h-6.795a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v4" /><path d="M18 18m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" /><path d="M15 3v4" /><path d="M7 3v4" /><path d="M3 11h16" /><path d="M18 16.496v1.504l1 1" />';I['circle-half-2']='<path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" /><path d="M12 3v18" /><path d="M12 14l7 -7" /><path d="M12 19l8.5 -8.5" /><path d="M12 9l4.5 -4.5" />';I.stethoscope='<path d="M6 4h-1a2 2 0 0 0 -2 2v3.5h0a5.5 5.5 0 0 0 11 0v-3.5a2 2 0 0 0 -2 -2h-1" /><path d="M8 15a6 6 0 1 0 12 0v-3" /><path d="M11 3v2" /><path d="M6 3v2" /><path d="M20 10m-2 0a2 2 0 1 0 4 0a2 2 0 1 0 -4 0" />';I['flag-3']='<path d="M5 14h14l-4.5 -4.5l4.5 -4.5h-14v16" />';
 function ttile(n,c,k){return '<span class="tile tt" style="--c:'+c+'"><b></b>'+ti(n,28,2)+'<i>'+k+'</i></span>'}
 function tile(n,sz,isz){return '<span class="tile" style="width:'+sz+'px;height:'+sz+'px"><b></b>'+ti(n,isz)+'</span>'}
 function el(html){var d=document.createElement('div');d.innerHTML=html;return d.firstElementChild}
 function dark(){return A.themeNow()==='dark'}
 function themeGo(src,after){
  var spin=dark()?'ccw':'cw';window.__pmSpin=spin;
  var run=function(){A.lsset('atlas.theme',dark()?'light':'dark');A.applyTheme();A.render()};
  var rm=false;try{rm=window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
  if(rm||!document.startViewTransition){run();return}
  var r=src&&src.getBoundingClientRect?src.getBoundingClientRect():{left:innerWidth/2,top:0,width:0,height:0};
  var x=r.left+r.width/2,y=r.top+r.height/2,rad=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y));
  try{var tr=document.startViewTransition(run);
   tr.ready.then(function(){document.documentElement.animate({clipPath:['circle(0px at '+x+'px '+y+'px)','circle('+rad+'px at '+x+'px '+y+'px)']},{duration:650,easing:'cubic-bezier(.4,0,.2,1)',pseudoElement:'::view-transition-new(root)'})}).catch(function(){})
  }catch(e){run()}}
 function initials(){var n=(A.dispName()||'').trim().split(/\s+/);var a=(n[0]||'؟').charAt(0),b=n[1]?n[1].charAt(0):'';return (a+b).toUpperCase()}
 function top(){
  var av=A.avGet();
  var t=el('<div class="top"><div class="av" role="button" tabindex="0" aria-label="حسابي">'+(av?'<img src="'+esc(av)+'" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">':esc(initials()))+'</div><div class="who"><b>ATLAS 19</b><span><i class="'+A.atCls(1)+'" style="font-style:normal">'+esc(A.drName())+'</i></span></div><button type="button" class="thm" aria-label="تبديل الوضع الليلي">'+ti(dark()?'sun':'moon',22)+'</button><button type="button" class="bell" aria-label="الإشعارات">'+ti('bell',22)+'</button></div>');
  t.querySelector('.av').addEventListener('click',function(){A.go('acct')});
  t.querySelector('.thm').addEventListener('click',function(e){themeGo(e.currentTarget)});
  if(window.__pmSpin){var sp=window.__pmSpin;window.__pmSpin=0;var tb=t.querySelector('.thm');if(tb)tb.classList.add('spin-'+sp)}
  var NSK='atl_nseen',nk=function(x){return (x.d||'')+'|'+(x.t||'')};
  function seenG(){try{var q=JSON.parse(A.lsget(NSK)||'[]');return Array.isArray(q)?q:[]}catch(e){return []}}
  function seenAll(){var q=[];try{q=A.newsAll?A.newsAll():A.news()}catch(er){}return q}
  function seenMark(xs){var sn=seenG();xs.forEach(function(x){if(sn.indexOf(nk(x))<0)sn.push(nk(x))});A.lsset(NSK,JSON.stringify(sn.slice(-60)))}
  function unread(){var L=[];try{L=A.news()}catch(er){}var sn=seenG();return L.filter(function(x){return sn.indexOf(nk(x))<0}).length}
  var bellB=t.querySelector('.bell');
  function badge(){var n=unread(),bd=bellB.querySelector('.pm-bdg');if(!n){if(bd)bd.remove();return}if(!bd){bd=document.createElement('i');bd.className='pm-bdg';bellB.appendChild(bd)}bd.textContent=n>9?'9+':String(n)}
  badge();
  bellB.addEventListener('click',function(e){e.stopPropagation();var ex=document.querySelector('.pm-pop');if(ex){ex.classList.add('out');setTimeout(function(){ex.remove()},160);return}
   var L=[];try{L=A.news()}catch(er){}var sn=seenG();
   var pop=el('<div class="pm-pop card" role="dialog" aria-label="الأخبار"><div class="ph"><b>الأخبار</b>'+(unread()?'<button type="button" class="mk">تعليم الكل كمقروء</button>':'')+'</div>'+(L.length?L.map(function(x,i){var un=sn.indexOf(nk(x))<0;return '<div class="pn'+(un?' un':'')+'" data-i="'+i+'"><span class="nic">'+ti('bell',20)+'</span><div class="tx"><b>'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></div>'+(un?'<span class="udot"></span>':'')+'</div>'}).join(''):'<div class="pn emp"><small>مفيش أخبار دلوقتي</small></div>')+'</div>');
   [].forEach.call(pop.querySelectorAll('.pn'),function(r,ix){r.style.animationDelay=(ix*45)+'ms';var x=L[+r.getAttribute('data-i')];if(x&&(x.v||x.rp)){r.style.cursor='pointer';r.addEventListener('click',function(){seenMark([x]);badge();pop.remove();A.newsOpen(x)})}});
   var mk=pop.querySelector('.mk');if(mk)mk.addEventListener('click',function(ev){ev.stopPropagation();seenMark(seenAll());badge();[].forEach.call(pop.querySelectorAll('.udot'),function(u){u.remove()});mk.remove()});
   var rt=document.querySelector('.pm');rt.appendChild(pop);seenMark(seenAll());badge();
   setTimeout(function(){document.addEventListener('click',function f(ev){if(!pop.contains(ev.target)){pop.classList.add('out');setTimeout(function(){pop.remove()},160);document.removeEventListener('click',f)}})},0)});
  return t}
 function tab(a){
  if(window.PMI&&!PMI.groups)PMI.groups='<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 5a3.3 3.3 0 010 6.4M18 14.3c2 .7 3.5 2.6 3.5 5.7"/>';
  var its=[['home-2','الرئيسية','home',0],['books','المذاكرة','study',1]];if(A.X&&A.X.isAdm&&A.X.isAdm())its.push(['groups','المجموعات','groups',3]);its.push(['user-circle','حسابي','acct',2]);
  var t=el('<nav class="tab o1" aria-label="التنقل">'+its.map(function(x,i){return '<button type="button" class="'+(x[3]===a?'on':'')+'" data-v="'+x[2]+'"'+(x[3]===a?' aria-current="page"':'')+'><i>'+ti(x[0],24,1.7)+'</i>'+x[1]+'</button>'}).join('')+'</nav>');
  [].forEach.call(t.querySelectorAll('button'),function(b){b.addEventListener('click',function(){var v=b.getAttribute('data-v');if(i2(v)!==a)A.go(v)})});
  function i2(v){return v==='home'?0:v==='study'?1:v==='groups'?3:2}
  return t}
 function page(a,html,opts){
  opts=opts||{};
  var root=el('<div class="pm"></div>');
  root.appendChild(top());
  var con=el('<div class="con'+(opts.cls?' '+opts.cls:'')+'">'+html+'</div>');
  root.appendChild(con);root.appendChild(tab(a));
  return {root:root,con:con}}
 function on(con,sel,fn){[].forEach.call(con.querySelectorAll(sel),function(n){n.setAttribute('role','button');n.setAttribute('tabindex','0');n.addEventListener('click',fn);n.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();fn.call(n,e)}})})}
 var P={};
 P.home=function(){
  var ans=0,a=0,c=0;
  Object.keys(A.SETS).forEach(function(k){var q=A.SETS[k],p=A.load(k);q.items.forEach(function(it){if(p[it.n]){ans++;if(q.key){a++;if(p[it.n]===it.a)c++}}})});
  var acc=a?Math.round(c*100/a)+'%':'—';
  var GOAL=A.goalTarget(),gn=A.goalGet(),gp=Math.min(100,Math.round(gn*100/GOAL));
  var lg=A.lastGet(),lfn=function(){A.go('study')};
  if(lg){lfn=function(){A.setGoPos(lg.p);A.go(lg.v)}}
  var gtxt=gn>=GOAL?'خلصت هدف النهارده 👏':(gn?'فاضل '+(GOAL-gn)+' سؤال':'لسه ما حليتش أسئلة النهارده');
  var fcard=(window.AtlForum&&AtlForum.canSee&&AtlForum.canSee())?('<button type="button" class="fr-fb fr-hb" data-a="forum">'
  +'<span class="fr-fba">'+ti('message-report',38,1.6)+'</span>'
  +'<span class="fr-fbt"><b>منتدى الأسئلة</b><span class="fr-fben">Questions Forum</span><small class="fr-hmsub">اسأل وناقش أسئلة المحاضرات مع زمايلك، من غير ما حد يعرف اسمك</small></span></button>'):'';
  var html='<div class="card ban"><div class="art"></div><div class="tx"><h1>مع <em>أطلس</em> طريقك للنجاح أسهل</h1><button type="button" class="go" data-a="last">'+ti('player-play',13)+' أكمل من حيث وقفت</button></div></div>'
  +'<div class="card goal">'+tile('target-arrow',44,26)+'<div class="t"><b>هدفك اليومي</b><small>'+esc(gtxt)+'</small></div><div class="ring" style="margin-right:auto;background:conic-gradient(var(--gd) 0 '+gp+'%,var(--chip) 0)"><span>'+Math.min(gn,GOAL)+'/'+GOAL+'</span></div></div>'
  +fcard
  +'<div class="mini"><div class="card">'+tile('circle-check',38,22)+'<div><b>'+esc(acc)+'</b><small>نسبة الصح · '+a+' سؤال</small></div></div><button type="button" class="card" data-a="fav" style="text-align:inherit;font:inherit;color:inherit;cursor:pointer;display:flex;align-items:center;gap:10px;padding:10px 12px">'+tile('star',38,22)+'<div><b>'+A.favItems().length+'</b><small>المفضلة</small></div></button></div>'
  +'<div class="g2">'
  +'<button type="button" class="card hc on" data-a="study"><span class="ct c7">'+ti('books',28)+'</span><h3>المذاكرة</h3><p>ابدأ المذاكرة الآن</p></button>'
  +'<button type="button" class="card hc" data-a="prog"><span class="ct c7">'+ti('chart-arcs',28)+'</span><h3>تقدمي</h3><p>نسبة التقدم في كل مادة</p></button>'
  +'<button type="button" class="card hc" data-a="mist"><span class="ct c7">'+ti('file-x',28)+'</span><h3>أخطائي</h3><p>مراجعة الأسئلة الخاطئة</p></button>'
  +'<button type="button" class="card hc" data-a="rcfg"><span class="ct c7">'+ti('arrows-shuffle',28)+'</span><h3>الاختبار العشوائي</h3><p>اختبار سريع ومتنوع</p></button>'
  +'</div>'
  +'<button type="button" class="card tip" data-a="sug" style="border:1.5px solid var(--gd);text-align:inherit;font:inherit;color:inherit;width:100%;cursor:pointer">'+tile('sparkles',42,24)+'<div style="flex:1"><b style="font-size:16px">اقترح عليّ</b><small>'+esc(A.sugInfo().t)+'</small></div><span class="chev">'+ti('chevron-left',22)+'</span></button>';
  var news=A.news().slice(0,5);
  /* Home News section hidden (user request Dec 1 2026). To restore: set window.__ATL_HOME_NEWS=true */
  if(news.length){html+='<div class="sec">News</div><div class="card list pm-news">'+news.map(function(x,i){return '<div class="row pm-nr" data-i="'+i+'" data-pin="'+(x.p?1:0)+'" style="height:auto;min-height:54px;padding:10px 12px"><div class="t"><b style="font-size:13.5px;line-height:1.6">'+esc(x.t)+'</b><small>'+esc(x.d)+'</small></div>'+((x.v||x.rp)?'<span class="chev">'+ti('chevron-left',20)+'</span>':'')+'</div>'}).join('')+'</div>'}
  var pg=page(0,html,{cls:'h'});
  var con=pg.con;
  var map={last:lfn,fav:function(){A.go('fav')},study:function(){A.go('study')},prog:function(){A.go('prog')},mist:function(){A.go('mist')},rcfg:function(){A.go('rcfg')},sug:function(){A.go('sug')},forum:function(){A.go('forum')}};
  
  [].forEach.call(con.querySelectorAll('[data-a]'),function(b){b.addEventListener('click',function(e){e.stopPropagation();map[b.getAttribute('data-a')]()})});
  [].forEach.call(con.querySelectorAll('.pm-nr'),function(r){var x=news[+r.getAttribute('data-i')];if(x&&(x.v||x.rp)){r.style.cursor='pointer';r.addEventListener('click',function(){A.newsOpen(x)})}});
  return pg.root};

 var AR={patho:'Pathology',micro:'Microbiology',para:'Parasitology',physio:'Physiology',pharma:'Pharmacology',histo:'Histology',anat:'Anatomy',bio:'Biochemistry'};
 var GR='#2e9d5b',OR='#d9722c',GD='#c9a46a';
 function subjStats(s){
  var q=0,dn=0,co=0,wr=0,mine=A.mistakesList();
  s.quizzes.forEach(function(k){var st=A.SETS[k],p=A.load(k);st.items.forEach(function(it){q++;if(p[it.n]){dn++;if(st.key){if(p[it.n]===it.a)co++;else wr++}}})});
  return {q:q,dn:dn,co:co,wr:wr}}
 function allStats(){var t={q:0,dn:0,co:0,wr:0};A.SUBJECTS.forEach(function(s){if(s.soon)return;var x=subjStats(s);t.q+=x.q;t.dn+=x.dn;t.co+=x.co;t.wr+=x.wr});return t}
 function head(title,sub,withSearch){var inner='<div><h2>'+esc(title)+'</h2><div class="sub">'+esc(sub)+'</div></div>';return withSearch?'<div class="shr">'+inner+'<button type="button" class="sbn" data-a="srch" aria-label="بحث">'+ti('search',22)+'</button></div>':inner}
 function crumb(a){return '<div class="crumb">'+a.map(function(x,i){return (i?'‹':'')+(i===a.length-1?'<b>'+esc(x[0])+'</b>':'<span data-v="'+(x[1]||'')+'"'+(x[1]?' style="cursor:pointer"':'')+'>'+esc(x[0])+'</span>')}).join('')+'</div>'}
 function wire(con,map){[].forEach.call(con.querySelectorAll('[data-a]'),function(b){b.style.cursor='pointer';b.addEventListener('click',function(e){e.stopPropagation();var f=map[b.getAttribute('data-a')];if(f)f(b)})});[].forEach.call(con.querySelectorAll('.crumb span[data-v]'),function(c){var v=c.getAttribute('data-v');if(v)c.addEventListener('click',function(){A.go(v)})})}
 function pill(pc){var c=pc>=65?GR:(pc<50?OR:GD);return '<span class="pv2" style="color:'+c+';background:'+c+'1f">'+pc+'% صح</span>'}
 P.study=function(){
  var t=allStats(),mq=t.q,md=t.dn;['hm-mid','hm-fin'].forEach(function(pp){((window.__ATLPART||{})[pp]||[]).forEach(function(s){var key=(s.quizzes&&s.quizzes[0])||s.id,st=A.SETS[key];if(!st)return;var pr=A.load(key);mq+=st.items.length;st.items.forEach(function(it){if(pr[it.n])md++})})});
  var lg=A.lastGet(),lt='';
  var html=head('المذاكرة','الخطوة 1 من 4: اختار الموديول',true);
  if(lg){var ls=lg.v==='pcq'?null:A.SETS[lg.v.slice(5)];lt=lg.v==='pcq'?'Para Practical Complete':(ls?ls.title:'');html+='<div class="card hero">'+tile('book',44,26)+'<div><small>آخر حاجة كنت فيها</small><b style="direction:ltr;unicode-bidi:isolate;text-align:right">'+esc(lt+' · Q'+(lg.p+1))+'</b><button type="button" class="pill" data-a="last" style="border:0;font:inherit;cursor:pointer">'+ti('player-play',13)+' كمّل</button></div></div>'}
  var pc=mq?Math.round(md*100/mq):0;
  var vq=0,vd=0;['v3mid1','v3mid2','v3mid3','v3aq1','v3aq2'].forEach(function(k){var st=A.SETS[k],pr=A.load(k);vq+=st.items.length;st.items.forEach(function(it){if(pr[it.n])vd++})});var vpc=vq?Math.round(vd*100/vq):0;
  html+='<div class="g2"><button type="button" class="card mc on" data-a="mod" style="font:inherit;color:inherit;text-align:start;cursor:pointer"><div class="ic">'+modsvg('hematology',34)+'</div><b>Blood Module</b><small>'+md+' / '+mq+' سؤال</small><div class="bar"><i style="width:'+pc+'%"></i></div></button>'
  +'<button type="button" class="card mc on" data-a="v3" style="font:inherit;color:inherit;text-align:start;cursor:pointer"><div class="ic">'+'<img src="v3-icon.svg?v=20261203dl1" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:13px;display:block">'+'</div><b>Vertical 3</b><small>'+vd+' / '+vq+' سؤال</small><div class="bar"><i style="width:'+vpc+'%"></i></div></button>'+(window.__ATLMODS||[]).filter(function(m){return !m.hidden}).sort(function(a,b){return (a.sort|0)-(b.sort|0)}).map(function(m){var L=(window.__ATLPART||{})['bm-'+m.id]||[],q=0,d=0;L.forEach(function(s){var key=(s.quizzes&&s.quizzes[0])||s.id,st=A.SETS[key];if(!st)return;var pr=A.load(key);q+=st.items.length;st.items.forEach(function(it){if(pr[it.n])d++})});var pc2=q?Math.round(d*100/q):0,lg2=m.logo?'<img src="'+esc(m.logo)+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:13px;display:block">':'';return '<button type="button" class="card mc '+(m.soon?'off':'on')+'" data-a="bm" data-m="'+esc(m.id)+'" style="font:inherit;color:inherit;text-align:start;cursor:pointer'+(m.soon?';opacity:.62':'')+'"><div class="ic">'+lg2+'</div><b>'+esc(m.name)+'</b><small>'+(m.soon?'قريباً':d+' / '+q+' سؤال')+'</small><div class="bar"><i style="width:'+pc2+'%"></i></div></button>'}).join('')+'</div>';
  var pg=page(1,html);
  wire(pg.con,{bm:function(b){var mm=b.getAttribute('data-m'),o=null;(window.__ATLMODS||[]).forEach(function(x){if(x.id===mm)o=x});if(o&&!o.soon)A.go('part:bm-'+mm)},srch:function(){A.go('srch')},mod:function(){A.go('mod')},v3:function(){A.go('v3')},last:function(){A.setGoPos(lg.p);A.go(lg.v)}});
  return pg.root};
 function tcPart(pp,ic,c,k,name,sub){var L=(window.__ATLPART||{})[pp]||[];if(!L.length)return '<div class="card tc off">'+ttile(ic,c,k)+'<div><b>'+name+'</b><small>'+sub+'</small></div><span class="soon">قريباً</span></div>';var q=0,d=0;L.forEach(function(s){var key=(s.quizzes&&s.quizzes[0])||s.id,st=A.SETS[key];if(!st)return;var pr=A.load(key);q+=st.items.length;st.items.forEach(function(it){if(pr[it.n])d++})});return '<button type="button" class="card tc" data-a="p_'+pp+'" style="font:inherit;color:inherit;text-align:start;cursor:pointer">'+ttile(ic,c,k)+'<div><b>'+name+'</b><small>'+sub+' · '+d+' / '+q+' سؤال</small></div><span class="ar">'+ti('arrow-left',16)+'</span></button>'}
 function exw(m){['hm-mid','hm-fin','v3-fin'].forEach(function(x){m['p_'+x]=function(){A.go('part:'+x)}});return m}
 P.mod=function(){
  var t=allStats();
  var html=crumb([['المذاكرة','study'],['Blood Module']])+head('Blood Module','الخطوة 2 من 4: اختار النوع',true)
  +tcPart('hm-mid','circle-half-2','#12a594',1,'Midterm','اختبار منتصف الترم')
  +'<button type="button" class="card tc" data-a="prac" style="font:inherit;color:inherit;text-align:start;cursor:pointer">'+ttile('stethoscope','#5b6cf0',2)+'<div><b>Practical</b><small>عملي · '+t.dn+' / '+t.q+' سؤال</small></div><span class="ar">'+ti('arrow-left',16)+'</span></button>'
  +tcPart('hm-fin','flag-3','#e5484d',3,'Final','الامتحان النهائي');
  var pg=page(1,html);wire(pg.con,exw({srch:function(){A.go('srch')},prac:function(){A.go('prac')}}));return pg.root};
 P.v3=function(){
  var dn=0,tot=0;['v3mid1','v3mid2','v3mid3','v3aq1','v3aq2'].forEach(function(k){var st=A.SETS[k],pr=A.load(k);tot+=st.items.length;st.items.forEach(function(it){if(pr[it.n])dn++})});
  var html=crumb([['المذاكرة','study'],['Vertical 3']])+head('Vertical 3','الخطوة 2 من 4: اختار النوع',true)
  +'<button type="button" class="card tc" data-a="mid" style="font:inherit;color:inherit;text-align:start;cursor:pointer">'+ttile('circle-half-2','#12a594',1)+'<div><b>Mid</b><small>ميد · '+dn+' / '+tot+' سؤال</small></div><span class="ar">'+ti('arrow-left',16)+'</span></button>'
  +'<div class="card tc off">'+ttile('stethoscope','#5b6cf0',2)+'<div><b>Practical</b></div><span class="soon">قريباً</span></div>'
  +tcPart('v3-fin','flag-3','#e5484d',3,'Final','الامتحان النهائي');
  var pg=page(1,html);wire(pg.con,exw({srch:function(){A.go('srch')},mid:function(){A.go('v3mid')}}));return pg.root};
 P.v3mid=function(){
  var KS=['v3mid2','v3mid1','v3mid3'],KA=['v3aq2','v3aq1'];
  var html=crumb([['المذاكرة','study'],['Vertical 3','v3'],['Mid']])+head('Vertical 3 · Mid','الخطوة 3 من 4: اختار الدرس (5 دروس)',true);
  function rowsFor(KS){return KS.map(function(k,i){var q=A.SETS[k],pr=A.load(k),dn=0,co=0,wr=0;q.items.forEach(function(it){if(pr[it.n]){dn++;if(pr[it.n]===it.a)co++;else wr++}});var tot=q.items.length,pc=(co+wr)?Math.round(co*100/(co+wr)):0;
   return '<button type="button" class="card lr'+(dn===tot?' done':'')+'" data-a="quiz" data-k="'+k+'" style="font:inherit;color:inherit;text-align:start;width:100%;cursor:pointer"><span class="lnum">'+(i+1)+'</span><div class="m"><div class="l1"><b>'+esc(q.title)+'</b>'+((co+wr)?pill(pc):'<span class="pv2" style="color:var(--mut);background:var(--chip)">جديد</span>')+'</div><div class="sb"><i style="width:'+(co/tot*100).toFixed(1)+'%;background:'+GR+'"></i><i style="width:'+(wr/tot*100).toFixed(1)+'%;background:'+OR+'"></i></div><small>'+tot+' سؤال · حليت '+dn+'</small></div><span class="chev">'+ti('chevron-left',18)+'</span></button>'}).join('')}
  html+='<div style="font-weight:800;font-size:17px">Past Exams</div><div class="lst">'+rowsFor(KS)+'</div><div style="font-weight:800;font-size:17px;margin-top:14px">Additional Questions</div><div class="lst">'+rowsFor(KA)+'</div>';
  var pg=page(1,html);wire(pg.con,{srch:function(){A.go('srch')},quiz:function(b){A.go('quiz:'+b.getAttribute('data-k'))}});return pg.root};
 P.part=function(v){
  var pp=v.slice(5),T={'hm-mid':['Blood Module · Mid','Blood Module','mod','Mid'],'hm-fin':['Blood Module · Final','Blood Module','mod','Final'],'v3-fin':['Vertical 3 · Final','Vertical 3','v3','Final']}[pp],MM=null;(window.__ATLMODS||[]).forEach(function(x){if('bm-'+x.id===pp)MM=x});if(MM)T=[MM.name,'','study',''];if(!T)return null;
  var L=(window.__ATLPART||{})[pp]||[];
  var html=(MM?crumb([['المذاكرة','study'],[MM.name]]):crumb([['المذاكرة','study'],[T[1],T[2]],[T[3]]]))+head(T[0],'الخطوة 3 من 4: اختار القسم ('+L.length+' أقسام)',true);
  var _ls='',seen={};html+='<div class="lst">'+(L.length?L.map(function(s,i){var key=(s.quizzes&&s.quizzes[0])||s.id,q=A.SETS[key],tot=q?q.items.length:0;var _nm=String(s.name||''),_ix=_nm.indexOf(' · '),_lb=_nm,_hd='';var P2=_nm.split(' · ');if(_ix>0){var _sb=_nm.slice(0,_ix);_lb=_nm.slice(_ix+3);if(_sb!==_ls){_ls=_sb;_hd='<div style="font-weight:800;font-size:15px;color:var(--ink);margin:16px 4px 6px;direction:ltr;text-align:start">'+esc(_sb)+'</div>'}}
    if(P2.length>2){var lk=P2[0]+'|'+P2[1];if(seen[lk])return '';seen[lk]=1;var grp=L.filter(function(x){return String(x.name||'').indexOf(P2[0]+' · '+P2[1]+' · ')===0});var kq=0,gd=0;grp.forEach(function(x){var kk=(x.quizzes&&x.quizzes[0])||x.id,st=A.SETS[kk];if(!st)return;kq+=st.items.length;var pr=A.load(kk);st.items.forEach(function(it){if(pr[it.n])gd++})});return _hd+'<button type="button" class="card lr" data-a="lecm" data-p="'+esc(pp)+'" data-s="'+esc(P2[0])+'" data-l="'+esc(P2[1])+'" style="font:inherit;color:inherit;text-align:start;width:100%;cursor:pointer"><div class="m"><div class="l1"><b>'+esc(P2[1])+'</b><span class="pv2" style="color:var(--mut);background:var(--chip)">'+grp.length+' عناصر</span></div><small>'+(kq?kq+' سؤال جاهز':'لسه')+'</small></div><span class="chev">'+ti('chevron-left',18)+'</span></button>'}
    if(s.soon||!tot)return _hd+'<div class="card lr" style="opacity:.62"><div class="m"><div class="l1"><b>'+esc(_lb)+'</b></div><small>'+(s.soon?'قريباً':'مفيش أسئلة لسه')+'</small></div></div>';    var pr=A.load(key),dn=0,co=0,wr=0;q.items.forEach(function(it){if(pr[it.n]){dn++;if(pr[it.n]===it.a)co++;else wr++}});var pc=(co+wr)?Math.round(co*100/(co+wr)):0;    return _hd+'<button type="button" class="card lr'+(dn===tot?' done':'')+'" data-a="quiz" data-k="'+esc(key)+'" style="font:inherit;color:inherit;text-align:start;width:100%;cursor:pointer"><div class="m"><div class="l1"><b>'+esc(_lb)+'</b>'+((co+wr)?pill(pc):'<span class="pv2" style="color:var(--mut);background:var(--chip)">جديد</span>')+'</div><div class="sb"><i style="width:'+(co/tot*100).toFixed(1)+'%;background:'+GR+'"></i><i style="width:'+(wr/tot*100).toFixed(1)+'%;background:'+OR+'"></i></div><small>'+tot+' سؤال · حليت '+dn+'</small></div><span class="chev">'+ti('chevron-left',18)+'</span></button>'}).join(''):'<div class="card lr"><div class="m"><small>مفيش أقسام هنا لسه.</small></div></div>')+'</div>';
  var pg=page(1,html);wire(pg.con,{srch:function(){A.go('srch')},quiz:function(b){A.go('quiz:'+b.getAttribute('data-k'))},lecm:function(b){openLec(b.getAttribute('data-p'),b.getAttribute('data-s'),b.getAttribute('data-l'))}});return pg.root};
 function openLec(pp,sub,lec){
  var RK=function(n){n=String(n||'').replace(/^ال/,'').trim();return n==='تفريغ'?0:n==='MCQ'?1:n==='ريتن'?2:9};
  var pre=sub+' · '+lec+' · ';
  var L=((window.__ATLPART||{})[pp]||[]).filter(function(x){return String(x.name||'').indexOf(pre)===0});
  L=L.slice().sort(function(a,b){return RK(String(a.name||'').slice(pre.length))-RK(String(b.name||'').slice(pre.length))});
  var old=document.getElementById('atl-lec-modal');if(old&&old.parentNode)old.parentNode.removeChild(old);
  var rows=L.map(function(s){
    var nm=String(s.name||'').slice(pre.length);
    var kk=(s.quizzes&&s.quizzes[0])||s.id,st=A.SETS[kk];
    var has=!!(st&&st.items&&st.items.length);
    var s2=has?(st.items.length+' سؤال'):'ملف PDF';
    return '<button type="button" class="card lr" data-mact="'+(has?'quiz':'pf')+'" data-mk="'+esc(has?kk:s.id)+'" style="font:inherit;color:inherit;text-align:start;width:100%;cursor:pointer;margin-bottom:10px"><div class="m"><div class="l1"><b>'+esc(nm)+'</b></div><small>'+esc(s2)+'</small></div><span class="chev">'+ti('chevron-left',18)+'</span></button>';
  }).join('');
  var wrap=document.createElement('div');
  wrap.id='atl-lec-modal';
  wrap.setAttribute('style','position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,.55);display:flex;align-items:center;justify-content:center;padding:16px');
  wrap.innerHTML='<div style="width:100%;max-width:420px;max-height:78vh;overflow:auto;background:var(--card,#fff);border-radius:18px;padding:16px 14px 18px;box-shadow:0 18px 40px rgba(15,23,42,.28)">'
    +'<div style="width:44px;height:4px;border-radius:99px;background:var(--chip);margin:0 auto 12px"></div><div style="position:relative;padding-inline-end:46px;margin-bottom:14px"><div style="font-weight:800;font-size:12.5px;letter-spacing:.02em;color:var(--mut);direction:ltr;text-align:start;margin-bottom:3px">'+esc(sub)+'</div><div style="font-weight:800;font-size:19px;line-height:1.3;color:var(--ink)">'+esc(lec)+'</div><button type="button" id="atl-lec-x" aria-label="قفل" style="position:absolute;top:-4px;inset-inline-end:0;border:0;background:var(--chip);color:var(--ink);width:34px;height:34px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer">&times;</button></div>'
    +rows+'</div>';
  document.body.appendChild(wrap);
  wrap.addEventListener('click',function(e){
    var t=e.target;
    if(t===wrap||(t.id&&t.id==='atl-lec-x')){if(wrap.parentNode)wrap.parentNode.removeChild(wrap);return}
    var b=t.closest?t.closest('button[data-mact]'):null;
    if(!b)return;
    var act=b.getAttribute('data-mact'),k=b.getAttribute('data-mk');
    if(wrap.parentNode)wrap.parentNode.removeChild(wrap);
    A.go(act==='quiz'?'quiz:'+k:'pf:'+k);
  });
 }
 P.prac=function(){
  var n=A.SUBJECTS.length;
  var cards=A.SUBJECTS.map(function(s){
   if(s.soon)return '<div class="card sc" style="opacity:.62">'+tile(s.id,40,24)+'<b>'+esc(AR[s.id]||s.name)+'</b><small>قريباً</small><div class="bar"><i style="width:0"></i></div></div>';
   var x=subjStats(s),pc=x.q?Math.round(x.dn*100/x.q):0;
   var sm=x.q?pc+'% · '+x.dn+' / '+x.q+' سؤال':(s.pages.length?'شرائح وصور':'');
   return '<button type="button" class="card sc" data-a="sub" data-id="'+s.id+'" style="font:inherit;color:inherit;text-align:start;cursor:pointer">'+tile(s.id,40,24)+'<b>'+esc(AR[s.id]||s.name)+'</b><small>'+esc(sm)+'</small><div class="bar"><i style="width:'+pc+'%"></i></div></button>'}).join('');
  var html=crumb([['المذاكرة','study'],['Blood Module','mod'],['Practical']])+head('Blood Module · Practical','الخطوة 3 من 4: اختار المادة ('+n+' مواد)',true)+'<div class="g2">'+cards+'</div>';
  var pg=page(1,html);wire(pg.con,{srch:function(){A.go('srch')},sub:function(b){A.go('sub:'+b.getAttribute('data-id'))}});return pg.root};
 P.sub=function(v){
  var id=v.slice(4),s=A.subj(id);if(!s)return null;
  var x=subjStats(s),mn=s.quizzes.length?A.mistakesList().filter(function(m){return A.subjOfSet(m.set.id)===s}).length:0;
  var html=crumb([['المذاكرة','study'],['Blood Module','mod'],['Practical','prac'],[AR[id]||s.name]])+head(AR[id]||s.name,'الخطوة 4 من 4: اختار الدرس ('+s.quizzes.length+(s.quizzes.length===1?' درس':' دروس')+')',true);
  if(s.quizzes.length){
   html+='<button type="button" class="card lall" data-a="mist" style="font:inherit;color:inherit;text-align:start;width:100%;cursor:pointer">'+tile('file-x',44,26)+'<div class="t"><b>أخطائي في '+esc(AR[id]||s.name)+'</b><small>'+(mn?mn+' سؤال غلط، راجعها':'مفيش أخطاء لسه')+'</small></div><span class="chev">'+ti('chevron-left',20)+'</span></button>';
   html+='<hr class="dsep"><div class="lst">'+s.quizzes.map(function(k,i){var q=A.SETS[k],p=A.load(k),dn=0,co=0,wr=0;q.items.forEach(function(it){if(p[it.n]){dn++;if(q.key){if(p[it.n]===it.a)co++;else wr++}}});var tot=q.items.length,pc=(co+wr)?Math.round(co*100/(co+wr)):0;
    return '<button type="button" class="card lr'+(dn===tot?' done':'')+'" data-a="quiz" data-k="'+k+'" style="font:inherit;color:inherit;text-align:start;width:100%;cursor:pointer"><span class="lnum">'+(i+1)+'</span><div class="m"><div class="l1"><b>'+esc(q.title)+'</b>'+((co+wr)?pill(pc):'<span class="pv2" style="color:var(--mut);background:var(--chip)">جديد</span>')+'</div><div class="sb"><i style="width:'+(co/tot*100).toFixed(1)+'%;background:'+GR+'"></i><i style="width:'+(wr/tot*100).toFixed(1)+'%;background:'+OR+'"></i></div><small>'+tot+' سؤال · حليت '+dn+'</small></div><span class="chev">'+ti('chevron-left',18)+'</span></button>'}).join('')+'</div>'}
  if(s.pages.length){html+='<hr class="dsep"><div class="lst">'+s.pages.map(function(g){return '<button type="button" class="card lr" data-a="pg" data-id="'+g.id+'" style="font:inherit;color:inherit;text-align:start;width:100%;cursor:pointer"><span class="lnum">'+ti('photo-edit',18)+'</span><div class="m"><div class="l1"><b style="direction:ltr">'+esc(g.title)+'</b></div><small>'+g.pages.length+' صفحة</small></div><span class="chev">'+ti('chevron-left',18)+'</span></button>'}).join('')+'</div>'}
  var pg=page(1,html);
  wire(pg.con,{srch:function(){A.go('srch')},mist:function(){A.go('mist:'+id)},quiz:function(b){A.go('quiz:'+b.getAttribute('data-k'))},pg:function(b){A.go('pg:'+b.getAttribute('data-id'))}});
  if(id==='para'){A.paraExtra(pg.con,pg.root)}
  return pg.root};
 function donut(cp,wp){var r=50,c=2*Math.PI*r,sw=14;function seg(f,o,col){return '<circle cx="62" cy="62" r="'+r+'" fill="none" stroke="'+col+'" stroke-width="'+sw+'" stroke-dasharray="'+(f*c).toFixed(2)+' '+c.toFixed(2)+'" stroke-dashoffset="'+(-o*c).toFixed(2)+'" transform="rotate(-90 62 62)" stroke-linecap="butt"/>'}
  return '<svg width="124" height="124" viewBox="0 0 124 124"><circle cx="62" cy="62" r="'+r+'" fill="none" stroke="var(--chip)" stroke-width="'+sw+'"/>'+(cp>0?seg(cp,0,GR):'')+(wp>0?seg(wp,cp,OR):'')+'</svg>'}
 P.prog=function(){
  var t=allStats(),sp=t.q?Math.round(t.dn*100/t.q):0,ans=t.co+t.wr,cp=ans?Math.round(t.co*100/ans):0;
  var hero='<div class="card hero"><div class="dn">'+donut(t.q?t.co/t.q:0,t.q?t.wr/t.q:0)+'<div class="dc"><b>'+sp+'%</b><small>تم حله</small></div></div><div class="hl">'
  +'<div class="hr"><i style="background:'+GR+'"></i><div><b>'+(ans?cp:0)+'%</b><small>صح · '+t.co+' سؤال</small></div></div>'
  +'<div class="hr"><i style="background:'+OR+'"></i><div><b>'+(ans?100-cp:0)+'%</b><small>غلط · '+t.wr+' سؤال</small></div></div>'
  +'<div class="hr"><i style="background:var(--chip);border:1px solid var(--ln)"></i><div><b>'+(t.q-t.dn)+'</b><small>لسه ما اتحلتش</small></div></div></div></div>';
  var lg='<div class="lg"><span><i style="background:'+GR+'"></i>صح</span><span><i style="background:'+OR+'"></i>غلط</span><span><i style="background:var(--chip);border:1px solid var(--ln)"></i>لم يُحل</span></div>';
  var rows='',rk=[];
  A.SUBJECTS.forEach(function(s){if(s.soon||!s.quizzes.length)return;var x=subjStats(s),a2=x.co+x.wr,c=a2?Math.round(x.co*100/a2):0;rk.push({n:AR[s.id]||s.name,c:c,has:a2>0});
   var col=c>=65?GR:(c<50?OR:GD);
   rows+='<div class="pr2">'+tile(s.id,38,22)+'<div class="mid"><div class="l1"><b>'+esc(AR[s.id]||s.name)+'</b>'+(a2?'<span class="pv2" style="color:'+col+';background:'+col+'1f">'+c+'% صح</span>':'<span class="pv2" style="color:var(--mut);background:var(--chip)">جديد</span>')+'</div><div class="sb"><i style="width:'+(x.q?x.co/x.q*100:0)+'%;background:'+GR+'"></i><i style="width:'+(x.q?x.wr/x.q*100:0)+'%;background:'+OR+'"></i></div><small>حل <bdi>'+(x.q?Math.round(x.dn*100/x.q):0)+'%</bdi> · غلط <bdi>'+(a2?100-c:0)+'%</bdi> · <bdi>'+x.dn+'/'+x.q+'</bdi> سؤال</small></div></div>'});
  var chart='<div class="card pc2"><div class="hd"><b>التقدم في كل مادة</b>'+lg+'</div>'+rows+'</div>';
  var has=rk.filter(function(r){return r.has}).sort(function(a,b){return b.c-a.c});
  function col(title,ic,color,L){return '<div class="card sx"><div class="sh"><span class="tl" style="background:'+color+'22;color:'+color+'">'+ti(ic,17,1.9)+'</span><b>'+title+'</b></div>'+(L.length?L.map(function(r){return '<div class="si"><span>'+esc(r.n)+'</span><b style="color:'+color+'"><bdi>'+r.c+'%</bdi></b></div>'}).join(''):'<div class="si"><span style="color:var(--mut)">لسه مفيش بيانات</span></div>')+'</div>'}
  var sw='<div class="g2" style="gap:10px">'+col('نقاط القوة','circle-check',GR,has.slice(0,3))+col('تحتاج مراجعة','alert-triangle',OR,has.slice(-3).reverse())+'</div>';
  var pg=page(0,head('تقدمي','أدائك في كل مادة',false)+hero+chart+sw);
  return pg.root};
 P.srch=function(){
  var key='atlas.rs.'+A.cur();function rec(){try{var a=JSON.parse(A.lsget(key)||'[]');return Array.isArray(a)?a.slice(0,8):[]}catch(e){return []}}
  var html=crumb([['المذاكرة','study'],['بحث']])+head('البحث في الأسئلة','اكتب كلمة وهتلاقي كل الأسئلة اللي فيها',false)
  +'<div class="sbox">'+ti('search',21)+'<input class="v" type="search" autocomplete="off" placeholder="ابحث بكلمة في الأسئلة..." aria-label="بحث" style="background:none;border:0;outline:0;font:inherit;color:inherit;min-width:0"><span class="cl" role="button" tabindex="0" aria-label="مسح" style="display:none;cursor:pointer">'+ti('x',14)+'</span></div><div class="fl pm-sf" style="overflow-x:auto"></div><div class="pm-sres"></div>';
  var pg=page(1,html),con=pg.con,inp=con.querySelector('input'),res=con.querySelector('.pm-sres'),clr=con.querySelector('.cl'),tm=null;
  var sf='';var sfEl=con.querySelector('.pm-sf');
  function drawSf(){sfEl.innerHTML='<span class="'+(sf?'':'on')+'" data-a="sf" data-i="" role="button" tabindex="0">كل المواد</span>'+A.SUBJECTS.filter(function(x){return !x.soon&&x.quizzes.length}).map(function(x){return '<span class="'+(sf===x.id?'on':'')+'" data-a="sf" data-i="'+x.id+'" role="button" tabindex="0">'+esc(AR[x.id]||x.name)+'</span>'}).join('');wire(sfEl,{sf:function(b){sf=b.getAttribute('data-i');drawSf();run()}})}
  drawSf();
  function saveRec(v){var a=rec().filter(function(x){return x!==v});a.unshift(v);A.lsset(key,JSON.stringify(a.slice(0,8)))}
  function showRecent(){var r=rec();clr.style.display='none';res.innerHTML=r.length?'<div class="rs"><b>عمليات البحث الأخيرة</b><span data-a="clr" style="cursor:pointer">مسح الكل</span></div><div class="card" style="padding:0">'+r.map(function(t,i){return '<div class="rc" data-a="rec" data-i="'+i+'" style="cursor:pointer">'+ti('clock',19)+'<span class="t" style="direction:ltr;text-align:left">'+esc(t)+'</span></div>'}).join('')+'</div>':'<div class="note" style="text-align:center;padding:14px">اكتب حرفين على الأقل للبحث في نص كل الأسئلة</div>';
   wire(res,{clr:function(){A.lsset(key,'[]');showRecent()},rec:function(b){inp.value=r[+b.getAttribute('data-i')];run()}})}
  function hl(t,w){var i=t.toLowerCase().indexOf(w);if(i<0)return esc(t);return esc(t.slice(0,i))+'<mark>'+esc(t.slice(i,i+w.length))+'</mark>'+esc(t.slice(i+w.length))}
  function run(){var v=inp.value.trim();clr.style.display=v?'':'none';if(v.length<2){showRecent();return}
   var r=A.dkFind(v.toLowerCase(),100000);if(sf){r.res=r.res.filter(function(x){var j=A.subjOfSet(x.k);return j&&j.id===sf});r.tot=r.res.length}r.res=r.res.slice(0,60);
   if(!r.res.length){res.innerHTML='<div class="card emp"><div class="ci">'+ti('search',38,1.5)+'</div><b>مفيش نتايج لـ "'+esc(v)+'"</b><small>اتأكد من الكتابة أو جرب كلمة تانية أو أقصر.<br>البحث بيدور في نص السؤال والاختيارات.</small></div>';return}
   saveRec(v);
   res.innerHTML='<div class="rs"><b>'+r.tot+' سؤال فيهم "'+esc(v)+'"</b></div>'+r.res.map(function(x,i){var sj=A.subjOfSet(x.k),p=A.load(x.k)[x.it.n],stt=!p?'لسه ما اتحلتش':(x.st.key?(p===x.it.a?'صح':'غلط'):'اتحلت'),c=stt==='صح'?GR:(stt==='غلط'?OR:'var(--mut)');
    return '<div class="card res" data-a="go" data-i="'+i+'" style="cursor:pointer"><div class="tg"><span>'+esc(sj?(AR[sj.id]||sj.name):'')+'</span><span class="l">'+esc(x.st.title||x.k)+'</span></div><div class="q">'+hl(x.f,v.toLowerCase())+'</div><div class="f"><span>Q '+x.it.n+'</span><span style="color:'+c+';font-weight:800">'+stt+'</span></div></div>'}).join('');
   wire(res,{go:function(b){var x=r.res[+b.getAttribute('data-i')];A.rpGo(x.k,x.it.n)}})}
  inp.addEventListener('input',function(){clearTimeout(tm);tm=setTimeout(run,160)});
  clr.addEventListener('click',function(){inp.value='';run();inp.focus()});
  inp.value=window.__sq||'';run();
  return pg.root};

 function stp(v,dec,inc){return '<span class="step"><u class="p" data-a="'+inc+'" role="button" tabindex="0" aria-label="زوّد">+</u><span>'+v+'</span><u data-a="'+dec+'" role="button" tabindex="0" aria-label="قلل">−</u></span>'}
 function hd2(title,sub,crumbs){return (crumbs?crumb(crumbs):'')+'<div><h2>'+esc(title)+'</h2><div class="sub">'+esc(sub)+'</div></div>'}
 P.rcfg=function(){
  var X=A.X,TR=X.rtrack?X.rtrack():'prac',L2=X.rsubList(TR),all=[];L2.forEach(function(x){X.rsubKeys(x).forEach(function(k){all.push(k)})});
  var D=X.DKX;if(!D.m)D.m=[];D.m=D.m.filter(function(id){return L2.some(function(x){return x.id===id})});
  function chips(L){return '<div class="cp">'+L.map(function(c){return '<span class="'+(c.on?'on':(c.off?'off':''))+'" data-a="'+(c.a||'soon')+'" data-i="'+(c.i||'')+'" role="button" tabindex="0">'+(c.on?ti('check',14,2.4):'')+esc(c.t)+'</span>'}).join('')+'</div>'}
  var mods=X.rndMods?X.rndMods():[],curM=X.rndMod?X.rndMod():'blood';
  var s1='<div class="card cs"><div class="hd"><span class="nb">1</span><b>اختار الموديول</b></div>'+chips(mods.map(function(m){return {t:m.name,on:m.id===curM?1:0,a:'mod',i:m.id}}))+'</div>';
  var s1b='<div class="card cs"><div class="hd"><span class="nb">2</span><b>اختار النوع</b></div>'+chips([{t:'Mid',on:TR==='mid'?1:0,a:'trk',i:'mid'},{t:'Practical',on:TR==='prac'?1:0,a:'trk',i:'prac'},{t:'Final',on:TR==='fin'?1:0,a:'trk',i:'fin'}])+'</div>';
  var sl=[{t:'كل المواد',on:!D.m.length,a:'subj',i:'all'}].concat(L2.map(function(x){return {t:AR[x.id]||x.name,on:D.m.indexOf(x.id)>=0,a:'subj',i:x.id}}));
  var s2='<div class="card cs"><div class="hd"><span class="nb">3</span><b>اختار المادة</b><small>'+(D.m.length?D.m.map(function(id){return esc(AR[id]||id)}).join(' + '):'كل المواد')+'</small></div>'+chips(sl)+'</div>';
  function sr(ic,t,sm,v,d,i){return '<div class="sr">'+tile(ic,38,22)+'<div class="t"><b>'+t+'</b><small>'+sm+'</small></div>'+stp(v,d,i)+'</div>'}
  var n=X.rqN(),tm=X.rqT();
  var s3='<div class="card cs"><div class="hd"><span class="nb">4</span><b>الوقت وعدد الأسئلة</b></div>'+sr('clock','الوقت','من 10 إلى 100 دقيقة',tm+' د','tm-','tm+')+sr('list-check','عدد الأسئلة','من 10 إلى 100 سؤال',n,'n-','n+')+'</div>';
  var ks=X.dkKeys(L2,all),avail=0;ks.forEach(function(k){avail+=A.SETS[k].items.length});
  var note=avail<n?'<div class="note">المتاح '+avail+' سؤال بس في الاختيار ده</div>':'';
  var cta='<button type="button" class="cta" data-a="start" style="border:0;font:inherit;cursor:pointer;width:100%'+(ks.length?'':';opacity:.45')+'"'+(ks.length?'':' disabled aria-disabled="true"')+'>'+ti('player-play',18)+' ابدأ الاختبار</button>';
  var pg=page(0,hd2('الاختبار العشوائي','اضبط اختبارك في 4 خطوات',[['الرئيسية','home'],['الاختبار العشوائي']])+s1+s1b+s2+s3+note+cta);
  wire(pg.con,{soon:function(){A.soon()},nop:function(){},mod:function(b){if(X.rndModSet)X.rndModSet(b.getAttribute('data-i'));A.render()},trk:function(b){if(X.rtrackSet)X.rtrackSet(b.getAttribute('data-i'));A.render()},subj:function(b){X.dkTog(b.getAttribute('data-i'));A.render()},
   'tm-':function(){X.rqSet('atlas.rq.t',tm-5,10,100)},'tm+':function(){X.rqSet('atlas.rq.t',tm+5,10,100)},'n-':function(){X.rqSet('atlas.rq.n',n-5,10,100)},'n+':function(){X.rqSet('atlas.rq.n',n+5,10,100)},
   start:function(){if(ks.length)X.rsubStart(ks)}});
  return pg.root};
 P.acct=function(){
  var X=A.X,ans=0,a=0,c=0;Object.keys(A.SETS).forEach(function(k){var q=A.SETS[k],p=A.load(k);q.items.forEach(function(it){if(p[it.n]){ans++;if(q.key){a++;if(p[it.n]===it.a)c++}}})});
  var acc=a?Math.round(c*100/a)+'%':'—',GOAL=A.goalTarget(),av=A.avGet(),dk=dark();
  var tot=0;Object.keys(A.SETS).forEach(function(k){tot+=A.SETS[k].items.length});
  var ex=A.examGet?A.examGet():'',exd=ex?A.examDays(ex):null,exm=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var zc;
  if(exd===null||exd<0){zc='<div class="zc q"><span class="zq">'+ti('question-mark',26,1.8)+'</span><div><b>'+(exd===null?'كام يوم باقي على امتحانك؟':'الامتحان خلص')+'</b><small>'+(exd===null?'اكتب التاريخ وهيظهر لك العداد هنا':'اكتب موعد الامتحان الجاي')+'</small></div></div><button type="button" class="zbtn" data-a="exam">'+ti('calendar-time',18,1.8)+'اكتب تاريخ امتحانك</button>'}
  else{var u=exd<=3,pt=ex.split('-');zc='<div class="zc'+(u?' urg':'')+'"><div class="zl">'+ti('calendar-time',20,1.8)+'الامتحان بعد</div><div class="zd">'+(exd===0?'<b>النهاردة</b>':'<b>'+exd+'</b> يوم')+'</div></div><button type="button" class="zdt" data-a="exam">'+ti('pencil',13,2)+(+pt[2])+' '+exm[+pt[1]-1]+' '+pt[0]+' · تعديل</button>'}
  var cvp=tot?Math.round(ans*100/tot):0;
  var prof='<div class="card prof z7"><div class="zh"><div class="big">'+(av?'<img src="'+esc(av)+'" alt="" style="width:100%;height:100%;border-radius:50%;object-fit:cover">':esc(initials()))+'</div><div class="zn"><h3><span class="'+A.atCls(1)+'">'+esc(X.drName())+'</span></h3><small>طالب طب</small></div><button type="button" class="zcam" data-a="av" aria-label="تعديل الصورة">'+ti('camera',18,1.8)+'</button></div>'+zc+'<div class="zp"><div class="zph"><span>اللي اتغطى من الأسئلة</span><b dir="ltr">'+ans+' / '+tot+'</b></div><div class="zbar"><i style="width:'+cvp+'%"></i></div></div></div>';
  var kp='<div class="kp" style="grid-template-columns:repeat(2,1fr)"><div class="card"><span class="ki">'+tile('clock',32,19)+'</span><small>ساعات المذاكرة</small><b>'+A.hrFmt()+' س</b></div><div class="card"><span class="ki">'+tile('circle-check',32,19)+'</span><small>نسبة الصح</small><b>'+acc+'</b></div><div class="card"><span class="ki">'+tile('target-arrow',32,19)+'</span><small>الهدف اليومي</small><b>'+GOAL+' سؤال</b></div><button type="button" class="card" data-a="fav" style="font:inherit;color:inherit;cursor:pointer"><span class="ki">'+tile('star',32,19)+'</span><small>المفضلة</small><b>'+A.favItems().length+'</b></button></div>';
  var ch='<span class="chev">'+ti('chevron-left',20)+'</span>';
  function r(n,t,s,x,a2,cls){return '<div class="row'+(cls?' '+cls:'')+'"'+(a2?' data-a="'+a2+'" role="button" tabindex="0" style="cursor:pointer"':'')+'>'+tile(n,38,22)+'<div class="t"><b>'+t+'</b>'+(s?'<small>'+s+'</small>':'')+'</div>'+x+'</div>'}
  var rows=''
   +r('target','الهدف اليومي','كام سؤال كل يوم',stp(GOAL,'g-','g+'))
   +r('moon','الوضع الليلي','فاتح / ليلي','<span class="tog'+(dk?' on':'')+'" data-a="thm" role="switch" aria-checked="'+dk+'" tabindex="0" aria-label="الوضع الليلي"><i></i></span>')
   +r('photo-edit','تعديل صورة الخلفية','اضغط هنا لوضع صورة في الشاشة الرئيسية',ch,'av')
   +(window.AtlForum&&AtlForum.canSee&&AtlForum.canSee()?r('message-report','منتدى الأسئلة','نقاش مجهول على الأسئلة',ch,'forum'):'')
   +(X.isAdm()?r('user','لوحة الأدمن','دخول، بلاغات، محرر الأسئلة',ch,'admin'):'')
   +r('logout','تسجيل الخروج','تبديل الحساب',ch,'logout');
  var hb='<div class="card hbtn" data-a="help" role="button" tabindex="0" style="cursor:pointer">'+tile('help-circle',40,24)+'<div class="t"><b>المساعدة</b><small>أسئلة شائعة · اقتراح أو شكوى</small></div><span class="chev">'+ti('chevron-left',20)+'</span></div>';
  var pg=page(2,hd2('حسابي','بياناتك وإعدادات التطبيق في صفحة واحدة')+prof+kp+'<div class="card list">'+rows+'</div><div class="pm-bd"></div>'+hb);
  pg.root.classList.add('pm-acct');
  try{var bs=X.bdSummary();if(bs)pg.con.querySelector('.pm-bd').appendChild(bs)}catch(e){}
  wire(pg.con,{soon:function(){A.soon()},xfer:function(){A.go('xfer')},av:function(){X.avDlg()},exam:function(){A.examDlg()},forum:function(){A.go('forum')},fav:function(){A.go('fav')},help:function(){A.go('help')},admin:function(){A.go('admin')},groups:function(){A.go('groups')},
   'g-':function(){X.goalSet(A.goalTarget()-5)},'g+':function(){X.goalSet(A.goalTarget()+5)},
   thm:function(b){if(b&&b.classList){b.classList.toggle('on');b.setAttribute('aria-checked',String(b.classList.contains('on')))}setTimeout(function(){themeGo(b)},260)},
   forget:function(){X.forget()},logout:function(){X.logout()}});
  return pg.root};
 function gpm(v){try{if(!(A.X.isAdm()&&window.__GRP&&window.__GRP.has(v)))return null;var d=window.__GRP.pmView(v);if(!d)return null;var cr=v!=='groups'?[['المجموعات','groups']]:[];if(d.mid)cr.push(d.mid);cr.push([d.title]);var pg=page(3,hd2(d.title,d.sub||'',cr)+'<div class="grp-host"></div>');pg.root.classList.add('gx-pmg');wire(pg.con,{});pg.con.querySelector('.grp-host').appendChild(d.body);return pg.root}catch(e){return null}}
 P.groups=P.gnew=P.g=P.gset=P.gch=P.gplay=P.gboard=P.glive=gpm;
 P.lb=function(){var pg=page(2,hd2('الترتيب','النقاط والترتيب في ATLAS 19',[['حسابي','acct'],['الترتيب']])+'<div class="lb-host"></div>');wire(pg.con,{});if(window.AtlLb)window.AtlLb.mount(pg.con.querySelector('.lb-host'));return pg.root};
 P.forum=function(){if(!(window.AtlForum&&AtlForum.canSee&&AtlForum.canSee()))return P.home();var pg=page(0,hd2('منتدى الأسئلة','اسأل وناقش أسئلة المحاضرات مع زمايلك، من غير ما حد يعرف اسمك',[['الرئيسية','home'],['المنتدى']])+'<div class="fr-feedhost"></div>');wire(pg.con,{});try{if(window.AtlForum&&AtlForum.feed)AtlForum.feed(pg.con.querySelector('.fr-feedhost'))}catch(e){}return pg.root};
 P.mist=function(v){
  var X=A.X,sid=v.length>5?v.slice(5):'';if(['mod','prac'].indexOf(sid)>=0)sid='';if(sid&&!A.subj(sid))sid='';
  var F=X.DKMF;if(sid!==F.last){F.s=sid;F.last=sid;F.n=30}
  var all=X.srMistSort(A.mistakesList()),sf=F.s,ml=sf?all.filter(function(m){var x=A.subjOfSet(m.set.id);return x&&x.id===sf}):all;
  var cnt={};all.forEach(function(m){var x=A.subjOfSet(m.set.id);if(x)cnt[x.id]=(cnt[x.id]||0)+1});
  var fixed=(X.bdGet().fx||0);
  var ms='<div class="ms"><div class="card">'+tile('circle-x',38,22)+'<div><b style="color:#d9722c">'+all.length+'</b><small>لسه غلط</small></div></div><div class="card">'+tile('circle-check',38,22)+'<div><b style="color:#2e9d5b">'+fixed+'</b><small>اتصححت</small></div></div></div>';
  var fl='<div class="fl"><span class="'+(sf?'':'on')+'" data-a="f" data-i="" role="button" tabindex="0">الكل<b>'+all.length+'</b></span>'+A.SUBJECTS.filter(function(x){return cnt[x.id]}).map(function(x){return '<span class="'+(sf===x.id?'on':'')+'" data-a="f" data-i="'+x.id+'" role="button" tabindex="0">'+esc(AR[x.id]||x.name)+'<b>'+cnt[x.id]+'</b></span>'}).join('')+'</div>';
  var rows=ml.slice(0,F.n).map(function(m,i){var x=A.subjOfSet(m.set.id);return '<div class="card mr" data-a="rv" data-i="'+i+'" role="button" tabindex="0" style="cursor:pointer"><div class="a"><span class="sj">'+(x?tile(x.id,22,14):'')+' '+esc(x?(AR[x.id]||x.name):'')+'</span><span class="p" style="color:#d9722c;background:#d9722c1f">لسه غلط</span></div><div class="q" style="direction:ltr;text-align:left">'+esc(m.it.q)+'</div><div class="f"><small>'+esc(m.set.title)+' · سؤال '+m.it.n+' · إجابتك: '+esc(m.pick)+' · الصح: '+esc(m.it.a)+'</small><span class="chev">'+ti('chevron-left',18)+'</span></div></div>'}).join('');
  var emp=ml.length?'':'<div class="card emp"><div class="ci">'+ti('circle-check',38,1.5)+'</div><b>مفيش أخطاء هنا</b><small>الأسئلة اللي ليها إجابات بس هي اللي بتتحسب. ابدأ كويز وهتظهر غلطاتك هنا.</small></div>';
  var more=ml.length>F.n?'<button type="button" class="cta o" data-a="more" style="font:inherit;width:100%;cursor:pointer">عرض المزيد ('+(ml.length-F.n)+' متبقي)</button>':'';
  var cta=ml.length?'<button type="button" class="cta" data-a="rev" style="border:0;font:inherit;cursor:pointer;width:100%">'+ti('rotate-2',18)+' راجع الأخطاء ('+ml.length+')</button><button type="button" class="cta o" data-a="mq" style="font:inherit;cursor:pointer;width:100%">'+ti('target-arrow',18)+' اختبرني في أخطائي</button>':'';
  var pg=page(0,hd2('أخطائي','الأسئلة اللي غلطت فيها',[['الرئيسية','home'],['أخطائي']])+ms+fl+rows+emp+more+cta);
  function review(m){var p=A.load(m.set.id);delete p[m.it.n];X.save(m.set.id,p);X.tombAdd(m.set.id,m.it.n);window.__rt=m.set.id+'|'+m.it.n;X.openQuiz(m.set.id,m.idx)}
  wire(pg.con,{f:function(b){F.s=b.getAttribute('data-i');F.n=30;A.render()},rv:function(b){review(ml[+b.getAttribute('data-i')])},more:function(){F.n+=30;A.render()},rev:function(){review(ml[0])},mq:function(){X.mqStart(sf)}});
  return pg.root};
 P.help=function(){
  var X=A.X,kind='suggestion',KS=[['complaint','شكوى','alert-circle'],['suggestion','اقتراح','bulb'],['question','سؤال','help-circle']];
  var html=hd2('المساعدة','ابعت شكوى أو اقتراح أو سؤال والأدمن هيشوفه',[['حسابي','acct'],['المساعدة']])
  +'<div class="card cs" style="display:flex;flex-direction:column;gap:10px"><div class="hd" style="margin:0"><span class="tile" style="width:34px;height:34px">'+ti('message-report',20)+'</span><b>اقتراح أو شكوى</b></div><div class="tp">'+KS.map(function(k){return '<div data-k="'+k[0]+'" class="'+(k[0]===kind?'on':'')+'" role="button" tabindex="0" style="cursor:pointer">'+ti(k[2],19)+' '+k[1]+'</div>'}).join('')+'</div><div class="card ta"><textarea rows="4" maxlength="1000" placeholder="اكتب رسالتك هنا (من 5 لـ 1000 حرف)" aria-label="رسالتك" style="flex:1;background:none;border:0;outline:0;resize:none;font:inherit;color:inherit;font-size:14px;line-height:1.8"></textarea><small class="cnt">0 / 1000</small></div><button type="button" class="cta snd" style="border:0;font:inherit;cursor:pointer;width:100%">'+ti('send',18)+' إرسال</button><div class="note ms2" role="status" aria-live="polite"></div></div><div class="pm-mine"></div>';
  var pg=page(2,html),con=pg.con,ta=con.querySelector('textarea'),cnt=con.querySelector('.cnt'),msg=con.querySelector('.ms2'),sb=con.querySelector('.snd');
  [].forEach.call(con.querySelectorAll('.tp div'),function(d){d.addEventListener('click',function(){kind=d.getAttribute('data-k');[].forEach.call(con.querySelectorAll('.tp div'),function(x){x.classList.toggle('on',x===d)})})});
  ta.addEventListener('input',function(){cnt.textContent=ta.value.length+' / 1000'});
  sb.addEventListener('click',function(){var pr=X.profs()[A.cur()],t=ta.value.trim();
   if(!pr||!pr.dh||A.cur()==='~guest'){msg.textContent='سجّل دخول بحسابك الأول عشان تبعت.';return}
   if(t.length<5){msg.textContent='اكتب رسالة أطول شوية.';return}
   sb.disabled=true;msg.textContent='جاري الإرسال...';
   X.rpc('atlas_help_submit',{p_name:pr.name,p_pin:pr.dh,p_kind:kind,p_body:t.slice(0,1000)}).then(function(r){var s=r&&r.status;
    if(s==='ok'){msg.textContent='وصلت رسالتك، شكراً.';ta.value='';cnt.textContent='0 / 1000'}else{msg.textContent=s==='limit'?'وصلت للحد اليومي، جرب بكرة.':'ماتبعتش، جرب تاني.'}sb.disabled=false}).catch(function(){sb.disabled=false;msg.textContent='مفيش اتصال، جرب تاني.'})});
  var ml=con.querySelector('.pm-mine');
  try{X.hpPull(function(ms){ml.innerHTML='';if(!ms||!ms.length)return;ml.innerHTML='<div class="sec">رسائلي وردودي</div>'+ms.map(function(x){if(x.reply)X.hMark(x.id,x.replied_at);return '<div class="card cs"><div class="note"><b>'+esc(X.HKL[x.kind]||x.kind)+'</b> · '+esc(X.ago(x.created_at))+'</div><p style="margin:6px 0;font-size:13.5px;line-height:1.7">'+esc(x.body)+'</p>'+(x.reply?'<div class="note" style="color:#2e9d5b"><b>رد الأدمن</b></div><p style="margin:4px 0 0;font-size:13.5px;line-height:1.7">'+esc(x.reply)+'</p>':'<div class="note">لسه مفيش رد</div>')+'</div>'}).join('')})}catch(e){}
  return pg.root};
 P.sug=function(){
  var X=A.X,rk=[];
  A.SUBJECTS.forEach(function(s){if(s.soon||!s.quizzes.length)return;var x=subjStats(s),ans=x.co+x.wr,acc=ans?Math.round(x.co*100/ans):null,mn=A.mistakesList().filter(function(m){return A.subjOfSet(m.set.id)===s}).length;rk.push({s:s,acc:acc,mn:mn,un:x.q-x.dn,sc:(acc===null?-1:100-acc)+mn*0.5+(x.q-x.dn)*0.01,x:x})});
  rk.sort(function(a,b){return b.sc-a.sc});var top=rk.slice(0,3);
  function w(r){var reasons=[];if(r.acc!==null)reasons.push(r.mn+' خطأ');reasons.push(r.un+' لسه ما اتحلتش');return '<div class="card sg"><span class="tile" style="width:38px;height:38px">'+ti(r.s.id,22)+'</span><div class="t"><b>'+esc(AR[r.s.id]||r.s.name)+'</b><small>'+esc(reasons.join(' · '))+'</small></div><div class="pc"><b>'+(r.acc===null?'—':r.acc+'%')+'</b><div class="bar"><i style="width:'+(r.acc||0)+'%"></i></div></div></div>'}
  var tm=0,tu=0;top.forEach(function(r){tm+=r.mn;tu+=r.un});
  var two='<div class="g2"><div class="card sg2">'+tile('circle-x',34,20)+'<div><b>'+tm+'</b><small>خطأ في المواد دي</small></div></div><div class="card sg2">'+tile('target-arrow',34,20)+'<div><b>'+tu+'</b><small>لسه ما اتحلتش في دول</small></div></div></div>';
  var info=A.sugInfo().t;
  var plan='<div class="card plan"><div><small>الجلسة المقترحة</small><b>'+esc(info)+'</b><small>10 أسئلة من أضعف مادة</small></div><button type="button" class="pill" data-a="go" style="align-self:stretch;justify-content:center;border:0;font:inherit;cursor:pointer">'+ti('player-play',14)+' ابدأ الجلسة</button></div>';
  var pg=page(0,hd2('اقترح عليّ','مرتبة حسب نقاط ضعفك',[['الرئيسية','home'],['اقترح عليّ']])+'<div class="sec">أولى بالمذاكرة</div>'+top.map(w).join('')+two+plan);
  wire(pg.con,{go:function(){A.sugGo()}});
  return pg.root};

 P.quiz=function(v){
  var set=A.SETS[v.slice(5)];if(!set)return null;
  var sj=A.subjOfSet(set.id),d=A.X.quizOrig(set),wrap=d.lastChild;
  var res=!!(A.X.state().res);
  var qm=wrap.querySelector('.atl-qm span'),m=qm&&/(\d+)\s+of\s+(\d+)/.exec(qm.textContent||'');
  var p=A.load(set.id),ans=set.items.filter(function(q){return p[q.n]}).length;
  var title=res?'النتيجة':(m?'السؤال '+m[1]+' من '+m[2]:esc(set.title));
  var sub=(sj?(AR[sj.id]||sj.name)+' · ':'')+set.title;
  var root=el('<div class="pm pmq"></div>');
  var tp=el('<div class="qtop"><button type="button" class="xb" data-a="x" aria-label="خروج">'+ti('x',20)+'</button><div class="tt"><b>'+title+'</b><span style="direction:ltr;unicode-bidi:isolate;display:inline-block">'+esc(sub)+'</span></div>'+(res?'':'<button type="button" class="xb" data-a="grid" aria-label="قائمة الأسئلة" aria-expanded="false">'+ti('list-numbers',20)+'</button><button type="button" class="xb" data-a="fav" aria-label="المفضلة">'+ti('star',20)+'</button>')+'</div>');
  root.appendChild(tp);
  root.appendChild(el('<div class="qprog"><i style="width:'+Math.round(ans*100/Math.max(1,set.items.length))+'%"></i></div>'));
  wrap.classList.add('qcon');root.appendChild(wrap);
  var fv=wrap.querySelector('.atl-fav');
  var star=tp.querySelector('[data-a=fav]');
  if(star){if(fv){if(fv.classList.contains('on'))star.classList.add('on');star.addEventListener('click',function(){fv.click()})}else star.style.display='none'}
  tp.querySelector('[data-a=x]').addEventListener('click',function(){A.go(sj?'sub:'+sj.id:(set.back||'study'))});
  var gb=tp.querySelector('[data-a=grid]');
  if(gb)gb.addEventListener('click',function(){var o=wrap.classList.toggle('gopen');gb.setAttribute('aria-expanded',String(o))});
  setTimeout(function(){var c=wrap.querySelector('.atl-g.cur');if(c&&c.parentNode&&c.scrollIntoView){var g=c.parentNode;g.scrollLeft=c.offsetLeft-g.clientWidth/2+c.clientWidth/2}},30);
  return root};
 if(!window.__pmSwipe){window.__pmSwipe=1;
  var sx=0,sy=0,st=0,ok=false,NAMES=['home','study','acct'];
  function hscroll(n){while(n&&n!==document.body&&n.nodeType===1){var tg=n.tagName;if(tg==='INPUT'||tg==='TEXTAREA'||tg==='SELECT')return true;var cs=getComputedStyle(n);if((cs.overflowX==='auto'||cs.overflowX==='scroll')&&n.scrollWidth>n.clientWidth+4)return true;n=n.parentNode}return false}
  window.addEventListener('touchstart',function(e){ok=false;return;if(innerWidth>767||e.touches.length!==1)return;if(!document.querySelector('.pm .tab .on'))return;if(document.querySelector('.pm-pop,.atl-dlg,[role=dialog]'))return;if(hscroll(e.target))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();ok=true},{passive:true,capture:true});
  window.addEventListener('touchend',function(e){if(!ok)return;ok=false;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Date.now()-st>700||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2)return;var cur=document.querySelector('.pm .tab .on');if(!cur)return;var i=NAMES.indexOf(cur.getAttribute('data-v'))+(dx>0?1:-1);if(i<0||i>2)return;e.stopImmediatePropagation();A.go(NAMES[i])},{capture:true});
 }
 /* Back button (phone): one screen back, bottom-left above the tab bar */
 (function(){
  if(window.__pmBack)return;window.__pmBack=1;
  var mq=window.matchMedia('(max-width:767px)'),btn=null,ROOT=['home','study','acct'];
  function mk(){btn=document.createElement('button');btn.type='button';btn.className='pm-back';btn.setAttribute('aria-label','رجوع');btn.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l14 0"/><path d="M13 18l6 -6"/><path d="M13 6l6 6"/></svg>';btn.addEventListener('click',function(){A.X.navBack()});document.body.appendChild(btn)}
  function upd(){try{if(!btn)mk();var st=A.X.state(),show=mq.matches&&document.querySelector('.pm')&&ROOT.indexOf(st.view)<0&&A.X.navDepth()>=2&&!document.querySelector('.pm-pop,.atl-dlg,[role=dialog]');var hd=document.querySelector('.pm .top,.top,.atl-top,header');var bt=hd?Math.round(hd.getBoundingClientRect().bottom):64;btn.style.top=(bt+10)+'px';btn.classList.toggle('on',!!show);document.body.classList.toggle('pm-hasback',!!show)}catch(e){}}
  var t=0;new MutationObserver(function(){if(t)return;t=requestAnimationFrame(function(){t=0;if(document.querySelector('.pm'))upd()})}).observe(document.body,{childList:true,subtree:true});
  upd();
 })();
 
/* PDF screen (phone): same site chrome as every other screen, no separate header */
P.pf=function(v){
  var id=String(v).slice(3);
  var PF={'git-h1-tfr':['files/1-histo-lec1-tafrigh-part1.pdf','التفريغ'],'git-h1-ret':['files/2-histo-lec1-ritn.pdf','الريتن']};
  var NF={'Anatomy · Lecture 1 · تفريغ':['3-anatomy-lec1-tafrigh.pdf','التفريغ'],'Histology · Lecture 2 · تفريغ':['files/2-4-histo-lec2-tafrigh.pdf','التفريغ'],'Histology · Lecture 2 · MCQ':['files/3-5-histo-lec2-questions.pdf','MCQ']};
  var e=PF[id],nm='';
  if(!e){
    var PT=window.__ATLPART||{};
    Object.keys(PT).forEach(function(k){(PT[k]||[]).forEach(function(x){if(String(x.id)===String(id))nm=String(x.name||'')})});
    if(NF[nm])e=NF[nm];
    else if(nm.indexOf('Histology')>=0&&nm.indexOf('تفريغ')>=0)e=PF['git-h1-tfr'];
    else if(nm.indexOf('Histology')>=0&&nm.indexOf('ريتن')>=0)e=PF['git-h1-ret'];
  }
  if(!e)return null;
  var seg=String(id).split('-'),pp=seg.length>2?seg.slice(0,2).join('-'):'';
  var MD=null;(window.__ATLMODS||[]).forEach(function(x){if('bm-'+x.id===pp)MD=x});
  var sp=nm?nm.split(' \u00b7 '):[];
  var sub=sp.length>2?sp.slice(0,sp.length-1).join(' \u00b7 '):(MD?MD.name:'');
  var cr=[['المذاكرة','study']];
  if(MD)cr.push([MD.name,'part:'+pp]);
  if(sub&&(!MD||sub!==MD.name))cr.push([sub]);
  var html=crumb(cr)+head(e[1],sub||'ملف PDF');
  html+='<div class="lst"><a class="card lr" href="'+esc(e[0])+'" style="text-decoration:none;color:inherit">'
   +'<span class="tile" style="width:44px;height:44px"><b></b>'+ti('book-2',24)+'</span>'
   +'<div class="m"><div class="l1"><b>افتح الملف</b><span class="pv2" style="color:var(--mut);background:var(--chip)">PDF</span></div><small>هيفتح في نفس التاب، وترجع بالسهم فوق</small></div>'
   +'<span class="chev">'+ti('chevron-left',18)+'</span></a></div>';
  var pg=page(1,html);
  return pg.root;
};
return P;
};
