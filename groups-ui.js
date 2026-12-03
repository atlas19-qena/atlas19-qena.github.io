/* Groups UI: loaded only for admin accounts (see 1-app.js grpLoad). Server also enforces admin on every atlas_g_* call. */
(function(){window.__GRPINIT=function(U){var rpc=U.rpc,profs=U.profs,h=U.h,top=U.top,pageHead=U.pageHead,tabs=U.tabs,go=U.go,goBack=U.goBack,render=U.render,askYes=U.askYes,bdToast=U.bdToast,preAround=U.preAround,app=U.app,SETS=U.SETS,L='ABCDE';
/* v21: Groups (server checks name+PIN on every call; answers stay on the server) */
var GS={c:{},f:{}},GP=null,GSUB=[['all','كل المواد'],['patho','Pathology'],['micro','Microbiology'],['para','Parasitology'],['physio','Physiology'],['pharma','Pharmacology'],['histo','Histology']],GNEW={name:'',photo:'',ch:{sub:'all',n:10}};
function gSubName(k){for(var i=0;i<GSUB.length;i++)if(GSUB[i][0]===k)return GSUB[i][1];return k}
function gAuth(){var pr=profs()[U.cur()];if(!pr||!pr.dh)return null;return {p_name:pr.name,p_pin:pr.dh}}
function gcall(fn,x){var a=gAuth();if(!a)return Promise.resolve({status:'invalid'});for(var k in (x||{}))a[k]=x[k];return rpc(fn,a)}
function gErr(r){var s=r&&r.status;return s==='limit'?'وصلت للحد المسموح':s==='full'?'المجموعة اكتملت':s==='notfound'?'الكود غلط':s==='bad_photo'?'الصورة مش مقبولة':s==='busy'?'فيه تحدي لسه ماخلصش. استنى الكل يخلّص أو يعدّي 24 ساعة':s==='small'?'مفيش أسئلة كفاية في المادة دي':s==='denied'?'مش مسموحلك':s==='net'?'مشكلة في الاتصال. جرّب تاني':s==='invalid'?'سجّل دخول تاني':'حصلت مشكلة. جرّب تاني'}
function gData(vw,key,fn,args,ttl){key=U.cur()+'|'+key;var c=GS.c[key],fresh=c&&Date.now()-c.at<ttl;
 if(!fresh&&!GS.f[key]){GS.f[key]=1;gcall(fn,args).then(function(r){return r},function(){return {status:'net'}}).then(function(r){GS.f[key]=0;var old=c&&JSON.stringify(c.r);GS.c[key]={r:r,at:Date.now()};if(JSON.stringify(r)!==old&&U.st().view===vw){var ae=document.activeElement;if(ae&&/INPUT|TEXTAREA/.test(ae.tagName)&&app.contains(ae))return;render()}})}
 return c?c.r:null}
function gClear(){GS.c={}}
function gAv(photo,name,sz){var s='width:'+sz+'px;height:'+sz+'px;font-size:'+Math.round(sz*.45)+'px';
 if(photo&&String(photo).indexOf('data:image/')===0)return h('img',{class:'atl-gav',src:photo,alt:'',style:s});
 return h('span',{class:'atl-gav',style:s,'aria-hidden':'true'},[String(name||'?').trim().charAt(0).toUpperCase()])}
function gLoading(){return h('div',{class:'atl-note warn',style:'text-align:center'},['جاري التحميل...'])}
function gFmtT(ms){var s=Math.round(ms/1000);return Math.floor(s/60)+':'+('0'+(s%60)).slice(-2)}
var PMX=false,LAST=null;
function gShell(title,sub,back,body,tab){LAST={title:title,sub:sub||'',body:body};if(PMX)return body;var d=h('div',{class:'atl-gpg'});
 d.appendChild(h('div',{class:'atl-gwh'},[back?h('button',{type:'button',class:'atl-gback',onclick:back},['→ رجوع']):null,h('h2',{class:'dk-pt'},[title]),sub?h('p',{class:'dk-ps'},[sub]):null]));
 d.appendChild(body);d.appendChild(tabs('acct'));return d}
function gWrap(){return h('div',{class:'atl-wrap atl-tw atl-gw',style:'padding-top:14px'})}
function groupsView(){var w=gWrap(),r=gData('groups','list','atlas_g_list',{},4000);
 w.appendChild(h('div',{class:'atl-nav atl-gtop'},[h('button',{type:'button',class:'atl-btn p',onclick:function(){GNEW={name:'',photo:'',ch:GNEW.ch};go('gnew')}},['＋ مجموعة جديدة']),h('button',{type:'button',class:'atl-btn',onclick:function(){gJoinDlg()}},['عندي كود'])]));
 if(!r)w.appendChild(gLoading());
 else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));
 else{
  if(r.invites.length){w.appendChild(h('h3',{class:'atl-gh'},['دعوات ليك']));r.invites.forEach(function(i){w.appendChild(h('div',{class:'atl-card atl-gi'},[gAv(i.photo,i.name,44),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[i.name]),h('div',{class:'atl-gs'},['من '+i.from])]),h('button',{type:'button',class:'atl-gb ok',onclick:function(){gRespond(i.id,true)}},['قبول']),h('button',{type:'button',class:'atl-gb',onclick:function(){gRespond(i.id,false)}},['رفض'])]))})}
  w.appendChild(h('h3',{class:'atl-gh'},['مجموعاتك']));
  if(!r.groups.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه مفيش مجموعات. اعمل واحدة وادعي أصحابك.']));
  r.groups.forEach(function(g){w.appendChild(h('button',{type:'button',class:'atl-card atl-gi atl-gl',onclick:function(){go('g:'+g.id)}},[gAv(g.photo,g.name,48),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[g.name]),h('div',{class:'atl-gs'},[g.members+' عضو'+(g.role==='owner'?' · أنت المشرف':'')])]),h('span',{class:'atl-gc','aria-hidden':'true'},['‹'])]))})}
 return gShell('المجموعات','تحدّى أصحابك',function(){go('acct')},w)}
