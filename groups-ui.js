/* Groups UI: loaded only for admin accounts (see 1-app.js grpLoad). Server also enforces admin on every atlas_g_* call. */
(function(){window.__GRPINIT=function(U){var rpc=U.rpc,profs=U.profs,h=U.h,top=U.top,pageHead=U.pageHead,tabs=U.tabs,go=U.go,goBack=U.goBack,render=U.render,askYes=U.askYes,bdToast=U.bdToast,preAround=U.preAround,app=U.app,SETS=U.SETS,L='ABCDE';
/* v21: Groups (server checks name+PIN on every call; answers stay on the server) */
var GS={c:{},f:{}},GP=null,GSUB=[['all','كل المحاضرات']],GNEW={name:'',photo:'',ch:{sub:'all',n:10}};
function gSubs(){var l=GSUB.slice();Object.keys(SETS).filter(function(k){var s=SETS[k];return s&&s.dyn&&s.items&&s.items.length&&k.indexOf('hm-')!==0&&k.indexOf('v3')!==0}).sort().forEach(function(k){l.push([k,SETS[k].title||k])});return l}
function gSubName(k){if(k&&k.indexOf(',')>0)return k.split(',').length+' محاضرات';var l=gSubs();for(var i=0;i<l.length;i++)if(l[i][0]===k)return l[i][1];var s=SETS[k];return s?s.title:k}
var GITLEC=[['physio','Physiology',4],['anat','Anatomy',4],['micro','Microbiology',4],['pharma','Pharmacology',4],['histo','Histology',3],['patho','Pathology',3],['bio','Biochemistry',3],['para','Parasitology',3]];
var V3G=[['Past Exams',[['v3mid2','محاضرة 1'],['v3mid1','محاضرة 2'],['v3mid3','محاضرة 3']]],['Additional Questions',[['v3aq2','Cardiology'],['v3aq1','General Examination']]]];function gLecId(k,n){return 'git-'+k+'-'+n}
function gLecOk(id){var s=SETS[id];return !!(s&&s.items&&s.items.length)}
function gOtherLecs(){return gSubs().filter(function(x){return x[0]!=='all'&&x[0].indexOf('git-')!==0})}
function gAvail(){var a=[];GITLEC.forEach(function(g){for(var n=1;n<=g[2];n++)if(gLecOk(gLecId(g[0],n)))a.push(gLecId(g[0],n))});V3G.forEach(function(g){g[1].forEach(function(x){if(gLecOk(x[0]))a.push(x[0])})});gOtherLecs().forEach(function(x){a.push(x[0])});return a}
function gAuth(){var pr=profs()[U.cur()];if(!pr||!pr.dh)return null;return {p_name:pr.name,p_pin:pr.dh}}
/* group photos: list/get return only a short version tag; photos are fetched once per version and cached */
var GPH={},GPF={};try{GPH=JSON.parse(localStorage.getItem('atl_gph')||'{}')||{}}catch(e){GPH={}}
function gPhApply(r,miss){function f(o){if(!o||typeof o.photo_v!=='string')return;if(o.photo_v==='d41d8cd9'){o.photo=null;return}var c=GPH[o.id];if(c&&c.v===o.photo_v)o.photo=c.p;else{o.photo=null;if(miss&&miss.indexOf(o.id)<0)miss.push(o.id)}}
 if(!r||r.status!=='ok')return;if(r.group)f(r.group);(r.groups||[]).forEach(f);(r.invites||[]).forEach(f)}
function gPhFill(r){var miss=[];gPhApply(r,miss);miss.forEach(function(id){if(GPF[id])return;GPF[id]=1;gcall('atlas_g_photo',{p_id:+id}).then(function(x){GPF[id]=0;if(x&&x.status==='ok'&&x.photo){GPH[id]={v:x.v,p:x.photo};try{localStorage.setItem('atl_gph',JSON.stringify(GPH))}catch(e){}for(var k in GS.c)gPhApply(GS.c[k].r);var v=U.st().view||'';if(/^(groups|g:|gset:)/.test(v)){var ae=document.activeElement;if(!(ae&&/INPUT|TEXTAREA/.test(ae.tagName)&&app.contains(ae)))render()}}},function(){GPF[id]=0})});return r}
var GINF={};
function gcall(fn,x){var a=gAuth();if(!a)return Promise.resolve({status:'invalid'});for(var k in (x||{}))a[k]=x[k];var key=fn+'|'+JSON.stringify(x||{});if(GINF[key])return GINF[key];var p=rpc(fn,a);if(fn==='atlas_g_get_np'||fn==='atlas_g_list_np')p=p.then(gPhFill);GINF[key]=p;var dn=function(){if(GINF[key]===p)delete GINF[key]};p.then(dn,dn);return p}
function gErr(r){var s=r&&r.status;return s==='limit'?'وصلت للحد المسموح':s==='full'?'المجموعة اكتملت':s==='notfound'?'الكود غلط':s==='bad_photo'?'الصورة مش مقبولة':s==='small'?'مفيش أسئلة كفاية في المحاضرة دي':s==='busy'?'فيه تحدي لسه ماخلصش. استنى الكل يخلّص أو يعدّي 24 ساعة':s==='few'?'اللاعبين مش كفاية':s==='started'?'الكأس بدأ بالفعل':s==='pending'?'طلبك اتبعت وبانتظار الموافقة':s==='denied'?'مش مسموحلك':s==='net'?'مشكلة في الاتصال. جرّب تاني':s==='invalid'?'سجّل دخول تاني':'حصلت مشكلة. جرّب تاني'}
function gData(vw,key,fn,args,ttl){key=U.cur()+'|'+key;var c=GS.c[key],fresh=c&&Date.now()-c.at<ttl;
 if(!fresh&&!GS.f[key]){GS.f[key]=1;gcall(fn,args).then(function(r){return r},function(){return {status:'net'}}).then(function(r){GS.f[key]=0;var old=c&&JSON.stringify(c.r),chg=JSON.stringify(r)!==old;if(chg&&c)GCH++;GS.c[key]={r:r,at:Date.now()};if(chg&&U.st().view===vw){var ae=document.activeElement;if(ae&&/INPUT|TEXTAREA/.test(ae.tagName)&&app.contains(ae))return;render()}})}
 return c?c.r:null}
function gClear(){GS.c={}}
function gAv(photo,name,sz){var s='width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.45)+'px';
 if(photo&&String(photo).indexOf('data:image/')===0)return h('img',{class:'atl-gav',src:photo,alt:'',style:s});
 return h('span',{class:'atl-gav',style:s,'aria-hidden':'true'},[String(name||'?').trim().charAt(0).toUpperCase()])}
function gLoading(){var b=h('div',{class:'gx-skw','aria-busy':'true','aria-label':'جاري التحميل'});for(var i=0;i<3;i++)b.appendChild(h('div',{class:'gx-sk'},[h('i'),h('div',{},[h('b'),h('b')])]));return b}
function gFmtT(ms){var s=Math.round(ms/1000);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
var PMX=false,LAST=null;
function gShell(title,sub,back,body,tab){LAST={title:title,sub:sub||'',body:body};if(PMX){if(/^(groups|g:)/.test(U.st().view||'')){var bb=gBellBtn();if(bb)body.insertBefore(h('div',{class:'gx-bw',style:'display:flex;justify-content:flex-end'},[bb]),body.firstChild)}return body}var d=h('div',{class:'atl-gpg'});
 d.appendChild(h('div',{class:'atl-gwh'},[(/^(groups|g:)/.test(U.st().view||''))?gBellBtn():null,back?h('button',{type:'button',class:'atl-gback',onclick:back},['→ رجوع']):null,h('h2',{class:'dk-pt'},[title]),sub?h('p',{class:'dk-ps'},[sub]):null]));
 d.appendChild(body);d.appendChild(tabs('groups'));return d}
function gWrap(){var vw=U.st().view||'',c='atl-wrap atl-tw atl-gw'+(GLASTV!==vw?' gx-in':'');GLASTV=vw;return h('div',{class:c,style:'padding-top:14px'})}
function gsetView(v){var id=v.slice(5),w=gWrap(),r=gData(v,'g'+id,'atlas_g_get_np',{p_id:+id},3000),cf=gData(v,'cfg'+id,'atlas_g_cfg',{p_id:+id},4000),gname='المجموعة',back=function(){go('g:'+id)};gPollStart();
 if(!r)w.appendChild(gLoading());
 else if(r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]))}
 else{var g=r.group,own=g.role==='owner',mng=own||g.role==='moderator',cfo=cf&&cf.status==='ok'?cf:null;gname=g.name;
  if(!mng&&!cfo)w.appendChild(h('div',{class:'atl-note warn'},['الإعدادات للمشرف بس.']));
  else{var sec1=[],sec2=[];
  if(cfo){sec1.push(h('div',{class:'atl-card atl-gcode'},[h('div',{class:'atl-gs'},[cfo.approval?'كود المجموعة (الدخول بيحتاج موافقة صاحب المجموعة)':'كود المجموعة (أي حد بالكود بيدخل)']),h('div',{class:'atl-code',dir:'ltr'},[cfo.code||'']),h('button',{type:'button',class:'atl-gb',onclick:function(){try{navigator.clipboard.writeText(cfo.code).then(function(){bdToast('اتنسخ الكود')},function(){bdToast(cfo.code)})}catch(e){bdToast(cfo.code)}}},['نسخ'])]));
   if(own)sec1.push(h('button',{type:'button',class:'atl-card atl-gi gx-sw','aria-pressed':String(!!cfo.approval),onclick:function(){var on=!cfo.approval;gcall('atlas_g_set_approval',{p_id:+id,p_on:on}).then(function(x){gForce('cfg'+id);if(x.status!=='ok')bdToast(gErr(x));render()},function(){bdToast(gErr({status:'net'}))})}},[h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},['الدخول بالكود يحتاج موافقتك']),h('div',{class:'atl-gs'},['لو شغّال، اللي يدخل الكود بيستنى موافقتك'])]),h('span',{class:'gx-tg'+(cfo.approval?' on':'')},[h('i')])]))}
    if(mng){sec2.push(h('h3',{class:'atl-gh'},['إضافة عضو']));sec2.push(gSearchBox(id))}
  function sec(t,items){if(!items.length)return;w.appendChild(h('div',{class:'gx-ss'},[h('h3',{class:'atl-gh'},[t])].concat(items)))}
  sec2=sec2.filter(function(x){return !(x&&x.tagName==='H3')});
  sec('الأعضاء وإضافة عضو',sec2);
  if(own)sec('الاسم والصورة',[h('button',{type:'button',class:'atl-btn',style:'width:100%',onclick:function(){gEditDlg(g)}},['تعديل الاسم والصورة'])]);
  sec('الكود والانضمام',sec1);
  if(own){
   sec('منطقة الخطر',[h('div',{class:'gx-dz'},[h('div',{class:'atl-gs'},['مسح المجموعة بيمسح كل التحديات والكؤوس نهائيا.']),h('button',{type:'button',class:'atl-btn atl3-rs',style:'width:100%',onclick:function(){askYes('تمسح المجموعة نهائيا؟ كل التحديات والكؤوس هتتمسح.',function(){gcall('atlas_g_delete',{p_id:+id}).then(function(x){gClear();if(x.status==='ok'){bdToast('اتمسحت المجموعة');go('groups')}else bdToast(gErr(x))})})}},['مسح المجموعة'])])])}}}
 var o=gShell('إعدادات المجموعة',null,back,w);if(LAST)LAST.mid=[gname,'g:'+id];return o}
function groupsView(){var w=gWrap(),r=gData('groups','list','atlas_g_list_np',{},4000);gData('groups','bell','atlas_g_bell',{},8000);gPollStart();
 w.appendChild(h('div',{class:'atl-nav atl-gtop'},[h('button',{type:'button',class:'atl-btn p',onclick:function(){GNEW={name:'',photo:'',ch:GNEW.ch};go('gnew')}},['＋ مجموعة جديدة']),h('button',{type:'button',class:'atl-btn',onclick:function(){gJoinDlg()}},['عندي كود'])]));
 if(!r)w.appendChild(gLoading());
 else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));
 else{
  if(r.invites.length){w.appendChild(h('h3',{class:'atl-gh'},['دعوات ليك']));r.invites.forEach(function(i){w.appendChild(h('div',{class:'atl-card atl-gi'},[gAv(i.photo,i.name,44),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[i.name]),h('div',{class:'atl-gs'},['من '+i.from])]),h('button',{type:'button',class:'atl-gb ok',onclick:function(){gRespond(i.id,true)}},['قبول']),h('button',{type:'button',class:'atl-gb',onclick:function(){gRespond(i.id,false)}},['رفض'])]))})}
  if(r.live&&r.live.length){w.appendChild(h('h3',{class:'atl-gh'},['تحدي لايف مفتوح']));r.live.forEach(function(x){w.appendChild(h('button',{type:'button',class:'atl-card atl-gi atl-gl gx-lv',onclick:function(){go('glive:'+x.room)}},[h('span',{class:'gx-bi'},['⚡']),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[x.name]),h('div',{class:'atl-gs'},[x.by+' بدأ تحدي لايف'])]),h('span',{class:'atl-gb ok'},['ادخل'])]))})}
  w.appendChild(h('h3',{class:'atl-gh'},['مجموعاتك']));
  if(!r.groups.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه مفيش مجموعات. اعمل واحدة وادعي أصحابك.']));
  r.groups.forEach(function(g){w.appendChild(h('button',{type:'button',class:'atl-card atl-gi atl-gl',onclick:function(){go('g:'+g.id)}},[gAv(g.photo,g.name,48),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[g.name]),h('div',{class:'atl-gs'},[g.members+' عضو'+((g.role==='owner'||g.role==='moderator')?' · أنت المشرف':'')])]),h('span',{class:'atl-gc','aria-hidden':'true'},['‹'])]))})}
 return gShell('المجموعات','تحدّى أصحابك',function(){go('acct')},w)}
