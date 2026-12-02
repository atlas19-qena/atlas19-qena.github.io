/* ATLAS 19: points. Events are queued on the device and sent to the server, which decides the amounts. */
(function(){
var H=function(){return window.AtlPtsHost||null};
var Q=[],CU='',BAL=null,TM=null,BUSY=false,FAIL=0,act=Date.now(),acc=0,lt=Date.now();
function who(){var h=H();if(!h||h.guest())return null;var p=h.pr();return p&&p.dh?p:null}
function ens(){var h=H();if(!h)return false;var c=h.cur();if(c!==CU){CU=c;try{Q=JSON.parse(h.lsget('atlas.ptq.'+c)||'[]')||[]}catch(e){Q=[]}try{BAL=JSON.parse(h.lsget('atlas.ptb.'+c)||'null')}catch(e){BAL=null}}return true}
function sq(){try{H().lsset('atlas.ptq.'+CU,JSON.stringify(Q.slice(-500)))}catch(e){}}
function ev(x){return x.k==='q'?(x.c?2:1):x.k==='rv'?1:x.k==='fx'?5:x.k==='cl'?10:x.k==='bd'?10:x.k==='mn'?1:x.k==='fp'?2:0}
function pend(){var n=0;Q.forEach(function(x){n+=ev(x)});return n}
function shown(){return Math.max(0,((BAL&&BAL.b)|0)+pend())}
function paint(){var ok=!!BAL||Q.length>0;[].forEach.call(document.querySelectorAll('.pts-bal'),function(e){e.textContent=ok?String(shown()):''});[].forEach.call(document.querySelectorAll('.pts-mn'),function(e){e.textContent=String((BAL&&BAL.m)|0)});rkpaint()}
function rkpaint(){var k=(BAL&&BAL.k)|0;[].forEach.call(document.querySelectorAll('.pts-pill:not(.pts-pill-prof)'),function(p){var n=p.nextSibling;if(!n||!n.classList||!n.classList.contains('pts-rk')){n=el('span','pts-rk');n.setAttribute('aria-label','ترتيبك');p.parentNode.insertBefore(n,p.nextSibling)}n.textContent=k?'#'+k:'';n.style.display=k?'':'none'})}
function setBal(r){BAL={e:r.earned|0,s:r.spent|0,b:r.balance|0,m:r.mn_today|0,k:r.rank!=null?(r.rank|0):((BAL&&BAL.k)|0)};try{H().lsset('atlas.ptb.'+CU,JSON.stringify(BAL))}catch(e){}paint()}
function sched(ms){clearTimeout(TM);TM=setTimeout(flush,ms||5000)}
function flush(){ens();var p=who();if(!p||BUSY)return;if(!Q.length)return;var b=Q.slice(0,100),me=CU;BUSY=true;
 H().rpc('atlas_pts_add',{p_name:p.name,p_pin:p.dh,p_ev:b}).then(function(r){BUSY=false;if(me!==CU)return;
  if(r&&r.status==='ok'){FAIL=0;Q.splice(0,b.length);sq();setBal(r);if(Q.length)sched(1500)}
  else if(r&&(r.status==='bad'||r.status==='banned')){Q.splice(0,b.length);sq();paint()}
  else{FAIL++;sched(Math.min(120000,8000*FAIL))}
 }).catch(function(){BUSY=false;FAIL++;sched(Math.min(120000,8000*FAIL))})}
function add(x){if(!ens()||!who())return;Q.push(x);sq();paint();sched()}
function day(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function minute(){var d=new Date();return day()+'T'+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2)}
['pointerdown','keydown','touchstart','scroll','wheel'].forEach(function(t){window.addEventListener(t,function(){act=Date.now()},{passive:true,capture:true})});
setInterval(function(){var n=Date.now(),dt=Math.min(n-lt,10000);lt=n;if(document.visibilityState!=='visible'||!who())return;if(n-act>60000)return;acc+=dt;if(acc>=60000){acc-=60000;ens();if(BAL&&BAL.m>=240)return;add({k:'mn',r:minute()})}},5000);
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flush()});
window.addEventListener('online',function(){sched(1500)});
function get(){ens();var p=who();if(!p)return;H().rpc('atlas_pts_get',{p_name:p.name,p_pin:p.dh}).then(function(r){if(r&&r.status==='ok')setBal(r)}).catch(function(){})}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function card(){var c=el('div','pts-card');var hd=el('div','pts-hd');var cn=el('span','pts-coin');hd.appendChild(cn);hd.appendChild(el('b','pts-ttl','نقاطي'));hd.appendChild(el('span','pts-chip','ATLAS'));c.appendChild(hd);
 var big=el('div','pts-big');big.appendChild(el('b','pts-bal',BAL?String(shown()):''));big.appendChild(el('small','','نقطة'));c.appendChild(big);
 var sm=el('div','pts-sm');sm.appendChild(document.createTextNode('دقايق المذاكرة المحسوبة النهاردة: '));sm.appendChild(el('b','pts-mn',String((BAL&&BAL.m)|0)));sm.appendChild(document.createTextNode(' من 240'));c.appendChild(sm);
 var bt=el('button','pts-bt','إزاي أكسب نقاط؟');bt.type='button';var ls=el('div','pts-ls');ls.style.display='none';
 [['إجابة صح (أول مرة للسؤال)','+2'],['إجابة غلط (أول مرة للسؤال)','+1'],['مراجعة سؤال غلط','+1'],['كل دقيقة مذاكرة على المنصة','+1'],['إنهاء اختبار كامل بكل أسئلته','+5'],['تسليم الاختبار','+10'],['شارة جديدة','+10']].forEach(function(x){var r=el('div','pts-r');r.appendChild(el('span','',x[0]));r.appendChild(el('b','',x[1]));ls.appendChild(r)});
 ls.appendChild(el('div','pts-sm','كل سؤال ياخد نقاطه مرة واحدة. نقاط المذاكرة بتتحسب وانت شغال على الموقع بس، وحدها الأقصى 240 دقيقة في اليوم.'));
 bt.onclick=function(){ls.style.display=ls.style.display==='none'?'block':'none'};c.appendChild(bt);c.appendChild(ls);
 var ad=el('div','pts-adtools');var ab=el('button','pts-ab','إضافة نقاط لطالب');ab.type='button';ab.onclick=dlg;ad.appendChild(ab);var rb=el('button','pts-ab pts-ab2','ترتيب الطلبة');rb.type='button';rb.onclick=rank;ad.appendChild(rb);c.appendChild(ad);return c}