function gRespond(id,ok){gcall('atlas_g_respond',{p_id:id,p_accept:ok}).then(function(r){gClear();if(r.status!=='ok')bdToast(gErr(r));else if(ok)bdToast('اتضممت للمجموعة');render()}).catch(function(){bdToast(gErr({status:'net'}))})}
function gJoinDlg(){var ov=document.createElement('div');ov.className='atl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 var inp=h('input',{class:'atl-in',type:'text',maxlength:'6',placeholder:'كود المجموعة',autocomplete:'off','aria-label':'كود المجموعة',style:'direction:ltr;text-align:center;letter-spacing:4px;text-transform:uppercase'}),msg=h('div',{class:'atl-note bad',style:'display:none'});
 function close(){if(ov.parentNode)ov.parentNode.removeChild(ov)}
 var bx=h('div',{class:'atl-dlg'},[h('p',{class:'atl-qt'},['ادخل كود المجموعة']),inp,msg,h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:close},['إلغاء']),h('button',{type:'button',class:'atl-btn p',onclick:function(){var c=inp.value.trim();if(c.length<4)return;gcall('atlas_g_join',{p_code:c}).then(function(r){if(r.status==='ok'){close();gClear();bdToast('اتضممت للمجموعة');go('g:'+r.id)}else{msg.textContent=gErr(r);msg.style.display='block'}}).catch(function(){msg.textContent=gErr({status:'net'});msg.style.display='block'})}},['انضم'])])]);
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
function groupView(v){var id=v.slice(2),w=gWrap(),r=gData(v,'g'+id,'atlas_g_get',{p_id:+id},3000),gname='المجموعة';
 if(!r)w.appendChild(gLoading());
 else if(r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]))}
 else{var g=r.group,own=g.role==='owner';gname=g.name;
  var act=gSorted(r.members),hw=gHasW(r.members);
  if(hw)w.appendChild(h('div',{class:'atl-gseg'},[['w','الأسبوع ده'],['a','الإجمالي']].map(function(x){return h('button',{type:'button',class:'atl-gsb',role:'tab','aria-selected':String(GMODE===x[0]),onclick:function(){GMODE=x[0];render()}},[x[1]])})));
  var pd=gPodium(act);if(pd)w.appendChild(pd);
  w.appendChild(h('button',{type:'button',class:'atl-gcta',onclick:function(){go('gch:'+id)}},['ابدأ تحدي جديد ⚡']));
  w.appendChild(h('h3',{class:'atl-gh'},['التحديات']));
  if(!r.challenges.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه مفيش تحديات.']));
  r.challenges.forEach(function(c){var m=c.mine,fin=m&&m.finished,tx=fin?'خلّصت':(m&&m.idx>0?'كمّل ('+m.idx+' / '+c.n+')':'لسه ماتحلش');
   w.appendChild(h('div',{class:'atl-card atl-gc2'},[h('span',{class:'atl-gic','aria-hidden':'true'},['⚡']),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[gSubName(c.subject)+' · '+c.n+' سؤال']),h('div',{class:'atl-gs'},['من '+c.by+' · خلّص '+c.done+' · '+tx])]),
    h('div',{class:'atl-gacts'},[fin?null:h('button',{type:'button',class:'atl-gb ok',onclick:function(){go('gplay:'+c.id)}},[m&&m.idx>0?'كمّل':'ابدأ']),h('button',{type:'button',class:'atl-gb',onclick:function(){go('gboard:'+c.id)}},['النتائج'])])]))});
  w.appendChild(h('h3',{class:'atl-gh'},[hw&&GMODE==='w'?'ترتيب الأسبوع':'الترتيب']));
  act.forEach(function(m,i){w.appendChild(h('div',{class:'atl-card atl-gi atl-gm'+(m.key===g.me?' me':'')},[h('span',{class:'atl-gr'},[String(i+1)]),gAv('',m.name,36),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[m.name])]),gPill(gPt(m))]))});
  var panel=h('div',{class:'atl-gpanel',style:'display:none'});
  w.appendChild(h('div',{class:'atl-gmh'},[h('h3',{class:'atl-gh'},['الأعضاء ('+r.members.filter(function(x){return x.status==='active'}).length+')']),own?h('button',{type:'button',class:'atl-gb ok',style:'background:#14284b;border-color:#14284b;color:#e6c88f',onclick:function(){panel.style.display=panel.style.display==='none'?'block':'none'}},['دعوة ＋']):null]));
  w.appendChild(panel);
  r.members.forEach(function(m){var inv=m.status==='invited';w.appendChild(h('div',{class:'atl-card atl-gi atl-gm'+(m.key===g.me?' me':'')},[gAv('',m.name,40),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[m.name+(m.key===g.me?' (أنت)':'')]),h('span',{class:'atl-gchip'+(m.role==='owner'?' own':'')},[inv?'مدعو':(m.role==='owner'?'مشرف':'عضو')])]),inv?null:gPill(m.points),(own&&m.role!=='owner')?h('button',{type:'button',class:'atl-gb',onclick:function(){askYes('تشيل '+m.name+' من المجموعة؟',function(){gcall('atlas_g_kick',{p_id:+id,p_key:m.key}).then(function(){gClear();render()})})}},['إزالة']):null]))});
  if(own){
   var ii=h('input',{class:'atl-in',type:'text',maxlength:'60',placeholder:'اسم الطالب زي ما هو مسجل',autocomplete:'off','aria-label':'اسم الطالب'});
   panel.appendChild(ii);panel.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%',onclick:function(){var t=ii.value.trim();if(t.length<2)return;gcall('atlas_g_invite',{p_id:+id,p_target:t}).then(function(x){if(x.status==='ok'){ii.value='';gClear();bdToast('اتبعتت الدعوة. لو الاسم مسجل هتظهر عنده.');render()}else bdToast(gErr(x))})}},['ابعت دعوة']));
   panel.appendChild(h('div',{class:'atl-card atl-gcode'},[h('div',{class:'atl-gs'},['أو شارك الكود (أي حد بالكود بيدخل)']),h('div',{class:'atl-code',dir:'ltr'},[g.code||'']),h('button',{type:'button',class:'atl-gb',onclick:function(){try{navigator.clipboard.writeText(g.code).then(function(){bdToast('اتنسخ الكود')},function(){bdToast(g.code)})}catch(e){bdToast(g.code)}}},['نسخ'])]));
   w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:function(){gEditDlg(g)}},['تعديل الاسم والصورة']),h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تمسح المجموعة نهائيا؟ كل التحديات هتتمسح.',function(){gcall('atlas_g_delete',{p_id:+id}).then(function(x){gClear();if(x.status==='ok'){bdToast('اتمسحت المجموعة');go('groups')}else bdToast(gErr(x))})})}},['مسح المجموعة'])]))}
  else w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تسيب المجموعة؟',function(){gcall('atlas_g_leave',{p_id:+id}).then(function(){gClear();go('groups')})})}},['اطلع من المجموعة'])]))}
 return gShell(gname,null,function(){go('groups')},w)}