function gRespond(id,ok){gcall('atlas_g_respond',{p_id:id,p_accept:ok}).then(function(r){gClear();if(r.status!=='ok')bdToast(gErr(r));else if(ok)bdToast('اتضممت للمجموعة');render()}).catch(function(){bdToast(gErr({status:'net'}))})}
function gJoinDlg(){var ov=document.createElement('div');ov.className='atl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 var inp=h('input',{class:'atl-in',type:'text',maxlength:'6',placeholder:'كود المجموعة',autocomplete:'off','aria-label':'كود المجموعة',style:'direction:ltr;text-align:center;letter-spacing:4px;text-transform:uppercase'}),msg=h('div',{class:'atl-note bad',style:'display:none'});
 function close(){if(ov.parentNode)ov.parentNode.removeChild(ov)}
 var bx=h('div',{class:'atl-dlg'},[h('p',{class:'atl-qt'},['ادخل كود المجموعة']),inp,msg,h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:close},['إلغاء']),h('button',{type:'button',class:'atl-btn p',onclick:function(){var c=inp.value.trim();if(c.length<4)return;gcall('atlas_g_join2',{p_code:c}).then(function(r){if(r.status==='ok'){close();gClear();bdToast('اتضممت للمجموعة');go('g:'+r.id)}else if(r.status==='pending'){close();gClear();bdToast('طلبك اتبعت لصاحب المجموعة. هتدخل أول ما يوافق.');render()}else{msg.textContent=gErr(r);msg.style.display='block'}}).catch(function(){msg.textContent=gErr({status:'net'});msg.style.display='block'})}},['انضم'])])]);
 ov.appendChild(bx);ov.addEventListener('click',function(e){if(e.target===ov)close()});document.body.appendChild(ov);setTimeout(function(){inp.focus()},50)}
/* photo: crop to a square, shrink until it fits the server limit */
function gPhotoPick(file,cb){if(!file||!/^image\//.test(file.type))return cb('');var fr=new FileReader();fr.onload=function(){var im=new Image();im.onload=function(){try{var s=Math.min(im.width,im.height),sx=(im.width-s)/2,sy=(im.height-s)/2,out='';[[144,.72],[128,.65],[112,.55],[96,.5],[80,.45]].some(function(p){var c=document.createElement('canvas');c.width=c.height=p[0];var x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,p[0],p[0]);x.drawImage(im,sx,sy,s,s,0,0,p[0],p[0]);out=c.toDataURL('image/jpeg',p[1]);return out.length<=11000});cb(out.length<=11000?out:'')}catch(e){cb('')}};im.onerror=function(){cb('')};im.src=fr.result};fr.onerror=function(){cb('')};fr.readAsDataURL(file)}
function gPhotoBox(get,set){var prev=h('div',{class:'atl-gpv'}),fi=h('input',{type:'file',accept:'image/*',style:'display:none','aria-label':'صورة المجموعة'});
 function draw(){prev.innerHTML='';prev.appendChild(gAv(get(),GNEW.name||'؟',84))}
 fi.addEventListener('change',function(){var f=fi.files&&fi.files[0];gPhotoPick(f,function(o){if(!o)bdToast('الصورة مش مقبولة. جرّب صورة تانية');else{set(o);draw()}})});draw();
 return h('div',{class:'atl-gpb'},[prev,h('button',{type:'button',class:'atl-btn',onclick:function(){fi.click()}},['اختار صورة']),fi])}
function gnewView(){var w=gWrap(),btn;
 w.appendChild(gPhotoBox(function(){return GNEW.photo},function(o){GNEW.photo=o}));
 var inp=h('input',{class:'atl-in',type:'text',maxlength:'30',placeholder:'اسم المجموعة',value:GNEW.name,autocomplete:'off','aria-label':'اسم المجموعة'});inp.addEventListener('input',function(){GNEW.name=inp.value});w.appendChild(inp);
 btn=h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:10px',onclick:function(){var n=inp.value.trim();if(n.length<2){bdToast('اكتب اسم من حرفين على الأقل');return}btn.disabled=true;gcall('atlas_g_create',{p_gname:n,p_photo:GNEW.photo}).then(function(r){if(r.status==='ok'){gClear();GNEW={name:'',photo:'',ch:GNEW.ch};go('g:'+r.id)}else{btn.disabled=false;bdToast(gErr(r))}}).catch(function(){btn.disabled=false;bdToast(gErr({status:'net'}))})}},['إنشاء المجموعة']);
 w.appendChild(btn);w.appendChild(h('div',{class:'atl-note warn',style:'margin-top:12px'},['مفيش حد بيتضاف من غير ما يوافق. الأسماء والنقاط بتظهر لأعضاء المجموعة بس.']));
 return gShell('مجموعة جديدة',null,function(){goBack('groups')},w)}
var GMODE='w';
function gPt(m){return GMODE==='w'&&m.wpoints!=null?m.wpoints:m.points}
function gHasW(ms){return ms.some(function(m){return m.wpoints!=null})}
function gSorted(ms){return ms.filter(function(m){return m.status==='active'}).sort(function(a,b){return gPt(b)-gPt(a)||a.name.localeCompare(b.name)})}
function gPill(n){return h('span',{class:'atl-gpill'},[String(n),h('i',{class:'atl-gstar','aria-hidden':'true'},['🏆'])])}
function gPodium(act){act=act.slice(0,3);if(!act.length)return null;var ord=act.length>=3?[2,0,1]:act.length===2?[1,0]:[0],row=h('div',{class:'atl-pod'});
 ord.forEach(function(i){var m=act[i];row.appendChild(h('div',{class:'atl-pc p'+(i+1)},[h('div',{class:'atl-pm'},[String(i+1)]),gAv('',m.name,i===0?56:44),h('div',{class:'atl-pn2'},[m.name]),h('div',{class:'atl-pp'},[gPill(gPt(m))])]))});return row}
function gSearchBox(id){var box=h('div'),inp=h('input',{class:'atl-in',type:'text',maxlength:'40',placeholder:'ابحث عن اسم الطالب',autocomplete:'off','aria-label':'بحث عن عضو'}),res=h('div',{class:'gx-sr'}),tm=0,seq=0;
 inp.addEventListener('input',function(){clearTimeout(tm);var q=inp.value.trim();if(q.length<2){res.innerHTML='';return}tm=setTimeout(function(){var me=++seq;gcall('atlas_g_search',{p_id:+id,p_q:q}).then(function(r){if(me!==seq)return;res.innerHTML='';if(r.status!=='ok')return;if(!r.rows.length){res.appendChild(h('div',{class:'atl-gs'},['مفيش نتيجة']));return}
  r.rows.forEach(function(x){var b=h('button',{type:'button',class:'atl-card atl-gi gx-sri',onclick:function(){b.disabled=true;gcall('atlas_g_invite',{p_id:+id,p_target:x.name}).then(function(z){if(z.status==='ok'){bdToast('اتبعتت الدعوة لـ '+x.name);if(b.parentNode)b.parentNode.removeChild(b);gClear()}else{b.disabled=false;bdToast(gErr(z))}},function(){b.disabled=false;bdToast(gErr({status:'net'}))})}},[gAv('',x.name,32),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[x.name])]),h('span',{class:'atl-gb ok'},['دعوة'])]);res.appendChild(b)})},function(){})},250)});
 box.appendChild(inp);box.appendChild(res);return box}
function groupView(v){var id=v.slice(2),w=gWrap(),r=gData(v,'g'+id,'atlas_g_get_np',{p_id:+id},3000),gname='المجموعة';gPollStart();
 var cf=gData(v,'cfg'+id,'atlas_g_cfg',{p_id:+id},4000),cp=gData(v,'cups'+id,'atlas_c_list',{p_gid:+id},4000);gData(v,'bell','atlas_g_bell',{},8000);gSettle(id);
 if(!r)w.appendChild(gLoading());
 else if(r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]))}
 else{var g=r.group,own=g.role==='owner',mng=own||g.role==='moderator',cfo=cf&&cf.status==='ok'?cf:null;gname=g.name;
  var act=gSorted(r.members),hw=gHasW(r.members);
  if(hw)w.appendChild(h('div',{class:'atl-gseg'},[['w','الأسبوع ده'],['a','الإجمالي']].map(function(x){return h('button',{type:'button',class:'atl-gsb',role:'tab','aria-selected':String(GMODE===x[0]),onclick:function(){GMODE=x[0];render()}},[x[1]])})));
  var pd=gPodium(act);if(pd)w.appendChild(pd);
  if(r.live&&r.live.my&&(r.live.state==='lobby'||r.live.state==='playing'))w.appendChild(h('button',{type:'button',class:'atl-card atl-gi atl-gl gx-lv',onclick:function(){go('glive:'+r.live.id)}},[h('span',{class:'gx-bi'},['⚡']),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},['تحدي لايف شغال']),h('div',{class:'atl-gs'},[r.live.by+' · '+gSubName(r.live.subject)])]),h('span',{class:'atl-gb ok'},['ادخل'])]));
  w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin:12px 0',onclick:function(){go('gch:'+id)}},['⚔️ ابدأ تحدي جديد']));
  w.appendChild(h('div',{class:'gx-hrow'},[h('h3',{class:'atl-gh'},['الكؤوس']),mng?h('button',{type:'button',class:'atl-gb',onclick:function(){go('cupnew:'+id)}},['＋ كأس جديد']):null]));
  if(cp&&cp.status==='ok'){if(!cp.cups.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},[own?'لسه مفيش كؤوس. اعمل كأس لمجموعتك.':'لسه مفيش كؤوس.']));
   cp.cups.forEach(function(c){var ST={signup:'تسجيل',groups:'دور المجموعات',knockout:'خروج المغلوب',done:'انتهى'};w.appendChild(h('button',{type:'button',class:'atl-card atl-gi atl-gl',onclick:function(){go('cup:'+c.id)}},[h('span',{class:'gx-bi'},['🏆']),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[c.name]),h('div',{class:'atl-gs'},[(CFMT[c.fmt]||'')+' · '+c.players+' لاعب'+(c.state==='done'&&c.champion?' · 🥇 '+c.champion:'')])]),c.todo>0?h('span',{class:'gx-bn2'},['عليك '+c.todo]):h('span',{class:'gx-tag'},[ST[c.state]||c.state])]))})}
  else if(!cp)w.appendChild(gLoading());
  tvSection(w,id,own,mng,v);
  w.appendChild(h('h3',{class:'atl-gh'},['التحديات']));
  if(!r.challenges.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه مفيش تحديات.']));
  r.challenges.forEach(function(c){var m=c.mine,fin=m&&m.finished,tx=fin?'خلّصت':(m&&m.idx>0?'كمّل ('+m.idx+' / '+c.n+')':'لسه ماتحلش');
   w.appendChild(h('div',{class:'atl-card atl-gc2'},[h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[gSubName(c.subject)+' · '+c.n+' سؤال']),h('div',{class:'atl-gs'},['من '+c.by+' · خلّص '+c.done+' · '+tx])]),
    fin?null:h('button',{type:'button',class:'atl-gb ok',onclick:function(){go('gplay:'+c.id)}},[m&&m.idx>0?'كمّل':'ابدأ']),h('button',{type:'button',class:'atl-gb',onclick:function(){go('gboard:'+c.id)}},['النتائج'])]))});
  w.appendChild(h('h3',{class:'atl-gh'},[hw&&GMODE==='w'?'ترتيب الأسبوع':'الترتيب']));
  act.forEach(function(m,i){var isOw=m.role==='owner',isMod=m.role==='moderator',me=m.key===g.me,canMod=own&&!isOw&&!me,canKick=!me&&!isOw&&(own||(mng&&!isMod));
   function after(x,ok){gClear();gForce('g'+id);gForce('cfg'+id);if(x.status!=='ok')bdToast(gErr(x));else bdToast(ok);render()}
   function setMod(on){askYes(on?('تخلي '+m.name+' مشرف؟'):('تشيل الإشراف من '+m.name+'؟'),function(){gcall('atlas_g_set_mod',{p_id:+id,p_key:m.key,p_on:on}).then(function(x){after(x,on?'بقى مشرف':'اتشال الإشراف')},function(){bdToast(gErr({status:'net'}))})})}
   function kick(){askYes('تشيل '+m.name+' من المجموعة؟',function(){gcall('atlas_g_kick',{p_id:+id,p_key:m.key}).then(function(x){after(x,'اتشال من المجموعة')},function(){bdToast(gErr({status:'net'}))})})}
   var ac=[];if(canMod)ac.push(h('button',{type:'button',class:'atl-gb',onclick:function(){setMod(!isMod)}},[isMod?'شيل الإشراف':'خليه مشرف']));if(canKick)ac.push(h('button',{type:'button',class:'atl-gb',onclick:kick},['إزالة']));
   w.appendChild(h('div',{class:'atl-card atl-gi atl-gm'+(me?' me':'')},[h('span',{class:'atl-gr'},[String(i+1)]),gAv('',m.name,36),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[m.name]),(isOw||isMod)?h('span',{class:'gx-own'},['مشرف']):null,ac.length?h('div',{class:'gx-macts'},ac):null]),gPill(gPt(m))]))});
  if(mng&&cfo&&cfo.pending.length){w.appendChild(h('h3',{class:'atl-gh'},['طلبات الانضمام ('+cfo.pending.length+')']));cfo.pending.forEach(function(p){function act(ok){gcall('atlas_g_req_respond',{p_id:+id,p_key:p.key,p_accept:ok}).then(function(x){gClear();gForce('cfg'+id);gForce('g'+id);if(x.status!=='ok')bdToast(gErr(x));else bdToast(ok?'اتقبل '+p.name:'اترفض الطلب');render()},function(){bdToast(gErr({status:'net'}))})}
   w.appendChild(h('div',{class:'atl-card atl-gi'},[gAv('',p.name,36),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[p.name]),h('div',{class:'atl-gs'},['عايز ينضم بالكود'])]),h('button',{type:'button',class:'atl-gb ok',onclick:function(){act(true)}},['قبول']),h('button',{type:'button',class:'atl-gb',onclick:function(){act(false)}},['رفض'])]))})}
  if(!own)w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تسيب المجموعة؟',function(){gcall('atlas_g_leave',{p_id:+id}).then(function(){gClear();go('groups')})})}},['اطلع من المجموعة'])]))
  if(mng||cfo)w.insertBefore(h('button',{type:'button',class:'atl-card atl-gi gx-setb',onclick:function(){go('gset:'+id)}},[h('span',{class:'gx-bi'},['⚙️']),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},['إعدادات المجموعة']),h('div',{class:'atl-gs'},['الكود، الأعضاء، الاسم والصورة'])]),h('span',{class:'atl-gc','aria-hidden':'true'},['‹'])]),w.firstChild);w.classList.add('gx-gd')}
 return gShell(gname,null,function(){go('groups')},w)}