function rank(){var p=who();if(!p)return;var ov=el('div','atl-ov'),bx=el('div','atl-dlg pts-dlg');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 bx.appendChild(el('div','atl-dt','ترتيب الطلبة بالنقاط'));var lst=el('div','pts-ul pts-rkl');lst.style.maxHeight='60vh';var msg=el('div','pts-sm','جاري التحميل...');bx.appendChild(msg);bx.appendChild(lst);
 var cl=el('button','atl-btn atl-exno','إغلاق');cl.type='button';var row=el('div','atl-dr');row.appendChild(cl);bx.appendChild(row);
 function close(){ov.classList.add('out');setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov)},150)}
 cl.onclick=close;ov.onclick=function(e){if(e.target===ov)close()};ov.appendChild(bx);document.body.appendChild(ov);
 H().rpc('atlas_pts_admin_users',{p_name:p.name,p_pin:p.dh}).then(function(r){if(!(r&&r.status==='ok')){msg.textContent='مفيش صلاحية.';return}
  var us=(r.users||[]).slice().sort(function(a,b){return (b.balance|0)-(a.balance|0)||String(a.name).localeCompare(String(b.name))});msg.textContent='عدد الطلبة: '+us.length;
  us.forEach(function(u,i){var x=el('div','pts-ur pts-rkr');x.appendChild(el('span','pts-rn',String(i+1)));x.appendChild(el('span','pts-nm',u.name));x.appendChild(el('b','',String(u.balance|0)));lst.appendChild(x)})}).catch(function(){msg.textContent='مفيش اتصال.'})}
