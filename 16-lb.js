/* ATLAS 19: points + ranking. Needs the DB functions atlas_lb_push / atlas_lb_get (db/atlas_leaderboard.sql). Names are hidden until the student turns it on. */
(function(){
var H=function(){return window.AtlLbHost||null};
var PT=0,PS='',PB=false,SCH=null;
function pts(s){return (s.ans|0)+2*(s.cor|0)+10*(s.gd|0)+20*Math.floor((s.st|0)/7)}
function ok(){var h=H();if(!h)return null;var p=h.pr();if(!p||!p.dh||h.guest())return null;return p}
function pk(){var h=H();return 'atlas.lbp.'+(h?h.cur():'')}
function prefs(){var h=H(),o={show:false,nick:''};try{var r=JSON.parse(h.lsget(pk())||'null');if(r&&typeof r==='object'){o.show=r.show===true;o.nick=typeof r.nick==='string'?r.nick.slice(0,24):''}}catch(e){}return o}
function setPrefs(o){var h=H();h.lsset(pk(),JSON.stringify({show:!!o.show,nick:String(o.nick||'').slice(0,24)}))}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function body(){var h=H(),s=h.stats(),pf=prefs();return {p_ans:s.ans,p_cor:s.cor,p_gd:s.gd,p_st:s.st,p_nick:pf.nick||null,p_show:pf.show}}
function push(force){var h=H(),p=ok();if(!p)return Promise.resolve(false);var b=body(),k=JSON.stringify(b)+'|'+p.name;if(!force&&k===PS)return Promise.resolve(true);if(PB)return Promise.resolve(false);PB=true;var a={p_name:p.name,p_pin:p.dh};for(var i in b)a[i]=b[i];
 return h.rpc('atlas_lb_push',a).then(function(r){PB=false;if(r&&r.status==='ok'){PS=k;return true}return false}).catch(function(){PB=false;return false})}
function sched(){if(!H()||!ok())return;clearTimeout(SCH);SCH=setTimeout(function(){push(false)},6000)}
function cache(){var h=H();try{return JSON.parse(h.lsget('atlas.lbc.'+h.cur())||'null')}catch(e){return null}}
function fetchLb(scope){var h=H(),p=ok();if(!p)return Promise.reject(0);return push(true).then(function(){return h.rpc('atlas_lb_get',{p_name:p.name,p_pin:p.dh,p_scope:scope})}).then(function(r){if(!r||r.status!=='ok')throw 1;if(scope==='week'&&r.me){try{h.lsset('atlas.lbc.'+h.cur(),JSON.stringify({rk:r.me.rk||0,p:r.me.p|0,t:r.tot|0}))}catch(e){}}return r})}
function av(n){var d=el('span','av',(String(n||'?').trim()[0]||'?'));return d}
function mount(host){
 var h=H();host.innerHTML='';host.className=(host.className||'')+' lbm';
 var scope='week',list=el('div','lb-area');
 if(!ok()){host.appendChild(el('div','lb-note','سجّل دخول بحسابك عشان تشوف الترتيب وتجمع نقاط.'));return}
 var tabs=el('div','lb-tabs'),tw=el('span','on','الأسبوع'),ta=el('span','','الإجمالي');tabs.appendChild(tw);tabs.appendChild(ta);
 [[tw,'week'],[ta,'all']].forEach(function(x){x[0].setAttribute('role','button');x[0].addEventListener('click',function(){scope=x[1];tw.className=scope==='week'?'on':'';ta.className=scope==='all'?'on':'';draw()})});
 host.appendChild(tabs);host.appendChild(list);
 var pc=pcard(host);
 var tmr=0;
 function draw(){list.innerHTML='';list.appendChild(el('div','lb-note','جاري التحميل...'));var my=++tmr;
  fetchLb(scope).then(function(r){if(my!==tmr)return;list.innerHTML='';
   var me=r.me||{},top=r.top||[];
   var box=el('div','lb-sum');var r1=el('div','r1');r1.appendChild(el('b','','ترتيبك'));r1.appendChild(el('span','lb-pill',me.rk?('#'+me.rk+(r.tot?' من '+r.tot:'')):'لسه مفيش نقاط'));box.appendChild(r1);
   var r2=el('div','r2');var k1=el('div','lb-k');k1.appendChild(el('b','',String(me.p|0)));k1.appendChild(el('small','',scope==='week'?'نقاط الأسبوع':'إجمالي النقاط'));r2.appendChild(k1);box.appendChild(r2);
   if(!prefs().show)box.appendChild(el('div','lb-note','اسمك مخفي، محدش بيشوفك في القائمة. فعّل الظهور من تحت.'));
   list.appendChild(box);
   if(!top.length){list.appendChild(el('div','lb-note','لسه مفيش حد فعّل ظهور اسمه في الترتيب.'));return}
   var pod=el('div','lb-pod'),t3=[top[1],top[0],top[2]];
   t3.forEach(function(x,i){if(!x)return;var f=i===1,c=el('div','lb-p'+(f?' f':''));c.appendChild(el('div','md',String(x.rk)));c.appendChild(av(x.n));c.appendChild(el('b','',x.n));c.appendChild(el('small','',String(x.p)));pod.appendChild(c)});
   if(top.length>=1)list.appendChild(pod);
   var rest=top.slice(3);
   if(rest.length){var ls=el('div','lb-list');rest.forEach(function(x){var rw=el('div','lb-row'+(x.me?' me':''));rw.appendChild(el('span','n',String(x.rk)));rw.appendChild(av(x.n));var nm=el('span','nm',x.n);if(x.me)nm.appendChild(el('small','','أنت'));rw.appendChild(nm);rw.appendChild(el('span','pt',x.p+' نقطة'));ls.appendChild(rw)});list.appendChild(ls)}
   list.appendChild(el('div','lb-note','الترتيب الأسبوعي بيتصفر كل سبت 12 ص.'))
  }).catch(function(){if(my!==tmr)return;list.innerHTML='';list.appendChild(el('div','lb-note','مفيش اتصال أو الترتيب مش متاح دلوقتي، جرب تاني.'))})}
 draw();
 pc.redraw=draw;
}
function pcard(host){
 var h=H(),o={},pf=prefs();
 var c=el('div','lb-card'),hd=el('h4','','ظهورك في الترتيب');c.appendChild(hd);
 var sw=el('div','lb-sw');sw.appendChild(el('span','','أظهر اسمي في الترتيب'));var tg=el('span','lb-tg'+(pf.show?' on':''));tg.setAttribute('role','switch');tg.setAttribute('aria-checked',String(pf.show));tg.tabIndex=0;tg.appendChild(document.createElement('i'));sw.appendChild(tg);c.appendChild(sw);
 c.appendChild(el('div','lb-sm','لو قفلته تفضل بتجمع نقاط بس محدش يشوف اسمك. دلوقتي مخفي لحد ما تفعّله.'));
 c.appendChild(el('div','lb-sm lb-lab','الاسم اللي يظهر'));
 var inp=el('input','lb-in');inp.maxLength=24;inp.placeholder='اسمك أو اسم مستعار';inp.value=pf.nick||(h.dispName?h.dispName():'');inp.setAttribute('aria-label','الاسم اللي يظهر');c.appendChild(inp);
 var msg=el('div','lb-sm','');var bt=el('button','lb-bt','حفظ');bt.type='button';
 function flip(){var p=prefs();p.show=!p.show;tg.className='lb-tg'+(p.show?' on':'');tg.setAttribute('aria-checked',String(p.show));setPrefs(p);msg.textContent='اتحفظ، اضغط حفظ لتأكيد الاسم.'}
 tg.addEventListener('click',flip);tg.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip()}});
 bt.addEventListener('click',function(){var p=prefs();p.nick=inp.value.replace(/\s+/g,' ').trim().slice(0,24);setPrefs(p);bt.disabled=true;msg.textContent='جاري الحفظ...';push(true).then(function(k){bt.disabled=false;msg.textContent=k?'اتحفظ ✓':'ماتحفظش، جرب تاني.';if(k&&o.redraw)o.redraw()})});
 c.appendChild(msg);c.appendChild(bt);host.appendChild(c);
 var pc=el('div','lb-card');pc.appendChild(el('h4','','إزاي بتجمع نقاط؟'));
 [['أول مرة تحل سؤال','+1'],['إجابة صح (إضافي)','+2'],['تحقيق هدفك اليومي','+10'],['كل 7 أيام متتالية','+20']].forEach(function(x){var r=el('div','lb-pr');r.appendChild(el('span','',x[0]));r.appendChild(el('b','',x[1]));pc.appendChild(r)});
 pc.appendChild(el('div','lb-sm','إعادة حل نفس السؤال مبتزودش نقاط. بتشوف ترتيبك دايماً حتى لو اسمك مخفي.'));host.appendChild(pc);
 return o}