function gEditDlg(g){var ov=document.createElement('div');ov.className='atl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');var ph=null;GNEW.name=g.name;
 var inp=h('input',{class:'atl-in',type:'text',maxlength:'30',value:g.name,'aria-label':'اسم المجموعة'});inp.addEventListener('input',function(){GNEW.name=inp.value});
 function close(){if(ov.parentNode)ov.parentNode.removeChild(ov)}
 var pb=gPhotoBox(function(){return ph===null?g.photo:ph},function(o){ph=o});
 ov.appendChild(h('div',{class:'atl-dlg'},[pb,inp,h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:close},['إلغاء']),h('button',{type:'button',class:'atl-btn p',onclick:function(){var n=inp.value.trim();if(n.length<2)return;gcall('atlas_g_update',{p_id:g.id,p_gname:n,p_photo:ph}).then(function(r){if(r.status==='ok'){close();gClear();render()}else bdToast(gErr(r))})}},['حفظ'])])]));
 ov.addEventListener('click',function(e){if(e.target===ov)close()});document.body.appendChild(ov)}
function gchView(v){var id=v.slice(4),w=gWrap(),C=GNEW.ch;if(!C.mode)C.mode='solo';if(!C.per)C.per=2;
 function step(n,t,body){return h('div',{class:'atl-card atl-gstep'},[h('div',{class:'atl-gsh'},[h('span',{class:'atl-gnb'},[String(n)]),h('b',{},[t])]),body])}
 function chip(t,on,off,fn){return h('button',{type:'button',class:'atl-chip'+(off?' off':''),'aria-pressed':String(!!on),disabled:off?'disabled':null,onclick:fn||function(){}},[(on?'✓ ':'')+t+(off?' · قريباً':'')])}
 var mc=h('div',{class:'atl-chips'});mc.appendChild(chip('Gastrointestinal',true,false));
 w.appendChild(step(1,'اختار الموديول',mc));
 var tc=h('div',{class:'atl-chips'});tc.appendChild(chip('محاضرات',true,false));
 w.appendChild(step(2,'اختار النوع',tc));
 var mg=h('div',{class:'gx-two'});
 [['live','⚡','لايف بالدور','كل واحد بدوره والباقي بيتفرج'],['solo','🕐','كل واحد لوحده','كل واحد يحل في وقته']].forEach(function(m){mg.appendChild(h('button',{type:'button',class:'atl-card gx-mode','aria-pressed':String(C.mode===m[0]),onclick:function(){C.mode=m[0];render()}},[h('span',{class:'gx-mi'},[m[1]]),h('div',{class:'atl-gn'},[m[2]]),h('div',{class:'atl-gs'},[m[3]])]))});
 w.appendChild(step(3,'طريقة اللعب',mg));
 if(!C.sel)C.sel={};var AV=gAvail();
 function selCount(){return Object.keys(C.sel).filter(function(k){return C.sel[k]}).length}
 function lbtn(id,t,ok){var on=!!C.sel[id];return h('button',{type:'button',class:'atl-chip gx-lec'+(ok?'':' off'),'aria-pressed':String(on),disabled:ok?null:'disabled',onclick:function(){if(on)delete C.sel[id];else C.sel[id]=true;render()}},[(on?'✓ ':'')+t])}
 var pk=h('div',{class:'gx-pick'});
 GITLEC.forEach(function(g){var ids=[],av=[];for(var n=1;n<=g[2];n++){ids.push(gLecId(g[0],n));if(gLecOk(gLecId(g[0],n)))av.push(gLecId(g[0],n))}
  var cnt=ids.filter(function(i){return C.sel[i]}).length,all=av.length>0&&cnt===av.length;
  var row=h('div',{class:'gx-subj'+(av.length?'':' none')},[h('div',{class:'gx-sh'},[h('b',{},[g[1]]),h('span',{class:'gx-sc'},[av.length?(cnt+' / '+av.length):'قريباً']),av.length?h('button',{type:'button',class:'atl-gb',onclick:function(){av.forEach(function(i){if(all)delete C.sel[i];else C.sel[i]=true});render()}},[all?'إلغاء الكل':'اختار الكل']):null]),
   h('div',{class:'atl-chips'},ids.map(function(i,ix){return lbtn(i,'محاضرة '+(ix+1),gLecOk(i))}))]);pk.appendChild(row)});
 V3G.forEach(function(g){var av=g[1].filter(function(x){return gLecOk(x[0])}).map(function(x){return x[0]}),cnt=av.filter(function(i){return C.sel[i]}).length,all=av.length>0&&cnt===av.length;pk.appendChild(h('div',{class:'gx-subj'+(av.length?'':' none')},[h('div',{class:'gx-sh'},[h('b',{},['Vertical 3 Mid · '+g[0]]),h('span',{class:'gx-sc'},[av.length?(cnt+' / '+av.length):'قريباً']),av.length?h('button',{type:'button',class:'atl-gb',onclick:function(){av.forEach(function(i){if(all)delete C.sel[i];else C.sel[i]=true});render()}},[all?'إلغاء الكل':'اختار الكل']):null]),h('div',{class:'atl-chips'},g[1].map(function(x){return lbtn(x[0],x[1],gLecOk(x[0]))}))]))});var oth=gOtherLecs();if(oth.length){pk.appendChild(h('div',{class:'gx-subj'},[h('div',{class:'gx-sh'},[h('b',{},['محاضرات تانية'])]),h('div',{class:'atl-chips'},oth.map(function(x){return lbtn(x[0],x[1],true)}))]))}
 w.appendChild(step(4,'اختار المحاضرات (تقدر تخلط أكتر من مادة)',pk));
 if(!AV.length)w.appendChild(h('div',{class:'atl-note warn'},['لسه مفيش أسئلة GIT مرفوعة. المحاضرات هتفتح هنا أول ما تترفع.']));
 var SUBS=[0,0];C.sub=Object.keys(C.sel).filter(function(k){return C.sel[k]}).join(',');
 if(C.mode==='live'){var pc=h('div',{class:'atl-chips'});[1,2,3,4,5].forEach(function(n){pc.appendChild(chip(String(n),C.per===n,false,function(){C.per=n;render()}))});w.appendChild(step(5,'أسئلة كل لاعب',pc));
  w.appendChild(h('div',{class:'atl-note warn'},['كل الأعضاء بيوصلهم طلب. بعد دقيقة (أو لما الكل يرد) التحدي يبدأ بالدور. 30 ثانية للسؤال.']))}
 else{var nc=h('div',{class:'atl-chips'});[5,10,15,20,25,30].forEach(function(n){nc.appendChild(chip(String(n),C.n===n,false,function(){C.n=n;render()}))});w.appendChild(step(5,'عدد الأسئلة',nc));
  w.appendChild(h('div',{class:'atl-note warn'},['كل الأعضاء بياخدوا نفس الأسئلة العشوائية. 30 ثانية للسؤال. النتيجة بتظهر بعد ما تخلّص كل الأسئلة. الترتيب بالدرجة وبعدها بالوقت.']))}
 var b=h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:12px',disabled:selCount()<1?'disabled':null,onclick:function(){b.disabled=true;
  var p=C.mode==='live'?gcall('atlas_g_room_create',{p_id:+id,p_subject:C.sub,p_per:C.per}):gcall('atlas_g_ch_create',{p_id:+id,p_subject:C.sub,p_kind:'lectures',p_n:C.n});
  p.then(function(r){if(r.status==='ok'){gClear();if(C.mode==='live')go('glive:'+r.id);else go('g:'+id)}else{b.disabled=false;bdToast(gErr(r))}}).catch(function(){b.disabled=false;bdToast(gErr({status:'net'}))})}},[(C.mode==='live'?'ابدأ اللايف':'ابدأ التحدي')+(selCount()?' ('+selCount()+' محاضرة)':'')]);w.appendChild(b);
 return gShell('تحدي جديد','خمس خطوات وتبدأ',function(){go('g:'+id)},w)}