function dlg(){var p=who();if(!p)return;var ov=el('div','atl-ov'),bx=el('div','atl-dlg pts-dlg');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 bx.appendChild(el('div','atl-dt','إضافة نقاط لطالب'));
 var q=el('input','pts-in');q.placeholder='دوّر على الاسم';var lst=el('div','pts-ul');var sel=el('div','pts-sel','اختار طالب من القايمة');var n=el('input','pts-in');n.type='number';n.placeholder='عدد النقاط (سالب للخصم)';n.inputMode='numeric';var nt=el('input','pts-in');nt.placeholder='ملاحظة (اختياري)';nt.maxLength=120;var msg=el('div','pts-sm','');
 var users=[],tg='';
 function draw(){lst.innerHTML='';var f=q.value.trim().toLowerCase();users.filter(function(u){return !f||String(u.name).toLowerCase().indexOf(f)>=0}).slice(0,40).forEach(function(u){var r=el('button','pts-ur');r.type='button';r.appendChild(el('span','',u.name));r.appendChild(el('b','',String(u.balance|0)));r.onclick=function(){tg=u.name;sel.textContent='الطالب: '+u.name;msg.textContent=''};lst.appendChild(r)})}
 q.oninput=draw;
 var row=el('div','atl-dr'),go=el('button','atl-btn p','إضافة'),cl=el('button','atl-btn atl-exno','إغلاق');go.type='button';cl.type='button';
 function close(){ov.classList.add('out');setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov)},150)}
 cl.onclick=close;ov.onclick=function(e){if(e.target===ov)close()};
 go.onclick=function(){var v=parseInt(n.value,10);if(!tg){msg.textContent='اختار الطالب الأول.';return}if(!v){msg.textContent='اكتب عدد النقاط.';return}go.disabled=true;msg.textContent='جاري الحفظ...';
  H().rpc('atlas_pts_admin_grant',{p_name:p.name,p_pin:p.dh,p_target:tg,p_pts:v,p_note:nt.value||null}).then(function(r){go.disabled=false;
   if(r&&r.status==='ok'){msg.textContent='تمام. رصيد '+tg+' بقى '+(r.balance|0)+' نقطة.';n.value='';nt.value='';users.forEach(function(u){if(u.name===tg)u.balance=r.balance|0});draw()}
   else if(r&&r.status==='denied'){msg.textContent='مفيش صلاحية.'}
   else if(r&&r.status==='none'){msg.textContent='الاسم مش موجود.'}
   else if(r&&r.status==='bad'){msg.textContent='العدد لازم يكون بين -100000 و 100000 ومش صفر.'}
   else msg.textContent='حصل خطأ، جرب تاني.'}).catch(function(){go.disabled=false;msg.textContent='مفيش اتصال.'})};
 row.appendChild(cl);row.appendChild(go);[q,lst,sel,n,nt,msg,row].forEach(function(x){bx.appendChild(x)});ov.appendChild(bx);document.body.appendChild(ov);
 H().rpc('atlas_pts_admin_users',{p_name:p.name,p_pin:p.dh}).then(function(r){if(r&&r.status==='ok'){users=r.users||[];draw()}else msg.textContent='مفيش صلاحية.'}).catch(function(){msg.textContent='مفيش اتصال.'})}
function after(){try{var h=H();if(!h)return;ens();
 var mc=document.querySelector('.ad-mc');var oc=document.querySelector('.pts-card');
 if(oc&&(!h.perm('points')||!mc||oc.parentNode!==mc.parentNode))oc.remove();
 if(mc&&who()&&h.perm('points')&&!document.querySelector('.pts-card')){var c=card();mc.parentNode.insertBefore(c,mc);get()}
 var zn=document.querySelector('.zh .zn');
 if(zn&&who()&&!zn.querySelector('.pts-pill')){var q=el('span','pts-pill pts-pill-prof');q.setAttribute('aria-label','رصيد النقاط');q.style.marginTop='8px';q.style.display='inline-flex';q.appendChild(el('span','pts-pill-s',''));q.appendChild(el('b','pts-bal',BAL?String(shown()):''));zn.appendChild(q);get()}
 var tp=document.querySelector('.top');
 if(tp&&who()&&!tp.querySelector('.pts-pill')){var bl=tp.querySelector('.bell');var pl=el('span','pts-pill');pl.setAttribute('aria-label','رصيد النقاط');pl.appendChild(el('span','pts-pill-s',''));pl.appendChild(el('b','pts-bal',BAL?String(shown()):''));if(bl)tp.insertBefore(pl,bl);else tp.appendChild(pl)}
 var dk=document.querySelector('.dk-top');
 if(dk&&who()&&!dk.querySelector('.pts-pill')){var sp=dk.querySelector('.dk-sp');var pl2=el('span','pts-pill');pl2.setAttribute('aria-label','رصيد النقاط');pl2.appendChild(el('span','pts-pill-s',''));pl2.appendChild(el('b','pts-bal',BAL?String(shown()):''));if(sp)dk.insertBefore(pl2,sp);else dk.appendChild(pl2);get()}
rkpaint()}catch(e){}}
setTimeout(function(){ens();flush();get()},4000);
setInterval(function(){if(document.visibilityState==='visible'&&who())get()},180000);
try{var _t=0;new MutationObserver(function(){if(_t)return;_t=setTimeout(function(){_t=0;after()},120)}).observe(document.body,{childList:true,subtree:true})}catch(e){}
window.AtlPts={after:after,
 fp:function(qid){add({k:'fp',r:String(qid)+'|'+Date.now()})},
 q:function(id,n,ok){add({k:'q',r:String(id)+'|'+n,c:ok?1:0})},
 rv:function(id,n){add({k:'rv',r:String(id)+'|'+n+'|'+day()})},
 bd:function(key){add({k:'bd',r:String(key)})},
 ex:function(ref,full,sub){if(full)add({k:'fx',r:ref});if(sub)add({k:'cl',r:ref})},
 flush:flush};
})();