/* account-page card (added to whichever account screen is on the page) */
function card(){var h=H();if(!h)return null;var cc=cache(),s=h.stats();var b=el('button','lb-sum');b.type='button';
 var r1=el('div','r1');r1.appendChild(el('b','','🏆 ترتيبك'));r1.appendChild(el('span','lb-pill',cc&&cc.rk?('#'+cc.rk+' هذا الأسبوع'):'شوف ترتيبك'));b.appendChild(r1);
 var r2=el('div','r2');var a=el('div','lb-k');a.appendChild(el('b','',String(cc?cc.p:0)));a.appendChild(el('small','','نقاط الأسبوع'));var c2=el('div','lb-k');c2.appendChild(el('b','',String(pts(s))));c2.appendChild(el('small','','إجمالي النقاط'));r2.appendChild(a);r2.appendChild(c2);b.appendChild(r2);
 var r3=el('div','r3');r3.appendChild(el('span','',''));r3.appendChild(el('span','','عرض الترتيب ←'));b.appendChild(r3);
 b.addEventListener('click',function(){h.go('lb')});return b}
var OB=null,RQ=0;
function inject(){RQ=0;var h=H();if(!h||!ok())return;
 var pa=document.querySelector('.pm-acct .con');
 if(pa&&!pa.querySelector('.lb-sum')){var pf=pa.querySelector('.prof'),c=card();if(pf&&c){pf.parentNode.insertBefore(c,pf.nextSibling);fresh(c)}}
 var da=document.querySelector('.dk-ac');
 if(da&&!da.querySelector('.lb-sum')){var c3=card();if(c3){da.insertBefore(c3,da.firstChild);fresh(c3)}}}
function fresh(c){/* refresh week rank in the background */ var h=H(),p=ok();if(!p)return;h.rpc('atlas_lb_get',{p_name:p.name,p_pin:p.dh,p_scope:'week'}).then(function(r){if(r&&r.status==='ok'&&r.me&&r.me.rk){h.lsset('atlas.lbc.'+h.cur(),JSON.stringify({rk:r.me.rk,p:r.me.p|0,t:r.tot|0}));var pl=c.querySelector('.lb-pill'),k=c.querySelector('.lb-k b');if(pl)pl.textContent='#'+r.me.rk+' هذا الأسبوع';if(k)k.textContent=String(r.me.p|0)}}).catch(function(){})}
function start(){if(OB||!window.MutationObserver)return;OB=new MutationObserver(function(){if(RQ)return;RQ=1;(window.requestAnimationFrame||setTimeout)(inject)});OB.observe(document.body,{childList:true,subtree:true});inject()}
window.AtlLb={mount:mount,sched:sched,push:push,pts:pts};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