function gQItem(q){var s=SETS[q[0]];if(!s)return null;for(var i=0;i<s.items.length;i++)if(s.items[i].n===q[1])return {set:s,it:s.items[i]};return null}
function gplayView(v){var cid=+v.slice(6),w=gWrap(),back=function(){goBack('groups')};
 if(!GP||GP.cid!==cid)GP={cid:cid,intro:true};
 if(GP.err){w.appendChild(h('div',{class:'atl-note bad'},[GP.err]));return gShell('تحدي',null,back,w)}
 if(GP.intro){w.appendChild(h('div',{class:'atl-card gx-intro',style:'text-align:center'},[h('p',{class:'atl-qt'},['جاهز؟']),h('div',{class:'atl-gs'},['30 ثانية لكل سؤال. مفيش رجوع للسؤال اللي فات. لو قفلت الصفحة الوقت بيكمّل.']),h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:12px',onclick:function(){GP.intro=false;GP.loading=true;render();gcall('atlas_g_ch_start',{p_cid:cid}).then(function(r){GP.loading=false;if(r.status==='ok'){GP.qids=r.qids;GP.n=r.n;GP.secs=r.secs;GP.idx=r.idx;GP.score=r.score;GP.dl=Date.now()+r.remaining_ms;GP.sel=null;GP.fb=null;GP.lock=false}else if(r.status==='done'){GP=null;go('gboard:'+cid);return}else GP.err=gErr(r);render()}).catch(function(){GP.loading=false;GP.err=gErr({status:'net'});render()})}},['ابدأ'])]));return gShell('تحدي',null,back,w)}
 if(GP.loading||!GP.qids){w.appendChild(gLoading());return gShell('تحدي',null,back,w)}
 var q=GP.qids[GP.idx],x=gQItem(q),it=x&&x.it;
 w.appendChild(h('div',{class:'atl3-qh'},[h('div',{class:'atl3-qhr'},[h('span',{},['سؤال '+(GP.idx+1)+' من '+GP.n]),h('span',{class:'atl-gdots'},[GP.n+' أسئلة']),h('span',{class:'atl-gtm'},['30'])]),h('div',{class:'atl-bar atl-gtbar'},[h('i',{style:'width:100%'})])]));
 if(!it){w.appendChild(h('div',{class:'atl-note warn'},['السؤال ده مش متاح. هيتعدّي.']));setTimeout(function(){if(GP&&GP.cid===cid&&!GP.lock)gAnswer(null)},600)}
 else{var set=x.set;if(set.images&&typeof preAround==='function')preAround(set,it.n);
  var card=h('div',{class:'atl-q'},[(set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',alt:'Image for question'}):null,h('p',{class:'atl-qt'},[it.q])]);
  it.o.forEach(function(o,i){var l=L[i],cls='atl-o';if(GP.sel===l)cls+=' pk';
   card.appendChild(h('button',{type:'button',class:cls,onclick:function(){if(GP.lock)return;GP.sel=l;gAnswer(l)}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
  gWmCard(card);w.appendChild(card)}
 if(!GP.fb)gTick(cid);
 return gShell('تحدي',null,back,w)}
function gTick(cid){if(GP&&GP.tk)clearInterval(GP.tk);var t=setInterval(function(){if(!GP||GP.cid!==cid||U.st().view!=='gplay:'+cid||GP.fb){clearInterval(t);return}
  var left=Math.max(0,GP.dl-Date.now()),tm=app.querySelector('.atl-gtm'),bar=app.querySelector('.atl-gtbar i');if(tm)tm.textContent=String(Math.ceil(left/1000));if(bar)bar.style.width=Math.round(left*100/(GP.secs*1000))+'%';
  if(left<=0&&!GP.lock){clearInterval(t);gAnswer(null)}},200);GP.tk=t}
function gAnswer(l){var cid=GP.cid,idx=GP.idx;if(GP.lock)return;GP.lock=true;
 gcall('atlas_g_ch_answer',{p_cid:cid,p_idx:idx,p_choice:l}).then(function(r){if(!GP||GP.cid!==cid)return;
  if(r.status==='ok'){GP.fb={};render();setTimeout(function(){if(!GP||GP.cid!==cid)return;if(r.done){GP=null;gClear();go('gboard:'+cid)}else{GP.idx=r.idx;GP.dl=Date.now()+GP.secs*1000;GP.sel=null;GP.fb=null;GP.lock=false;render()}},450)}
  else if(r.status==='sync'){GP.idx=r.idx;GP.dl=Date.now()+r.remaining_ms;GP.sel=null;GP.fb=null;GP.lock=false;render()}
  else if(r.status==='done'){GP=null;gClear();go('gboard:'+cid)}
  else{GP.lock=false;GP.sel=null;bdToast(gErr(r));render()}}).catch(function(){if(GP){GP.lock=false;GP.sel=null}bdToast(gErr({status:'net'}));if(GP)gRetry(cid)})}
function gRetry(cid){setTimeout(function(){if(GP&&GP.cid===cid&&U.st().view==='gplay:'+cid&&!GP.lock&&!GP.fb)render()},1500)}
function gboardView(v){var cid=v.slice(7),w=gWrap(),r=gData(v,'b'+cid,'atlas_g_ch_board',{p_cid:+cid},3000),gid=r&&r.challenge?r.challenge.group_id:null,back=function(){if(gid)go('g:'+gid);else goBack('groups')};
 var cf=gid?gData(v,'cfg'+gid,'atlas_g_cfg',{p_id:+gid},6000):null;if(gid)gSettle(gid);
 if(!r)w.appendChild(gLoading());else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));
 else{var c=r.challenge;w.appendChild(h('div',{class:'atl-gs',style:'text-align:center;margin-bottom:8px'},[h('bdi',{},[gSubName(c.subject)]),' · '+c.n+' سؤال · من ',h('bdi',{},[c.by])]));
  var med=['🥇','🥈','🥉'],rk=0,fins=r.rows.filter(function(x){return x.finished}).length,allfin=r.rows.length>0&&fins===r.rows.length,mineFin=r.rows.some(function(x){return x.me&&x.finished}),myRow=null;r.rows.forEach(function(x){if(x.me)myRow=x});
  r.rows.forEach(function(x){var pos=x.finished&&mineFin?rk++:-1,bonus=(allfin&&fins>=2&&pos>=0&&pos<3)?(3-pos):0,pts=x.finished?x.score+bonus:0;w.appendChild(h('div',{class:'atl-card atl-gi atl-gm'+(x.me?' me':'')},[h('span',{class:'atl-gr'},[pos>=0?(pos<3?med[pos]:String(pos+1)):'·']),gAv('',x.name,36),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[x.name]),h('div',{class:'atl-gs'},[x.finished?(!mineFin?'خلّص':'الوقت '+gFmtT(x.time_ms)+(allfin?' · +'+pts+' نقطة أطلس':'')):'لسه بيحل ('+x.idx+' / '+c.n+')'])]),h('div',{class:'atl-gp'},[x.finished&&mineFin?x.score+' / '+c.n:'—'])]))});
  if(!r.rows.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه محدش بدأ.']));
  w.appendChild(h('div',{class:'atl-gs',style:'text-align:center;margin-top:6px'},['النقاط بتتضاف لنقاط أطلس: 1 لكل إجابة صح، وبونص 3 و2 و1 لأول تلاتة لما الكل يخلص (أو بعد 24 ساعة).']));
  var acts=h('div',{class:'atl-nav gx-wrapnav'});
  if(mineFin)acts.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){go('grev:'+cid)}},['مراجعة الأخطاء']));
  acts.appendChild(h('button',{type:'button',class:'atl-btn p',onclick:function(){gcall('atlas_g_ch_rematch',{p_cid:+cid}).then(function(x){if(x.status==='ok'){gClear();bdToast('اتبدأ تحدي جديد بنفس الأسئلة');go('g:'+c.group_id)}else bdToast(gErr(x))},function(){bdToast(gErr({status:'net'}))})}},['مرة تانية']));
  acts.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){gClear();render()}},['تحديث']));
  if(cf&&cf.status==='ok'&&cf.role==='owner')acts.appendChild(h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تمسح التحدي ده؟',function(){gcall('atlas_g_ch_delete',{p_cid:+cid}).then(function(x){gClear();if(x.status==='ok'){bdToast('اتمسح التحدي');go('g:'+x.id)}else bdToast(gErr(x))})})}},['مسح التحدي']));
  w.appendChild(acts)}
 return gShell('نتائج التحدي',null,back,w)}
/* v21: live rooms (polling with a version number; the server decides turns and checks answers) */
var GL=null;
function gLiveReset(rid){if(GL&&GL.pt)clearTimeout(GL.pt);if(GL&&GL.tk)clearInterval(GL.tk);GL={room:rid,v:null,d:null,at:0,pt:0,tk:0,lock:false,err:''}}
function gLiveTick(rid,now){var g=GL;if(!g||g.room!==rid)return;if(g.pt){clearTimeout(g.pt);g.pt=0}
 function next(ms){if(GL!==g||U.st().view!=='glive:'+rid)return;g.pt=setTimeout(function(){g.pt=0;gLiveTick(rid)},ms)}
 if(document.hidden&&!now){next(3000);return}
 gcall('atlas_g_live_get',{p_room:rid,p_v:g.v}).then(function(r){return r},function(){return {status:'net'}}).then(function(r){if(GL!==g)return;
  if(r.status==='ok'&&r.same){next(g.d&&g.d.room.state==='playing'?1000:2000);return}
  if(r.status==='ok'){g.v=r.v;g.d=r;g.at=Date.now();g.err='';var ae=document.activeElement;if(!(ae&&/INPUT|TEXTAREA/.test(ae.tagName)))render();
   if(r.room.state==='done'||r.room.state==='cancelled'){gClear();return}next(r.room.state==='playing'?1000:2000)}
  else{g.err=gErr(r);if(r.status==='net')next(3000);else{g.d=null;render()}}})}
function gliveView(v){var rid=+v.slice(6),w=gWrap(),d,room,me;
 if(!GL||GL.room!==rid){gLiveReset(rid);gLiveTick(rid,true)}
 d=GL.d;var back=function(){if(d&&d.room)go('g:'+d.room.group_id);else go('groups')};
 if(!d){w.appendChild(GL.err?h('div',{class:'atl-note bad'},[GL.err]):gLoading());return gShell('تحدي لايف',null,back,w)}
 room=d.room;me=d.me;var el=function(){return Date.now()-GL.at};
 function plist(showAll){var box=h('div');d.players.forEach(function(p,i){var pl=room.state==='playing',lbl=p.state==='accepted'?(room.state==='lobby'?'✅ موافق':pl?'بيلعب':p.correct+' صح'):p.state==='dropped'?'خرج':'مستني الرد';
  box.appendChild(h('div',{class:'atl-card gx-gi gx-gm'+(p.key===me.key?' me':'')},[h('span',{class:'gx-gr'},[room.state==='lobby'?'·':String(i+1)]),gAv('',p.name,34),h('div',{class:'gx-gt'},[h('div',{class:'gx-gn'},[p.name+(cur&&cur.key===p.key&&room.state==='playing'?' 🎯':'')]),h('div',{class:'gx-gs'},[lbl+(room.state==='done'?' · '+gFmtT(p.time_ms):'')])]),h('div',{class:'gx-gp'},[(room.state==='lobby'||pl)?'':String(p.correct)])]))});return box}
 var cur=d.cur;
 if(room.state==='cancelled'){w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['التحدي اتلغى.']));w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:10px',onclick:back},['رجوع للمجموعة']));return gShell('تحدي لايف',gSubName(room.subject),back,w)}
 if(room.state==='lobby'){
  w.appendChild(h('div',{class:'atl-card',style:'text-align:center;margin-bottom:10px'},[h('div',{class:'gx-gn big'},['⚡ '+room.by+' بدأ تحدي لايف']),h('div',{class:'gx-gs'},[gSubName(room.subject)+' · '+room.per+' أسئلة لكل لاعب · 30 ثانية للسؤال']),h('div',{class:'gx-code gx-lbt',dir:'ltr'},[String(Math.max(0,Math.ceil((room.lobby_ms-el())/1000)))]),h('div',{class:'gx-gs'},['بيبدأ لما الكل يرد، أو بعد العد التنازلي مع اللي وافقوا (لاعبين اتنين على الأقل)'])]));
  var acts=h('div',{class:'atl-nav'});
  if(me.state!=='accepted')acts.appendChild(h('button',{type:'button',class:'atl-btn p',onclick:function(){gcall('atlas_g_room_respond',{p_room:room.id,p_accept:true}).then(function(r){if(r.status!=='ok')bdToast(gErr(r));GL.v=null;gLiveTick(room.id,true)})}},['قبول']));
  if(me.state==='invited'||(me.state==='accepted'&&!room.mine_creator))acts.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){gcall('atlas_g_room_respond',{p_room:room.id,p_accept:false}).then(function(){GL.v=null;gLiveTick(room.id,true)})}},['رفض']));
  w.appendChild(acts);
  if(room.mine_creator){var ac=d.players.filter(function(p){return p.state==='accepted'}).length;w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn p',disabled:ac<2?'':false,onclick:function(){gcall('atlas_g_room_start',{p_room:room.id}).then(function(r){if(r.status!=='ok')bdToast(gErr(r));GL.v=null;gLiveTick(room.id,true)})}},['ابدأ دلوقتي']),h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){gcall('atlas_g_room_cancel',{p_room:room.id}).then(function(){GL.v=null;gLiveTick(room.id,true)})}},['إلغاء'])]))}
  w.appendChild(h('h3',{class:'gx-gh'},['اللاعبين']));w.appendChild(plist())}
 else if(room.state==='playing'&&cur){var x=gQItem(cur.q),it=x&&x.it,mine=me.my_turn,last=d.last,mine0=cur.key===me.key;
  w.appendChild(h('div',{class:'atl3-qh'},[h('div',{class:'atl3-qhr'},[h('span',{},[mine?'🎯 دورك':'دور '+cur.name]),h('span',{},[(room.turn+1)+' / '+room.n]),h('span',{class:'gx-gtm'},[room.answered?'':'30'])]),h('div',{class:'atl-bar gx-gtbar'},[h('i',{style:'width:'+(room.answered?0:100)+'%'})])]));
  if(me.state==='dropped')w.appendChild(h('div',{class:'atl-note warn'},['اتشال دورك لأنك ماردّتش مرتين. تقدر تفضل تتفرج.']));
  if(!it)w.appendChild(h('div',{class:'atl-note warn'},['السؤال ده مش متاح عندك. هيتعدّي.']));
  else{var set=x.set;if(set.images&&typeof preAround==='function')preAround(set,it.n);
   var card=h('div',{class:'atl-q'},[(set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',alt:'Image for question'}):null,h('p',{class:'atl-qt'},[it.q])]);
   it.o.forEach(function(o,i){var l=L[i],cls='atl-o';if(room.answered&&last&&mine0&&l===last.choice)cls+=' pk';if(room.answered&&last&&last.right){if(l===last.right)cls+=' ok';else if(l===last.choice)cls+=' bad'}
    card.appendChild(h('button',{type:'button',class:cls,disabled:(mine&&!room.answered)?false:'',onclick:function(){if(!mine||room.answered||GL.lock)return;GL.lock=true;gcall('atlas_g_room_answer',{p_room:room.id,p_idx:room.turn,p_choice:l}).then(function(r){GL.lock=false;if(r.status!=='ok'&&r.status!=='sync')bdToast(gErr(r));GL.v=null;gLiveTick(room.id,true)},function(){GL.lock=false;bdToast(gErr({status:'net'}))})}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
   if(room.answered)card.appendChild(h('div',{class:'atl-note',style:'text-align:center'},[last&&last.right?(last.choice?(last.ok?'✅ إجابة صح':'❌ غلط. الصح: '+last.right):'⏱ الوقت خلص. الصح: '+last.right):'تم تسجيل الإجابة']));
   var mn=(d.players.filter(function(p){return p.key===me.key})[0]||{}).name||me.key,wm=h('div',{class:'gx-wm','aria-hidden':'true'},[]);for(var wi=0;wi<14;wi++)wm.appendChild(h('span',{},[mn+' · ATLAS']));card.style.position='relative';card.style.overflow='hidden';card.appendChild(wm);gWmOn();
   w.appendChild(card)}
  w.appendChild(h('h3',{class:'gx-gh'},['اللاعبين']));w.appendChild(h('div',{class:'gx-gs',style:'text-align:center;margin-bottom:6px'},[(room.turn+(room.answered?1:0))+' من '+room.n+' جاوبوا']));w.appendChild(plist());
  if(me.state==='accepted')w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تخرج من التحدي؟ دورك هيتعدّي.',function(){gcall('atlas_g_room_leave',{p_room:room.id}).then(function(){GL.v=null;gLiveTick(room.id,true)})})}},['اطلع من التحدي'])]));
  if(GL.tk)clearInterval(GL.tk);var g=GL;g.tk=setInterval(function(){if(GL!==g||U.st().view!=='glive:'+rid){clearInterval(g.tk);return}
   var left=Math.max(0,room.turn_ms-el()),tm=app.querySelector('.gx-gtm'),bar=app.querySelector('.gx-gtbar i');
   if(!room.answered){if(tm)tm.textContent=String(Math.ceil(left/1000));if(bar)bar.style.width=Math.round(left*100/30000)+'%';if(left<=0&&mine&&!g.lock){g.lock=true;gcall('atlas_g_room_answer',{p_room:room.id,p_idx:room.turn,p_choice:null}).then(function(){g.lock=false;g.v=null;gLiveTick(room.id,true)},function(){g.lock=false})}}},250)}
 else if(room.state==='done'){var med=['🥇','🥈','🥉'];w.appendChild(h('div',{class:'atl-note ok',style:'text-align:center;margin-bottom:10px'},['خلص التحدي']));
  d.players.forEach(function(p,i){w.appendChild(h('div',{class:'atl-card gx-gi gx-gm'+(p.key===me.key?' me':'')},[h('span',{class:'gx-gr'},[i<3?med[i]:String(i+1)]),gAv('',p.name,34),h('div',{class:'gx-gt'},[h('div',{class:'gx-gn'},[p.name]),h('div',{class:'gx-gs'},['الوقت '+gFmtT(p.time_ms)])]),h('div',{class:'gx-gp'},[p.correct+' صح'])]))});
  w.appendChild(h('div',{class:'gx-gs',style:'text-align:center;margin-top:6px'},['النقاط في ترتيب المجموعة: 1 لكل إجابة صح، وبونص 3 و2 و1 لأول تلاتة.']));
  w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:10px',onclick:back},['رجوع للمجموعة']));w.appendChild(h('button',{type:'button',class:'atl-btn',style:'width:100%;margin-top:8px',onclick:function(){gcall('atlas_g_room_create',{p_id:room.group_id,p_subject:room.subject,p_per:room.per}).then(function(x){if(x.status==='ok'){gClear();go('glive:'+x.id)}else bdToast(gErr(x))},function(){bdToast(gErr({status:'net'}))})}},['إعادة التحدي']))}
 if(room.state==='lobby'){if(GL.tk)clearInterval(GL.tk);var g2=GL;g2.tk=setInterval(function(){if(GL!==g2||U.st().view!=='glive:'+rid){clearInterval(g2.tk);return}var t=app.querySelector('.gx-lbt');if(t)t.textContent=String(Math.max(0,Math.ceil((room.lobby_ms-el())/1000)))},500)}
 return gShell('تحدي لايف',gSubName(room.subject),back,w)}

/* ===== v22: bell, cups, review, smoother polling ===== */
var GLASTV='',GPT=0,CM=null,CN={name:'',fmt:'ko',sub:'all',per:10,ng:2,qual:2},GSET={};
function gForce(key){var k=U.cur()+'|'+key;if(GS.c[k])GS.c[k].at=0}
function gBellN(){var c=GS.c[U.cur()+'|bell'];return c&&c.r&&c.r.status==='ok'?c.r.items.length:0}
function gBellBtn(){var n=gBellN();return h('button',{type:'button',class:'gx-bell','aria-label':'الإشعارات',onclick:function(){go('gbell')}},['🔔',n?h('span',{class:'gx-bn'},[String(n>9?'9+':n)]):null])}
  /* v25: team vs team (async). Server: atlas_tvt_* functions. Admin-only like the rest of Groups. */
  var TVN=null,TP=null;
  function tvErr(r){var s=r&&r.status;return s==='not_found'?'مفيش مجموعة بالكود ده':s==='self'?'ده كود مجموعتك':s==='busy'?'مجموعتك أو المجموعة التانية في تحدي فريق شغال':s==='gone'?'الطلب ده خلص أو اتلغى':s==='notyet'?'التحدي لسه ماتقبلش':s==='closed'?'التحدي خلص':gErr(r)}
  function tvPick(sel,again){var wrap=h('div',{class:'gx-pick'});
   function lb(id,t){var on=!!sel[id];return h('button',{type:'button',class:'atl-chip gx-lec',"aria-pressed":String(on),onclick:function(){if(on)delete sel[id];else sel[id]=true;again()}},[(on?'✓ ':'')+t])}
   function row(title,items){if(!items.length)return;wrap.appendChild(h('div',{class:'gx-subj'},[h('div',{class:'gx-sh'},[h('b',{},[title])]),h('div',{class:'atl-chips'},items.map(function(x){return lb(x[0],x[1])}))]))}
   GITLEC.forEach(function(g){var it=[];for(var n=1;n<=g[2];n++)if(gLecOk(gLecId(g[0],n)))it.push([gLecId(g[0],n),'محاضرة '+n]);row(g[1],it)});
   V3G.forEach(function(g){row('Vertical 3 Mid · '+g[0],g[1].filter(function(x){return gLecOk(x[0])}))});
   row('محاضرات تانية',gOtherLecs());
   if(!wrap.firstChild)wrap.appendChild(h('div',{class:'atl-note warn'},['مفيش محاضرات متاحة دلوقتي.']));
   return wrap}
  function tvSection(w,id,own,mng,v){
   var tl=gData(v,'tvl','atlas_tvt_list',{},4000),cd=mng?gData(v,'tvc'+id,'atlas_tvt_code',{p_gid:+id,p_regen:false},6000):null;
   w.appendChild(h('div',{class:'gx-hrow'},[h('h3',{class:'atl-gh'},['تحدي فريق']),mng?h('button',{type:'button',class:'atl-gb',onclick:function(){TVN={gid:+id,code:'',sel:{},n:10};go('tvn:'+id)}},['＋ تحدي مجموعة']):null]));
   if(cd&&cd.status==='ok'){var cc=cd.code;w.appendChild(h('div',{class:'atl-card gx-tvc',style:'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:14px'},[h('div',{class:'atl-gt',style:'flex:1 1 100%'},[h('div',{class:'atl-gs'},['كود تحدي مجموعتك (شاركه مع مجموعة عايزة تتحداكم)']),h('div',{class:'atl-code',dir:'ltr'},[cc])]),h('button',{type:'button',class:'atl-gb',onclick:function(){try{navigator.clipboard.writeText(cc).then(function(){bdToast('اتنسخ الكود')},function(){bdToast(cc)})}catch(e){bdToast(cc)}}},['نسخ']),own?h('button',{type:'button',class:'atl-gb',onclick:function(){askYes('تغيّر كود التحدي؟ الكود القديم هيبطل يشتغل.',function(){gcall('atlas_tvt_code',{p_gid:+id,p_regen:true}).then(function(x){gClear();if(x.status!=='ok')bdToast(gErr(x));else bdToast('الكود الجديد: '+x.code);render()},function(){bdToast(gErr({status:'net'}))})})}},['كود جديد']):null]))}
   if(!tl)w.appendChild(gLoading());
   else if(tl.status==='ok'){var mine=tl.items.filter(function(t){return t.ga===+id||t.gb===+id});
    if(!mine.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه مفيش تحديات فريق.']));
    mine.forEach(function(t){var ST={pending:'بانتظار الرد',active:'شغال',done:'انتهى'},opp=t.ga===+id?t.gb_name:t.ga_name,inc=t.status==='pending'&&t.gb===+id&&t.mgr_b,tx=t.status==='active'?(t.finished?'خلّصت':t.started?'كمّل':'لسه ماتحلش'):t.status==='done'?(t.winner?(t.winner===+id?'مجموعتكم كسبت':'الخصم كسب'):'تعادل'):(t.ga===+id?'مستني '+opp:'طلب من '+opp);
     var kids=[h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[t.ga_name+' ضد '+t.gb_name]),h('div',{class:'atl-gs'},[gSubName(t.subject)+' · '+t.n+' سؤال · '+tx])])];
     if(inc){kids.push(h('button',{type:'button',class:'atl-gb ok',onclick:function(){gcall('atlas_tvt_respond',{p_id:t.id,p_accept:true}).then(function(x){gClear();if(x.status!=='ok')bdToast(tvErr(x));else bdToast('اتقبل التحدي');render()},function(){bdToast(gErr({status:'net'}))})}},['قبول']));kids.push(h('button',{type:'button',class:'atl-gb',onclick:function(){gcall('atlas_tvt_respond',{p_id:t.id,p_accept:false}).then(function(x){gClear();if(x.status!=='ok')bdToast(tvErr(x));else bdToast('اترفض');render()},function(){bdToast(gErr({status:'net'}))})}},['رفض']))}
     else{if(t.status==='active'&&!t.finished)kids.push(h('button',{type:'button',class:'atl-gb ok',onclick:function(){TP=null;go('tvp:'+t.id)}},[t.started?'كمّل':'ابدأ']));
      if(t.status==='pending'&&t.ga===+id&&t.mgr_a)kids.push(h('button',{type:'button',class:'atl-gb',onclick:function(){gcall('atlas_tvt_cancel',{p_id:t.id}).then(function(x){gClear();if(x.status!=='ok')bdToast(tvErr(x));else bdToast('اتلغى الطلب');render()},function(){bdToast(gErr({status:'net'}))})}},['إلغاء']));
      kids.push(h('button',{type:'button',class:'atl-gb',onclick:function(){go('tvm:'+t.id)}},['النتائج']))}
     w.appendChild(h('div',{class:'atl-card atl-gc2'},kids))})}}
  function tvnView(v){var id=+v.slice(4),w=gWrap(),back=function(){go('g:'+id)};if(!TVN||TVN.gid!==id)TVN={gid:id,code:'',sel:{},n:10};
   w.appendChild(h('div',{class:'atl-card',style:'display:block;padding:14px;margin:10px 0'},[h('div',{style:'font-weight:700;font-size:15px;margin-bottom:4px'},['كود المجموعة اللي هتتحداها']),h('div',{class:'atl-gs'},['اطلب منهم "كود تحدي المجموعة" من صفحة مجموعتهم.']),h('input',{type:'text',class:'atl-in',dir:'ltr',maxlength:'12',autocomplete:'off',autocapitalize:'characters',placeholder:'XXXXXX',style:'width:100%;margin-top:8px;text-transform:uppercase;letter-spacing:3px;text-align:center',value:TVN.code,oninput:function(e){TVN.code=e.target.value}})]));
   w.appendChild(h('div',{class:'atl-card',style:'display:block;padding:14px;margin:10px 0'},[h('div',{style:'font-weight:700;font-size:15px;margin-bottom:6px'},['اختار المحاضرات']),tvPick(TVN.sel,render)]));
   var nc=h('div',{class:'atl-chips'});[5,10,15,20].forEach(function(n){nc.appendChild(h('button',{type:'button',class:'atl-chip','aria-pressed':String(TVN.n===n),onclick:function(){TVN.n=n;render()}},[(TVN.n===n?'✓ ':'')+n]))});
   w.appendChild(h('div',{class:'atl-card',style:'display:block;padding:14px;margin:10px 0'},[h('div',{style:'font-weight:700;font-size:15px;margin-bottom:6px'},['عدد الأسئلة']),nc]));
   w.appendChild(h('div',{class:'atl-note warn'},['كل عضو بيلعب لوحده خلال 24 ساعة بعد ما الخصم يقبل. مجموع نقاط الأعضاء اللي لعبوا هو اللي بيحدد الفايز. الفايز: +30 لكل عضو لعب، و+20 لأعلى سكور.']));
   var ids=Object.keys(TVN.sel).filter(function(k){return TVN.sel[k]});
   w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin:12px 0',disabled:(ids.length&&TVN.code.trim().length>=4&&!TVN.busy)?null:'disabled',onclick:function(){if(TVN.busy)return;TVN.busy=true;render();gcall('atlas_tvt_create',{p_gid:id,p_code:TVN.code,p_subject:ids.join(','),p_n:TVN.n}).then(function(r){TVN.busy=false;if(r.status==='ok'){gClear();bdToast('اتبعت الطلب لمجموعة '+(r.opponent||''));TVN=null;go('g:'+id)}else{bdToast(tvErr(r));render()}},function(){TVN.busy=false;bdToast(gErr({status:'net'}));render()})}},['ابعت التحدي'+(ids.length?' ('+ids.length+' محاضرة)':'')]));
   return gShell('تحدي فريق','اتحدى مجموعة تانية بالكود',back,w)}
  function tvTeam(t,win){var avg=t.played?(t.total/t.played).toFixed(1):'0';
   return h('div',{class:'atl-card gx-tvt'+(win?' win':''),style:'display:block;padding:14px;margin:10px 0'},[h('div',{class:'gx-sh'},[h('b',{},[t.name]),win?h('span',{class:'atl-gb ok'},['كسبت']):null]),
    h('div',{class:'gx-tvn'},[String(t.total)]),h('div',{class:'atl-gs'},['مجموع النقاط · لعب '+t.played+' من '+t.members+' · متوسط '+avg]),
    h('div',{class:'gx-tvr'},t.rows.length?t.rows.map(function(x){return h('div',{class:'atl-gs'},[(x.me?'أنت · ':'')+x.name+' · '+(x.finished?(x.score+' · '+gFmtT(x.time_ms)):'بيحل ('+x.idx+')')])}):[h('div',{class:'atl-gs'},['لسه محدش لعب'])])])}
  function tvmView(v){var id=+v.slice(4),w=gWrap(),back=function(){goBack('groups')},r=gData(v,'tvb'+id,'atlas_tvt_board',{p_id:id},3000),tl=gData(v,'tvl','atlas_tvt_list',{},4000),it=tl&&tl.status==='ok'?tl.items.filter(function(t){return t.id===id})[0]:null;gPollStart();
   if(!r)w.appendChild(gLoading());else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[tvErr(r)]));
   else{var m=r.match,ST={pending:'بانتظار قبول الخصم',active:'شغال',done:'انتهى',declined:'اترفض',cancelled:'اتلغى'};
    w.appendChild(h('div',{class:'atl-note'},[gSubName(m.subject)+' · '+m.n+' سؤال · '+(ST[m.state]||m.state)]));
    if(m.state==='done')w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},[m.winner?('الفايز: '+(m.winner===r.a.gid?r.a.name:r.b.name)+' (+30 لكل عضو لعب، +20 لأعلى سكور)'):'تعادل']));
    w.appendChild(tvTeam(r.a,m.winner===r.a.gid));w.appendChild(tvTeam(r.b,m.winner===r.b.gid));
    var mineFin=[].concat(r.a.rows,r.b.rows).some(function(x){return x.me&&x.finished});
    if(m.state==='active'&&!mineFin)w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin:12px 0',onclick:function(){TP=null;go('tvp:'+id)}},['ابدأ']));
    else if(m.state==='active')w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['خلصت. النتيجة بتتحسب لما الكل يخلص أو بعد 24 ساعة.']));
    if(m.state==='pending'&&it&&it.mgr_b)w.appendChild(h('div',{class:'atl-gs',style:'text-align:center'},['اقبل أو ارفض من صفحة مجموعتك.']))}
   return gShell('تحدي فريق',null,back,w)}
  function tvpView(v){var id=+v.slice(4),w=gWrap(),back=function(){go('tvm:'+id)};
   if(!TP||TP.id!==id)TP={id:id,intro:true};
   if(TP.err){w.appendChild(h('div',{class:'atl-note bad'},[TP.err]));return gShell('تحدي فريق',null,back,w)}
   if(TP.intro){w.appendChild(h('div',{class:'atl-card gx-intro',style:'text-align:center'},[h('p',{class:'atl-qt'},['جاهز؟']),h('div',{class:'atl-gs'},['30 ثانية لكل سؤال. مفيش رجوع للسؤال اللي فات. لو قفلت الصفحة الوقت بيكمّل.']),h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:12px',onclick:function(){TP.intro=false;TP.loading=true;render();gcall('atlas_tvt_start',{p_id:id}).then(function(r){TP.loading=false;if(r.status==='ok'){TP.qids=r.qids;TP.n=r.n;TP.secs=r.secs;TP.idx=r.idx;TP.score=r.score;TP.dl=Date.now()+r.remaining_ms;TP.sel=null;TP.fb=null;TP.lock=false}else if(r.status==='done'){TP=null;gClear();go('tvm:'+id);return}else TP.err=tvErr(r);render()},function(){TP.loading=false;TP.err=gErr({status:'net'});render()})}},['ابدأ'])]));return gShell('تحدي فريق',null,back,w)}
   if(TP.loading||!TP.qids){w.appendChild(gLoading());return gShell('تحدي فريق',null,back,w)}
   var q=TP.qids[TP.idx],x=gQItem(q),it=x&&x.it;
   w.appendChild(h('div',{class:'atl3-qh'},[h('div',{class:'atl3-qhr'},[h('span',{},['سؤال '+(TP.idx+1)+' من '+TP.n]),h('span',{class:'atl-gdots'},[TP.n+' أسئلة']),h('span',{class:'atl-gtm'},['30'])]),h('div',{class:'atl-bar atl-gtbar'},[h('i',{style:'width:100%'})])]));
   if(!it){w.appendChild(h('div',{class:'atl-note warn'},['السؤال ده مش متاح. هيتعدّي.']));setTimeout(function(){if(TP&&TP.id===id&&!TP.lock)tvAnswer(null)},600)}
   else{var set=x.set;if(set.images&&typeof preAround==='function')preAround(set,it.n);
    var card=h('div',{class:'atl-q'},[(set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',alt:'Image for question'}):null,h('p',{class:'atl-qt'},[it.q])]);
    it.o.forEach(function(o,i){var l=L[i],cls='atl-o';if(TP.sel===l)cls+=' pk';card.appendChild(h('button',{type:'button',class:cls,onclick:function(){if(TP.lock)return;TP.sel=l;tvAnswer(l)}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
    gWmCard(card);w.appendChild(card)}
   if(!TP.fb)tvTick(id);
   return gShell('تحدي فريق',null,back,w)}
  function tvTick(id){if(TP&&TP.tk)clearInterval(TP.tk);var t=setInterval(function(){if(!TP||TP.id!==id||U.st().view!=='tvp:'+id||TP.fb){clearInterval(t);return}
    var left=Math.max(0,TP.dl-Date.now()),tm=app.querySelector('.atl-gtm'),bar=app.querySelector('.atl-gtbar i');if(tm)tm.textContent=String(Math.ceil(left/1000));if(bar)bar.style.width=Math.round(left*100/(TP.secs*1000))+'%';
    if(left<=0&&!TP.lock){clearInterval(t);tvAnswer(null)}},200);TP.tk=t}
  function tvAnswer(l){var id=TP.id,idx=TP.idx;if(TP.lock)return;TP.lock=true;
   gcall('atlas_tvt_answer',{p_id:id,p_idx:idx,p_choice:l}).then(function(r){if(!TP||TP.id!==id)return;
    if(r.status==='ok'){TP.fb={};render();setTimeout(function(){if(!TP||TP.id!==id)return;if(r.done){TP=null;gClear();go('tvm:'+id)}else{TP.idx=r.idx;TP.dl=Date.now()+TP.secs*1000;TP.sel=null;TP.fb=null;TP.lock=false;render()}},450)}
    else if(r.status==='sync'){TP.idx=r.idx;TP.dl=Date.now()+r.remaining_ms;TP.sel=null;TP.fb=null;TP.lock=false;render()}
    else if(r.status==='done'||r.status==='closed'){TP=null;gClear();go('tvm:'+id)}
    else{TP.lock=false;TP.sel=null;bdToast(tvErr(r));render()}},function(){if(TP){TP.lock=false;TP.sel=null}bdToast(gErr({status:'net'}));if(TP)setTimeout(function(){if(TP&&TP.id===id&&!TP.lock&&!TP.fb)render()},1500)})}
/* live watermark + blur on focus loss (deterrent only; cannot stop OS screenshots) */
var GWM=0;function gWmOn(){if(GWM)return;GWM=1;var st=document.createElement('style');st.textContent='.gx-wm{position:absolute;inset:-40px;display:flex;flex-wrap:wrap;align-content:space-around;justify-content:space-around;transform:rotate(-24deg);pointer-events:none;opacity:.13;font-weight:800;font-size:15px;color:#1b2a5a;user-select:none;z-index:2}.gx-wm span{padding:10px 18px;white-space:nowrap}.gx-blur .atl-q .atl-qt,.gx-blur .atl-q .atl-o,.gx-blur .atl-q .atl-qi{filter:blur(14px)}';document.head.appendChild(st);
 var f=function(){var on=(document.hidden||!document.hasFocus())&&/^(glive|gplay|tvp):/.test(U.st().view||'');var a=document.getElementById('app')||app;if(a&&a.classList)a.classList.toggle('gx-blur',!!on)};['blur','focus','pagehide'].forEach(function(e){window.addEventListener(e,f)});document.addEventListener('visibilitychange',f)}
function gWmCard(card){var a=gAuth(),mn=(a&&a.p_name)||'ATLAS',wm=h('div',{class:'gx-wm','aria-hidden':'true'},[]);for(var wi=0;wi<14;wi++)wm.appendChild(h('span',{},[mn+' · ATLAS']));card.style.position='relative';card.style.overflow='hidden';card.appendChild(wm);gWmOn()}
var GCH=0,GLC=0,GIDLE=0,GTK=0,GPD=0;
function gPollStart(){if(GPT)return;if(!GPD){GPD=1;document.addEventListener('pointerdown',function(){GIDLE=0},true)}GPT=setInterval(function(){var v=U.st().view||'';if(!/^(groups|g:|gbell|cup:|cupm:|tvm:)/.test(v)){clearInterval(GPT);GPT=0;return}if(document.hidden)return;if(CM&&CM.on&&CM.qids&&!CM.done)return;
 GTK++;if(GCH!==GLC){GLC=GCH;GIDLE=0}else GIDLE++;if(GTK%(GIDLE<4?1:GIDLE<12?2:4))return;
 if(v==='gbell'||GTK%3===0){gForce('bell');gData(v,'bell','atlas_g_bell',{},1)}
 if(v==='groups'){gForce('list');gData(v,'list','atlas_g_list_np',{},1)}
 else if(v.indexOf('g:')===0){var id=v.slice(2);gForce('g'+id);gData(v,'g'+id,'atlas_g_get_np',{p_id:+id},1);gForce('cups'+id);gData(v,'cups'+id,'atlas_c_list',{p_gid:+id},1);gForce('tvl');gData(v,'tvl','atlas_tvt_list',{},1)}
 else if(v.indexOf('tvm:')===0){var tm=v.slice(4);gForce('tvb'+tm);gData(v,'tvb'+tm,'atlas_tvt_board',{p_id:+tm},1)}
 else if(v.indexOf('cup:')===0){var c=v.slice(4);gForce('cup'+c);gData(v,'cup'+c,'atlas_c_get',{p_cid:+c,p_v:null},1)}
 else if(v.indexOf('cupm:')===0){var c2=v.split(':')[1];gForce('cup'+c2);gData(v,'cup'+c2,'atlas_c_get',{p_cid:+c2,p_v:null},1)}},8000)}
function gSettle(id){var t=GSET[id]||0;if(Date.now()-t<60000)return;GSET[id]=Date.now();gcall('atlas_g_settle',{p_id:+id}).then(function(){},function(){})}
function gbellView(){var w=gWrap(),r=gData('gbell','bell','atlas_g_bell',{},4000);gPollStart();
 if(!r)w.appendChild(gLoading());else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));
 else if(!r.items.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['مفيش إشعارات جديدة.']));
 else r.items.forEach(function(x){var ic='🔔',tx='',go_=null;
  if(x.k==='inv'){ic='📨';tx='دعوة لمجموعة «'+x.t+'»'+(x.by?' من '+x.by:'');go_=function(){go('groups')}}
  else if(x.k==='live'){ic='⚡';tx=x.by+' بدأ تحدي لايف في «'+x.t+'»';go_=function(){go('glive:'+x.room)}}
  else if(x.k==='req'){ic='🙋';tx=x.by+' عايز ينضم لمجموعة «'+x.t+'»';go_=function(){go('g:'+x.gid)}}
  else if(x.k==='ch'){ic='⚔️';tx='تحدي جديد في «'+x.t+'» من '+x.by;go_=function(){go('g:'+x.gid)}}
  else if(x.k==='cup'){ic='🏆';tx='عندك ماتش في «'+x.t+'»'+(x.by?' ضد '+x.by:'');go_=function(){go('cupm:'+x.cup+':'+x.mid)}}
  w.appendChild(h('button',{type:'button',class:'atl-card atl-gi atl-gl',onclick:go_},[h('span',{class:'gx-bi'},[ic]),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[tx])]),h('span',{class:'atl-gc'},['‹'])]))});
 return gShell('الإشعارات',null,function(){go('groups')},w)}
/* ---- challenge review ---- */
function grevView(v){var cid=v.slice(5),w=gWrap(),r=gData(v,'rv'+cid,'atlas_g_ch_review',{p_cid:+cid},60000),back=function(){go('gboard:'+cid)};
 if(!r)w.appendChild(gLoading());
 else if(r.status==='notdone')w.appendChild(h('div',{class:'atl-note warn'},['خلّص التحدي الأول وبعدها راجع أخطاءك.']));
 else if(r.status==='open')w.appendChild(h('div',{class:'atl-note warn'},['مراجعة الأخطاء بتفتح لما كل الأعضاء يخلصوا (أو بعد 24 ساعة).']));
 else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));
 else{var wrong=r.items.filter(function(i){return !i.ok});
  w.appendChild(h('div',{class:'atl-card',style:'text-align:center;margin-bottom:10px'},[h('div',{class:'atl-gn big'},[(r.items.length-wrong.length)+' / '+r.items.length]),h('div',{class:'atl-gs'},[wrong.length?wrong.length+' غلط. إجابتك بالأحمر والصح بالأخضر.':'كل إجاباتك صح.'])]));
  if(wrong.length)w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-bottom:12px',onclick:function(){var n=gAddMistakes(r.items);bdToast(n?'اتضافت '+n+' سؤال لصفحة أخطائي':'الأخطاء دي موجودة عندك بالفعل')}},['ضيف الأخطاء لصفحة أخطائي']));
  r.items.forEach(function(it,i){var x=gQItem(it.q),q=x&&x.it;if(!q)return;
   var card=h('div',{class:'atl-card gx-rv'},[h('div',{class:'atl-gs'},['سؤال '+(i+1)+(it.ok?' ✅':' ❌')]),h('p',{class:'atl-qt'},[q.q])]);
   q.o.forEach(function(o,k){var l=L[k],cls='atl-o';if(l===it.right)cls+=' ok';else if(l===it.c)cls+=' bad';card.appendChild(h('div',{class:cls},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
   if(!it.c)card.appendChild(h('div',{class:'atl-note warn'},['خلص الوقت']));w.appendChild(card)})}
 return gShell('مراجعة الأخطاء',null,back,w)}
function gAddMistakes(items){var by={},n=0;items.forEach(function(it){if(it.ok||!it.c||!it.q)return;(by[it.q[0]]=by[it.q[0]]||[]).push(it)});
 Object.keys(by).forEach(function(s){try{var cur=U.load(s)||{},m=Object.assign({},cur),ch=0;by[s].forEach(function(it){var k=it.q[1];if(cur[k]===undefined||cur[k]===it.right){m[k]=it.c;ch++}});if(ch){U.save(s,m);n+=ch}}catch(e){}});return n}
/* ---- cups ---- */
var CFMT={ko:'خروج مغلوب مباشر',gko:'دور مجموعات + خروج مغلوب'};
function cupNewView(v){var gid=v.slice(7),w=gWrap(),C=CN;
 var inp=h('input',{class:'atl-in',type:'text',maxlength:'40',placeholder:'اسم الكأس',value:C.name,autocomplete:'off','aria-label':'اسم الكأس'});inp.addEventListener('input',function(){C.name=inp.value});w.appendChild(inp);
 function chips(title,arr,get,set,lab){w.appendChild(h('h3',{class:'atl-gh'},[title]));var d=h('div',{class:'atl-chips'});arr.forEach(function(x){d.appendChild(h('button',{type:'button',class:'atl-chip','aria-pressed':String(get()===x),onclick:function(){C.name=inp.value;set(x);render()}},[lab?lab(x):String(x)]))});w.appendChild(d)}
 w.appendChild(h('h3',{class:'atl-gh'},['نظام الكأس']));var f=h('div',{class:'gx-two'});
 ['ko','gko'].forEach(function(k){f.appendChild(h('button',{type:'button',class:'atl-card gx-mode','aria-pressed':String(C.fmt===k),onclick:function(){C.name=inp.value;C.fmt=k;render()}},[h('span',{class:'gx-mi'},[k==='ko'?'🥊':'🏟️']),h('div',{class:'atl-gn'},[CFMT[k]]),h('div',{class:'atl-gs'},[k==='ko'?'شجرة مباشرة، اللي يخسر يطلع':'مجموعات الأول وبعدها الأوائل في شجرة'])]))});w.appendChild(f);
 if(C.fmt==='gko'){chips('عدد المجموعات',[2,3,4,6,8],function(){return C.ng},function(x){C.ng=x});chips('المتأهلين من كل مجموعة',[1,2,3,4],function(){return C.qual},function(x){C.qual=x})}
 chips('المحاضرة',gSubs().map(function(s){return s[0]}),function(){return C.sub},function(x){C.sub=x},gSubName);
 chips('عدد أسئلة الماتش',[5,10,15,20,25,30],function(){return C.per},function(x){C.per=x});
 w.appendChild(h('div',{class:'atl-note warn',style:'margin-top:10px'},['اللاعبين بينضموا من صفحة الكأس. كل ماتش بين لاعبين، نفس الأسئلة، 30 ثانية للسؤال، والأعلى درجة بعدها الأسرع يكسب. لو حد ماحلش خلال 24 ساعة بيخسر.']));
 var b=h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:12px',onclick:function(){C.name=inp.value;if(C.name.trim().length<2){bdToast('اكتب اسم للكأس');return}b.disabled=true;
  gcall('atlas_c_create',{p_gid:+gid,p_cname:C.name.trim(),p_fmt:C.fmt,p_subject:C.sub,p_per:C.per,p_ngroups:C.ng,p_qual:C.qual}).then(function(r){if(r.status==='ok'){gClear();CN.name='';go('cup:'+r.id)}else{b.disabled=false;bdToast(r.status==='limit'?'فيه 3 كؤوس شغالة بالفعل':gErr(r))}}).catch(function(){b.disabled=false;bdToast(gErr({status:'net'}))})}},['إنشاء الكأس']);w.appendChild(b);
 return gShell('كأس جديد',null,function(){go('g:'+gid)},w)}
function cMatchCard(m,cupId,me,qual){var mine=(m.a===me||m.b===me),open=m.state==='open',done=m.state==='done',myfin=(m.a===me&&m.af)||(m.b===me&&m.bf);
 function row(k,nm,sc,fin,idx){var win=done&&m.winner===k;return h('div',{class:'gx-mr'+(win?' w':'')+(done&&m.winner&&m.winner!==k?' l':'')},[h('span',{class:'gx-mn'},[nm||(m.state==='wait'?'—':'بداية مباشرة')]),h('span',{class:'gx-ms'},[done?(sc===null||sc===undefined?'—':String(sc)):(open&&k?(fin?'✓':idx+'/'+m.n):'')])])}
 var card=h('div',{class:'gx-m'+(open&&mine&&!myfin?' my':'')+(done?' d':'')},[row(m.a,m.an,m.as,m.af,m.ai||0),row(m.b,m.bn,m.bs,m.bf,m.bi||0)]);
 if(m.wo&&done)card.appendChild(h('div',{class:'gx-wo'},['انسحاب']));
 if(open&&mine){card.classList.add('click');card.onclick=function(){go('cupm:'+cupId+':'+m.id)}}
 return card}
function cupView(v){var id=v.slice(4),w=gWrap(),r=gData(v,'cup'+id,'atlas_c_get',{p_cid:+id,p_v:null},3000),gid=r&&r.cup?r.cup.group_id:null,back=function(){if(gid)go('g:'+gid);else go('groups')};gPollStart();
 if(!r)w.appendChild(gLoading());else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));
 else{var c=r.cup,me=c.me,ST={signup:'تسجيل',groups:'دور المجموعات',knockout:'خروج المغلوب',done:'انتهى'};
  w.appendChild(h('div',{class:'atl-card gx-ch'},[h('div',{class:'gx-cn'},['🏆 '+c.name]),h('div',{class:'atl-gs'},[CFMT[c.fmt]+' · '+gSubName(c.subject)+' · '+c.per+' سؤال للماتش']),h('span',{class:'gx-tag'},[ST[c.state]||c.state])]));
  var mym=r.matches.filter(function(m){return m.state==='open'&&(m.a===me||m.b===me)&&!((m.a===me&&m.af)||(m.b===me&&m.bf))});
  if(mym.length){w.appendChild(h('h3',{class:'atl-gh'},['عليك تلعب']));mym.forEach(function(m){var opp=m.a===me?m.bn:m.an;w.appendChild(h('button',{type:'button',class:'atl-card atl-gi atl-gl',onclick:function(){go('cupm:'+id+':'+m.id)}},[h('span',{class:'gx-bi'},['⚔️']),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},['ضد '+opp]),h('div',{class:'atl-gs'},[m.stage==='g'?'دور المجموعات':m.stage==='t'?'ماتش المركز التالت':'خروج المغلوب'])]),h('span',{class:'atl-gb ok'},['العب'])]))})}
  if(c.state==='done'){var p=r.podium;w.appendChild(h('div',{class:'atl-pod',style:'margin:12px 0'},[['second','🥈',12,'p2'],['first','🥇',20,'p1'],['third','🥉',8,'p3']].map(function(x){return h('div',{class:'atl-pc '+x[3]},[h('div',{class:'atl-pm'},[x[1]]),gAv('',p[x[0]]||'?',x[0]==='first'?54:44),h('div',{class:'atl-pn2'},[p[x[0]]||'—']),h('div',{class:'atl-pp'},['+'+x[2]+' نقطة أطلس'])])})))}
  if(c.state==='signup'){w.appendChild(h('h3',{class:'atl-gh'},['اللاعبين ('+r.players.length+')']));r.players.forEach(function(p){w.appendChild(h('div',{class:'atl-card atl-gi'+(p.key===me?' atl-gm me':'')},[gAv('',p.name,34),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[p.name])])]))});
   var act=h('div',{class:'atl-nav'});act.appendChild(h('button',{type:'button',class:c.joined?'atl-btn':'atl-btn p',onclick:function(){gcall('atlas_c_join',{p_cid:+id,p_in:!c.joined}).then(function(x){gForce('cup'+id);if(x.status!=='ok')bdToast(gErr(x));render()})}},[c.joined?'انسحب من الكأس':'انضم للكأس']));
   if(c.owner)act.appendChild(h('button',{type:'button',class:'atl-btn p',onclick:function(){askYes('تبدأ الكأس؟ مفيش انضمام بعد كده.',function(){gcall('atlas_c_start',{p_cid:+id}).then(function(x){gForce('cup'+id);gClear();if(x.status==='ok')bdToast('الكأس بدأ');else bdToast(x.status==='few'?(c.fmt==='gko'?'محتاج 4 لاعبين على الأقل بحيث كل مجموعة فيها 2':'محتاج لاعبين اتنين على الأقل'):x.status==='small'?'مفيش أسئلة كفاية في المحاضرة دي':gErr(x));render()})},'نعم، ابدأ')}},['ابدأ الكأس']));w.appendChild(act)}
  if(r.groups.length&&c.state!=='signup'){r.groups.forEach(function(g){w.appendChild(h('h3',{class:'atl-gh'},['المجموعة '+'ABCDEFGH'.charAt(g.grp-1)]));var t=h('div',{class:'atl-card gx-tbl'});t.appendChild(h('div',{class:'gx-tr hd'},[h('span',{class:'gx-tn'},['اللاعب']),h('span',{},['لعب']),h('span',{},['فاز']),h('span',{},['خسر']),h('span',{},['نقط'])]));
   g.rows.forEach(function(x,i){t.appendChild(h('div',{class:'gx-tr'+(i<c.qual?' q':'')+(x.key===me?' me':'')},[h('span',{class:'gx-tn'},[(i+1)+'. '+x.name]),h('span',{},[String(x.played)]),h('span',{},[String(x.won)]),h('span',{},[String(x.lost)]),h('span',{class:'gx-tp'},[String(x.pts)])]))});w.appendChild(t);
   var gm=r.matches.filter(function(m){return m.stage==='g'&&m.grp===g.grp});if(gm.length){var gl=h('div',{class:'gx-ml'});gm.forEach(function(m){gl.appendChild(cMatchCard(m,id,me,c.qual))});w.appendChild(gl)}});
   w.appendChild(h('div',{class:'atl-gs',style:'margin:6px 2px'},['الفوز بـ 3 نقاط. المتأهلين (أول '+c.qual+') ملونين بالدهبي.']))}
  var km=r.matches.filter(function(m){return m.stage==='k'});
  if(km.length){w.appendChild(h('h3',{class:'atl-gh'},['شجرة البطولة']));var R=0;km.forEach(function(m){if(m.rnd+1>R)R=m.rnd+1});var br=h('div',{class:'gx-br',dir:'ltr'});
   for(var rr=0;rr<R;rr++){(function(rr){var col=h('div',{class:'gx-bc'},[h('div',{class:'gx-bt'},[rr===R-1?'النهائي':rr===R-2&&R>=2?'نصف النهائي':rr===R-3?'ربع النهائي':'دور '+(rr+1)])]);var inner=h('div',{class:'gx-bm'});km.filter(function(m){return m.rnd===rr}).forEach(function(m){inner.appendChild(cMatchCard(m,id,me,c.qual))});col.appendChild(inner);br.appendChild(col)})(rr)}
   w.appendChild(br);var tm=r.matches.filter(function(m){return m.stage==='t'});if(tm.length){w.appendChild(h('h3',{class:'atl-gh'},['ماتش المركز التالت']));w.appendChild(cMatchCard(tm[0],id,me,c.qual))}}
  if(c.owner&&c.state!=='done')w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تمسح الكأس نهائيا؟',function(){gcall('atlas_c_delete',{p_cid:+id}).then(function(x){gClear();if(x.status==='ok'){bdToast('اتمسح الكأس');go('g:'+c.group_id)}else bdToast(gErr(x))})})}},['مسح الكأس'])]))}
 return gShell(r&&r.cup?r.cup.name:'الكأس',null,back,w)}