function gEditDlg(g){var ov=document.createElement('div');ov.className='atl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');var ph=null;GNEW.name=g.name;
 var inp=h('input',{class:'atl-in',type:'text',maxlength:'30',value:g.name,'aria-label':'اسم المجموعة'});inp.addEventListener('input',function(){GNEW.name=inp.value});
 function close(){if(ov.parentNode)ov.parentNode.removeChild(ov)}
 var pb=gPhotoBox(function(){return ph===null?g.photo:ph},function(o){ph=o});
 ov.appendChild(h('div',{class:'atl-dlg'},[pb,inp,h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:close},['إلغاء']),h('button',{type:'button',class:'atl-btn p',onclick:function(){var n=inp.value.trim();if(n.length<2)return;gcall('atlas_g_update',{p_id:g.id,p_gname:n,p_photo:ph}).then(function(r){if(r.status==='ok'){close();gClear();render()}else bdToast(gErr(r))})}},['حفظ'])])]));
 ov.addEventListener('click',function(e){if(e.target===ov)close()});document.body.appendChild(ov)}
function gchView(v){var id=v.slice(4),w=gWrap(),C=GNEW.ch;
 function step(n,t,body){var d=h('div',{class:'atl-card atl-gstep'},[h('div',{class:'atl-gsh'},[h('span',{class:'atl-gnb'},[String(n)]),h('b',{},[t])]),body]);return d}
 function chip(t,on,off,fn){return h('button',{type:'button',class:'atl-chip'+(off?' off':''),'aria-pressed':String(!!on),disabled:off?'disabled':null,onclick:fn||function(){}},[(on?'✓ ':'')+t+(off?' · قريباً':'')])}
 var mc=h('div',{class:'atl-chips'});mc.appendChild(chip('Blood Module',true,false));['Endocrine','Renal','Gastrointestinal','Respiratory','Cardiovascular'].forEach(function(n){mc.appendChild(chip(n,false,true))});
 w.appendChild(step(1,'اختار الموديول',mc));
 var tc=h('div',{class:'atl-chips'});tc.appendChild(chip('Practical',true,false));tc.appendChild(chip('Final',false,true));
 w.appendChild(step(2,'اختار النوع',tc));
 var chs=h('div',{class:'atl-chips'});GSUB.forEach(function(s){chs.appendChild(chip(s[1],C.sub===s[0],false,function(){C.sub=s[0];render()}))});
 w.appendChild(step(3,'اختار المادة',chs));
 var nc=h('div',{class:'atl-chips'});[5,10,15,20,30].forEach(function(n){nc.appendChild(chip(String(n),C.n===n,false,function(){C.n=n;render()}))});
 w.appendChild(step(4,'عدد الأسئلة',nc));
 w.appendChild(h('div',{class:'atl-note warn'},['كل الأعضاء بياخدوا نفس الأسئلة العشوائية. 30 ثانية للسؤال. النتيجة بتظهر بعد ما تخلّص كل الأسئلة. الترتيب بالدرجة وبعدها بالوقت.']));
 var b=h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:12px',onclick:function(){b.disabled=true;gcall('atlas_g_ch_create',{p_id:+id,p_subject:C.sub,p_kind:'practical',p_n:C.n}).then(function(r){if(r.status==='ok'){gClear();go('g:'+id)}else{b.disabled=false;bdToast(gErr(r))}}).catch(function(){b.disabled=false;bdToast(gErr({status:'net'}))})}},['ابدأ التحدي']);w.appendChild(b);
 return gShell('تحدي جديد','أربع خطوات وتبدأ',function(){go('g:'+id)},w)}