function cmFind(r,mid){for(var i=0;i<r.matches.length;i++)if(r.matches[i].id===mid)return r.matches[i];return null}
function cmStart(mid,cid){CM={mid:mid,cid:cid,loading:true,on:true};render();
 gcall('atlas_c_mstart',{p_mid:mid}).then(function(r){if(!CM||CM.mid!==mid)return;CM.loading=false;
  if(r.status==='ok'){CM.qids=r.qids;CM.n=r.n;CM.idx=r.idx;CM.score=r.score;CM.dl=Date.now()+r.remaining_ms;CM.sel=null;CM.fb=null;CM.lock=false;CM.done=false}
  else if(r.status==='done'||r.status==='closed'){CM=null;gForce('cup'+cid)}else{CM.err=gErr(r);CM.on=false}render()}).catch(function(){if(CM){CM.loading=false;CM.err=gErr({status:'net'});CM.on=false}render()})}
function cmTick(mid){if(CM&&CM.tk)clearInterval(CM.tk);var t=setInterval(function(){if(!CM||CM.mid!==mid||CM.fb||CM.done){clearInterval(t);return}var left=Math.max(0,CM.dl-Date.now()),tm=app.querySelector('.gx-cmtm'),bar=app.querySelector('.gx-cmbar i');if(tm)tm.textContent=String(Math.ceil(left/1000));if(bar)bar.style.width=Math.round(left*100/30000)+'%';if(left<=0&&!CM.lock){clearInterval(t);cmAns(null)}},200);CM.tk=t}
function cmAns(l){var mid=CM.mid,idx=CM.idx,cid=CM.cid;if(CM.lock)return;CM.lock=true;
 gcall('atlas_c_mans',{p_mid:mid,p_idx:idx,p_choice:l}).then(function(r){if(!CM||CM.mid!==mid)return;
  if(r.status==='ok'){CM.fb={correct:r.correct,timeout:!l};CM.score=r.score;render();setTimeout(function(){if(!CM||CM.mid!==mid)return;if(r.done){CM.done=true;CM.on=false;gForce('cup'+cid);render()}else{CM.idx=r.idx;CM.dl=Date.now()+30000;CM.sel=null;CM.fb=null;CM.lock=false;render()}},800)}
  else if(r.status==='sync'){CM.idx=r.idx;CM.score=r.score;CM.dl=Date.now()+r.remaining_ms;CM.sel=null;CM.fb=null;CM.lock=false;render()}
  else if(r.status==='done'||r.status==='closed'){CM.done=true;CM.on=false;gForce('cup'+cid);render()}
  else{CM.lock=false;CM.sel=null;bdToast(gErr(r));render()}}).catch(function(){if(CM){CM.lock=false;CM.sel=null}bdToast(gErr({status:'net'}));setTimeout(function(){if(CM&&CM.mid===mid&&!CM.fb)render()},1500)})}
function cupmView(v){var pp=v.split(':'),cid=+pp[1],mid=+pp[2],w=gWrap(),back=function(){if(CM&&CM.tk)clearInterval(CM.tk);go('cup:'+cid)};gPollStart();
 if(CM&&CM.mid===mid&&CM.on){
  if(CM.err){w.appendChild(h('div',{class:'atl-note bad'},[CM.err]));return gShell('ماتش',null,back,w)}
  if(CM.loading||!CM.qids){w.appendChild(gLoading());return gShell('ماتش',null,back,w)}
  var q=CM.qids[CM.idx],x=gQItem(q),it=x&&x.it;
  w.appendChild(h('div',{class:'atl3-qh'},[h('div',{class:'atl3-qhr'},[h('span',{},['الماتش']),h('span',{},[(CM.idx+1)+' / '+CM.n]),h('span',{class:'gx-cmtm'},['30'])]),h('div',{class:'atl-bar gx-cmbar gx-gtbar'},[h('i',{style:'width:100%'})])]));
  if(!it){w.appendChild(h('div',{class:'atl-note warn'},['السؤال ده مش متاح. هيتعدّي.']));setTimeout(function(){if(CM&&CM.mid===mid&&!CM.lock)cmAns(null)},600)}
  else{var set=x.set;if(set.images&&typeof preAround==='function')preAround(set,it.n);
   var card=h('div',{class:'atl-q'},[(set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',alt:'Image for question'}):null,h('p',{class:'atl-qt'},[it.q])]);
   it.o.forEach(function(o,i){var l=L[i],cls='atl-o';if(CM.sel===l)cls+=' pk';card.appendChild(h('button',{type:'button',class:cls,onclick:function(){if(CM.lock)return;CM.sel=l;cmAns(l)}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
   if(CM.fb)card.appendChild(h('div',{class:'atl-note',style:'text-align:center'},['تم تسجيل الإجابة']));w.appendChild(card)}
  if(!CM.fb)cmTick(mid);return gShell('ماتش',null,back,w)}
 var r=gData(v,'cup'+cid,'atlas_c_get',{p_cid:cid,p_v:null},2000);
 if(!r){w.appendChild(gLoading());return gShell('ماتش',null,back,w)}
 if(r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));return gShell('ماتش',null,back,w)}
 var m=cmFind(r,mid),me=r.cup.me;if(!m){w.appendChild(h('div',{class:'atl-note warn'},['الماتش مش موجود.']));return gShell('ماتش',null,back,w)}
 var mine=m.a===me||m.b===me,myfin=(m.a===me&&m.af)||(m.b===me&&m.bf),oppfin=(m.a===me&&m.bf)||(m.b===me&&m.af);if(CM&&CM.mid===mid&&CM.done)myfin=true;
 function side(nm,k,fin,idx){return h('div',{class:'gx-side'+(m.state==='done'&&m.winner===k?' w':'')},[gAv('',nm||'?',56),h('div',{class:'atl-gn'},[nm||'—']),h('div',{class:'atl-gs'},[m.state==='done'?'':(fin?'خلّص ✓':(idx||0)+' / '+m.n)])])}
 w.appendChild(h('div',{class:'atl-card gx-vs'},[side(m.an,m.a,m.af,m.ai),h('div',{class:'gx-vt'},['VS']),side(m.bn,m.b,m.bf,m.bi)]));
 w.appendChild(h('div',{class:'atl-gs',style:'text-align:center;margin:8px 0'},[CFMT[r.cup.fmt]+' · '+m.n+' سؤال · 30 ثانية للسؤال']));
 if(m.state==='done'){var win=m.winner===m.a?m.an:m.bn;w.appendChild(h('div',{class:'atl-note ok',style:'text-align:center'},['الفايز: '+win+(m.wo?' (انسحاب)':'')+(m.as!==null&&m.as!==undefined?' · '+m.as+' : '+m.bs:'')]))}
 else if(!mine)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['الماتش ده مش بتاعك.']));
 else if(m.state==='wait')w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['مستني الخصم من الدور اللي فات.']));
 else if(!myfin)w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%',onclick:function(){cmStart(mid,cid)}},[(m.a===me?m.ai:m.bi)>0?'كمّل الماتش':'ابدأ الماتش']));
 else w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},[oppfin?'جاري حساب النتيجة...':'خلصت. مستني الخصم يخلص (لو ماحلش خلال 24 ساعة بتكسب).']));
 return gShell('ماتش',null,back,w)}