function gQItem(q){var s=SETS[q[0]];if(!s)return null;for(var i=0;i<s.items.length;i++)if(s.items[i].n===q[1])return {set:s,it:s.items[i]};return null}
function gplayView(v){var cid=+v.slice(6),w=gWrap(),back=function(){goBack('groups')};
 if(!GP||GP.cid!==cid)GP={cid:cid,intro:true};
 if(GP.err){w.appendChild(h('div',{class:'atl-note bad'},[GP.err]));return gShell('تحدي',null,back,w)}
 if(GP.intro){w.appendChild(h('div',{class:'atl-card',style:'text-align:center'},[h('p',{class:'atl-qt'},['جاهز؟']),h('div',{class:'atl-gs'},['30 ثانية لكل سؤال. مفيش رجوع للسؤال اللي فات. لو قفلت الصفحة الوقت بيكمّل.']),h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:12px',onclick:function(){GP.intro=false;GP.loading=true;render();gcall('atlas_g_ch_start',{p_cid:cid}).then(function(r){GP.loading=false;if(r.status==='ok'){GP.qids=r.qids;GP.n=r.n;GP.secs=r.secs;GP.idx=r.idx;GP.score=r.score;GP.dl=Date.now()+r.remaining_ms;GP.sel=null;GP.fb=null;GP.lock=false}else if(r.status==='done'){GP=null;go('gboard:'+cid);return}else GP.err=gErr(r);render()}).catch(function(){GP.loading=false;GP.err=gErr({status:'net'});render()})}},['ابدأ'])]));return gShell('تحدي',null,back,w)}
 if(GP.loading||!GP.qids){w.appendChild(gLoading());return gShell('تحدي',null,back,w)}
 var q=GP.qids[GP.idx],x=gQItem(q),it=x&&x.it;
 w.appendChild(h('div',{class:'atl3-qh'},[h('div',{class:'atl3-qhr'},[h('span',{},['سؤال '+(GP.idx+1)+' من '+GP.n]),h('span',{class:'atl-gdots'},[GP.n+' أسئلة']),h('span',{class:'atl-gtm'},['30'])]),h('div',{class:'atl-bar atl-gtbar'},[h('i',{style:'width:100%'})])]));
 if(!it){w.appendChild(h('div',{class:'atl-note warn'},['السؤال ده مش متاح. هيتعدّي.']));setTimeout(function(){if(GP&&GP.cid===cid&&!GP.lock)gAnswer(null)},600)}
 else{var set=x.set;if(set.images&&typeof preAround==='function')preAround(set,it.n);
  var card=h('div',{class:'atl-q'},[(set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',alt:'Image for question'}):null,h('p',{class:'atl-qt'},[it.q])]);
  it.o.forEach(function(o,i){var l=L[i],cls='atl-o';if(GP.sel===l)cls+=' pk';
   card.appendChild(h('button',{type:'button',class:cls,onclick:function(){if(GP.lock)return;GP.sel=l;gAnswer(l)}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
  w.appendChild(card)}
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
 if(!r)w.appendChild(gLoading());else if(r.status!=='ok')w.appendChild(h('div',{class:'atl-note bad'},[gErr(r)]));
 else{var c=r.challenge,mine=null;r.rows.forEach(function(x){if(x.me)mine=x});var myFin=!!(mine&&mine.finished);
  w.appendChild(h('div',{class:'atl-gs',style:'text-align:center;margin-bottom:8px'},[gSubName(c.subject)+' · '+c.n+' سؤال · من '+c.by]));
  if(myFin)w.appendChild(h('div',{class:'atl-card atl-gres'},[h('div',{class:'atl-gs'},['نتيجتك']),h('div',{class:'atl-gbig'},[mine.score+' / '+c.n]),h('div',{class:'atl-gs'},['الوقت '+gFmtT(mine.time_ms)])]));
  else if(mine)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['النتيجة بتظهر بعد ما تخلّص كل الأسئلة.']));
  var med=['🥇','🥈','🥉'],rk=0;r.rows.forEach(function(x){var pos=x.finished&&myFin?rk++:-1;w.appendChild(h('div',{class:'atl-card atl-gi atl-gm'+(x.me?' me':'')},[h('span',{class:'atl-gr'},[pos>=0?(pos<3?med[pos]:String(pos+1)):'·']),gAv('',x.name,36),h('div',{class:'atl-gt'},[h('div',{class:'atl-gn'},[x.name]),h('div',{class:'atl-gs'},[x.finished?(myFin?'الوقت '+gFmtT(x.time_ms):'خلّص'):'لسه بيحل ('+x.idx+' / '+c.n+')'])]),h('div',{class:'atl-gp'},[x.finished&&myFin?x.score+' / '+c.n:'—'])]))});
  if(!r.rows.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه محدش بدأ.']));
  if(myFin){var rv=gData(v,'rv'+cid,'atlas_g_ch_review',{p_cid:+cid},5000);
   if(rv&&rv.status==='ok'){w.appendChild(h('h3',{class:'atl-gh'},['مراجعة الإجابات']));rv.items.forEach(function(it,i){var x=gQItem(it.q);var q=x?x.it:null;
    var box=h('div',{class:'atl-card atl-grv'+(it.ok?' good':' badc')},[h('div',{class:'atl-gs'},['سؤال '+(i+1)+(it.ok?' · صح':' · غلط')]),h('div',{class:'atl-gn',style:'direction:ltr;text-align:left;white-space:normal'},[q?q.q:'—'])]);
    if(q){var ln=function(l){return q.o[L.indexOf(l)]||''};box.appendChild(h('div',{class:'atl-gs',style:'direction:ltr;text-align:left'},['الصح: '+it.right+'. '+ln(it.right)]));if(!it.ok)box.appendChild(h('div',{class:'atl-gs',style:'direction:ltr;text-align:left'},['إجابتك: '+(it.c?it.c+'. '+ln(it.c):'مفيش (الوقت خلص)')]))}
    w.appendChild(box)})}
   else if(rv&&rv.status==='open')w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['مراجعة الإجابات بتفتح لما كل الأعضاء يخلّصوا أو بعد 24 ساعة.']))}
  w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:function(){gClear();render()}},['تحديث'])]))}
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
 function plist(showAll){var box=h('div');d.players.forEach(function(p,i){var lbl=p.state==='accepted'?(room.state==='lobby'?'✅ موافق':p.correct+' صح'):p.state==='dropped'?'خرج':'مستني الرد';
  box.appendChild(h('div',{class:'atl-card gx-gi gx-gm'+(p.key===me.key?' me':'')},[h('span',{class:'gx-gr'},[room.state==='lobby'?'·':String(i+1)]),gAv('',p.name,34),h('div',{class:'gx-gt'},[h('div',{class:'gx-gn'},[p.name+(cur&&cur.key===p.key&&room.state==='playing'?' 🎯':'')]),h('div',{class:'gx-gs'},[lbl+(room.state==='done'||room.state==='playing'?' · '+gFmtT(p.time_ms):'')])]),h('div',{class:'gx-gp'},[room.state==='lobby'?'':String(p.correct)])]))});return box}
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
 else if(room.state==='playing'&&cur){var x=gQItem(cur.q),it=x&&x.it,mine=me.my_turn,last=d.last;
  w.appendChild(h('div',{class:'atl3-qh'},[h('div',{class:'atl3-qhr'},[h('span',{},[mine?'🎯 دورك':'دور '+cur.name]),h('span',{},[(room.turn+1)+' / '+room.n]),h('span',{class:'gx-gtm'},[room.answered?'':'30'])]),h('div',{class:'atl-bar gx-gtbar'},[h('i',{style:'width:'+(room.answered?0:100)+'%'})])]));
  if(me.state==='dropped')w.appendChild(h('div',{class:'atl-note warn'},['اتشال دورك لأنك ماردّتش مرتين. تقدر تفضل تتفرج.']));
  if(!it)w.appendChild(h('div',{class:'atl-note warn'},['السؤال ده مش متاح عندك. هيتعدّي.']));
  else{var set=x.set;if(set.images&&typeof preAround==='function')preAround(set,it.n);
   var card=h('div',{class:'atl-q'},[(set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',alt:'Image for question'}):null,h('p',{class:'atl-qt'},[it.q])]);
   it.o.forEach(function(o,i){var l=L[i],cls='atl-o';if(room.answered&&last){if(l===last.right)cls+=' ok';else if(l===last.choice)cls+=' bad'}
    card.appendChild(h('button',{type:'button',class:cls,disabled:(mine&&!room.answered)?false:'',onclick:function(){if(!mine||room.answered||GL.lock)return;GL.lock=true;gcall('atlas_g_room_answer',{p_room:room.id,p_idx:room.turn,p_choice:l}).then(function(r){GL.lock=false;if(r.status!=='ok'&&r.status!=='sync')bdToast(gErr(r));GL.v=null;gLiveTick(room.id,true)},function(){GL.lock=false;bdToast(gErr({status:'net'}))})}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
   if(room.answered&&last)card.appendChild(last.choice?(last.ok?h('div',{class:'atl-note ok'},['صح']):h('div',{class:'atl-note bad'},['غلط. الإجابة: '+last.right])):h('div',{class:'atl-note warn'},['خلص الوقت']));
   w.appendChild(card)}
  w.appendChild(h('h3',{class:'gx-gh'},['النتيجة']));w.appendChild(plist());
  if(me.state==='accepted')w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تخرج من التحدي؟ دورك هيتعدّي.',function(){gcall('atlas_g_room_leave',{p_room:room.id}).then(function(){GL.v=null;gLiveTick(room.id,true)})})}},['اطلع من التحدي'])]));
  if(GL.tk)clearInterval(GL.tk);var g=GL;g.tk=setInterval(function(){if(GL!==g||U.st().view!=='glive:'+rid){clearInterval(g.tk);return}
   var left=Math.max(0,room.turn_ms-el()),tm=app.querySelector('.gx-gtm'),bar=app.querySelector('.gx-gtbar i');
   if(!room.answered){if(tm)tm.textContent=String(Math.ceil(left/1000));if(bar)bar.style.width=Math.round(left*100/30000)+'%';if(left<=0&&mine&&!g.lock){g.lock=true;gcall('atlas_g_room_answer',{p_room:room.id,p_idx:room.turn,p_choice:null}).then(function(){g.lock=false;g.v=null;gLiveTick(room.id,true)},function(){g.lock=false})}}},250)}
 else if(room.state==='done'){var med=['🥇','🥈','🥉'];w.appendChild(h('div',{class:'atl-note ok',style:'text-align:center;margin-bottom:10px'},['خلص التحدي']));
  d.players.forEach(function(p,i){w.appendChild(h('div',{class:'atl-card gx-gi gx-gm'+(p.key===me.key?' me':'')},[h('span',{class:'gx-gr'},[i<3?med[i]:String(i+1)]),gAv('',p.name,34),h('div',{class:'gx-gt'},[h('div',{class:'gx-gn'},[p.name]),h('div',{class:'gx-gs'},['الوقت '+gFmtT(p.time_ms)])]),h('div',{class:'gx-gp'},[p.correct+' صح'])]))});
  w.appendChild(h('div',{class:'gx-gs',style:'text-align:center;margin-top:6px'},['النقاط في ترتيب المجموعة: 1 لكل إجابة صح، وبونص 3 و2 و1 لأول تلاتة.']));
  w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:10px',onclick:back},['رجوع للمجموعة']))}
 if(room.state==='lobby'){if(GL.tk)clearInterval(GL.tk);var g2=GL;g2.tk=setInterval(function(){if(GL!==g2||U.st().view!=='glive:'+rid){clearInterval(g2.tk);return}var t=app.querySelector('.gx-lbt');if(t)t.textContent=String(Math.max(0,Math.ceil((room.lobby_ms-el())/1000)))},500)}
 return gShell('تحدي لايف',gSubName(room.subject),back,w)}

function has(v){return v==='groups'||v==='gnew'||/^(g|gch|gplay|gboard|glive):/.test(v)}
function view(v){if(v==='groups')return groupsView();if(v==='gnew')return gnewView();if(v.indexOf('gch:')===0)return gchView(v);if(v.indexOf('gplay:')===0)return gplayView(v);if(v.indexOf('gboard:')===0)return gboardView(v);if(v.indexOf('glive:')===0)return gliveView(v);if(v.indexOf('g:')===0)return groupView(v);return h('div')}
function pmView(v){PMX=true;LAST=null;try{view(v);return LAST}finally{PMX=false}}
return {has:has,view:view,pmView:pmView}}})();