function has(v){return v==='groups'||v==='gnew'||v==='gbell'||/^(g|gset|gch|gplay|gboard|glive|grev|cup|cupnew|cupm|tvn|tvm|tvp):/.test(v)}
function pmView(v){PMX=true;LAST=null;try{view(v);return LAST}finally{PMX=false}}
function view(v){if(v==='groups')return groupsView();if(v.indexOf('tvn:')===0)return tvnView(v);if(v.indexOf('tvm:')===0)return tvmView(v);if(v.indexOf('tvp:')===0)return tvpView(v);if(v==='gnew')return gnewView();if(v.indexOf('gch:')===0)return gchView(v);if(v.indexOf('gplay:')===0)return gplayView(v);if(v.indexOf('gboard:')===0)return gboardView(v);if(v.indexOf('glive:')===0)return gliveView(v);if(v==='gbell')return gbellView();if(v.indexOf('grev:')===0)return grevView(v);if(v.indexOf('cupnew:')===0)return cupNewView(v);if(v.indexOf('cupm:')===0)return cupmView(v);if(v.indexOf('cup:')===0)return cupView(v);if(v.indexOf('gset:')===0)return gsetView(v);if(v.indexOf('g:')===0)return groupView(v);return h('div')}
return {has:has,view:view,pmView:pmView}}})();


/* v23: replace emoji in the Groups UI with one set of line icons (look only) */
(function(){
var P={trophy:'<path d="M7 4h10v5a5 5 0 01-10 0zM7 6H4v1.5A3.5 3.5 0 007.5 11M17 6h3v1.5a3.5 3.5 0 01-3.5 3.5M12 14v4M8 20h8"/>',swords:'<path d="M5 19L17 7M14 4h6v6M19 19L7 7M10 4H4v6M4 20l2-2M20 20l-2-2"/>',bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 21h4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 5a3.3 3.3 0 010 6.4M18 14.3c2 .7 3.5 2.6 3.5 5.7"/>',plus:'<path d="M12 5v14M5 12h14"/>',crown:'<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'};
var M={'\u{1F3C6}':'trophy','\u2694':'swords','\u26A1':'bolt','\u{1F514}':'bell','\u{1F550}':'clock','\u2705':'check','\u2713':'check','\u274C':'x','\u{1F3AF}':'target','\u{1F4E8}':'mail','\u{1F64B}':'users','\u{1F94A}':'swords','\u{1F3DF}':'trophy','\uFF0B':'plus'};
var MED={'\u{1F947}':['1','g1'],'\u{1F948}':['2','g2'],'\u{1F949}':['3','g3']};
var RX=/[\u{1F3C6}\u2694\u26A1\u{1F514}\u{1F550}\u2705\u2713\u274C\u{1F3AF}\u{1F4E8}\u{1F64B}\u{1F94A}\u{1F3DF}\uFF0B\u{1F947}\u{1F948}\u{1F949}]\uFE0F?/u;
var RXG=new RegExp(RX.source,'gu');
function mk(k){var s=document.createElement('span');s.className='gxi';s.setAttribute('aria-hidden','true');s.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+P[k]+'</svg>';return s}
function fix(root){var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),a=[],n;while((n=w.nextNode()))if(RX.test(n.nodeValue))a.push(n);
 a.forEach(function(t){var v=t.nodeValue,f=document.createDocumentFragment(),i=0,m;RXG.lastIndex=0;
  while((m=RXG.exec(v))){if(m.index>i)f.appendChild(document.createTextNode(v.slice(i,m.index)));var c=m[0].replace(/\uFE0F/,'');
   if(MED[c]){var s=document.createElement('span');s.className='gxm '+MED[c][1];s.textContent=MED[c][0];f.appendChild(s)}else f.appendChild(mk(M[c]));i=m.index+m[0].length}
  if(i<v.length)f.appendChild(document.createTextNode(v.slice(i)));if(t.parentNode)t.parentNode.replaceChild(f,t)})}
var T=0;function run(){T=0;document.querySelectorAll('.atl-gw,.atl-gwh,.gx-bell,.atl-gpg').forEach(fix)}
function sched(){if(!T)T=setTimeout(run,30)}
try{new MutationObserver(sched).observe(document.body,{childList:true,subtree:true,characterData:true});sched()}catch(e){}
})();
;(function(){function mark(){[].forEach.call(document.querySelectorAll('.atl-gw .atl-gi'),function(r){var s=r.querySelector('.atl-gs');if(s&&/أنت المشرف/.test(s.textContent)&&!r.querySelector('.gx-own')){var b=document.createElement('span');b.className='gx-own';b.textContent='مشرف';var t=r.querySelector('.atl-gt');if(t)t.insertBefore(b,t.firstChild)}})}
try{new MutationObserver(function(){mark()}).observe(document.body,{childList:true,subtree:true});mark()}catch(e){}})();
