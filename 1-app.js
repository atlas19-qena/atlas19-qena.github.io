.slice(-2)+'-'+('0'+d).slice(-2)}
var msg=h('div',{class:'atl-exm'},[cur?(examDays(cur)<0?'الموعد القديم عدّى. اختار موعد جديد.':'اختار موعد امتحانك والعدّاد هيحسب الأيام لوحده. بيتحفظ على الجهاز ده بس.'):'اختار موعد امتحانك والعدّاد هيحسب الأيام لوحده. بيتحفظ على الجهاز ده بس.']);
function ok(){var v=val();return!!v&&v>=t}
function close(cb){document.removeEventListener('keydown',kd);ov.classList.add('out');setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov);if(cb)cb()},150)}
function kd(e){if(e.key==='Escape')close()}
var sv=h('button',{type:'button',class:'atl-btn p',onclick:function(){if(!ok())return;lsset('atlas.exam.'+CUR,val());close(render)}},['حفظ']);
function chk(){if(ok())sv.removeAttribute('disabled');else sv.setAttribute('disabled','')}
[sd,sm,sy].forEach(function(e){e.addEventListener('change',function(){chk();bad.textContent=(val()===''&&sd.value&&sm.value&&sy.value)?'التاريخ ده مش موجود في الشهر ده':(val()&&val()<t?'التاريخ ده عدّى':'')})});chk();
var bad=h('div',{class:'atl-exbad'});var rows=[h('div',{class:'atl-exh'},['موعد الامتحان']),inp,bad,msg,h('div',{class:'atl-exr'},[sv,h('button',{type:'button',class:'atl-btn',onclick:function(){close()}},['إلغاء'])])];
if(cur)rows.push(h('button',{type:'button',class:'atl-exrm',onclick:function(){store['k:atlas.exam.'+CUR]='';try{localStorage.removeItem('atlas.exam.'+CUR)}catch(e){}close(render)}},['مسح الموعد']));
rows.forEach(function(r){bx.appendChild(r)});ov.appendChild(bx);document.body.appendChild(ov);document.addEventListener('keydown',kd)}
function jbCells(){var c=[],cell=function(cls,ic,l,n,u){var i=h('span',{class:'atl-jbi'});i.innerHTML=JB_IC[ic];return h('div',{class:'atl-jbc '+cls},[h('div',{class:'atl-jbl'},[i,h('span',{},[l])]),h('div',{class:'atl-jbv'},[h('b',{},[String(n)]),h('small',{},[u])])])};
c.push(cell('','fire','سلسلة المذاكرة',streakNow(),'أيام'));
try{c.push(cell('','ok','إنجاز هذا الأسبوع',weekCount(),'سؤال'))}catch(x){}
c.push(examCell());
return h('div',{class:'atl-jbs'},c)}
function goalMsg(p,n,G){var B=[
 [0,0,['يلا نبدأ، أول سؤال هو الأصعب','ابدأ بسؤال واحد وهتكمل لوحدك','النهارده لسه ما بدأتش، وقتك الآن','كل رحلة بتبدأ بخطوة، افتح سؤال']],
 [1,29,['بداية حلوة، كمّل','ماشي كويس، استمر','خطوة ورا خطوة، أنت على الطريق','كمّل، لسه بدري وأنت ماشي صح']],
 [30,59,['أنت في نص الطريق تقريبًا','تقدم كويس، كمّل على نفس النفَس','قربت تعدي النص، متقفش','شغل حلو، فاضل شوية']],
 [60,99,['أحسنت! أكملت '+p+'% من هدفك اليومي','قربت جدًا، آخر دفعة','فاضل القليل، أنت قدها','ممتاز، خلّص هدفك النهارده']],
 [100,100,['خلّصت هدف النهارده، تعيش!','هدفك اتحقق، شغل ممتاز','أنجزت اللي عليك النهارده، كمّل لو عايز','مبروك، هدف اليوم تم']]];
 var b=B.filter(function(x){return p>=x[0]&&p<=x[1]})[0]||B[0],ph=b[2],d=new Date();return ph[(d.getDate()+n)%ph.length]}
function home(){
 var ans=0;Object.keys(SETS).forEach(function(k){var p=load(k);SETS[k].items.forEach(function(it){if(p[it.n])ans++})});
 GOAL=goalTarget();var acc=(function(){var a=0,c=0;Object.keys(SETS).forEach(function(k){var q=SETS[k];if(!q.key)return;var p=load(k);q.items.forEach(function(it){if(p[it.n]){a++;if(p[it.n]===it.a)c++}})});return a?Math.round(c*100/a)+'%':'—'})();var ml=mistakesList(),lg=lastGet(),gn=goalGet(),gp=Math.min(100,Math.round(gn*100/GOAL));
 var hero=h('div',{class:'atl-hero atl-hh atl-hc'},[h('div',{class:'atl-hcard'},[h('button',{type:'button','aria-label':'حسابي',class:'atl-hav',onclick:function(){go('acct')}},[avEl('atl3-sm',false)]),h('div',{class:'atl-hct'},[h('b',{},['ATLAS 19']),h('small',{},['أهلاً يا ',h('span',{class:atCls()},[drName()])])]),thBtn(),window.LOGO?h('img',{src:window.LOGO,alt:'ATLAS 19',class:'atl-logo'}):h('span')])]);
 var wrap=h('div',{class:'atl-wrap atl-tw'});
 var gpc=Math.min(100,Math.round(gn*100/GOAL)),gmsg=goalMsg(gpc,gn,GOAL)+(gn<GOAL?' · فاضل '+(GOAL-gn)+' سؤال':'');
 wrap.appendChild(h('div',{class:'atl-jb'},[h('div',{class:'atl-jbg'},[h('div',{class:'atl-g2h'},[h('b',{class:'atl-g2t'},['هدفك اليومي']),h('span',{class:'atl-g2n'},[Math.min(gn,GOAL)+' / '+GOAL])]),h('div',{class:'atl-g2b'},[h('i',{style:'width:'+gpc+'%'})])]),jbCells(),h('div',{class:'atl-jbm'},['★ '+gmsg+' ★'])]));
 wrap.appendChild(h('div',{class:'atl-stats atl-stats3'},[h('div',{class:'atl-stat st-a'},[h('b',{},[String(ans)]),h('span',{},['تم الحل'])]),h('div',{class:'atl-stat st-b'},[h('b',{},[acc]),h('span',{},['نسبة الصح'])]),h('button',{type:'button',class:'atl-stat atl-stat-fav',onclick:function(){go('fav')},'aria-label':'المفضلة'},[h('b',{},['⭐ '+favItems().length]),h('span',{},['المفضلة'])])]));

 var sq=function(cls,ic,t,sub,fn,dis){return h('button',{type:'button',class:'atl-sq '+cls+(dis?' off':''),onclick:fn,disabled:dis?'':false},[h('span',{class:'atl-sqi'},[h('img',{src:ic,alt:'',width:'64',height:'64',draggable:'false'})]),h('b',{},[t]),h('small',{},[sub])])};
 var lt2='',lfn=function(){go('study')};if(lg){var ls=lg.v==='pcq'?null:SETS[lg.v.slice(5)];lt2=lg.v==='pcq'?'Para Practical Complete':(ls?ls.title:'');lfn=function(){GOPOS=lg.p;go(lg.v)}}
 var sg=weakPick();
 wrap.appendChild(h('h3',{class:'atl-qh'},['ماذا تريد أن تذاكر؟']));
 wrap.appendChild(h('div',{class:'atl-sqg'},[
  sq('b',window.DKPNG[0],'اختبار عشوائي','30 سؤال من كل المواد',function(){go('rcfg')}),
  sq('c',window.DKPNG[1],'مراجعة الأخطاء',ml.length?ml.length+' سؤال غلط':'مفيش أخطاء لسه',function(){go('mist')}),
  sq('a',window.DKPNG[2],'اقترح',sugInfo().t,sugGo),
  sq('d',window.DKPNG[3],'أكمل من حيث وقفت',lg?(lt2+' · Q'+(lg.p+1)):'لسه ما بدأتش',lfn,!lg)]));
 rpLoad();var NL=srvNews().concat(rpNews(),qnItems(),NEWS).slice(0,4);if(NL.length){var nw=h('div',{class:'atl-news pm-news'});NL.forEach(function(x,i){var go1=function(){if(x.rp)rpOpen(x.rp);else go(x.v)};var nr=h('div',{class:'row pm-nr','data-i':String(i),'data-pin':x.p?'1':'0'},[h('div',{class:'t'},[h('b',{},[x.t]),h('small',{},[x.d])])]);if(x.v||x.rp){nr.style.cursor='pointer';nr.addEventListener('click',go1)}nw.appendChild(nr)});wrap.appendChild(nw)}
 
 try{var DKH=h('div',{class:'dk-home'});
 var tl=function(cls,ico,t,sub,fn,soon){var b=h('button',{type:'button',class:'dk-tl '+cls+(soon?' dk-soon':''),onclick:soon?function(){dkSoon()}:fn},[h('span',{class:'dk-tli'}),h('b',{},[t]),h('small',{},[sub]),h('i',{class:'dk-arr'},['\u2190'])]);b.firstChild.innerHTML=TIL[ico];return b};
 var ban=h('div',{class:'dk-ban'},[h('div',{class:'dk-ecg'}),h('div',{class:'dk-bant'},[h('b',{},['مع أطلس .. طريقك للنجاح']),h('span',{},['ذاكر بذكاء .. وحقق هدفك'])]),h('div',{class:'dk-art'})]);(function(){{var cb2=h('button',{type:'button',class:'dk-bcont',onclick:lfn},[h('span',{},['\u25B6']),h('b',{},['أكمل من حيث وقفت'])]);ban.querySelector('.dk-bant').appendChild(cb2)}})();ban.querySelector('.dk-ecg').innerHTML=DKECG;var BNK='atl_bn_'+(typeof CUR==='string'?CUR:'');
var bnSet=function(bx){var cu=lsget(BNK),im=new Image(),fb=cu?[cu]:[window.DKBAN||'data:image/jpeg;base64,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'],ix=0;im.alt='';im.draggable=false;if(cu)im.className='cu';im.onerror=function(){ix++;if(ix<fb.length)im.src=fb[ix];else bx.innerHTML=DKART};im.onload=function(){bx.innerHTML='';bx.appendChild(im)};im.src=fb[0]};
bnSet(ban.querySelector('.dk-art'));
var fi=h('input',{type:'file',accept:'image/*',style:'display:none'});
fi.addEventListener('change',function(){var f=fi.files&&fi.files[0];if(!f||!/^image\//.test(f.type))return;var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var W=900,H=340,c=document.createElement('canvas');c.width=W;c.height=H;var x=c.getContext('2d'),sc=Math.max(W/im.width,H/im.height),w=im.width*sc,hh=im.height*sc;x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(im,(W-w)/2,(H-hh)/2,w,hh);var u=c.toDataURL('image/jpeg',.86);lsset(BNK,u);bnSet(ban.querySelector('.dk-art'));rs.style.display=''};im.src=r.result};r.readAsDataURL(f);fi.value=''});
var cb=h('button',{type:'button',class:'dk-cust',onclick:function(){fi.click()}},[h('span',{class:'dk-cui'}),h('b',{},['خصص صورتك'])]);cb.firstChild.innerHTML=dkSvg('img',18);
var rs=h('button',{type:'button',class:'dk-cust dk-rs',style:lsget(BNK)?'':'display:none',onclick:function(){lsset(BNK,'');try{localStorage.removeItem(BNK)}catch(e){}bnSet(ban.querySelector('.dk-art'));rs.style.display='none'}},[h('b',{},['الصورة الأصلية'])]);
var bcap=h('div',{class:'dk-bcap'},[cb,rs,fi]);
 var si=function(cls,k,val,lab,fn){var c=h(fn?'button':'div',fn?{type:'button',class:'dk-st '+cls,onclick:fn}:{class:'dk-st '+cls},[h('span',{class:'dk-sti'}),h('div',{class:'dk-stv'},[h('b',{},[val]),h('small',{},[lab])])]);c.firstChild.innerHTML=SI[k];return c};
 SI.sv='<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="17" fill="#2f6bd6"/><path d="M12 14h16M12 20h16M12 26h10" stroke="#fff" stroke-width="2.4" stroke-linecap="round" fill="none"/></svg>';SI.fr=JB_IC.fire.replace(' width="18" height="18"','');SI.wk=JB_IC.cal.replace(' width="18" height="18"','');
 var wkN=0;try{wkN=weekCount()}catch(e){}
 var strip=h('div',{class:'dk-strip dk-strip6'},[si('b','sv',String(ans),'تم الحل'),si('g','ok',String(acc),'نسبة الصح'),si('y','fr',String(streakNow()),'أيام متتالية'),si('g','wk',String(wkN),'إنجاز هذا الأسبوع'),si('y','star',String(favItems().length),'المفضلة',function(){go('fav')}),si('b','bars',Math.min(gn,GOAL)+' / '+GOAL,'هدف اليوم')]);
 var tiles=h('div',{class:'dk-tiles'},[tl('on','e','المذاكرة','ابدأ المذاكرة الآن',function(){go('study')}),tl('','d','الاختبار العشوائي','اختبار سريع ومتنوع',function(){go('rcfg')}),tl('','x','أخطائي','مراجعة الأسئلة الخاطئة',function(){go('mist')}),tl('','p','تقدمي','النتائج والتقارير',function(){go('rsl')})]);
 var xv=examGet(),xd=xv?examDays(xv):null,xs=xd===null?'لا يوجد موعد محدد':xd<0?'الامتحان خلص':xd===0?'النهاردة':'بعد '+xd+' يوم',xsub=xd===null?'اضغط لتحديد موعد الامتحان':'موعد الامتحان: '+xv;
 var ex=h('button',{type:'button',class:'dk-card dk-exc',onclick:examDlg},[h('div',{class:'dk-ch'},[h('span',{class:'dk-chi'}),h('b',{},['الامتحانات القادمة'])]),h('div',{class:'dk-exb'},[h('div',{},[h('b',{},[xd===null?xs:'امتحانك']),h('small',{},[xsub]),xd===null?null:h('em',{},[xs])]),h('i',{class:'dk-arr'},['\u2190'])])]);ex.querySelector('.dk-chi').innerHTML=dkSvg('cal',26);
 if(window.AtlForum&&AtlForum.canSee&&AtlForum.canSee()){ex=h('button',{type:'button',class:'fr-fb fr-dkb',onclick:function(){window.AtlForum.open()}});ex.innerHTML='<span class="fr-fba"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 10h8M8 14h5"/><path d="M21 12a8.5 8.5 0 0 1-8.5 8.5c-1.5 0-3-.4-4.2-1L3 21l1.6-4.3A8.5 8.5 0 1 1 21 12z"/></svg></span><span class="fr-fbt"><b>منتدى الأسئلة</b><span class="fr-fben">Questions Forum</span><small>اسأل وناقش أسئلة المحاضرات مع زمايلك، من غير ما حد يعرف اسمك</small></span>'}
var sgS=null;try{sgS=sugScan().S}catch(e){}
 var sgT,sgB,sgGo=sugGo;
 if(!sgS||!sgS.a){sgT=h('p',{},['ابدأ كويز وأنا هتعلّم نقاط ضعفك وأقترح عليك تذاكر إيه']);sgB='ابدأ الآن';sgGo=function(){go('study')}}
 else if(sgS.w){sgT=h('p',{},['ركّز على '+sgS.x.name+': '+Math.round(sgS.w*100/Math.max(1,sgS.a))+'% نقاط ضعف ('+sgS.w+' من '+sgS.a+' إجابة)']);sgB='ذاكر نقاط ضعف '+sgS.x.name}
 else if(sgS.d3.length){sgT=h('p',{},[sgS.x.name+': '+sgS.d3.length+' سؤال مستحق للمراجعة']);sgB='ابدأ المراجعة'}
 else{sgT=h('p',{},['كمّل '+sgS.x.name+': فيه أسئلة جديدة لسه ما حليتهاش']);sgB='كمّل '+sgS.x.name}
 var tip=h('div',{class:'dk-card dk-tipc dk-sugc'},[h('div',{class:'dk-ch'},[h('span',{class:'dk-chi y'}),h('b',{},['اقتراح للمذاكرة'])]),h('div',{class:'dk-tq dk-sgq'},[sgT,h('button',{type:'button',class:'dk-sgb',onclick:sgGo},[sgB])])]);tip.querySelector('.dk-chi').innerHTML=dkSvg('bulb',28);
 var lgb=h('button',{type:'button',class:'dk-more-b',disabled:lg?false:true,onclick:lfn},[h('b',{},['أكمل من حيث وقفت']),h('small',{},[lg?(lt2+' · Q'+(lg.p+1)):'لسه ما بدأتش'])]);
 var sgb=h('button',{type:'button',class:'dk-more-b',onclick:sugGo},[h('b',{},['اقترح']),h('small',{},[sugInfo().t])]);
 DKH.appendChild(ban);DKH.appendChild(bcap);DKH.appendChild(strip);DKH.appendChild(tiles);DKH.appendChild(h('div',{class:'dk-bot'},[tip,ex]));
 wrap.insertBefore(DKH,wrap.firstChild)}catch(e){}
 var f=h('div');f.appendChild(hero);f.appendChild(wrap);f.appendChild(tabs('home'));return f}
function loginView(){
 var nm=h('input',{class:'atl-in',type:'text',placeholder:'مثال: أحمد محمد',autocomplete:'off',maxlength:'30','aria-label':'الاسم'});
 var pn=h('input',{class:'atl-in',type:'password',inputmode:'numeric',placeholder:'4 أرقام على الأقل',autocomplete:'off',maxlength:'12','aria-label':'الرقم السري'});
 var mode='in',goBtn=null;
 var chIn=h('button',{type:'button',class:'atl-segb','aria-pressed':'true'},['دخول']),chUp=h('button',{type:'button',class:'atl-segb','aria-pressed':'false'},['حساب جديد']);
 function setMode(m){mode=m;chIn.setAttribute('aria-pressed',String(m==='in'));chUp.setAttribute('aria-pressed',String(m==='up'));if(goBtn)goBtn.textContent=m==='in'?'دخول':'إنشاء الحساب';msg.style.display='none'}
 chIn.addEventListener('click',function(){setMode('in')});chUp.addEventListener('click',function(){setMode('up')});
 var msg=h('div',{class:'atl-note warn',style:'display:none'});
 function say(t){msg.textContent=t;msg.style.display='block'}
 var ta=h('textarea',{class:'atl-in',rows:'3',placeholder:'الصق كود النقل هنا'});
 function fld(lbl,ic,inp,extra){return h('div',{class:'atl-fld'},[h('div',{class:'atl-fl'},[h('i',{},[ic]),lbl]),h('div',{class:'atl-fw'},[inp,extra||null])])}
 var eye=h('button',{type:'button',class:'atl-eye','aria-label':'إظهار أو إخفاء الرقم السري',onclick:function(){var sh=pn.type==='password';pn.type=sh?'text':'password';this.textContent=sh?'🙈':'👁️';pn.focus()}},['👁️']);
 nm.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();pn.focus()}});
 pn.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();goBtn.click()}});
 var w=h('div',{class:'atl-lcard'},[
  h('h2',{class:'atl-lt'},['ادخل باسمك']),
  h('p',{class:'atl-sm'},['اكتب اسمك وPIN. لو عندك حساب اختار "دخول"، ولو أول مرة اختار "حساب جديد" (الاسم مينفعش يتكرر)، وتقدمك بيظهر على أي جهاز تدخل منه. الـPIN أرقام بس، فاختار رقم مش سهل (6 أرقام أحسن).']),
  h('div',{class:'atl-seg',role:'group'},[chIn,chUp]),fld('الاسم','👤',nm),fld('الرقم السري','🔒',pn,eye),msg,
  (goBtn=h('button',{type:'button',class:'atl-btn p atl-go',style:'width:100%',onclick:function(){
   var n=nm.value.trim(),p=pn.value.trim();
   if(!n){say('اكتب الاسم');return}
   if(mode==='up'&&!nameOk(n)){say('الاسم لازم يكون اسم ثنائي على الأقل (اسمين أو أكتر) بحروف عربي أو إنجليزي، من غير أرقام');return}
   if(!/^[0-9]{4,12}$/.test(p)){say('الـPIN لازم يكون أرقام فقط، 4 على الأقل');return}
   var k=pkey(n),btn=this,SU=mode==='up';btn.disabled=true;say(SU?'جاري التحقق...':'جاري الدخول...');
   function done(){btn.disabled=false}
   derive(k,p).then(function(dh){
    return rpc('atlas_login',{p_name:n,p_pin:dh,p_create:false}).then(function(r0){
     if(SU&&r0.status==='none')return rpc('atlas_login',{p_name:n,p_pin:dh,p_create:true}).then(function(r2){return r2.status==='created'?r2:(r2.status==='ok'||r2.status==='bad'||r2.status==='locked'?{status:'taken'}:r2)});
     if(SU)return r0.status==='none'?r0:(r0.status==='banned'?r0:{status:'taken'});
     return r0}).then(function(r){
     if(r.status==='ok'||r.status==='created'){var o=profs(),old=o[k],dirty=r.status==='created'||!!(old&&(old.dirty||!old.dh));
      o[k]={name:r.name||n,dh:dh,dirty:dirty};lsset('atlas.profiles',JSON.stringify(o));CUR=k;applyRemote(r.data,dirty);setCur(k);ISADM=!!r.admin;PERMS=r.perms||[];BAN=false;if(dirty)pushNow();xPull();refreshQE();refreshContent();go('home')}
     else if(r.status==='taken'){say('الاسم ده مستخدم قبل كده. اختار اسم تاني (زوّد اسمك التاني أو رقم). لو ده حسابك اختار "دخول".');done()}
     else if(r.status==='none'){say('الاسم ده مش مسجل. لو أول مرة اختار "حساب جديد".');done()}
     else if(r.status==='bad'){say('الـPIN غلط للاسم ده');done()}
     else if(r.status==='name'){say('الاسم لازم يكون اسم ثنائي على الأقل (اسمين أو أكتر) بحروف عربي أو إنجليزي، من غير أرقام');done()}
     else if(r.status==='locked'){say('الحساب مقفول مؤقتاً بعد محاولات غلط كتير. جرّب بعد 10 دقايق.');done()}
     else if(r.status==='banned'){say('الحساب ده محظور من المنصة. لو تفتكر ده غلط كلم الأدمن.');done()}
     else{say('الاسم أو الـPIN مش مقبول');done()}
    })
   }).catch(function(e){
    var o=profs(),pr=o[k];
    if(pr&&pr.dh&&e&&e.message!=='nocrypto'){derive(k,p).then(function(dh){if(dh===pr.dh){CUR=k;setCur(k);go('home')}else{say('الـPIN غلط للاسم ده');done()}})}
    else{say('مفيش اتصال بالإنترنت. اتصل وجرّب تاني.');done()}
   })}},['دخول'])),
  h('div',{class:'atl-note warn atl-wi',style:'margin-top:10px'},['الاسم والـPIN مهمين جدًا لحفظ تقدمك. احفظهم، ولو نسيتهم مش هتقدر ترجع لتقدمك.']),
  h('details',{class:'atl-xf'},[h('summary',{},[h('i',{},['📲']),'عندك كود نقل من جهاز تاني؟']),ta,
  h('button',{type:'button',class:'atl-btn',style:'width:100%;margin-top:8px',onclick:function(){try{importCode(ta.value);if(CUR&&profs()[CUR]){go('home')}else say('تم استلام التقدم. سجّل دخول بحسابك وهيتضاف له — خد بالك: هيتضاف لأول حساب يدخل على الجهاز ده.')}catch(e){say('الكود مش صحيح')}}},['استيراد'])])]);
 var d=h('div');d.appendChild(h('div',{class:'atl-hero atl-hl'},[brandEl(),h('p',{},['دفعة 19 قنا'])]));d.appendChild(h('div',{class:'atl-wrap atl-lshell'},[w]));return d}
function xferView(){
 var code=exportCode();
 var ta=h('textarea',{class:'atl-in',rows:'6',readonly:'readonly'});ta.value=code||'ملف الضيف مفيهوش كود نقل';
 var w=h('div',{class:'atl-wrap',style:'padding-top:16px'},[
  h('p',{class:'atl-sm'},['التقدم محفوظ على الجهاز ده بس. عشان تنقله لجهاز تاني: انسخ الكود ده وفي الجهاز التاني اختار "استيراد" من شاشة الدخول. الكود فيه تقدمك بس، من غير الاسم أو الـPIN، وتقدر تدخل بيه على حساب تاني. احتفظ بيه لنفسك.']),ta,
  h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:8px',onclick:function(){ta.select();try{navigator.clipboard.writeText(ta.value)}catch(e){document.execCommand('copy')}this.textContent='اتنسخ'}},['نسخ الكود'])]);
 var d=h('div');d.appendChild(top('كود النقل',null,function(){go('home')}));d.appendChild(w);return d}
var SUBC={anat:'#2f6fe0',histo:'#7b5cf0',patho:'#e0527a',bio:'#22b36b',micro:'#14a8b8',para:'#e0a31a',pharma:'#f08a2c',physio:'#2d9cdb'};function subTile(id){try{if(!id||!window.PMI||!window.PMI[id])return null;var t=h('span',{class:'atl4-si',style:'--c:'+(SUBC[id]||'#2f6fe0')});t.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+window.PMI[id]+'</svg>';return t}catch(e){return null}}
function LF(x){return window.innerWidth<768?'\u2066'+x+'\u2069':x}
function setNm(k){var sj=subjOfSet(k);if(sj)return sj.name;var r=null;try{var P=window.__ATLPART||{};Object.keys(P).forEach(function(p){P[p].forEach(function(x){if(((x.quizzes&&x.quizzes[0])||x.id)===k||x.id===k)r=x})})}catch(e){}if(r&&r.name)return r.name;var t=SETS[k]&&SETS[k].title;if(t&&t!==k)return t;return String(k).replace(/^(hm|v3)-(mid|fin)-?/,'').replace(/[-_]+/g,' ').replace(/^./,function(c){return c.toUpperCase()})||String(k)}
function subjOfSet(k){var r=null;SUBJECTS.forEach(function(x){if(x.quizzes.indexOf(k)>=0)r=x});return r}
var MQ=null;
function mqStart(sid){var ml=srMistSort(mistakesList()).filter(function(m){if(!sid)return true;var x=subjOfSet(m.set.id);return x&&x.id===sid});if(!ml.length)return;MQ={l:ml.map(function(m){return {s:m.set.id,n:m.it.n}}),i:0,p:'',ok:0,bad:0,sid:sid||'',t0:Date.now()};go('mqz')}
function mqView(){var w=h('div',{class:'atl-wrap',style:'padding-top:14px'}),back=function(){MQ=null;exitMist()};
 if(!MQ||!MQ.l.length){var d0=h('div');d0.appendChild(top('اختبار أخطائي',null,back));return d0}
 if(MQ.i>=MQ.l.length){if(!MQ.t1)MQ.t1=Date.now();var tot=MQ.l.length,ok=MQ.ok,bad=MQ.bad,sk=Math.max(0,tot-ok-bad),pc=tot?Math.round(ok*100/tot):0,C=2*Math.PI*48.5,gl=C*ok/tot,ol=C*bad/tot,ttl=pc>=90?'دحيح':pc>=75?'شغل كويس':pc>=60?'ماشي كويس':pc>=40?'محتاج تراجع':'محتاج مذاكرة تاني',sub=pc>=90?'مستوى عالي جدا. كمّل كده.':pc>=75?'قريب جدا من القمة.':pc>=60?'كمّل وراجع الأخطاء.':pc>=40?'لسه فيه مجال تتحسن. ابدأ بمراجعة الأخطاء.':'ارجع للدروس الأول وبعدين حاول تاني.';
  var dn=h('div',{class:'atl4-dn'});dn.innerHTML='<svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48.5" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="15"/><circle cx="56" cy="56" r="48.5" fill="none" stroke="#2e9d5b" stroke-width="15" stroke-dasharray="'+gl.toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 56 56)"/><circle cx="56" cy="56" r="48.5" fill="none" stroke="#d9722c" stroke-width="15" stroke-dasharray="'+ol.toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="-'+gl.toFixed(1)+'" transform="rotate(-90 56 56)"/></svg><div class="c0"><b>'+pc+'%</b><small><bdi dir="ltr">'+ok+' / '+tot+'</bdi></small></div>';
  w.appendChild(h('div',{class:'atl4-hero'},[dn,h('div',{class:'atl4-hm'},[h('h2',{},[ttl]),h('div',{class:'s1'},[sub+(bad?' اللي غلطت فيه لسه في أخطائي.':' كل أخطائك اتصححت!')])])]));
  var sv=function(ph){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+ph+'</svg>'},t3=h('div',{class:'atl4-t3'});
  [[ok,'اتصلحت','ok','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/>'],[bad,'لسه غلط','bad','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M10 10l4 4m0 -4l-4 4"/>'],[sk,'اتسابت','u','<path d="M8.56 3.69a9 9 0 0 0 -2.92 1.95"/><path d="M3.69 8.56a9 9 0 0 0 -.69 3.44"/><path d="M3.69 15.44a9 9 0 0 0 1.95 2.92"/><path d="M8.56 20.31a9 9 0 0 0 3.44 .69"/><path d="M15.44 20.31a9 9 0 0 0 2.92 -1.95"/><path d="M20.31 15.44a9 9 0 0 0 .69 -3.44"/><path d="M20.31 8.56a9 9 0 0 0 -1.95 -2.92"/><path d="M15.44 3.69a9 9 0 0 0 -3.44 -.69"/>']].forEach(function(x){var c0=h('div',{class:'atl4-t '+x[2]}),ic=h('span',{class:'tl'});ic.innerHTML=sv(x[3]);c0.appendChild(ic);c0.appendChild(h('div',{},[h('b',{},[String(x[0])]),h('small',{},[x[1]])]));t3.appendChild(c0)});w.appendChild(t3);
  var ms=MQ.t1-(MQ.t0||MQ.t1);if(MQ.t0&&ms>1000&&ms<86400000){var fm=function(m2){var sc=Math.round(m2/1000),mm=Math.floor(sc/60),r=sc%60;return mm+':'+(r<10?'0':'')+r},t2=h('div',{class:'atl4-t2'});[[fm(ms),'الوقت الكلي','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M12 7v5l3 3"/>'],[Math.round(ms/tot/1000)+' ثانية','متوسط السؤال','<path d="M10 2h4"/><path d="M12 14l3 -3"/><path d="M12 21a8 8 0 1 0 0 -16a8 8 0 0 0 0 16"/>']].forEach(function(x){var c0=h('div',{class:'atl4-t'}),ic=h('span',{class:'tl'});ic.innerHTML=sv(x[2]);c0.appendChild(ic);c0.appendChild(h('div',{},[h('b',{style:'font-size:18px'},[x[0]]),h('small',{},[x[1]])]));t2.appendChild(c0)});w.appendChild(t2)}
  if(MQ.res&&MQ.res.length){var sm={};MQ.res.forEach(function(r){var sj=subjOfSet(r.s),k=sj?sj.name:r.s;(sm[k]=sm[k]||{o:0,n:0,id:sj&&sj.id}).n++;if(r.ok)sm[k].o++});var lw=h('div',{class:'atl4-card'},[h('h3',{},['اتصلح كام في كل مادة'])]);Object.keys(sm).forEach(function(k){var x=sm[k],pp=Math.round(x.o*100/x.n);lw.appendChild(h('div',{class:'atl4-ls'},[h('div',{class:'atl4-lh'},[h('span',{class:'nm'},[subTile(x.id),k,h('small',{},[x.o+'/'+x.n])].filter(Boolean)),h('span',{class:'pl '+(pp>=75?'g':pp>=50?'m':'l')},[pp+'%'])]),h('div',{class:'atl4-sb'},[h('i',{style:'width:'+pp+'%;background:#2e9d5b'}),h('i',{style:'width:'+(100-pp)+'%;background:#d9722c'})])]))});w.appendChild(lw);
   var mw=h('div',{class:'atl4-card'},[h('h3',{},['خريطة الأسئلة'])]),mg=h('div',{class:'atl4-map'});MQ.res.forEach(function(r,ix){mg.appendChild(h('span',{class:'atl4-q '+(r.ok?'ok':'bad'),style:'display:flex;align-items:center;justify-content:center'},[String(ix+1)]))});mw.appendChild(mg);mw.appendChild(h('div',{class:'atl4-lg'},[h('span',{class:'ok'},['اتصلحت']),h('span',{class:'bad'},['لسه غلط'])]));w.appendChild(mw);
   var rem=MQ.res.filter(function(r){return !r.ok});if(rem.length){w.appendChild(h('h2',{},['الأخطاء اللي فاضلة']));rem.forEach(function(r){var st=SETS[r.s],it2=st&&st.items.filter(function(x){return x.n===r.n})[0];if(!it2)return;w.appendChild(h('div',{class:'atl-card'},[h('span',{style:'flex:1'},[h('div',{class:'t'},['Q'+r.n+' · '+exc(it2.q)]),h('div',{class:'s'},['لسه غلط، والصح '+it2.a])])]))})}}
  var sidv=MQ.sid;w.appendChild(h('button',{type:'button',class:'atl-btn p atl4-rv',onclick:function(){var sd=MQ.sid;MQ=null;mqStart(sd);if(!MQ)exitMist();else render()}},['اختبرني تاني']));w.appendChild(h('button',{type:'button',class:'atl-btn atl4-rv atl4-sec',onclick:back},['رجوع لأخطائي']));var d1=h('div');d1.appendChild(top('اختبار أخطائي',MQ.l.length+' سؤال',back));d1.appendChild(w);return d1}
 var cur=MQ.l[MQ.i],set=SETS[cur.s],it=set.items.filter(function(x){return x.n===cur.n})[0],L2='ABCDE',pk=MQ.p;
 var c=h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},[set.title+' · Question '+it.n])]),h('div',{style:'margin:6px 0'},[srcTag(it)]),h('p',{class:'atl-qt'},[it.q])]);
 it.o.forEach(function(o,i){var l=L2[i],cls='atl-o';if(pk){if(l===it.a)cls+=' ok';else if(l===pk)cls+=' bad'}
  c.appendChild(h('button',{type:'button',class:cls,style:'width:100%;text-align:inherit',onclick:function(){if(MQ.p)return;MQ.p=l;srAns(cur.s,it.n,l===it.a);(MQ.res=MQ.res||[]).push({s:cur.s,n:it.n,ok:l===it.a});var p=load(cur.s);if(l===it.a){p[it.n]=it.a;MQ.ok++;if(bdOn()){var gx=bdGet();gx.fx=(gx.fx||0)+1;bdSet(gx)}}else{p[it.n]=l;MQ.bad++}save(cur.s,p,1);render()}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
 if(pk){var ax2=aiExplain(cur.s,it,pk);if(ax2)c.appendChild(ax2)}
 w.appendChild(c);
 if(pk)w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:8px',onclick:function(){MQ.i++;MQ.p='';render();window.scrollTo(0,0)}},[MQ.i+1>=MQ.l.length?'النتيجة':'التالي']));
 var d=h('div');d.appendChild(top('اختبار أخطائي',(MQ.i+1)+' / '+MQ.l.length,function(){askYes('تخرج من الاختبار؟ مفيش حاجة هتتمسح، إجاباتك اللي جاوبتها محفوظة.',back,'نعم، اخرج')}));d.appendChild(w);return d}
function mistMods(){var all=mistakesList(),w=h('div',{class:'atl-wrap',style:'padding-top:14px'});
 w.appendChild(h('button',{type:'button',class:'atl-card',onclick:function(){go('mist:mod')}},[ico('🩸'),h('span',{style:'flex:1'},[h('div',{class:'t'},['Blood Module']),h('div',{class:'s'},[all.length?all.length+' سؤال غلط':'مفيش أخطاء'])]),h('span',{class:'atl-tag'+(all.length?' warn':'')},[String(all.length)])]));
 var d=h('div');d.appendChild(top('أخطائي','اختار الموديول',function(){exitMist()}));d.appendChild(w);return d}

var FAVK=function(){return 'atlas.fav.'+CUR},FAVM=function(){return 'atlas.favm.'+CUR},FAVT=0;
function favMap(){var m=null;try{m=JSON.parse(lsget(FAVM())||'null')}catch(e){m=null}
 if(!m||typeof m!=='object'||Array.isArray(m)){m={};try{var o=JSON.parse(lsget(FAVK())||'[]');if(Array.isArray(o))o.forEach(function(x){if(typeof x==='string'&&/^[a-z0-9_]{1,30}[|][0-9]{1,5}$/.test(x))m[x]=[1,1]})}catch(e){}lsset(FAVM(),JSON.stringify(m))}return m}
function favSave(m){lsset(FAVM(),JSON.stringify(m))}
function favList(){var m=favMap(),ks=Object.keys(m).filter(function(k){return m[k][1]===1});ks.sort(function(a,b){return m[a][0]-m[b][0]});return ks}
function favHas(k,n){var e=favMap()[k+'|'+n];return !!(e&&e[1]===1)}
function favTog(k,n){var m=favMap(),id=k+'|'+n,on=!(m[id]&&m[id][1]===1);m[id]=[Date.now(),on?1:0];var cut=Date.now()-60*86400000;Object.keys(m).forEach(function(x){if(m[x][1]===0&&m[x][0]>1&&m[x][0]<cut)delete m[x]});favSave(m);favPush();return on}
function favMerge(a,b){var out={},ch=false;Object.keys(a).forEach(function(k){out[k]=a[k]});Object.keys(b||{}).forEach(function(k){var v=b[k];if(!/^[a-z0-9_]{1,30}[|][0-9]{1,5}$/.test(k)||!Array.isArray(v)||v.length!==2||typeof v[0]!=='number'||(v[1]!==0&&v[1]!==1))return;if(!out[k]||v[0]>out[k][0]){out[k]=[v[0],v[1]];ch=true}});return {m:out,ch:ch}}
function favPush(){var pr=profs()[CUR];if(!pr||!pr.dh||CUR==='~guest')return;clearTimeout(FAVT);var me=CUR;FAVT=setTimeout(function(){var p=profs()[CUR];if(me!==CUR||!p||!p.dh)return;rpc('atlas_fav_set',{p_name:p.name,p_pin:p.dh,p_favs:favMap()}).catch(function(){})},2000)}
function favPull(){var pr=profs()[CUR];if(!pr||!pr.dh||CUR==='~guest')return;var me=CUR;rpc('atlas_fav_get',{p_name:pr.name,p_pin:pr.dh}).then(function(r){if(me!==CUR||!r||r.status!=='ok'||!r.favs||typeof r.favs!=='object'||Array.isArray(r.favs))return;var loc=favMap(),g=favMerge(loc,r.favs);if(g.ch){favSave(g.m);if(state.view==='home'||state.view==='fav')bgRender(0)}var sv=JSON.stringify(r.favs),mm=JSON.stringify(g.m);if(Object.keys(g.m).length&&(g.ch||Object.keys(g.m).some(function(k){return !r.favs[k]||r.favs[k][0]!==g.m[k][0]||r.favs[k][1]!==g.m[k][1]})))favPush()}).catch(function(){})}
function favItems(){var out=[];favList().forEach(function(id){var a=id.split('|'),set=SETS[a[0]],n=+a[1];if(!set)return;var idx=-1;set.items.forEach(function(it,i){if(it.n===n)idx=i});if(idx>=0)out.push({set:set,it:set.items[idx],idx:idx})});return out.reverse()}
function starSvg(on){var ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg');s.setAttribute('viewBox','0 0 24 24');s.setAttribute('width','22');s.setAttribute('height','22');s.setAttribute('aria-hidden','true');var q=document.createElementNS(ns,'path');q.setAttribute('d','M12 2.6l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.4l-5.9 3.3 1.3-6.6L2.5 9.5l6.6-.8z');q.setAttribute('stroke-linejoin','round');s.appendChild(q);return s}
function favBtn(k,n,onchg){var on=favHas(k,n),b=h('button',{type:'button',class:'atl-fav'+(on?' on':''),'aria-pressed':String(on),'aria-label':on?'شيل من المفضلة':'ضيف للمفضلة',title:on?'في المفضلة':'ضيف للمفضلة'},[]);b.appendChild(starSvg()); b.onclick=function(e){e.stopPropagation();var v=favTog(k,n);b.className='atl-fav'+(v?' on pop':'');b.setAttribute('aria-pressed',String(v));b.setAttribute('aria-label',v?'شيل من المفضلة':'ضيف للمفضلة');b.title=v?'في المفضلة':'ضيف للمفضلة';if(onchg)onchg(v)};return b}
function favView(){var w=h('div',{class:'atl-wrap',style:'padding-top:14px'}),L2='ABCDE',it0=favItems();
 if(!it0.length)w.appendChild(h('div',{class:'atl-note warn',style:'text-align:center'},['لسه مفيش أسئلة في المفضلة. دوس على النجمة ⭐ في أي سؤال عشان تضيفه هنا.']));
 it0.forEach(function(m){var it=m.it,pk=(load(m.set.id)||{})[it.n];
  var c=h('div',{class:'atl-q atl-fq'},[h('div',{class:'atl-qm'},[h('span',{},[m.set.title+' · Question '+it.n])]),(m.set.images&&m.set.images[it.n-1])?h('img',{class:'atl-qi',src:m.set.images[it.n-1],decoding:'async',alt:'Image for question '+it.n}):null,h('p',{class:'atl-qt'},[it.q])]);
  c.appendChild(favBtn(m.set.id,it.n,function(){setTimeout(function(){render()},260)}));
  it.o.forEach(function(o,i){var l=L2[i],cls='atl-o';if(m.set.key&&pk){if(l===it.a)cls+=' ok';else if(l===pk)cls+=' bad'}c.appendChild(h('div',{class:cls},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
  c.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:8px',onclick:function(){state={view:'quiz:'+m.set.id,pos:m.idx,sec:'',wrong:false};render();window.scrollTo(0,0)}},['افتح في الاختبار']));
  w.appendChild(c)});
 var d=h('div');d.appendChild(top('المفضلة',it0.length+' سؤال',function(){goBack('home')}));d.appendChild(w);return d}
function mistParts(){var all=mistakesList(),w=h('div',{class:'atl-wrap',style:'padding-top:14px'});
 w.appendChild(h('button',{type:'button',class:'atl-card',onclick:function(){go('mist:prac')}},[ico('🔬'),h('span',{style:'flex:1'},[h('div',{class:'t'},['Practical · العملي']),h('div',{class:'s'},[all.length?all.length+' سؤال غلط':'مفيش أخطاء'])]),h('span',{class:'atl-tag'+(all.length?' warn':'')},[String(all.length)])]));
 w.appendChild(h('div',{class:'atl-card soon'},[ico('📝'),h('span',{style:'flex:1'},[h('div',{class:'t'},['Final · النهائي']),h('div',{class:'s'},['قريباً'])])]));
 var d=h('div');d.appendChild(top('Blood Module','اختار الجزء',function(){exitMist()}));d.appendChild(w);return d}
function mistView(sid){
 if(DKM.matches)return dkMist(sid);
 if(!sid)return mistMods();if(sid==='mod')return mistParts();
 var qsid=sid==='prac'?'':sid;sid=qsid;
 var all=srMistSort(mistakesList()),ml=sid?all.filter(function(m){var x=subjOfSet(m.set.id);return x&&x.id===sid}):all,w=h('div',{class:'atl-wrap',style:'padding-top:14px'});
 if(!sid){var dd=h('div');if(all.length)w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-bottom:10px',onclick:function(){mqStart('')}},['اختبار على كل أخطائي ('+all.length+')']));
  SUBJECTS.forEach(function(x){if(!x.quizzes.length)return;var n=all.filter(function(m){return subjOfSet(m.set.id)===x}).length;
   w.appendChild(h('button',{type:'button',class:'atl-card',onclick:function(){go('mist:'+x.id)}},[ico(x.name.slice(0,3)),h('span',{style:'flex:1'},[h('div',{class:'t'},[x.name]),h('div',{class:'s'},[n?n+' سؤال غلط':'مفيش أخطاء'])]),h('span',{class:'atl-tag'+(n?' warn':'')},[String(n)])]))});
  dd.appendChild(top('Practical · أخطائي',all.length+' سؤال',function(){exitMist()}));dd.appendChild(w);return dd}
 if(ml.length)w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-bottom:10px',onclick:function(){mqStart(sid)}},['اختبار على أخطاء المادة دي ('+ml.length+')']));
 if(!ml.length)w.appendChild(h('div',{class:'atl-note ok'},['مفيش أخطاء هنا. الأسئلة اللي ليها إجابات بس هي اللي بتتحسب.']));
 ml.forEach(function(m){var it=m.it,L2='ABCDE';
  var c=h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},[m.set.title+' · Question '+it.n])]),h('div',{style:'margin:6px 0'},[srcTag(it)]),h('p',{class:'atl-qt'},[it.q])]);
  it.o.forEach(function(o,i){var l=L2[i],cls='atl-o';if(l===it.a)cls+=' ok';else if(l===m.pick)cls+=' bad';c.appendChild(h('div',{class:cls},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
  c.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:8px',onclick:function(){var p=load(m.set.id);delete p[it.n];save(m.set.id,p);tombAdd(m.set.id,it.n);window.__rt=m.set.id+'|'+it.n;state={view:'quiz:'+m.set.id,pos:m.idx,sec:'',wrong:false};render();window.scrollTo(0,0)}},['حاول تاني']));
  w.appendChild(c)});
 var d=h('div');d.appendChild(top('أخطائي'+(sid?' · '+subj(sid).name:''),ml.length+' سؤال',function(){exitMist()}));d.appendChild(w);return d}
function subject(id){var s=subj(id),w=h('div',{class:'atl-wrap'});
 var SI3={patho:'🩸',micro:'🦠',para:'🪱',physio:'❤️',pharma:'💊',histo:'🧫',anat:'🦴',bio:'⚗️'};
 var tq=s.quizzes.reduce(function(a,k){return a+SETS[k].items.length},0),td=s.quizzes.reduce(function(a,k){var p=load(k);return a+SETS[k].items.filter(function(i){return p[i.n]}).length},0);
 var mn=s.quizzes.length?mistakesList().filter(function(m){return subjOfSet(m.set.id)===s}).length:0;
 var hero=h('div',{class:'atl3-sh atl-sc-'+s.id},[h('span',{class:'atl3-she'},[(s.emoji||SI3[s.id]||'📘')]),h('div',{class:'atl3-shn'},[h('b',{},[s.name]),h('small',{},[tq?td+' من '+tq+' سؤال اتحلّ':(s.pages.length?'شرائح وصور للمراجعة':'')])])]);
 if(tq){hero.appendChild(h('div',{class:'atl-bar'},[h('i',{style:'width:'+Math.round(td*100/tq)+'%'})]))}
 w.appendChild(hero);
 if(s.quizzes.length){
  w.appendChild(h('button',{type:'button',class:'atl-card atl3-mc'+(mn?' has':''),onclick:function(){go('mist:'+s.id)}},[ico('📝'),h('span',{style:'flex:1'},[h('div',{class:'t'},['أخطائي في '+s.name]),h('div',{class:'s'},[mn?mn+' سؤال غلط، راجعها':'مفيش أخطاء لسه'])]),h('span',{class:'atl-tag'+(mn?' warn':'')},[String(mn)])]));
  w.appendChild(h('h2',{},['أسئلة']))}
 s.quizzes.forEach(function(k){var q=SETS[k],p=load(k),done=q.items.filter(function(i){return p[i.n]}).length,pc=Math.round(done*100/q.items.length);
  w.appendChild(h('button',{type:'button',class:'atl-card atl3-set',onclick:function(){go('quiz:'+k)}},[ico('📋'),h('span',{style:'flex:1;min-width:0'},[h('div',{class:'t'},[q.title]),h('div',{class:'s'},[q.items.length+' questions · '+done+' answered']),h('div',{class:'atl-bar'},[h('i',{style:'width:'+pc+'%'})])]),h('span',{class:'atl-tag'},[done?pc+'%':'ابدأ'])]))});

 if(id==='para'&&!window.PCQ){loadPCQ();w.appendChild(pcqWait())}
 if(id==='para'&&window.PCQ){var pp=load('pcq'),pd=PCQ.filter(function(q){return pp[q.n]}).length,pr=PCQ.filter(function(q){return pp[q.n]&&pp[q.n].r}).length;w.appendChild(h('h2',{},['اكتب الإجابة']));w.appendChild(h('button',{type:'button',class:'atl-card atl3-set',onclick:function(){go('pcq')}},[ico('✍️'),h('span',{style:'flex:1;min-width:0'},[h('div',{class:'t'},['Para Practical Complete']),h('div',{class:'s'},[PCQ.length+' slides · '+pd+' answered · '+pr+' right']),h('div',{class:'atl-bar'},[h('i',{style:'width:'+(pd/PCQ.length*100)+'%'})])]),h('span',{class:'atl-tag'},['من الملفات'])]))}
 if(s.pages.length)w.appendChild(h('h2',{},['شرائح وملفات']));
 s.pages.forEach(function(g){w.appendChild(h('button',{type:'button',class:'atl-card atl3-set',onclick:function(){go('pg:'+g.id)}},[ico('🖼️'),h('span',{style:'flex:1;min-width:0'},[h('div',{class:'t'},[g.title]),h('div',{class:'s'},[g.pages.length+' pages'])])]))});
 var d=h('div');d.appendChild(top(s.name,null,function(){go('prac')}));d.appendChild(w);return d}

function lev(a,b){var m=a.length,n=b.length,i,j,d=[];for(i=0;i<=m;i++){d[i]=[i]}for(j=0;j<=n;j++)d[0][j]=j;for(i=1;i<=m;i++)for(j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));return d[m][n]}
function words(t){return String(t).toLowerCase().replace(/[^a-z0-9\u0600-\u06ff]+/g,' ').trim().split(' ').filter(Boolean)}
function hasWord(ws,k){for(var i=0;i<ws.length;i++){var w=ws[i];if(w===k)return true;var tol=k.length>=8?2:(k.length>=5?1:0);if(tol&&Math.abs(w.length-k.length)<=tol&&lev(w,k)<=tol)return true}return false}
function gradeField(f,txt){var ws=words(txt);if(!ws.length)return false;var hit=0;f.k.forEach(function(g){if(g.some(function(k){return hasWord(ws,k)}))hit++});return hit>=f.m}

function doneScr(title,back,stats,msg,rows,again){var w=h('div',{class:'atl-wrap'});
 if(msg)w.appendChild(h('div',{class:'atl-note ok',style:'text-align:center;font-weight:700;margin:12px 0'},[msg]));
 w.appendChild(h('div',{class:'atl-stats atl-stats3'},stats.map(function(s){return h('div',{class:'atl-stat'},[h('b',{},[String(s[0])]),h('span',{},[s[1]])])})));
 if(rows&&rows.length){w.appendChild(h('h2',{},['الأسئلة اللي غلطت فيها']));rows.forEach(function(r){w.appendChild(h('button',{type:'button',class:'atl-card',onclick:r[2]},[ico(String(r[0])),h('span',{style:'flex:1'},[h('div',{class:'t'},['سؤال '+r[0]]),h('div',{class:'s'},[r[1]])])]))})}
 w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:again},['راجع الأسئلة']),h('button',{type:'button',class:'atl-btn p',onclick:back},['خروج'])]));
 var d=h('div');d.appendChild(top(title,null,back));d.appendChild(w);return d}
function phqView(){
 if(state.res)return doneScr('Physiology of blood · أسئلة الملف',function(){go('sub:physio')},[[PHQ.length,'سؤال']],'🎉 خلّصت كل أسئلة الملف',null,function(){state.res=false;state.pos=0;state.sec='';state.show=false;window.__qin=true;render();window.scrollTo(0,0)});
 var secs=[];PHQ.forEach(function(x){if(secs.indexOf(x.s)<0)secs.push(x.s)});
 var list=PHQ.map(function(x,i){x.n=i+1;return x}).filter(function(x){return !state.sec||x.s===state.sec});
 var idx=Math.min(state.pos,Math.max(list.length-1,0)),cur=list[idx],w=h('div',{class:'atl-wrap'});

 var c=h('div',{class:'atl-chips'});[''].concat(secs).forEach(function(x){c.appendChild(h('button',{type:'button',class:'atl-chip','aria-pressed':String(state.sec===x),onclick:function(){state.sec=x;state.pos=0;state.show=false;window.__qin=true;render()}},[x||'All']))});w.appendChild(c);
 var g=h('div',{class:'atl-grid'});list.forEach(function(x,i){g.appendChild(h('button',{type:'button',class:'atl-g'+(i===idx?' cur':''),onclick:function(){state.pos=i;state.show=false;window.__qin=true;render()}},[String(x.n)]))});w.appendChild(g);
 if(cur){
  var card=h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},['Q '+cur.n+' of '+PHQ.length]),h('span',{},[cur.s+' · file p.'+cur.p])]),h('p',{class:'atl-qt'},[cur.q])]);
  if(!state.show)card.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:8px',onclick:function(){state.show=true;render()}},['اظهر الإجابة']));
  else{
   cur.a.forEach(function(t){card.appendChild(h('div',{class:'atl-note ok',style:'direction:ltr;text-align:start;margin-top:6px'},[t]))})}
  w.appendChild(card);
  w.appendChild(h('div',{class:'atl-nav atl-pn'},[h('button',{type:'button',class:'atl-btn',disabled:idx===0?'':false,onclick:function(){window.__qin=true;window.__qd='p';state.pos=idx-1;state.show=false;window.__qin=true;render();qTop()}},['← Previous']),h('button',{type:'button',class:'atl-btn p','data-done':idx>=list.length-1?'1':null,onclick:function(){if(idx>=list.length-1){state.res=true;window.__qin=true;render();window.scrollTo(0,0);return}window.__qin=true;window.__qd='n';state.pos=idx+1;state.show=false;window.__qin=true;render();qTop()}},[idx>=list.length-1?'Done ✓':'Next →'])]))}
 var d=h('div');d.appendChild(top('Physiology of blood · أسئلة الملف',PHQ.length+' سؤال',function(){go('sub:physio')}));d.appendChild(w);return d}
function pcqView(){
 if(!window.PCQ){loadPCQ();var dw=h('div');dw.appendChild(top('Para Practical Complete','',function(){go('sub:para')}));var ww=h('div',{class:'atl-wrap'});ww.appendChild(pcqWait());dw.appendChild(ww);return dw}
 var p=load('pcq'),w=h('div',{class:'atl-wrap'}),done=PCQ.filter(function(q){return p[q.n]}).length,right=PCQ.filter(function(q){return p[q.n]&&p[q.n].r}).length;
 if(state.res)return doneScr('Para Practical Complete',function(){go('sub:para')},[[right+' / '+PCQ.length,'صح'],[done,'اتحل'],[PCQ.length-done,'من غير إجابة']],done===PCQ.length&&right===PCQ.length?'ممتاز! كل إجاباتك صح.':null,PCQ.filter(function(q){return p[q.n]&&!p[q.n].r}).map(function(q){return [q.n,'غلط، ادخل راجعها',function(){state.res=false;state.wrong=false;state.pos=PCQ.indexOf(q);window.__qin=true;render();window.scrollTo(0,0)}]}),function(){state.res=false;state.pos=0;state.wrong=false;window.__qin=true;render();window.scrollTo(0,0)});
 var list=PCQ.filter(function(q){return !state.wrong||(p[q.n]&&!p[q.n].r)});
 var idx=Math.min(state.pos,Math.max(list.length-1,0)),cur=list[idx];

 w.appendChild(h('div',{class:'atl-chips'},[h('button',{type:'button',class:'atl-chip','aria-pressed':String(!!state.wrong),onclick:function(){state.wrong=!state.wrong;state.pos=0;window.__qin=true;render()}},['الغلط بس ('+PCQ.filter(function(q){return p[q.n]&&!p[q.n].r}).length+')'])]));
 var g=h('div',{class:'atl-grid'});
 list.forEach(function(q,i){var sl=p[q.n],cls='atl-g'+(i===idx?' cur':'')+(sl?(sl.r?' ok':' bad'):'');g.appendChild(h('button',{type:'button',class:cls,onclick:function(){state.pos=i;window.__qin=true;render()}},[String(q.n)]))});
 w.appendChild(g);
 if(!cur)w.appendChild(h('div',{class:'atl-note warn'},['مفيش حاجة هنا. اتصفّى الفلتر.']));
 else{var sv=p[cur.n],inputs=[];
  var card=h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},['Slide '+cur.n+' of '+PCQ.length])]),h('div',{style:'margin:6px 0'},[h('span',{class:'atl-tag'},['الإجابة من الملفات (Practical slides Para)'])]),h('img',{class:'atl-qi',src:cur.img,alt:'Slide '+cur.n})]);
  cur.f.forEach(function(f,i){
   var ok=sv&&sv.f&&sv.f[i]===1,bad=sv&&sv.f&&sv.f[i]===0;
   var inp=h('input',{class:'atl-in',type:'text',autocomplete:'off',autocapitalize:'off',spellcheck:'false',maxlength:'500',placeholder:f.l,style:'direction:ltr;text-align:start;margin:4px 0'});
   if(sv&&sv.a)inp.value=sv.a[i]||'';
   if(sv)inp.setAttribute('readonly','readonly');
   inputs.push(inp);
   card.appendChild(h('div',{style:'margin-top:10px;font-weight:700;font-size:14px'},[f.l]));
   card.appendChild(inp);
   if(sv&&sv.f){inp.style.borderColor=ok?'#3aa564':'#d9354a';inp.style.background=ok?'#e6f6ec':'#fde7ea';
    card.appendChild(h('div',{class:'atl-note '+(ok?'ok':'bad'),style:'direction:ltr;text-align:start'},[(ok?'✓ ':'✗ ')+(ok?'':'Answer: ')+f.a]))}
  });
  if(!sv){card.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:12px',onclick:function(){
    var a=inputs.map(function(x){return x.value.trim()});if(!a.some(Boolean)){inp0(inputs);return}
    var fl=cur.f.map(function(f,i){return gradeField(f,a[i])?1:0});
    p[cur.n]={r:fl.every(function(x){return x})?1:0,a:a,f:fl};save('pcq',p);setFx(!!p[cur.n].r);render()}},['تحقق'])) }
  else{
   card.appendChild(sv.r?h('div',{class:'atl-note ok',style:'font-size:16px;font-weight:700;text-align:center'},['✓ صح'+(sv.o?' (اعتبرتها صح)':'')]):h('div',{class:'atl-note bad',style:'font-size:16px;font-weight:700;text-align:center'},['✗ غلط']));
   var row=h('div',{class:'atl-nav'},[]);
   if(!sv.r)row.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){p[cur.n]={r:1,a:sv.a,f:sv.f,o:1};save('pcq',p);render()}},['اعتبرها صح']));
   row.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){delete p[cur.n];save('pcq',p);render()}},['حاول تاني']));
   card.appendChild(row)}
  card.appendChild(reportBtn('pcq',cur.n));
  w.appendChild(card);
  w.appendChild(h('div',{class:'atl-nav atl-pn'},[h('button',{type:'button',class:'atl-btn',disabled:idx===0?'':false,onclick:function(){window.__qin=true;window.__qd='p';state.pos=idx-1;window.__qin=true;render();qTop()}},['← Previous']),h('button',{type:'button',class:'atl-btn p','data-done':idx>=list.length-1?'1':null,onclick:function(){if(idx>=list.length-1){state.res=true;window.__qin=true;render();window.scrollTo(0,0);return}window.__qin=true;window.__qd='n';state.pos=idx+1;window.__qin=true;render();qTop()}},[idx>=list.length-1?'Done ✓':'Next →'])]))}
 w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:function(){askYes('تمسح كل إجاباتك في الجزء ده؟',function(){save('pcq',{});state.pos=0;state.wrong=false;render()})}},['ابدأ من الأول (يمسح إجاباتك)'])]));
 var d=h('div');d.appendChild(top('Para Practical Complete',done+' / '+PCQ.length+' answered · '+right+' right',function(){go('sub:para')}));d.appendChild(w);return d}
function inp0(a){a[0]&&a[0].focus()}
function pages(id){var g,s;SUBJECTS.forEach(function(x){x.pages.forEach(function(y){if(y.id===id){g=y;s=x}})});
 var w=h('div',{class:'atl-wrap',style:'padding-top:14px'});
 g.pages.forEach(function(src,i){w.appendChild(h('div',{class:'atl-pgl'},['Page '+(i+1)+' of '+g.pages.length]));w.appendChild(h('img',{class:'atl-pg',loading:'lazy',src:src,alt:g.title+', page '+(i+1)}))});
 var d=h('div');d.appendChild(top(g.title,g.pages.length+' pages · '+g.note,function(){go('sub:'+s.id)}));d.appendChild(w);return d}

var RQ=null;
var ORIGIT={},QE=[];
function snapIt(){Object.keys(SETS).forEach(function(k){ORIGIT[k]=JSON.parse(JSON.stringify(SETS[k].items))})}
function qeOk(e){return e&&typeof e.q==='string'&&e.q.length>=3&&Array.isArray(e.o)&&e.o.length>=2&&e.o.length<=5&&typeof e.a==='string'&&/^[A-E]$/.test(e.a)&&e.a.charCodeAt(0)-64<=e.o.length}
function mergeIt(it,e){var r={n:it.n,q:it.q,o:it.o,a:it.a,s:it.s,src:it.src};if(qeOk(e)){r.q=e.q;r.o=e.o.map(String);r.a=e.a}if(typeof e.s==='string'&&e.s)r.s=e.s;return r}
function applyQE(list){QE=Array.isArray(list)?list.filter(function(e){return e&&ORIGIT[e.set_id]&&typeof e.n==='number'&&(e.op==='edit'||e.op==='add'||e.op==='hide')}):[];
 Object.keys(SETS).forEach(function(k){var m={};QE.forEach(function(e){if(e.set_id===k)m[e.n]=e});var out=[];
  (ORIGIT[k]||[]).forEach(function(it){var e=m[it.n];if(e&&e.op==='hide')return;out.push(e&&e.op==='edit'?mergeIt(it,e):it)});
  Object.keys(m).map(Number).sort(function(a,b){return a-b}).forEach(function(n){var e=m[n];if(e.op==='add'&&qeOk(e))out.push(mergeIt({n:n},e))});
  SETS[k].items.length=0;out.forEach(function(x){SETS[k].items.push(x)})})}
function qeCache(){try{return JSON.parse(lsget('atlas.qe')||'[]')}catch(e){return []}}
function cpr(){var p=profs()[CUR];return(p&&p.dh&&CUR&&CUR!=='~guest')?p:null}
function refreshQE(force){var cp=cpr();if(!cp)return Promise.resolve();return rpc('atlas_q_edits_get',{p_name:cp.name,p_pin:cp.dh}).then(function(r){if(!Array.isArray(r))return;var s=JSON.stringify(r);if(force||s!==(lsget('atlas.qe')||'[]')){lsset('atlas.qe',s);applyQE(r);bgRender(1)}}).catch(function(){})}
function scrubC(o){if(o&&typeof o==='object'&&!ISADM&&o.imports&&o.imports.length)o.imports=[];return o}
function contentCache(){try{var o=JSON.parse(lsget('atlas.content')||'null');if(o&&typeof o==='object'){if(!ISADM&&o.imports&&o.imports.length){scrubC(o);lsset('atlas.content',JSON.stringify(o))}return o}return null}catch(e){return null}}
window.__ATLADM=function(){return !!ISADM};var LASTAM=0;
function applyContent(d){if(!d)return;try{if(window.AtlContent)window.AtlContent.apply(SUBJECTS,SETS,d)}catch(e){}}
function refreshContent(force){var cp=cpr();if(!cp)return Promise.resolve();return Promise.all([rpc('atlas_content_get',{p_name:cp.name,p_pin:cp.dh}),rpc('atlas_modules_get',{p_name:cp.name,p_pin:cp.dh}).catch(function(){return []})]).then(function(rr){var r=rr[0];if(!r||typeof r!=='object'||r.status)return;r.modules=Array.isArray(rr[1])?rr[1]:[];scrubC(r);var s=JSON.stringify(r);var am=ISADM?1:0;if(force||am!==LASTAM||s!==(lsget('atlas.content')||'')){LASTAM=am;lsset('atlas.content',s);applyContent(r);snapIt();applyQE(qeCache());bgRender(1)}}).catch(function(){})}
function sectionRows(){var rows=(window.__ATLSEC||[]).slice(),seen={},out=[];
 rows.forEach(function(r){if(!r||!r.id)return;seen[r.id]=1;var x=null;SUBJECTS.forEach(function(y){if(y.id===r.id)x=y});
  out.push({id:r.id,name:(x&&x.name)||r.name||r.id,emoji:(x&&x.emoji)||r.emoji||'',sort:(typeof r.sort==='number')?r.sort:(x&&typeof x.sort==='number'?x.sort:null),soon:x?!!x.soon:!!r.soon,hidden:!!r.hidden,base:!!r.base,dyn:!r.base,set_id:r.set_id||null,q:x?x.quizzes.slice():(r.set_id?[r.set_id]:[]),pages:x?((x.pages||[]).length):0})});
 SUBJECTS.forEach(function(x){if(seen[x.id])return;
  out.push({id:x.id,name:x.name,emoji:x.emoji||'',sort:(typeof x.sort==='number')?x.sort:null,soon:!!x.soon,hidden:false,base:true,dyn:false,set_id:x.quizzes[0]||null,q:x.quizzes.slice(),pages:(x.pages||[]).length})});
 return out}
window.AtlLbHost={rpc:function(f,b){return rpc(f,b)},pr:function(){return profs()[CUR]},guest:function(){return !CUR||CUR==='~guest'},cur:function(){return CUR||''},go:function(v){go(v)},isAdm:function(){return ISADM},lsget:function(k){return lsget(k)},lsset:function(k,v){lsset(k,v)},dispName:function(){return dispName()},sets:function(){return SETS},setNm:function(k){return setNm(k)},
 stats:function(){var ans=0,cor=0;Object.keys(SETS).forEach(function(k){var q=SETS[k],p=load(k);q.items.forEach(function(it){if(p[it.n]){ans++;if(q.key&&p[it.n]===it.a)cor++}})});var g=bdGet(),st=0;try{st=Math.max((g.m&&g.m.st)|0,streakNow())}catch(e){}return {ans:Math.min(ans,3000),cor:Math.min(cor,ans),gd:Math.min(g.gd|0,400),st:Math.min(st,400)}}};
window.AtlPtsHost={rpc:function(f,b){return rpc(f,b)},pr:function(){return profs()[CUR]},guest:function(){return !CUR||CUR==='~guest'},cur:function(){return CUR||''},lsget:function(k){return lsget(k)},lsset:function(k,v){lsset(k,v)},perm:function(q){return hasPerm(q)}};
function lbDesk(){var d=h('div',{class:'atl-acct'}),w=h('div',{class:'atl-wrap atl-tw',style:'padding-top:14px'}),m=h('div');w.appendChild(m);d.appendChild(top('الترتيب','النقاط والترتيب',function(){go('acct')}));d.appendChild(w);d.appendChild(tabs('acct'));if(window.AtlLb)window.AtlLb.mount(m);return d}
function CTX(){return {h:h,top:top,go:go,rpc:rpc,pr:profs()[CUR],hasPerm:hasPerm,SUBJECTS:SUBJECTS,SETS:SETS,load:load,render:render,refreshContent:refreshContent,ago:ago,sbu:SBU,sbk:SBK,sections:sectionRows}}
function qeRow(k,n){var r=null;QE.forEach(function(e){if(e.set_id===k&&e.n===n)r=e});return r}
function AW(v,el){try{return window.AtlDash&&window.AtlDash.wrap?window.AtlDash.wrap(v,el,go):el}catch(e){return el}}
function adminMenu(){var w=h('div',{class:'atl-wrap',style:'padding-top:14px'});var d=h('div');d.appendChild(top('لوحة الأدمن',null,function(){go('home')}));
 function card(ic,t,s,v){return h('button',{type:'button',class:'atl-card ad-mc ad-mc-'+v,onclick:function(){go(v)}},[ico(ic),h('span',{style:'flex:1'},[h('div',{class:'t'},[t]),h('div',{class:'s'},[s])])])}
 if(hasPerm('stats'))w.appendChild(card('LOG','تسجيلات الدخول','زوار، متصلين الآن، آخر نشاط','admdash'));
 if(hasPerm('reports'))w.appendChild(card('REP','بلاغات الأسئلة','بلاغات الطلبة عن الأسئلة','reports'));
 if(DKHELP_ON&&hasPerm('help'))w.appendChild(card('REP','رسائل المساعدة','شكاوى واقتراحات وأسئلة الطلبة','hinbox'));
 if(hasPerm('qedit'))w.appendChild(card('EDT','محرر الأسئلة','تعديل وإضافة وإخفاء أسئلة','qed'));
 if(hasPerm('sections'))w.appendChild(card('EDT','الأقسام','تعديل وترتيب وإنشاء أقسام','sections'));
 if(hasPerm('files'))w.appendChild(card('FIL','ملفات الأسئلة','ارفع ملف والأسئلة تتضاف للقسم','files'));
 if(hasPerm('news')||hasPerm('manage_admins'))w.appendChild(card('EDT','الأخبار','اكتب خبر ينزل لكل الطلبة في الجرس والرئيسية','adnews'));
 if(ISADM&&(hasPerm('activity_log')||String((profs()[CUR]||{}).name||'').trim().toLowerCase()==='doom'))w.appendChild(card('LOG','سجل نشاط الأدمن','آخر اللي عمله الأدمنز في المنصة والأعضاء','admactivity'));
 if(hasPerm('manage_admins'))w.appendChild(card('ADM','الأدمن والصلاحيات','إضافة أدمن جديد أو تعديل صلاحياته','admgr'));
 try{if(window.AtlDash&&window.AtlDash.menu)window.AtlDash.menu({h:h,rpc:rpc,pr:profs()[CUR],nSets:Object.keys(SETS).length},w)}catch(e){}
 d.appendChild(w);return d}
function admgrView(){var pr=profs()[CUR];var w=h('div',{class:'atl-wrap',style:'padding-top:14px'});var d=h('div');d.appendChild(top('الأدمن والصلاحيات',null,function(){go('admin')}));d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(h('div',{class:'atl-note bad'},['سجل دخول بحساب الأدمن']));return d}
 if(!hasPerm('manage_admins')){w.appendChild(h('div',{class:'atl-note bad'},['مفيش صلاحية']));return d}
 var PLBL=[['stats','الإحصائيات والزيارات'],['users','قائمة المستخدمين'],['reports','بلاغات الأسئلة'],['help','رسائل المساعدة'],['qedit','محرر الأسئلة'],['files','رفع ملفات الأسئلة'],['sections','تعديل الأقسام وإنشاء قسم'],['manage_admins','إضافة وإدارة الأدمن'],['news','كتابة الأخبار'],['ban','حظر المستخدمين']];if(String(pr.name||'').trim().toLowerCase()==='doom')PLBL.push(['points','إضافة نقاط للطلبة'],['activity_log','سجل نشاط الأدمن']);
 var note=h('div',{class:'atl-note warn',style:'display:none'});
 function sayN(t,ok){note.className='atl-note '+(ok?'ok':'warn');note.textContent=t;note.style.display='block';note.scrollIntoView({block:'nearest'})}
 var nm=h('input',{class:'atl-in',placeholder:'اسم الطالب بالظبط زي ما هو مسجل'});
 var cbs=PLBL.map(function(p){var cb=h('input',{type:'checkbox'});cb.value=p[0];return {cb:cb,lb:h('label',{style:'display:flex;gap:8px;align-items:center;padding:9px 10px;border:1px solid var(--line);border-radius:10px;cursor:pointer'},[cb,h('span',{},[p[1]])])}});
 var grid=h('div',{style:'display:grid;gap:8px;margin:10px 0'},cbs.map(function(x){return x.lb}));
 var saveB=h('button',{type:'button',class:'atl-btn p'},['إضافة / تحديث الصلاحيات']);
 var form=h('div',{class:'atl-lcard',style:'margin-bottom:14px'},[h('h2',{class:'atl-lt'},['إضافة أدمن']),h('p',{class:'atl-sm'},['اكتب اسم الطالب وعلّم على الصلاحيات اللي عايز تديهاله. لو الاسم أدمن بالفعل، صلاحياته هتتحدث بالجديدة.']),nm,grid,saveB]);
 saveB.addEventListener('click',function(){var n=nm.value.trim();if(!n){sayN('اكتب الاسم الأول');return}
  var ps=PLBL.filter(function(p,i){return cbs[i].cb.checked}).map(function(p){return p[0]});
  if(!ps.length){sayN('علّم على صلاحية واحدة على الأقل');return}
  saveB.disabled=true;sayN('جاري الحفظ...',true);
  rpc('atlas_admin_grant',{p_name:pr.name,p_pin:pr.dh,p_target:n,p_admin:true,p_perms:ps}).then(function(r){saveB.disabled=false;
   if(r&&r.status==='ok'){sayN('تمام، الحساب "'+n+'" بقى أدمن بالصلاحيات المحددة.',true);nm.value='';cbs.forEach(function(x){x.cb.checked=false});loadList()}
   else if(r&&r.status==='none'){sayN('الاسم ده مش مسجل على المنصة.')}
   else if(r&&r.status==='self'){sayN('مينفعش تعدل حسابك من هنا.')}
   else if(r&&r.status==='protected'){sayN('الحساب ده محمي وميتعدلش.')}
   else if(r&&r.status==='locked'){sayN('الحساب مقفول مؤقتاً. جرّب بعد شوية.')}
   else{sayN('مفيش صلاحية أو حصل خطأ.')}
  }).catch(function(){saveB.disabled=false;sayN('مفيش اتصال بالإنترنت.')})});
 var lc=h('div',{class:'atl-lcard'},[h('h2',{class:'atl-lt'},['الأدمن الحاليين'])]);
 function loadList(){lc.innerHTML='';lc.appendChild(h('h2',{class:'atl-lt'},['الأدمن الحاليين']));lc.appendChild(h('div',{class:'atl-note warn'},['جاري التحميل...']));
  rpc('atlas_admin_list',{p_name:pr.name,p_pin:pr.dh}).then(function(r){lc.innerHTML='';lc.appendChild(h('h2',{class:'atl-lt'},['الأدمن الحاليين']));
  if(!r||r.status!=='ok'){lc.appendChild(h('div',{class:'atl-note bad'},['مفيش صلاحية لعرض القائمة']));return}
  var admins=(r.users||[]).filter(function(u){return u.admin});
  if(!admins.length){lc.appendChild(h('div',{class:'atl-note warn'},['مفيش أدمن']));return}
  admins.forEach(function(u){
   var permsAr=(u.perms||[]).map(function(k){var f=PLBL.filter(function(p){return p[0]===k})[0];return f?f[1]:(k==='activity_log'?'سجل نشاط الأدمن':k)});
   var row=h('div',{style:'padding:10px 0;border-top:1px solid var(--line)'},[h('div',{style:'font-weight:700'},[u.name]),h('div',{class:'atl-sm'},[permsAr.length?permsAr.join(' · '):'من غير صلاحيات محددة'])]);
   if(u.name!==pr.name&&!u.protected&&!u.owner){
    var eb=h('button',{type:'button',class:'atl-btn',style:'padding:5px 12px;font-size:13px;margin:6px 0 0 6px'},['تعديل']);
    eb.addEventListener('click',function(){nm.value=u.name;cbs.forEach(function(x){x.cb.checked=(u.perms||[]).indexOf(x.cb.value)>=0});window.scrollTo(0,0);sayN('اتحمّلت بيانات "'+u.name+'" في الفورم فوق، عدّل ودوس حفظ.',true)});
    var rb=h('button',{type:'button',class:'atl-btn',style:'padding:5px 12px;font-size:13px;margin-top:6px'},['إزالة الأدمن']);
    rb.addEventListener('click',function(){
     if(!rb.dataset.arm){rb.dataset.arm='1';rb.textContent='متأكد؟ دوس تاني للتأكيد';setTimeout(function(){delete rb.dataset.arm;rb.textContent='إزالة الأدمن'},4000);return}
     rb.disabled=true;
     rpc('atlas_admin_grant',{p_name:pr.name,p_pin:pr.dh,p_target:u.name,p_admin:false,p_perms:[]}).then(function(rr){
      if(rr&&rr.status==='ok'){sayN('اتشالت صلاحية الأدمن من "'+u.name+'".',true);loadList()}
      else{rb.disabled=false;sayN(rr&&rr.status==='protected'?'الحساب ده محمي وميتعدلش.':'حصل خطأ، جرّب تاني.')}
     }).catch(function(){rb.disabled=false;sayN('مفيش اتصال بالإنترنت.')})});
    row.appendChild(h('div',{},[eb,rb]));
   }
   lc.appendChild(row)});
  }).catch(function(){lc.innerHTML='';lc.appendChild(h('div',{class:'atl-note bad'},['مفيش اتصال']))})}
 w.appendChild(note);w.appendChild(form);w.appendChild(lc);loadList();return d}
function admActView(){var pr=profs()[CUR];var w=h('div',{class:'atl-wrap',style:'padding-top:14px'});var d=h('div');d.appendChild(top('سجل نشاط الأدمن',null,function(){go('admin')}));d.appendChild(w);
 if(!pr||!pr.dh){w.appendChild(h('div',{class:'atl-note bad'},['سجل دخول بحساب الأدمن']));return d}
 w.appendChild(h('div',{class:'atl-note warn'},['جاري التحميل...']));
 var AL={ban:'حظر مستخدم',unban:'فك حظر مستخدم',admin_set:'ضبط صلاحيات أدمن',admin_remove:'سحب صلاحيات الأدمن',news_add:'أضاف خبر',news_edit:'عدّل خبر',news_delete:'حذف خبر',module_add:'أضاف مادة',module_edit:'عدّل مادة',module_delete:'حذف مادة',section_add:'أضاف قسم',section_edit:'عدّل قسم',section_delete:'حذف قسم',q_edit:'عدّل سؤال',import:'رفع ملف أسئلة',points:'أضاف نقاط لطالب',report_handle:'عالج بلاغ',help_reply:'رد على رسالة مساعدة'};
 function fmt(t){try{var x=new Date(t);return x.toLocaleDateString('ar-EG',{day:'numeric',month:'short'})+' '+x.toLocaleTimeString('ar-EG',{hour:'2-digit',minute:'2-digit'})}catch(e){return ''}}
 rpc('atlas_admin_log_list',{p_name:pr.name,p_pin:pr.dh}).then(function(r){w.innerHTML='';if(!r||r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},['مفيش صلاحية']));return}
  var L=r.log||[];if(!L.length){w.appendChild(h('div',{class:'atl-note warn'},['مفيش نشاط لسه.']));return}
  var fl=h('select',{class:'atl-in','aria-label':'الأدمن',style:'margin-bottom:10px'});fl.appendChild(h('option',{value:''},['كل الأدمنز']));var seen={};L.forEach(function(x){var n=x.by||'';if(n&&!seen[n]){seen[n]=1;fl.appendChild(h('option',{value:n},[n]))}});w.appendChild(fl);
  var box=h('div');w.appendChild(box);
  function draw(){box.innerHTML='';var f=fl.value;L.filter(function(x){return !f||x.by===f}).forEach(function(x){var tx=[x.target,x.details].filter(function(z){return z}).join(' · ');
   box.appendChild(h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},[x.by||'?']),h('span',{},[fmt(x.at)+' · '+ago(x.at)])]),h('p',{class:'atl-qt',style:'font-size:14px'},[(AL[x.action]||x.action)+(tx?' — '+tx:'')])]))})}
  fl.addEventListener('change',draw);draw()}).catch(function(){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['مفيش اتصال']))});return d}
function qedView(v){var p=v.split(':'),k=p[1],pr=profs()[CUR];var w=h('div',{class:'atl-wrap',style:'padding-top:14px'});var d=h('div');
 function bad(t){w.appendChild(h('div',{class:'atl-note bad'},[t]))}
 function T(t,sub,back){d.appendChild(top(t,sub||null,function(){go(back)}));d.appendChild(w)}
 if(!pr||!pr.dh){T('محرر الأسئلة',null,'admin');bad('سجل دخول بحساب الأدمن');return d}
 if(!k){T('محرر الأسئلة',null,'admin');
  var qs=h('input',{type:'search',class:'atl-in ad-s',placeholder:'ابحث في المجموعات','aria-label':'ابحث في المجموعات'});qs.addEventListener('input',function(){var q=qs.value.trim().toLowerCase();[].forEach.call(w.querySelectorAll('.ad-set'),function(b){b.style.display=(!q||b.textContent.toLowerCase().indexOf(q)>=0)?'':'none'})});w.appendChild(qs);
  Object.keys(SETS).forEach(function(s){var ed=QE.filter(function(e){return e.set_id===s}).length;w.appendChild(h('button',{type:'button',class:'atl-card ad-set',onclick:function(){go('qed:'+s)}},[ico('MCQ'),h('span',{style:'flex:1'},[h('div',{class:'t'},[SETS[s].title]),h('div',{class:'s'},[SETS[s].items.length+' سؤال'])]),ed?h('span',{class:'ad-chip amber'},[ed+' تعديل']):null]))});
  w.appendChild(h('button',{type:'button',class:'atl-card',onclick:function(){go('qed:log')}},[ico('LOG'),h('span',{style:'flex:1'},[h('div',{class:'t'},['سجل التعديلات']),h('div',{class:'s'},['مين عدّل إيه ومتى'])])]));
  w.appendChild(h('div',{class:'atl-note warn'},['أسئلة الصور بتاعة Para Practical Complete مش بتتعدل من هنا.']));return d}
 if(k==='log'){T('سجل التعديلات',null,'qed');w.appendChild(h('div',{class:'atl-note warn'},['جاري التحميل...']));
  rpc('atlas_q_edit_log',{p_name:pr.name,p_pin:pr.dh}).then(function(r){w.innerHTML='';if(!r||r.status!=='ok'){bad('مفيش صلاحية');return}
   if(!(r.log||[]).length)w.appendChild(h('div',{class:'atl-note warn'},['مفيش تعديلات لسه.']));
   (r.log||[]).forEach(function(x){var t=x.reverted?'رجوع للأصلي':x.was_new?(x.op==='hide'?'إخفاء':x.op==='add'?'إضافة':'تعديل'):(x.op==='hide'?'إخفاء':x.op==='add'?'تعديل سؤال مضاف':'تعديل');
    w.appendChild(h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},[(SETS[x.set_id]?SETS[x.set_id].title:x.set_id)+' · سؤال '+x.n]),h('span',{},[ago(x.at)])]),h('p',{class:'atl-qt',style:'font-size:14px'},[t+' · '+(x.by_name||'')])]))})}).catch(function(){w.innerHTML='';bad('مفيش اتصال')});return d}
 if(!SETS[k]){T('محرر الأسئلة',null,'qed');bad('قسم غير موجود');return d}
 var set=SETS[k];
 function eff(it){var e=qeRow(k,it.n);return e&&e.op==='hide'?null:(e&&e.op==='edit'?mergeIt(it,e):it)}
 if(p.length<3){T(set.title,set.items.length+' سؤال','qed');
  w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-bottom:10px',onclick:function(){go('qed:'+k+':new')}},['+ إضافة سؤال جديد']));
  var all=(ORIGIT[k]||[]).map(function(it){return {n:it.n,it:it}});
  QE.forEach(function(e){if(e.set_id===k&&e.op==='add'&&qeOk(e))all.push({n:e.n,it:mergeIt({n:e.n},e),added:true})});
  QE.forEach(function(e){if(e.set_id===k&&e.op==='hide'&&!(ORIGIT[k]||[]).some(function(i){return i.n===e.n}))all.push({n:e.n,it:{q:'(سؤال مضاف محذوف)'},hid:true})});
  all.sort(function(a,b){return a.n-b.n}).forEach(function(x){var e=qeRow(k,x.n),hid=x.hid||(e&&e.op==='hide'),tag=hid?'محذوف':x.added?'مضاف':(e&&e.op==='edit'?'معدّل':'');
   var it=hid&&!x.hid?ORIGIT[k].filter(function(i){return i.n===x.n})[0]:x.it;
   w.appendChild(h('button',{type:'button',class:'atl-card',onclick:function(){go('qed:'+k+':'+x.n)}},[ico(String(x.n)),h('span',{style:'flex:1;direction:ltr;text-align:start'},[h('div',{class:'t',style:'font-size:14px'},[String((x.added?e.q:it.q)||'').slice(0,90)]),h('div',{class:'s'},[tag||' '])])]))});
  return d}
 var isNew=p[2]==='new',n;
 if(isNew){n=0;(ORIGIT[k]||[]).forEach(function(i){if(i.n>n)n=i.n});QE.forEach(function(e){if(e.set_id===k&&e.n>n)n=e.n});n++}else{n=parseInt(p[2],10)}
 var base=isNew?null:(ORIGIT[k]||[]).filter(function(i){return i.n===n})[0],row=qeRow(k,n),isAdd=isNew||(row&&row.op==='add'),hidden=!!(row&&row.op==='hide');
 if(!isNew&&!base&&!isAdd&&!hidden){T(set.title,null,'qed:'+k);bad('السؤال مش موجود');return d}
 var cur=isNew?{q:'',o:['','','',''],a:'A',s:''}:(base?(row&&row.op==='edit'?mergeIt(base,row):base):(row&&row.op==='add'?mergeIt({n:n},row):{q:'',o:['','','',''],a:'A',s:''}));
 if(hidden&&base)cur=base;
 T(set.title,(isNew?'سؤال جديد':'سؤال '+n),'qed:'+k);
 var hasS=(ORIGIT[k]||[]).some(function(i){return i.s});
 if(hidden)w.appendChild(h('div',{class:'atl-note warn'},['السؤال ده محذوف حاليًا ومش ظاهر للطلبة. تقدر تدوس استرجاع.']));
 if(set.images&&(isAdd||hidden&&!base))w.appendChild(h('div',{class:'atl-note warn'},['السؤال المضاف مفيهوش صورة.']));
 var msg=h('div',{class:'atl-note',style:'display:none'},[]);function say(t,b){msg.textContent=t;msg.className='atl-note '+(b?'bad':'ok');msg.style.display='block'}
 var q=h('textarea',{class:'atl-in',rows:'4',maxlength:'1000',style:'direction:ltr;text-align:start'});q.value=cur.q||'';
 var opts=(cur.o||[]).slice(0,5),ob=h('div'),sel=h('select',{class:'atl-in'}),sec=h('input',{class:'atl-in',type:'text',maxlength:'60',placeholder:'القسم (اختياري)',style:'direction:ltr;text-align:start'});sec.value=cur.s||'';
 var chosen=cur.a||'A';
 function drawOpts(){ob.innerHTML='';opts.forEach(function(o,i){var t=h('textarea',{class:'atl-in',rows:'2',maxlength:'300',placeholder:'خيار '+'ABCDE'[i],style:'direction:ltr;text-align:start'});t.value=o;t.oninput=function(){opts[i]=t.value};ob.appendChild(t)});
  sel.innerHTML='';opts.forEach(function(o,i){var op=document.createElement('option');op.value='ABCDE'[i];op.textContent='الإجابة الصحيحة: '+'ABCDE'[i];if('ABCDE'[i]===chosen)op.selected=true;sel.appendChild(op)});sel.onchange=function(){chosen=sel.value}}
 drawOpts();
 w.appendChild(h('div',{class:'atl-qm'},['نص السؤال']));w.appendChild(q);w.appendChild(h('div',{class:'atl-qm'},['الخيارات']));w.appendChild(ob);
 w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn',onclick:function(){if(opts.length<5){opts.push('');drawOpts()}}},['+ خيار']),h('button',{type:'button',class:'atl-btn',onclick:function(){if(opts.length>2){opts.pop();if(chosen.charCodeAt(0)-64>opts.length)chosen='A';drawOpts()}}},['- خيار'])]));
 w.appendChild(sel);if(hasS||cur.s)w.appendChild(sec);w.appendChild(msg);
 function busy(b){[].forEach.call(w.querySelectorAll('button'),function(x){x.disabled=b})}
 function done(r,okTxt){busy(false);if(r&&r.status==='ok'){say(okTxt);refreshQE(true).then(function(){setTimeout(function(){go('qed:'+k)},700)})}else say(r&&r.status==='nothing'?'مفيش تعديل سابق للتراجع عنه':'ماتحفظش، راجع البيانات وجرب تاني ('+((r&&r.status)||'?')+')',true)}
 function fail(e){busy(false);say('مفيش اتصال، جرب تاني'+(e&&e.message?' ('+e.message+')':''),true)}
 w.appendChild(h('button',{type:'button',class:'atl-btn p',style:'width:100%;margin-top:10px',onclick:function(){
  var o=opts.map(function(x){return String(x).trim()}),qt=q.value.trim();
  if(qt.length<3){say('اكتب نص السؤال',true);return}if(o.length<2||o.some(function(x){return !x})){say('كل الخيارات لازم تتكتب (2 على الأقل)',true);return}
  busy(true);say('جاري الحفظ...');
  rpc('atlas_q_edit_save',{p_name:pr.name,p_pin:pr.dh,p_set:k,p_n:n,p_op:isAdd?'add':'edit',p_q:qt,p_o:o,p_a:chosen,p_s:(sec.value||'').trim()}).then(function(r){done(r,'اتحفظ')}).catch(fail)}},['حفظ']));
 if(!isNew){var row2=h('div',{class:'atl-nav'},[]);
  if(!hidden)row2.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){askYes('تحذف السؤال ده؟ هيختفي من عند الطلبة، وتقدر ترجعه من المحرر.',function(){busy(true);rpc('atlas_q_edit_save',{p_name:pr.name,p_pin:pr.dh,p_set:k,p_n:n,p_op:'hide',p_q:cur.q||'',p_o:cur.o||[],p_a:cur.a||'A',p_s:cur.s||''}).then(function(r){done(r,'اتحذف')}).catch(fail)},'نعم، احذف')}},['حذف']));
  else row2.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){busy(true);rpc('atlas_q_edit_revert',{p_name:pr.name,p_pin:pr.dh,p_set:k,p_n:n,p_mode:'undo'}).then(function(r){done(r,'اترجع')}).catch(fail)}},['استرجاع']));
  if(row)row2.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){busy(true);rpc('atlas_q_edit_revert',{p_name:pr.name,p_pin:pr.dh,p_set:k,p_n:n,p_mode:'undo'}).then(function(r){done(r,'اتراجع عن آخر تعديل')}).catch(fail)}},['تراجع عن آخر تعديل']));
  if(row)row2.appendChild(h('button',{type:'button',class:'atl-btn',onclick:function(){askYes(isAdd?'تحذف السؤال المضاف ده؟':'ترجّع السؤال للأصل؟',function(){busy(true);rpc('atlas_q_edit_revert',{p_name:pr.name,p_pin:pr.dh,p_set:k,p_n:n,p_mode:'original'}).then(function(r){done(r,isAdd?'اتحذف':'رجع للأصل')}).catch(fail)})}},[isAdd?'حذف السؤال المضاف':'رجوع للأصلي']));
  w.appendChild(row2)}
 return d}

/* AI explain button: calls the ai-explain function with name + PIN hash (checked server-side). Answers are only shown when the model agrees with the stored key. AIX.limit is a config value: 0 = no limit. */
var AIX={on:true,limit:0};
var AIC={};
function aiExplain(sid,it,sel){if(!AIX.on||!it)return null;
 var sp='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/></svg>';
 var bulb='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
 var box=h('div',{class:'atl-xw'}),card=h('div',{class:'atl-xp',hidden:'hidden'}),hd=h('button',{type:'button',class:'atl-xp-h','aria-label':'اقفل التفسير'},[h('span',{class:'atl-xp-bi'}),h('b',{},['التفسير']),h('span',{class:'atl-xp-x'})]);hd.firstChild.innerHTML=bulb;hd.lastChild.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>';
 var panel=h('div',{class:'atl-xp-ai',hidden:'hidden','aria-live':'polite'}),ck=sid+'|'+it.n+'|'+(sel||''),busy=false;
 function show(st,t,retry){panel.className='atl-xp-ai in '+st;panel.innerHTML='';panel.removeAttribute('hidden');
  if(st==='load'){panel.appendChild(h('span',{class:'atl-xp-dots'},[h('i'),h('i'),h('i')]));panel.appendChild(h('span',{},[t]));return}
  String(t).split(/\n+/).forEach(function(ln){if(ln.trim())panel.appendChild(h('p',{dir:'rtl'},[ln.trim()]))});
  if(st==='ok')panel.appendChild(h('small',{},['شرح بالذكاء الاصطناعي. ممكن يغلط، راجع مصدرك.']));
  if(retry)panel.appendChild(h('button',{type:'button',class:'atl-xp-rt',onclick:function(){run()}},['حاول تاني']))}
 function run(){if(busy)return;var pr=profs()[CUR];
  if(!pr||!pr.dh||CUR==='~guest'){show('err','سجّل دخول بحسابك عشان تستخدم الشرح.');return}
  if(AIC[ck]){show('ok',AIC[ck]);return}
  busy=true;show('load','بيفكر في السؤال…');var t1=setTimeout(function(){if(busy&&!AIC[ck])show('load','الشرح بياخد وقت أطول من العادي، استنى شوية…')},8000),tm=0;
  var ac=window.AbortController?new AbortController():null,to=setTimeout(function(){tm=1;if(ac)ac.abort()},45000);
  fetch(SBU.replace('/rest/v1/rpc/','/functions/v1/ai-explain'),{method:'POST',headers:{apikey:SBK,'Content-Type':'application/json'},signal:ac?ac.signal:undefined,body:JSON.stringify((function(){var o={name:pr.name,pin:pr.dh,s:sid,n:it.n,q:it.q,o:it.o,a:it.a,p:sel||''},st=SETS[sid],im=st&&st.images&&st.images[it.n-1];if(typeof im==='string'&&/^[A-Za-z0-9_-][A-Za-z0-9._-]{0,80}\.(jpg|jpeg|png|webp)$/.test(im))o.img=im;return o})())})
  .then(function(r){return r.json().catch(function(){return {status:'error'}})}).then(function(r){
   if(r.status==='ok'&&r.text){AIC[ck]=r.text;show('ok',r.text)}
   else if(r.status==='review')show('rev','الإجابة دي محتاجة مراجعة. الذكاء الاصطناعي مش متأكد منها، فمعرضتش شرح غلط. اتسجلت عشان تتراجع.');
   else if(r.status==='busy')show('busy','الشرح مش متاح دلوقتي. جرّب تاني بعد شوية.',1);
   else if(r.status==='limit')show('busy','خلصت عدد الشروحات المسموح النهارده. جرّب بكرة.');
   else if(r.status==='auth')show('err','مقدرتش أتأكد من حسابك. سجّل خروج وادخل تاني.');
   else show('err','حصلت مشكلة. جرّب تاني.',1)})
  .catch(function(){if(tm)show('err','الشرح اتأخر أوي. دوس حاول تاني.',1);else show('err','مفيش اتصال بالخدمة. جرّب تاني.',1)})
  .then(function(){clearTimeout(to);clearTimeout(t1);busy=false})}
 var chip=h('button',{type:'button',class:'atl-xc','aria-expanded':'false'},[h('span',{class:'atl-xc-i'}),h('span',{},['اشرح لي ليه'])]);chip.firstChild.innerHTML=bulb;
 function openC(){chip.setAttribute('hidden','hidden');chip.setAttribute('aria-expanded','true');card.removeAttribute('hidden');card.classList.remove('out');void card.offsetWidth;card.classList.add('in');run()}
 function closeC(){card.setAttribute('hidden','hidden');card.classList.remove('in');chip.removeAttribute('hidden');chip.setAttribute('aria-expanded','false');chip.focus&&chip.focus()}
 chip.onclick=openC;hd.onclick=closeC;
 card.appendChild(hd);card.appendChild(panel);box.appendChild(chip);box.appendChild(card);return box}
function reportBtn(sid,n){return h('div',{style:'margin-top:10px;text-align:start'},[h('button',{type:'button',class:'atl-lnk',onclick:function(){reportDlg(sid,n)}},['⚑ بلّغ عن السؤال'])])}
function reportDlg(sid,n){var pr=profs()[CUR];
 function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
 var ov=el('div','atl-ov');ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');var bx=el('div','atl-dlg');
 function close(){document.removeEventListener('keydown',kd);if(ov.parentNode)ov.parentNode.removeChild(ov)}
 function kd(e){if(e.key==='Escape')close()}
 bx.appendChild(el('div','atl-dt','بلّغ عن السؤال'));
 var row=el('div','atl-dr');var cl=el('button','atl-btn','إغلاق');cl.type='button';cl.onclick=close;
 if(!pr||!pr.dh||CUR==='~guest'){bx.appendChild(el('div','atl-dm','سجّل دخول بحسابك الأول عشان تقدر تبلّغ.'));row.appendChild(cl)}
 else{var sel=el('select','atl-in');[['wrong','الإجابة غلط'],['expl','الشرح ناقص'],['typo','غلطة إملائية'],['other','حاجة تانية']].forEach(function(o){var op=el('option',null,o[1]);op.value=o[0];sel.appendChild(op)});
  var ta=el('textarea','atl-in');ta.rows=3;ta.maxLength=300;ta.placeholder='اكتب ملاحظتك (اختياري)';
  var ms=el('div','atl-dm','');var sb=el('button','atl-btn p','إرسال');sb.type='button';
  sb.onclick=function(){sb.disabled=true;ms.textContent='جاري الإرسال...';
   rpc('atlas_report_submit',{p_name:pr.name,p_pin:pr.dh,p_set:sid,p_qn:n,p_kind:sel.value,p_note:ta.value.trim().slice(0,300)}).then(function(r){var s=r&&r.status;
    if(s==='ok'){ms.textContent='وصل البلاغ، شكراً.';sb.style.display='none';cl.textContent='تمام'}
    else{sb.disabled=false;ms.textContent=s==='dup'?'انت بلّغت عن السؤال ده قبل كده وهو لسه مفتوح.':s==='limit'?'وصلت للحد اليومي للبلاغات.':'ماتبعتش، جرب تاني.'}}).catch(function(){sb.disabled=false;ms.textContent='مفيش اتصال، جرب تاني.'})};
  bx.appendChild(sel);bx.appendChild(ta);bx.appendChild(ms);row.appendChild(sb);row.appendChild(cl)}
 bx.appendChild(row);ov.appendChild(bx);ov.onclick=function(e){if(e.target===ov)close()};document.body.appendChild(ov);document.addEventListener('keydown',kd)}
var RP_FX='تم التصليح، شكرا على مشاركتنا في بناء منصة للجميع',RP_RJ='تم رفض بلاغك. ابعت دليلك أو رقم الصفحة إذا كنت متأكد، شكرا لتفهمكم';
function rpGo(set,qn){var v=set==='pcq'?'pcq':(SETS[set]?'quiz:'+set:'');if(!v)return;if(v.indexOf('quiz:')===0){var ix=-1;SETS[set].items.forEach(function(it,i){if(String(it.n)===String(qn))ix=i});if(ix>=0)GOPOS=ix}go(v)}
function reportsView(){var w=h('div',{class:'atl-wrap',style:'padding-top:14px'},[h('div',{class:'atl-note warn'},['جاري التحميل...'])]);var d=h('div');d.appendChild(top('بلاغات الأسئلة',null,function(){go('admin')}));d.appendChild(w);
 var pr=profs()[CUR];if(!pr||!pr.dh){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['سجل دخول بحساب الأدمن']));return d}
 var KL={wrong:'الإجابة غلط',expl:'الشرح ناقص',typo:'غلطة إملائية',other:'حاجة تانية'},SL={open:'مفتوح',fixed:'اتصلح',rejected:'مرفوض'};
 var FLASH=null,FT=null;function flash(t,bad){FLASH={t:t,bad:!!bad};clearTimeout(FT);FT=setTimeout(function(){FLASH=null;if(CACHE)draw(CACHE)},4500);var o=document.querySelectorAll('body > .atl-toast');for(var i=0;i<o.length;i++)o[i].parentNode.removeChild(o[i]);var e=h('div',{class:'atl-toast'+(bad?' bad':''),role:'status','aria-live':'polite'},[t]);document.body.appendChild(e);setTimeout(function(){if(e.parentNode)e.parentNode.removeChild(e)},3200)}
 function stLabel(x){return x.status==='rejected'?['تم الرفض','rj']:x.status==='fixed'?['تم التصليح','fx']:(x.reply&&String(x.reply).trim())?['تم الرد','rp']:['مفتوح','op']}
 var TAB=0;function isDone(x){return x.status!=='open'||!!(x.reply&&String(x.reply).trim())}
 var CACHE=null;
 function load(){rpc('atlas_report_list',{p_name:pr.name,p_pin:pr.dh}).then(function(r){CACHE=r;draw(r)}).catch(function(){w.innerHTML='';w.appendChild(h('div',{class:'atl-note bad'},['مفيش اتصال']))})}
 function draw(r){w.innerHTML='';if(!r||r.status!=='ok'){w.appendChild(h('div',{class:'atl-note bad'},['مفيش صلاحية']));return}
  var all0=r.reports||[],nIn=all0.filter(function(x){return !isDone(x)}).length,nDn=all0.length-nIn;
  if(FLASH)w.appendChild(h('div',{class:'atl-note '+(FLASH.bad?'bad':'ok'),role:'status'},[FLASH.t]));
  var tabs=h('div',{class:'atl-nav',style:'margin-bottom:10px'},[h('button',{type:'button',class:'atl-btn'+(TAB===0?' p':''),onclick:function(){TAB=0;if(CACHE)draw(CACHE);else load()}},['استلام البلاغات ('+nIn+')']),h('button',{type:'button',class:'atl-btn'+(TAB===1?' p':''),onclick:function(){TAB=1;if(CACHE)draw(CACHE);else load()}},['تم الرد عليه ('+nDn+')'])]);w.appendChild(tabs);
  var rs=all0.filter(function(x){return TAB===1?isDone(x):!isDone(x)});
  if(!rs.length)w.appendChild(h('div',{class:'atl-note ok'},[TAB===1?'مفيش بلاغات اتردّ عليها لسه':'مفيش بلاغات جديدة']));
  rs.forEach(function(x){var tl=x.set_id==='pcq'?'Para Practical Complete':(SETS[x.set_id]?SETS[x.set_id].title:x.set_id);
   var rp=h('textarea',{class:'atl-in',rows:'2',maxlength:'300',placeholder:'اكتب ردك للطالب اللي بعت البلاغ'});rp.value=x.reply||'';
   function bz(b){[].forEach.call(w.querySelectorAll('button'),function(z){z.disabled=b})}
   function upd(st){bz(true);rpc('atlas_report_update',{p_name:pr.name,p_pin:pr.dh,p_id:x.id,p_status:st,p_reply:(rp.value.trim()||(st==='fixed'?RP_FX:st==='rejected'?RP_RJ:'')).slice(0,300)}).then(function(r){if(r&&r.status==='ok'){flash(st==='fixed'?'تم التصليح ✓':st==='rejected'?'تم الرفض ✓':'اتفتح البلاغ من جديد');load()}else{bz(false);flash('ماتحفظش، جرب تاني',true);draw(CACHE)}}).catch(function(){bz(false);flash('مفيش اتصال، جرب تاني',true);draw(CACHE)})}
   w.appendChild(h('div',{class:'atl-q'},[h('div',{class:'atl-qm',role:'button',tabindex:'0',style:'cursor:pointer',onclick:function(){rpGo(x.set_id,x.qn)}},[h('span',{},[tl+' · سؤال '+x.qn+' ↗']),h('span',{class:'atl-bd '+stLabel(x)[1]},[stLabel(x)[0]])]),
    h('p',{class:'atl-qt',style:'font-size:14px'},[(KL[x.kind]||x.kind)+' · من '+x.by_name+' · '+ago(x.created_at)]),x.note?h('p',{class:'atl-qt',style:'font-size:14px'},[x.note]):null,rp,
    h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn p',onclick:function(){var t=rp.value.trim();if(!t){rp.focus();rp.placeholder='اكتب الرد الأول';return}bz(true);rpc('atlas_report_reply',{p_name:pr.name,p_pin:pr.dh,p_id:x.id,p_reply:t.slice(0,300)}).then(function(r){if(r&&r.status==='ok'){flash('تم الرد ✓');load()}else{bz(false);flash('ماتحفظش، جرب تاني',true);draw(CACHE)}}).catch(function(){bz(false);flash('مفيش اتصال، جرب تاني',true);draw(CACHE)})}},['رد']),h('button',{type:'button',class:'atl-btn',onclick:function(){upd('fixed')}},['اتصلح']),h('button',{type:'button',class:'atl-btn',onclick:function(){upd('rejected')}},['رفض']),h('button',{type:'button',class:'atl-btn',onclick:function(){rpGo(x.set_id,x.qn)}},['فتح السؤال']),h('button',{type:'button',class:'atl-btn',onclick:function(){upd('open')}},['إعادة فتح'])])]))})}
 load();return d}
function askYes(msg,yes,lbl){var ov=document.createElement('div');ov.className='atl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 var bx=document.createElement('div');bx.className='atl-dlg';
 var t=document.createElement('div');t.className='atl-dt';t.textContent='تأكيد';
 var m=document.createElement('div');m.className='atl-dm';m.textContent=msg;
 var row=document.createElement('div');row.className='atl-dr';
 var no=document.createElement('button');no.type='button';no.className='atl-btn';no.textContent='لا';
 var ok=document.createElement('button');ok.type='button';ok.className='atl-btn p';ok.textContent=lbl||'نعم، امسح';
 function close(cb){document.removeEventListener('keydown',kd);ov.classList.add('out');setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov);if(cb)cb()},150)}
 function kd(e){if(e.key==='Escape')close()}
 no.onclick=function(){close()};ok.onclick=function(){close(yes)};ov.onclick=function(e){if(e.target===ov)close()};
 row.appendChild(ok);row.appendChild(no);bx.appendChild(t);bx.appendChild(m);bx.appendChild(row);ov.appendChild(bx);document.body.appendChild(ov);document.addEventListener('keydown',kd);setTimeout(function(){no.focus()},30)}
/* smooth slide-out before Next/Previous */
(function(){var busy=false;app.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('.atl-pn .atl-btn');if(!b||b.disabled)return;if(b.__go){b.__go=false;busy=false;return}
 var q=app.querySelector('.atl-q');if(RM.matches||!q||busy)return;var bt=b.parentNode.querySelectorAll('.atl-btn'),nx=bt[1]===b;
 e.stopPropagation();e.preventDefault();busy=true;q.classList.add(nx?'atl-qon':'atl-qop');setTimeout(function(){b.__go=true;b.click();setTimeout(function(){busy=false},60)},150)},true)})();

function qTop(){var q=app.querySelector('.atl-q');if(!q)return;var r=q.getBoundingClientRect().top;if(r<76)window.scrollTo(0,Math.max(0,(window.scrollY||0)+r-76))}
function shuf(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
/* ===== random quiz: optional 30-minute timer ===== */
var RT_TOTAL=1800,RT_IV=null;
function rqN(){var n=parseInt(lsget('atlas.rq.n'),10);return n>=10&&n<=100?n:30}
function rqT(){var n=parseInt(lsget('atlas.rq.t'),10);return n>=10&&n<=100?n:30}
function rqSet(k,v,lo,hi){v=Math.max(lo,Math.min(hi,v));lsset(k,String(v));render()}
function fmtT(n){n=Math.max(0,Math.round(n));var m=Math.floor(n/60),x=n%60;return (m<10?'0':'')+m+':'+(x<10?'0':'')+x}
function rtLeft(R){return R.on?Math.max(0,Math.ceil((R.end-Date.now())/1000)):R.left}
function rtPause(R){if(R.on){R.left=rtLeft(R);R.on=false;if(R===RQ)rqSave()}}
function rtStart(R){R.end=Date.now()+R.left*1000;R.on=true;rtRun(R)}
function rtFinish(R,up){try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}rtPause(R);R.fin=true;R.up=!!up;R.used=(R.total||RT_TOTAL)-R.left;R.done=true;if(RT_IV){clearInterval(RT_IV);RT_IV=null}window.__qin=true;render();window.scrollTo(0,0)}
function rtPaint(R){var e=document.getElementById('atl-tm');if(!e)return false;var l=rtLeft(R);e.textContent=(e.getAttribute('data-x')?'':'⏱ ')+fmtT(l);e.className='atl-tm'+(l<=60?' crit':l<=300?' warn':'');try{var _b=document.querySelector('.atl-exend');if(_b)_b.classList.toggle('rdy',exReady(R))}catch(x){}if(R===RQ&&Date.now()-(R.sv||0)>4000){R.sv=Date.now();rqSave()}
 if(l<=300&&!R.w5&&l>60){R.w5=1;rtWarn('باقي 5 دقايق')}if(l<=60&&!R.w1){R.w1=1;rtWarn('باقي أقل من دقيقة!');buzz(false)}return true}
function rtWarn(t){var e=document.getElementById('atl-tw');if(!e)return;e.textContent=t;e.style.display='block';setTimeout(function(){if(e)e.style.display='none'},5000)}
function rtRun(R){if(RT_IV)clearInterval(RT_IV);RT_IV=setInterval(function(){if(RQ!==R||R.done||!R.on){clearInterval(RT_IV);RT_IV=null;return}
 if(!document.getElementById('atl-tm'))return;
 if(rtLeft(R)<=0){rtFinish(R,true);return}rtPaint(R)},1000)}
function buildRnd(keys){var ks=(keys||RKEYS||Object.keys(SETS)).filter(function(k){return SETS[k]}),N=rqN(),per=Math.floor(N/ks.length),pool={},out=[],rest=[];
 ks.forEach(function(k){pool[k]=srOrder(k,SETS[k].items.filter(function(x){return x.a&&x.o&&x.o.length}))});
 ks.forEach(function(k){pool[k].splice(0,per).forEach(function(it){out.push({k:k,it:it,pick:null})})});
 ks.forEach(function(k){pool[k].forEach(function(it){rest.push({k:k,it:it,pick:null})})});
 while(out.length<N&&rest.length)out.push(rest.shift());
 var tp=lsget('atlas.rtimer')!=='0';return {list:shuf(out),i:0,done:false,left:rqT()*60,total:rqT()*60,on:false,tmr:true,fin:false,exam:true}}
function sugScan(){var o=null;try{o=srLoad()}catch(e){}var now=Date.now(),subs=[],TA=0,TW=0;
 SUBJECTS.forEach(function(x){if(x.soon||!x.quizzes.length)return;var S={x:x,a:0,t:0,w1:[],w2:[],d3:[],nw:[],w:0,ww:0};
  x.quizzes.forEach(function(k){var q=SETS[k];if(!q||!q.key||!q.items)return;var p=load(k),tmq=tsGet(k);
   q.items.forEach(function(it){if(!(it.a&&it.o&&it.o.length))return;S.t++;var a=p[it.n],c=o&&o.c[k+'|'+it.n];
    if(a){S.a++;var bad=a!==it.a,weak=bad||!!(c&&(c[4]>0||c[6]>=0||c[0]<210)),due=c?c[2]<=now:bad,e=c?c[0]:210,rec={k:k,it:it,pick:null};
     if(weak){S.w++;var tq=tmq[it.n];S.ww+=bad?(tq&&now-tq<2592e5?1.6:(tq&&now-tq<6048e5?1.3:1)):1}
     if(weak&&due){rec.pr=(c?srPr(c,now):1.3)+(230-e)/200+Math.random()*0.05;S.w1.push(rec)}
     else if(weak){rec.d=c?c[2]:now;S.w2.push(rec)}
     else if(due){rec.pr=(c?srPr(c,now):1)+Math.random()*0.05;S.d3.push(rec)}}
    else S.nw.push({k:k,it:it,pick:null})})});
  S.w1.sort(function(a,b){return b.pr-a.pr});S.w2.sort(function(a,b){return a.d-b.d});S.d3.sort(function(a,b){return b.pr-a.pr});
  TA+=S.a;TW+=S.w;if(S.t)subs.push(S)});
 var G=TA>=20?TW/TA:0.25,best=null;
 subs.forEach(function(S){S.sc=S.a>=15?(S.ww+10*G)/(S.a+10):-1});
 var cand=subs.filter(function(S){return S.sc>=0&&S.w>0}).sort(function(a,b){return b.sc-a.sc||b.w-a.w});
 best=cand[0]||subs.filter(function(S){return S.w>0}).sort(function(a,b){return b.w-a.w})[0]||null;
 if(!best){best=subs.filter(function(S){return S.d3.length}).sort(function(a,b){return b.d3.length-a.d3.length})[0]||subs.filter(function(S){return S.nw.length}).sort(function(a,b){return a.a/a.t-b.a/b.t})[0]||null}
 return {S:best}}
function sugInfo(){var S=sugScan().S;if(!S)return {t:'كل حاجة اتحلت 👏'};
 if(S.w)return {t:S.x.name+' · '+Math.round(S.w*100/Math.max(1,S.a))+'% نقاط ضعف'};
 if(S.d3.length)return {t:S.x.name+' · '+S.d3.length+' مراجعة مستحقة'};
 return {t:S.x.name+' · أسئلة جديدة'}}
function buildSug(){var S=sugScan().S;if(!S)return null;var N=10,out=S.w1.concat(S.w2,S.d3).slice(0,N),nd=out.length;
 for(var i=0;out.length<N&&i<S.nw.length;i++)out.push(S.nw[i]);
 if(!out.length)return null;
 return {list:out,i:0,done:false,left:0,total:0,on:false,tmr:false,fin:false,exam:false,sug:true,nd:nd,sn:S.x.name}}
function sugGo(){var R=buildSug();if(!R){go('study');return}RQ=R;go('rnd')}
function rqKey(){return 'atlas.rqcur.'+CUR}
function rqSave(){try{if(!CUR||CUR==='~guest'||!RQ||RQ.sug)return;if(RQ.fin||RQ.done){lsset(rqKey(),'');return}var R=RQ;lsset(rqKey(),JSON.stringify({t:Date.now(),i:R.i|0,left:R.on?rtLeft(R):R.left,total:R.total,tmr:!!R.tmr,ex:R.exam?1:0,l:R.list.map(function(x){return [x.k,x.it.n,x.pick||'',x.vis?1:0,x.mark?1:0]})}))}catch(e){}}
function rqLoad(){try{var o=JSON.parse(lsget(rqKey())||'null');if(!o||!o.l||Date.now()-o.t>864e5)return null;var L=[];o.l.forEach(function(a){var s=SETS[a[0]],it=s&&s.items.filter(function(x){return String(x.n)===String(a[1])})[0];if(it&&it.a&&it.o)L.push({k:a[0],it:it,pick:a[2]||null,vis:!!a[3],mark:!!a[4]})});if(L.length!==o.l.length||!L.length)return null;return {list:L,i:Math.min(Math.max(o.i|0,0),L.length-1),done:false,left:o.left>0?o.left:0,total:o.total||o.left,on:false,tmr:!!o.tmr,fin:false,exam:!!o.ex}}catch(e){return null}}
function exWm(dk){var n=dispName().replace(/[<>&"']/g,''),sv='<svg xmlns="http://www.w3.org/2000/svg" width="170" height="110"><text x="10" y="70" transform="rotate(-25 85 55)" font-family="sans-serif" font-size="15" fill="'+(dk?'#fff':'#000')+'" fill-opacity="'+(dk?'.1':'.08')+'">'+n+'</text></svg>';return 'url("data:image/svg+xml,'+encodeURIComponent(sv)+'")'}
function exAsk(msg,yes,ttl,yl,nl){var ov=document.createElement('div');ov.className='atl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');var bx=document.createElement('div');bx.className='atl-dlg atl-exdlg';var t=document.createElement('div');t.className='atl-dt';t.textContent=ttl||'End Test';var p=document.createElement('div');p.className='atl-exmsg';p.textContent=msg;var row=document.createElement('div');row.className='atl-dr';
function close(f){ov.classList.add('out');setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov);if(f)f()},150)}
var y=document.createElement('button');y.type='button';y.className='atl-btn p';y.textContent=yl||'Yes, end';y.onclick=function(){close(yes)};var n=document.createElement('button');n.type='button';n.className='atl-btn';n.textContent=nl||'Cancel';n.className='atl-btn atl-exno';n.onclick=function(){close()};
ov.onclick=function(e){if(e.target===ov)close()};row.appendChild(n);row.appendChild(y);bx.appendChild(t);bx.appendChild(p);bx.appendChild(row);ov.appendChild(bx);document.body.appendChild(ov)}
function exFull(){try{var e=document.documentElement;if(!document.fullscreenElement&&e.requestFullscreen)e.requestFullscreen({navigationUI:'hide'}).catch(function(){})}catch(x){}}
function exReady(R){return R.list.every(function(y){return y.pick})||((R.total||0)-rtLeft(R))>=(R.total||0)/2}
function exFs(){var n=parseInt(lsget('atlas.exfs'),10);return n>=-2&&n<=3?n:0}
function infoDlg(title,body){var ov=document.createElement('div');ov.className='atl-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');
 var bx=document.createElement('div');bx.className='atl-dlg atl-exdlg';var t=document.createElement('div');t.className='atl-dt';t.textContent=title;
 var row=document.createElement('div');row.className='atl-dr';var ok=document.createElement('button');ok.type='button';ok.className='atl-btn p';ok.textContent='OK';
 function close(){document.removeEventListener('keydown',kd);ov.classList.add('out');setTimeout(function(){if(ov.parentNode)ov.parentNode.removeChild(ov)},150)}
 function kd(e){if(e.key==='Escape')close()}ok.onclick=close;ov.onclick=function(e){if(e.target===ov)close()};
 row.appendChild(ok);bx.appendChild(t);bx.appendChild(body);bx.appendChild(row);ov.appendChild(bx);document.body.appendChild(ov);document.addEventListener('keydown',kd);setTimeout(function(){ok.focus()},30)}
function examView(R){var d=h('div',{class:'atl-ex'}),w=h('div',{class:'atl-wrap'}),rev=!!R.rev,N=R.list.length;
 if(!rev&&!R.fin&&!R.on&&R.left<=0)setTimeout(function(){rtFinish(R,true)},0);
 var x=R.list[R.i],it=x.it,set=SETS[x.k];if(!rev)x.vis=1;
 function st(y){return y.mark?'mk':y.pick?'an':y.vis?'na':'nv'}
 var c={mk:0,an:0,na:0,nv:0};R.list.forEach(function(y){c[st(y)]++});
 if(!rev){w.appendChild(h('div',{class:'atl-exhd'},[h('div',{class:'atl-exav'},[]),h('div',{class:'atl-ext'},[h('small',{},['Time Remaining']),h('b',{id:'atl-tm','data-x':'1',class:'atl-tm'},[fmtT(rtLeft(R))])])]));w.appendChild(h('div',{id:'atl-tw',class:'atl-note warn atl-tw',style:'display:none',role:'alert'}))}
 else w.appendChild(h('div',{class:'atl-ext'},[h('small',{},['Review']),h('b',{style:'font-size:18px'},[R.list.filter(function(y){return y.pick&&y.pick===y.it.a}).length+' / '+N])]));
 for(var _k=1;_k<=5;_k++){var _y=R.list[R.i+_k];if(_y&&SETS[_y.k].images)pre(SETS[_y.k].images[_y.it.n-1])}
 var fs=exFs();function fb(t,dl){return h('button',{type:'button',class:'atl-exfb','aria-label':'Font size',onclick:function(){lsset('atlas.exfs',String(dl===0?0:Math.max(-2,Math.min(3,exFs()+dl))));render()}},[t])}
 var cur=x.sel!==undefined?x.sel:x.pick;
 var an=R._an||'';R._an='';var card=h('div',{class:'atl-exq'+(an?' an-'+an:'')},[h('div',{class:'atl-exqh'},[h('b',{},['Question No. '+(R.i+1)]),h('span',{class:'atl-exfs'},[fb('A−',-1),fb('A',0),fb('A+',1)])]),
  h('div',{class:'atl-exqb f'+fs},[(set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',fetchpriority:'high',alt:'Image for question'}):null,h('p',{class:'atl-qt',dir:'auto'},[it.q])])]);
 var body=card.querySelector('.atl-exqb');
 it.o.forEach(function(o,i){var l=L[i],cls='atl-exo'+(rev?(l===it.a?' ok':(l===x.pick?' bad':'')):(cur===l?' on':''));
  body.appendChild(h('button',{type:'button',class:cls,onclick:function(){if(rev)return;exFull();x.sel=l;render()}},[h('i',{}),h('span',{dir:'auto'},[o])]))});
 if(rev)body.appendChild(h('div',{class:'atl-note '+(x.pick===it.a?'ok':'bad')},[x.pick?(x.pick===it.a?'Correct ('+it.a+')':'Your answer: '+x.pick+'. Correct: '+it.a):'Not answered. Correct: '+it.a]));
 w.appendChild(card);
 function go2(i,f){exFull();x.sel=undefined;R._an=(f||i>R.i)?'fw':i<R.i?'bk':'';R.i=i;window.__qin=true;render();window.scrollTo(0,0)}
 if(!rev){
  w.appendChild(h('div',{class:'atl-exbtns'},[h('button',{type:'button',class:'atl-btn p',onclick:function(){var cs=x.sel!==undefined?x.sel:null;function nx(){if(cs&&cs!==x.pick){var first=!x.pick;x.pick=cs;if(SETS[x.k]&&SETS[x.k].key){srAns(x.k,it.n,cs===it.a);var p2=load(x.k);p2[it.n]=cs;save(x.k,p2,first?1:0)}rqSave()}x.sel=undefined;go2((R.i+1)%N,1)}if(!cs&&!x.pick){exAsk('Are you sure?',nx,'No answer selected','Next question','Back to question');return}nx()}},['Save & Next']),
   h('button',{type:'button',class:'atl-exmk'+(x.mark?' on':''),'aria-pressed':String(!!x.mark),onclick:function(){x.mark=!x.mark;rqSave();render()}},[h('i',{}),h('span',{},['Mark for Review'])])]))}
 else{w.appendChild(h('div',{class:'atl-exbtns'},[h('button',{type:'button',class:'atl-btn p',onclick:function(){R.rev=false;R.done=true;R.sc=0;window.__qin=true;render();window.scrollTo(0,0)}},['Back to result'])]));w.appendChild(favBtn(x.k,it.n));w.appendChild(reportBtn(x.k,it.n))}
 w.appendChild(h('div',{class:'atl-exu'},['User :'+dispName()]));
 function bx(k,cl,t){return h('div',{class:'atl-exl'},[h('i',{class:'atl-exp '+cl},[String(c[k])]),h('span',{},[t])])}
 w.appendChild(h('div',{class:'atl-exbox'},[h('div',{class:'atl-exn'},['Number of questions : '+N]),h('div',{class:'atl-exsg'},[bx('an','an','Answered'),bx('na','na','Not Answered'),bx('nv','nv','Not Visited'),bx('mk','mk','Marked for Review')])]));
 var g=h('div',{class:'atl-exg'}),ps=R._ps||[],ns=[],pc=R._pc;R.list.forEach(function(y,i){var s=rev?(y.pick?(y.pick===y.it.a?'rok':'rbad'):'na'):st(y);ns.push(s);var chg=ps.length===N&&ps[i]!==s,mv=pc!==undefined&&pc!==R.i&&i===R.i;g.appendChild(h('button',{type:'button',class:'atl-exp '+s+(i===R.i?' cur':'')+(chg?' chg from-'+ps[i]:'')+(mv?' mv':''),'aria-label':'Question '+(i+1),onclick:function(){go2(i)}},[String(i+1)]))});
 R._ps=ns;R._pc=R.i;w.appendChild(h('div',{class:'atl-exbox'},[g]));
 var prof=function(){var t=h('table',{class:'atl-ext2'});[['Name',dispName()],['Exam','Qena University'],['Questions',String(N)],['Duration',Math.round((R.total||RT_TOTAL)/60)+' min']].forEach(function(r){t.appendChild(h('tr',{},[h('th',{},[r[0]]),h('td',{dir:'auto'},[r[1]])]))});infoDlg('Profile',t)};
 var ins=function(){var o=h('ol',{class:'atl-exli'});['Choose your answer, then click Save & Next to save it.','Moving to another question without saving leaves it Not Answered.','Tick Mark for Review to come back to a question later.','Use the question palette to jump to any question.','Results and correct answers are shown only at the end of the test.','The test is submitted automatically when the time is over.'].forEach(function(t){o.appendChild(h('li',{},[t]))});infoDlg('Instructions',o)};
 w.appendChild(h('div',{class:'atl-exact'},[h('button',{type:'button',class:'atl-btn',onclick:prof},['Profile']),h('button',{type:'button',class:'atl-btn',onclick:ins},['Instructions'])]));
 if(!rev)w.appendChild(h('div',{class:'atl-exact'},[h('button',{type:'button',class:'atl-btn atl-exend'+(exReady(R)?' rdy':''),onclick:function(){var un=N-R.list.filter(function(y){return y.pick}).length;if(exReady(R))exAsk((un>0?un+' unanswered. ':'')+'End the test and see the result?',function(){rtFinish(R,false)});else exAsk('Are you sure? '+un+' unanswered and less than half of the time has passed.',function(){rtFinish(R,false)},'End Test','End Test','Keep going')}},['End Test'])]));
 var _k=[].slice.call(w.children),_c=h('div',{class:'atl-excols'}),_L=h('div',{class:'atl-exL'}),_R=h('div',{class:'atl-exR'});_k.forEach(function(k){var cl=k.className||'';if(/atl-exhd|atl-ext\b/.test(cl)||k.id==='atl-tw')return;_c.appendChild(k);(/atl-exu|atl-exbox|atl-exact/.test(cl)?_R:_L).appendChild(k)});_c.appendChild(_L);_c.appendChild(_R);w.appendChild(_c);
 d.appendChild(h('div',{class:'atl-exbar'},[h('button',{type:'button',class:'atl-exbk','aria-label':'Back',onclick:function(){if(rev){R.rev=false;R.done=true;R.sc=0;render()}else{var un=N-R.list.filter(function(y){return y.pick}).length;exAsk((un>0?un+' unanswered. ':'')+'Leaving the test ends it and shows your result.',function(){rtFinish(R,false)},'Leave Test','Leave and see result','Stay in test')}}},['\u2039']),h('span',{},['Qena University'])]));d.appendChild(w);
 if(!rev)setTimeout(function(){rtPaint(R)},0);return d}
function rndView(){if(!RQ)RQ=rqLoad()||buildRnd();var R=RQ,w=h('div',{class:'atl-wrap'}),d=h('div');
 if(R.tmr&&!R.fin&&!R.on&&!R.done&&R.left>0)rtStart(R);
 if(R.on&&rtLeft(R)<=0){setTimeout(function(){rtFinish(R,true)},0)}
 if(R.exam&&!R.done)return examView(R);
 var ans=R.list.filter(function(x){return x.pick}).length,cor=R.list.filter(function(x){return x.pick&&x.pick===x.it.a}).length;
 function nm(x){return setNm(x.k)}
 if(R.done){if(!R.cnt){R.cnt=1;if(!R.sug&&R.exam){try{window.AtlPts&&window.AtlPts.ex(ptsExRef(R),R.list.length>=10&&ans>=R.list.length,!R.up&&ans>=Math.ceil(R.list.length/2))}catch(e){}}if(!R.sug)rslAdd(R.list.length,cor,R.fin?R.used:null);if(!R.sug&&R.list.length>=10&&ans>=R.list.length*0.9)setTimeout(function(){if(bdOn()){var ge=bdGet();ge.m.ex=(ge.m.ex||0)+1;if(cor===R.list.length)ge.m.pf=(ge.m.pf||0)+1;bdSet(ge);bdCheck(ge,false)}},0);if(!R.sug&&cor*2>=R.list.length)setTimeout(function(){if(bdOn()){var gq=bdGet();gq.m.sets=(gq.m.sets||0)+1;bdSet(gq);bdCheck(gq,false)}},0)}if(!R.sc){R.sc=1;var _t=function(){window.scrollTo(0,0);if(document.scrollingElement)document.scrollingElement.scrollTop=0};setTimeout(_t,0);setTimeout(_t,150)}var pc=Math.round(cor*100/R.list.length);
  if(R.up)w.appendChild(h('div',{class:'atl-note bad',style:'margin:12px 0 30px;font-weight:700;text-align:center'},['⏰ انتهى الوقت واتسلم الاختبار تلقائي']));
  var NQ=R.list.length,bd2=R.list.filter(function(x){return x.pick&&x.pick!==x.it.a}).length,sk3=NQ-cor-bd2,C2=2*Math.PI*48.5,gl2=C2*cor/NQ,ol2=C2*bd2/NQ,ttl2=pc>=90?'دحيح':pc>=75?'شغل كويس':pc>=60?'ماشي كويس':pc>=40?'محتاج تراجع':'محتاج مذاكرة تاني',sub2=pc>=90?'مستوى عالي جدا. كمّل كده.':pc>=75?'قريب جدا من القمة.':pc>=60?'كمّل وراجع الأخطاء.':pc>=40?'لسه فيه مجال تتحسن. ابدأ بمراجعة الأخطاء.':'ارجع للدروس الأول وبعدين حاول تاني.';
  var dn2=h('div',{class:'atl4-dn'});dn2.innerHTML='<svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48.5" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="15"/><circle cx="56" cy="56" r="48.5" fill="none" stroke="#2e9d5b" stroke-width="15" stroke-dasharray="'+gl2.toFixed(1)+' '+C2.toFixed(1)+'" transform="rotate(-90 56 56)"/><circle cx="56" cy="56" r="48.5" fill="none" stroke="#d9722c" stroke-width="15" stroke-dasharray="'+ol2.toFixed(1)+' '+C2.toFixed(1)+'" stroke-dashoffset="-'+gl2.toFixed(1)+'" transform="rotate(-90 56 56)"/></svg><div class="c0"><b>'+pc+'%</b><small><bdi dir="ltr">'+cor+' / '+NQ+'</bdi></small></div>';
  w.appendChild(h('div',{class:'atl4-hero'},[dn2,h('div',{class:'atl4-hm'},[h('h2',{},[ttl2]),h('div',{class:'s1'},['جاوبت '+cor+' سؤال صح من '+NQ+'. '+sub2])])]));
  var sv2=function(ph){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+ph+'</svg>'},t32=h('div',{class:'atl4-t3'});
  [[cor,'صح','ok','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/>'],[bd2,'غلط','bad','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M10 10l4 4m0 -4l-4 4"/>'],[sk3,'اتسابت','u','<path d="M8.56 3.69a9 9 0 0 0 -2.92 1.95"/><path d="M3.69 8.56a9 9 0 0 0 -.69 3.44"/><path d="M3.69 15.44a9 9 0 0 0 1.95 2.92"/><path d="M8.56 20.31a9 9 0 0 0 3.44 .69"/><path d="M15.44 20.31a9 9 0 0 0 2.92 -1.95"/><path d="M20.31 15.44a9 9 0 0 0 .69 -3.44"/><path d="M20.31 8.56a9 9 0 0 0 -1.95 -2.92"/><path d="M15.44 3.69a9 9 0 0 0 -3.44 -.69"/>']].forEach(function(x){var c=h('div',{class:'atl4-t '+x[2]}),ic=h('span',{class:'tl'});ic.innerHTML=sv2(x[3]);c.appendChild(ic);c.appendChild(h('div',{},[h('b',{},[String(x[0])]),h('small',{},[x[1]])]));t32.appendChild(c)});w.appendChild(t32);
  if(R.fin&&R.used>5){var fm2=function(sec){var mm=Math.floor(sec/60),r=sec%60;return mm+':'+(r<10?'0':'')+r},t22=h('div',{class:'atl4-t2'});
   [[fm2(Math.round(R.used)),'الوقت الكلي','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M12 7v5l3 3"/>'],[Math.round(R.used/NQ)+' ثانية','متوسط السؤال','<path d="M10 2h4"/><path d="M12 14l3 -3"/><path d="M12 21a8 8 0 1 0 0 -16a8 8 0 0 0 0 16"/>']].forEach(function(x){var c=h('div',{class:'atl4-t'}),ic=h('span',{class:'tl'});ic.innerHTML=sv2(x[2]);c.appendChild(ic);c.appendChild(h('div',{},[h('b',{style:'font-size:18px'},[x[0]]),h('small',{},[x[1]])]));t22.appendChild(c)});w.appendChild(t22)}
  var sm2={},so2=[];R.list.forEach(function(x){var k=nm(x);if(!sm2[k]){var sj3=subjOfSet(x.k);sm2[k]={o:0,b:0,n:0,id:sj3&&sj3.id};so2.push(k)}var z=sm2[k];z.n++;if(x.pick===x.it.a)z.o++;else if(x.pick)z.b++});
  if(so2.length>1){var lw2=h('div',{class:'atl4-card'},[h('h3',{},['النتيجة في كل مادة'])]);so2.forEach(function(k){var z=sm2[k],pp=Math.round(z.o*100/z.n),W=function(n){return (n*100/z.n)+'%'};lw2.appendChild(h('div',{class:'atl4-ls'},[h('div',{class:'atl4-lh'},[h('span',{class:'nm'},[subTile(z.id),k,h('small',{},[z.o+'/'+z.n])].filter(Boolean)),h('span',{class:'pl '+(pp>=75?'g':pp>=50?'m':'l')},[pp+'%'])]),h('div',{class:'atl4-sb'},[h('i',{style:'width:'+W(z.o)+';background:#2e9d5b'}),h('i',{style:'width:'+W(z.b)+';background:#d9722c'}),h('i',{style:'width:'+W(z.n-z.o-z.b)+';background:rgba(120,130,150,.35)'})])]))});w.appendChild(lw2)}
  var mw2=h('div',{class:'atl4-card'},[h('h3',{},['خريطة الإجابات']),h('small',{},['اضغط على أي سؤال تراجعه'])]),mg2=h('div',{class:'atl4-map'});R.list.forEach(function(x,ix){var st=!x.pick?'u':x.pick===x.it.a?'ok':'bad';mg2.appendChild(h('button',{type:'button',class:'atl4-q '+st,'aria-label':'سؤال '+(ix+1),onclick:function(){R.done=false;R.rev=!!R.exam;R.i=ix;window.__qin=true;render();window.scrollTo(0,0)}},[String(ix+1)]))});mw2.appendChild(mg2);mw2.appendChild(h('div',{class:'atl4-lg'},[h('span',{class:'ok'},['صح']),h('span',{class:'bad'},['غلط']),h('span',{class:'u'},['اتسابت'])]));w.appendChild(mw2);
  var wr=R.list.filter(function(x){return x.pick!==x.it.a});
  if(wr.length)w.appendChild(h('button',{type:'button',class:'atl-btn p atl4-rv',onclick:function(){var x=wr[0];R.done=false;R.rev=!!R.exam;R.i=R.list.indexOf(x);window.__qin=true;render();window.scrollTo(0,0)}},['راجع الأخطاء ('+wr.length+')']));
  else w.appendChild(h('div',{class:'atl-note ok'},['ممتاز! كل إجاباتك صح.']));
  w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn atl4-rv atl4-sec',onclick:function(){rtPause(R);if(R.sug){var B=buildSug();if(B){RQ=B}else{go('study');return}}else RQ=buildRnd();window.__qin=true;render();window.scrollTo(0,0)}},[R.sug?'اقترح تاني':'اختبار عشوائي جديد'])]));
  d.appendChild(top(R.sug?'نتيجة اقترح':'نتيجة الاختبار العشوائي','جاوبت '+ans+' من '+R.list.length,function(){rtPause(R);go('home')}));d.appendChild(w);return d}
 var tb=h('button',{type:'button',class:'atl-chip atl-tmt','aria-pressed':String(!!R.tmr),onclick:function(){if(R.fin)return;if(R.tmr){R.tmr=false;rtPause(R);lsset('atlas.rtimer','0')}else{R.tmr=true;lsset('atlas.rtimer','1');rtStart(R)}render()}},[R.fin?'الوقت المستخدم '+fmtT(R.used):R.tmr?'التايمر شغال ('+Math.round((R.total||RT_TOTAL)/60)+' دقيقة) · اضغط لإيقافه':'شغّل تايمر '+Math.round((R.total||RT_TOTAL)/60)+' دقيقة']);
 if(!R.sug)w.appendChild(h('div',{class:'atl-chips'},[tb]));
 w.appendChild(h('div',{id:'atl-tw',class:'atl-note warn atl-tw',style:'display:none',role:'alert'}));
 var g=h('div',{class:'atl-grid'});
 R.list.forEach(function(x,i){var cls='atl-g'+(i===R.i?' cur':'')+(x.pick?(x.pick===x.it.a?' ok':' bad'):'');g.appendChild(h('button',{type:'button',class:cls,onclick:function(){R.i=i;window.__qin=true;render()}},[String(i+1)]))});
 w.appendChild(g);
 var x=R.list[R.i],it=x.it,set=SETS[x.k];
 for(var _k=1;_k<=5;_k++){var _y=R.list[R.i+_k];if(_y&&SETS[_y.k].images)pre(SETS[_y.k].images[_y.it.n-1])}
 var card=h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},['Question '+(R.i+1)+' of '+R.list.length]),h('span',{},['· '+nm(x)])]),
  (set.images&&set.images[it.n-1])?h('img',{class:'atl-qi',src:set.images[it.n-1],decoding:'async',fetchpriority:'high',alt:'Image for question'}):null,h('p',{class:'atl-qt'},[it.q])]);
 it.o.forEach(function(o,i){var l=L[i],cls='atl-o';if(x.pick){if(l===it.a)cls+=' ok';else if(l===x.pick)cls+=' bad'}
  card.appendChild(h('button',{type:'button',class:cls,onclick:function(){if(x.pick)return;x.pick=l;if(SETS[x.k]&&SETS[x.k].key){srAns(x.k,it.n,l===it.a);var pr2=load(x.k);pr2[it.n]=l;save(x.k,pr2,1)}setFx(l===it.a);render()}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
 if(x.pick)card.appendChild(x.pick===it.a?h('div',{class:'atl-note ok'},['إجابة صحيحة ('+it.a+')']):h('div',{class:'atl-note bad'},['غلط. الإجابة الصحيحة: '+it.a]));
 if(window.AtlForum){var fmk2=window.AtlForum.mark(x.k,it.n);if(fmk2){var qmk2=card.querySelector('.atl-qm');if(qmk2)qmk2.appendChild(fmk2)}}
 card.appendChild(favBtn(x.k,it.n));
 if(x.pick&&window.AtlForum){var fb2=window.AtlForum.btn(x.k,it.n);if(fb2)card.appendChild(fb2)}
 card.appendChild(reportBtn(x.k,it.n));
 w.appendChild(card);
 var last=R.i>=R.list.length-1;
 w.appendChild(h('div',{class:'atl-nav atl-pn'},[h('button',{type:'button',class:'atl-btn',disabled:R.i===0?'':false,onclick:function(){window.__qd='p';R.i--;window.__qin=true;render();qTop()}},['← Previous']),h('button',{type:'button',class:'atl-btn p',onclick:function(){if(last){var un=R.list.length-ans;var fin=function(){if(R.tmr&&!R.fin)rtFinish(R,false);else R.done=true;window.__qd='n';window.__qin=true;render();qTop()};if(un>0){askYes('لسه فاضل '+un+' سؤال من غير إجابة. تنهي الاختبار وتشوف النتيجة؟',fin,'نعم، أنهي');return}fin();return}else R.i++;window.__qd='n';window.__qin=true;render();qTop()}},[last?'Finish ✓':'Next →'])]));
 var tme=null;if(R.tmr&&!R.fin){tme=h('span',{id:'atl-tm',class:'atl-tm','aria-live':'off'},['⏱ '+fmtT(rtLeft(R))])}
 d.appendChild(top(R.sug?'اقترح · '+R.sn:'اختبار عشوائي',ans+' / '+R.list.length+' answered · '+cor+' correct',function(){rtPause(R);go('home')},tme));
 if(tme)setTimeout(function(){rtPaint(R)},0);d.appendChild(w);return d}
function tmFmt(s){s=Math.max(0,s|0);var m=Math.floor(s/60),x=s%60;return (m<10?'0':'')+m+':'+(x<10?'0':'')+x}
function stopTm(){if(window.__qti){clearInterval(window.__qti);window.__qti=0}}
function startTm(){stopTm();window.__qti=setInterval(function(){var x=window.__qtx;if(!x){stopTm();return}var now=Date.now();x.left=x.left-Math.round((now-x.t0)/1000);x.t0=now;var el=document.getElementById('atmPill');if(el)el.textContent=tmFmt(x.left);if(x.left<=0){stopTm();if(String(state.view).indexOf('quiz:')===0){state.res=true;window.__qin=true;render();window.scrollTo(0,0)}}},1000)}
function modePick(set,bk){var ov=document.createElement('div');ov.className='atl-mo-ov';var box=document.createElement('div');box.className='atl-mo-box';
 function shut(){if(ov.parentNode)ov.parentNode.removeChild(ov);go(bk)}
 function pick(){if(ov.parentNode)ov.parentNode.removeChild(ov);render();window.scrollTo(0,0)}
 box.innerHTML='<button type="button" class="atl-mo-x" aria-label="\u0625\u063a\u0644\u0627\u0642">\u2715</button><h2 class="atl-mo-h">\u0627\u0644\u0637\u0631\u064a\u0642\u0629</h2>';
 function mo(k,t,sb){var b=document.createElement('button');b.type='button';b.className='atl-mo'+(state.mode===k?' on':'');b.innerHTML='<b>'+t+'</b><small>'+sb+'</small>';b.onclick=function(){state.mode=k;if(k==='exam')window.__qtx={id:set.id,left:set.items.length*60,t0:Date.now()};pick()};return b}
 box.appendChild(mo('study','\u0645\u0630\u0627\u0643\u0631\u0629','\u0627\u0644\u0625\u062c\u0627\u0628\u0629 \u0628\u0639\u062f \u0643\u0644 \u0633\u0624\u0627\u0644'));
 box.appendChild(mo('exam','\u0627\u0645\u062a\u062d\u0627\u0646 \u0628\u0627\u0644\u0648\u0642\u062a','\u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0641\u064a \u0627\u0644\u0622\u062e\u0631'));
 ov.appendChild(box);ov.addEventListener('click',function(e){if(e.target===ov)shut()});box.querySelector('.atl-mo-x').onclick=shut;document.body.appendChild(ov)}
function quiz(set){var p=load(set.id),s=null;SUBJECTS.forEach(function(x){if(x.quizzes.indexOf(set.id)>=0)s=x});
 var bk=set.back||(s?'sub:'+s.id:'study'),bkN=s?('الرجوع لمواد '+(s.name||'')):'الرجوع';
 var secs=[];set.items.forEach(function(i){if(i.s&&secs.indexOf(i.s)<0)secs.push(i.s)});
 function wrong(q){return set.key&&p[q.n]&&p[q.n]!==q.a}
 var QTK='atlas.qt.'+CUR+'.'+set.id,QT0=null;try{QT0=JSON.parse(lsget(QTK)||'{}')}catch(e){QT0={}}
 function qtTick(nn){try{if(!CUR||CUR==='~guest')return;var W=window.__qtw,now=Date.now();if(W&&W.id===set.id&&W.n!=null){var d=Math.min(now-W.t0,180000);if(d>400){QT0[W.n]=(QT0[W.n]||0)+d;lsset(QTK,JSON.stringify(QT0))}}window.__qtw=nn==null?null:{id:set.id,n:nn,t0:now}}catch(e){}}
 var list=set.items.filter(function(q){return (!state.sec||q.s===state.sec)&&(!state.wrong||wrong(q))});
 var idx=Math.min(state.pos,Math.max(list.length-1,0)),cur=list[idx];
 var answered=set.items.filter(function(q){return p[q.n]}).length;
 var correct=set.items.filter(function(q){return set.key&&p[q.n]&&p[q.n]===q.a}).length;
 qtTick(state.res?null:(cur?cur.n:null));
 var w=h('div',{class:'atl-wrap'});
 if(ISADM&&!state.mode)modePick(set,bk);
 var EXM=!!(ISADM&&state.mode==='exam');
 if(EXM&&!state.res){if(!window.__qtx||window.__qtx.id!==set.id)window.__qtx={id:set.id,left:list.length*60,t0:Date.now()};startTm()}else stopTm();
 if(state.res&&set.items.length){var tot=set.items.length,pc=set.key?Math.round(correct*100/tot):0,wl=set.items.filter(wrong);
  if(set.key){var bad=answered-correct,sk=tot-answered,C=2*Math.PI*48.5,gl=C*correct/tot,ol=C*bad/tot,ttl=pc>=90?'دحيح':pc>=75?'شغل كويس':pc>=60?'ماشي كويس':pc>=40?'محتاج تراجع':'محتاج مذاكرة تاني',sub=pc>=90?'مستوى عالي جدا. كمّل كده.':pc>=75?'قريب جدا من القمة.':pc>=60?'كمّل وراجع الأخطاء.':pc>=40?'لسه فيه مجال تتحسن. ابدأ بمراجعة الأخطاء.':'ارجع للدروس الأول وبعدين حاول تاني.';
   var dn=h('div',{class:'atl4-dn'});dn.innerHTML='<svg width="112" height="112" viewBox="0 0 112 112"><circle cx="56" cy="56" r="48.5" fill="none" stroke="currentColor" stroke-opacity=".14" stroke-width="15"/><circle cx="56" cy="56" r="48.5" fill="none" stroke="#2e9d5b" stroke-width="15" stroke-dasharray="'+gl.toFixed(1)+' '+C.toFixed(1)+'" transform="rotate(-90 56 56)"/><circle cx="56" cy="56" r="48.5" fill="none" stroke="#d9722c" stroke-width="15" stroke-dasharray="'+ol.toFixed(1)+' '+C.toFixed(1)+'" stroke-dashoffset="-'+gl.toFixed(1)+'" transform="rotate(-90 56 56)"/></svg><div class="c0"><b>'+pc+'%</b><small>'+correct+' من '+tot+'</small></div>';
   var SD=function(sj){var n=0,a=0;sj.quizzes.forEach(function(id){var st=SETS[id];if(!st)return;var pr=load(id);st.items.forEach(function(it){n++;if(pr[it.n])a++})});return {n:n,a:a}},SL=SUBJECTS.filter(function(x){return !x.soon&&x.quizzes&&x.quizzes.length}),dnN=SL.filter(function(x){var d=SD(x);return d.n&&d.a>=d.n}).length,cmpEl=null,LK='atlas.lastsc.'+CUR+'.'+set.id,LR=null;
   try{LR=JSON.parse(lsget(LK)||'null')}catch(e){LR=null}
   var sig=correct+':'+answered+':'+tot;if(CUR&&CUR!=='~guest'){if(!LR||LR.sig!==sig){LR={cur:pc,prev:LR?LR.cur:null,sig:sig};lsset(LK,JSON.stringify(LR))}}
   var hmx=[h('h2',{},[ttl]),h('div',{class:'s1'},[(answered===tot?'خلصت كل أسئلة '+((set.title&&set.title!==set.id)?set.title:setNm(set.id))+'. ':'')+sub+' جاوبت '+correct+' سؤال صح من '+tot+'.'])];
   if(LR&&LR.prev!=null){var df=pc-LR.prev;hmx.push(h('span',{class:'atl4-cmp'+(df<0?' neg':'')},[(df>0?'+':df<0?'−':'')+Math.abs(df)+'% عن آخر اختبار']))}
   else if(s&&SL.indexOf(s)>=0)hmx.push(h('span',{class:'atl4-cmp'},['المادة '+dnN+' من '+SL.length+' خلصت']));
   w.appendChild(h('div',{class:'atl4-hero'},[dn,h('div',{class:'atl4-hm'},hmx)]));
   if(LR&&LR.prev!=null&&s&&SL.indexOf(s)>=0)hmx[hmx.length-1].setAttribute('title','');
   var sv=function(ph){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+ph+'</svg>'},t3=h('div',{class:'atl4-t3'});
   [[correct,'صح','ok','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M9 12l2 2l4 -4"/>'],[bad,'غلط','bad','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M10 10l4 4m0 -4l-4 4"/>'],[sk,'اتسابت','u','<path d="M8.56 3.69a9 9 0 0 0 -2.92 1.95"/><path d="M3.69 8.56a9 9 0 0 0 -.69 3.44"/><path d="M3.69 15.44a9 9 0 0 0 1.95 2.92"/><path d="M8.56 20.31a9 9 0 0 0 3.44 .69"/><path d="M15.44 20.31a9 9 0 0 0 2.92 -1.95"/><path d="M20.31 15.44a9 9 0 0 0 .69 -3.44"/><path d="M20.31 8.56a9 9 0 0 0 -1.95 -2.92"/><path d="M15.44 3.69a9 9 0 0 0 -3.44 -.69"/>']].forEach(function(x){var c=h('div',{class:'atl4-t '+x[2]}),ic=h('span',{class:'tl'});ic.innerHTML=sv(x[3]);c.appendChild(ic);c.appendChild(h('div',{},[h('b',{},[String(x[0])]),h('small',{},[x[1]])]));t3.appendChild(c)});w.appendChild(t3);
   var tsum=0,tcnt=0;set.items.forEach(function(q){if(QT0[q.n]){tsum+=QT0[q.n];tcnt++}});
   if(tcnt>0){var fm=function(ms){var sc=Math.round(ms/1000),m=Math.floor(sc/60),r=sc%60;return m+':'+(r<10?'0':'')+r},t2=h('div',{class:'atl4-t2'}),svc=function(ph){return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+ph+'</svg>'};
    [[fm(tsum),'الوقت الكلي','<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/><path d="M12 7v5l3 3"/>'],[Math.round(tsum/tcnt/1000)+' ثانية','متوسط السؤال','<path d="M10 2h4"/><path d="M12 14l3 -3"/><path d="M12 21a8 8 0 1 0 0 -16a8 8 0 0 0 0 16"/>']].forEach(function(x){var c=h('div',{class:'atl4-t'}),ic=h('span',{class:'tl'});ic.innerHTML=svc(x[2]);c.appendChild(ic);c.appendChild(h('div',{},[h('b',{style:'font-size:18px'},[x[0]]),h('small',{},[x[1]])]));t2.appendChild(c)});w.appendChild(t2)}}
  
  else{w.appendChild(h('div',{class:'atl-stats atl-stats3'},[h('div',{class:'atl-stat'},[h('b',{},[answered+' / '+tot]),h('span',{},['اتجاوب'])]),h('div',{class:'atl-stat'},[h('b',{},[String(tot-answered)]),h('span',{},['من غير إجابة'])])]))}
  if(set.key&&secs.length>1){var lw=h('div',{class:'atl4-card'},[h('h3',{},['النتيجة في كل درس'])]);secs.forEach(function(sc){var its=set.items.filter(function(q){return q.s===sc}),ok=its.filter(function(q){return p[q.n]&&p[q.n]===q.a}).length,pp=its.length?Math.round(ok*100/its.length):0;var bd=its.filter(function(q){return p[q.n]&&p[q.n]!==q.a}).length,sk2=its.length-ok-bd,W=function(n){return (its.length?n*100/its.length:0)+'%'};lw.appendChild(h('div',{class:'atl4-ls'},[h('div',{class:'atl4-lh'},[h('span',{class:'nm'},[sc,h('small',{},[ok+'/'+its.length])]),h('span',{class:'pl '+(pp>=75?'g':pp>=50?'m':'l')},[pp+'%'])]),h('div',{class:'atl4-sb'},[h('i',{style:'width:'+W(ok)+';background:#2e9d5b'}),h('i',{style:'width:'+W(bd)+';background:#d9722c'}),h('i',{style:'width:'+W(sk2)+';background:rgba(120,130,150,.35)'})])]))});w.appendChild(lw)}
  if(set.key){var mw=h('div',{class:'atl4-card'},[h('h3',{},['خريطة الإجابات']),h('small',{},['اضغط على أي سؤال تراجعه'])]),mg=h('div',{class:'atl4-map'});set.items.forEach(function(q){var st=!p[q.n]?'u':p[q.n]===q.a?'ok':'bad';mg.appendChild(h('button',{type:'button',class:'atl4-q '+st,'aria-label':'سؤال '+q.n,onclick:function(){state.res=false;state.sec='';state.wrong=false;state.pos=set.items.indexOf(q);window.__qin=true;render();window.scrollTo(0,0)}},[String(q.n)]))});mw.appendChild(mg);mw.appendChild(h('div',{class:'atl4-lg'},[h('span',{class:'ok'},['صح']),h('span',{class:'bad'},['غلط']),h('span',{class:'u'},['اتسابت'])]));w.appendChild(mw)}
  if(set.key&&wl.length)w.appendChild(h('button',{type:'button',class:'atl-btn atl4-rv atl4-sec',onclick:function(){state.res=false;state.sec='';state.wrong=true;state.pos=0;window.__qin=true;render();window.scrollTo(0,0)}},['راجع الأخطاء ('+wl.length+')']))
  else if(set.key&&answered===tot)w.appendChild(h('div',{class:'atl-note ok'},['ممتاز! كل إجاباتك صح.']));
  var NX=null;if(set.key&&s){var SL2=SUBJECTS.filter(function(x){return !x.soon&&x.quizzes&&x.quizzes.length}),ix=SL2.indexOf(s);for(var k=1;k<=SL2.length;k++){var c2=SL2[(ix+k)%SL2.length];if(c2===s)break;var d2=0,n2=0,a2=0;c2.quizzes.forEach(function(id){var st=SETS[id];if(!st)return;var pr=load(id);st.items.forEach(function(it){n2++;if(pr[it.n])a2++})});if(n2&&a2<n2){NX={s:c2,n:n2,a:a2};break}}}
  var SV=function(w2,ph){return '<svg width="'+w2+'" height="'+w2+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="flex:none">'+ph+'</svg>'};
  if(NX){var nc=h('button',{type:'button',class:'atl4-next',onclick:function(){go('sub:'+NX.s.id)}}),nti=h('span',{class:'tl2'});nti.innerHTML=SV(24,(window.PMI&&window.PMI[NX.s.id])||'<path d="M5 21h14"/><path d="M6 18h2"/><path d="M7 18v3"/><path d="M9 11l3 3l6 -6l-3 -3l-6 6"/><path d="M10.5 12.5l-1.5 1.5"/><path d="M17 3l3 3"/><path d="M12 21a6 6 0 0 0 3.715 -10.712"/>');nc.appendChild(nti);nc.appendChild(h('span',{class:'m'},[h('small',{},['المادة الجاية']),h('b',{},[NX.s.name]),h('small',{},[NX.n+' سؤال · '+(NX.a?'اتحل '+NX.a:'لسه ما بدأتش')])]));w.appendChild(nc);
   var cb=h('button',{type:'button',class:'atl-btn p atl4-rv atl4-ic',onclick:function(){go('sub:'+NX.s.id)}});cb.innerHTML=SV(19,'<path d="M7 4v16l13 -8l-13 -8"/>')+' <span></span>';cb.lastChild.textContent='كمّل: '+NX.s.name;w.appendChild(cb)}
  var rvb=w.querySelector('.atl4-sec');if(rvb){rvb.classList.add('atl4-ic');rvb.insertAdjacentHTML('afterbegin',SV(19,'<path d="M15 4.55a8 8 0 0 0 -6 14.9m0 -4.45v5h-5"/><path d="M18.37 7.16l0 .01"/><path d="M13 19.94l0 .01"/><path d="M16.84 18.37l0 .01"/><path d="M19.37 15.1l0 .01"/><path d="M19.94 11l0 .01"/>')+' ');w.appendChild(rvb)}
  w.appendChild(h('button',{type:'button',class:'atl4-lnk',onclick:function(){go(bk)}},[bkN]));
  var d0=h('div');d0.appendChild(top('النتيجة · '+((set.title&&set.title!==set.id)?set.title:setNm(set.id)),'جاوبت '+answered+' من '+tot,function(){go(bk)}));d0.appendChild(w);return d0}
 w.appendChild(h('div',{class:'atl3-qh'},[h('div',{class:'atl3-qhr'},[h('span',{},['✅ '+correct]),h('span',{},[answered+' / '+set.items.length]),h('span',{},['❌ '+(set.key?answered-correct:0)])]),h('div',{class:'atl-bar'},[h('i',{style:'width:'+Math.round(answered*100/set.items.length)+'%'})])]));
 if(secs.length){var c=h('div',{class:'atl-chips'});[''].concat(secs).forEach(function(x){c.appendChild(h('button',{type:'button',class:'atl-chip','aria-pressed':String(state.sec===x),onclick:function(){state.sec=x;state.pos=0;window.__qin=true;render()}},[x||'All']))});w.appendChild(c)}
 var gtr=h('div',{class:'atl-chips atl-gtrow'});
 if(set.key){gtr.appendChild(h('button',{type:'button',class:'atl-chip','aria-pressed':String(state.wrong),onclick:function(){state.wrong=!state.wrong;state.pos=0;window.__qin=true;render()}},['My mistakes only ('+set.items.filter(wrong).length+')']))}
 var gtw=h('div',{class:'atl-gt'});
 var gtb=h('button',{type:'button',class:'atl-gtb'},['\u21b5 \u0627\u0630\u0647\u0628 \u0644\u0633\u0624\u0627\u0644']);
 var gtf=h('form',{class:'atl-gtf',style:'display:none'});
 var gti=h('input',{type:'text',inputmode:'numeric',pattern:'[0-9]*',class:'atl-gti',placeholder:'#','aria-label':'\u0631\u0642\u0645 \u0627\u0644\u0633\u0624\u0627\u0644'});
 var gtg=h('button',{type:'submit',class:'atl-gtg'},['\u0627\u0646\u062a\u0642\u0627\u0644']);
 var gtx=h('button',{type:'button',class:'atl-gtx','aria-label':'close'},['\u2715']);
 gtf.appendChild(gtx);gtf.appendChild(gtg);gtf.appendChild(gti);
 gtb.onclick=function(){gtb.style.display='none';gtf.style.display='flex';gti.focus()};
 gtx.onclick=function(){gtf.style.display='none';gtb.style.display='';gti.value='';gti.classList.remove('bad')};
 gti.oninput=function(){gti.value=gti.value.replace(/[^0-9\u0660-\u0669]/g,'').replace(/[\u0660-\u0669]/g,function(d){return d.charCodeAt(0)-1632});gti.classList.remove('bad')};
 gtf.onsubmit=function(e){e.preventDefault();var v=parseInt(gti.value,10),j=-1;list.forEach(function(q,i2){if(j<0&&q.n===v)j=i2});if(j<0){gti.classList.add('bad');return}state.pos=j;window.__qin=true;render()};
 gtw.appendChild(gtb);gtw.appendChild(gtf);gtr.appendChild(gtw);w.appendChild(gtr);
 var g=h('div',{class:'atl-grid'});
 list.forEach(function(q,i){var sl=p[q.n],cls='atl-g'+(i===idx?' cur':'')+(sl?(EXM?' pk':(set.key?(sl===q.a?' ok':' bad'):' pk')):'');g.appendChild(h('button',{type:'button',class:cls,onclick:function(){state.pos=i;window.__qin=true;render()}},[String(q.n)]))});
 w.appendChild(g);
 if(!cur)w.appendChild(h('div',{class:'atl-note warn'},['مفيش أسئلة هنا. اتصفّى الفلتر.']));
 else{var pk=p[cur.n];if(set.images){preAround(set,cur.n);preRest(set)}
  var card=h('div',{class:'atl-q'},[h('div',{class:'atl-qm'},[h('span',{},['Question '+cur.n+' of '+set.items.length]),cur.s?h('span',{},['· '+cur.s]):null,(EXM&&!state.res)?h('span',{class:'atl-tm',id:'atmPill'},[tmFmt(window.__qtx?window.__qtx.left:0)]):null]),
   h('div',{style:'margin:6px 0'},[srcTag(cur)]),
   (set.images&&set.images[cur.n-1])?h('img',{class:'atl-qi',src:set.images[cur.n-1],decoding:'async',fetchpriority:'high',alt:'Image for question '+cur.n}):null,h('p',{class:'atl-qt'},[cur.q])]);
  cur.o.forEach(function(o,i){var l=L[i],cls='atl-o';
   if(EXM){if(pk===l)cls+=' pk'}else if(set.key&&pk){if(l===cur.a)cls+=' ok';else if(l===pk)cls+=' bad'}else if(pk===l)cls+=' pk';
   card.appendChild(h('button',{type:'button',class:cls,onclick:function(){if(p[cur.n])return;p[cur.n]=l;save(set.id,p);if(set.key){srAns(set.id,cur.n,l===cur.a);if(!EXM)setFx(l===cur.a);if(l===cur.a&&window.__rt===set.id+'|'+cur.n){window.__rt=null;if(bdOn()){var gx=bdGet();gx.fx=(gx.fx||0)+1;bdSet(gx);bdCheck(gx,false)}}}render()}},[h('span',{class:'l'},[l]),h('span',{},[o])]))});
  if(!EXM&&set.key&&pk)card.appendChild(pk===cur.a?h('div',{class:'atl-note ok'},['إجابة صحيحة ('+cur.a+')']):h('div',{class:'atl-note bad'},['غلط. الإجابة الصحيحة: '+cur.a]));
  if(!EXM&&set.key&&pk&&(cur.x||cur.e))card.appendChild(h('div',{class:'atl-note'},[h('b',{},['التفسير: ']),h('span',{dir:'ltr',style:'display:inline-block;text-align:left;unicode-bidi:isolate'},[cur.x||cur.e])]));
  if(!EXM&&set.key&&pk){var ax=aiExplain(set.id,cur,pk);if(ax)card.appendChild(ax)}
  if(set.key&&window.AtlForum){var fmk=window.AtlForum.mark(set.id,cur.n);if(fmk){var qmk=card.querySelector('.atl-qm');if(qmk)qmk.appendChild(fmk)}}
  card.appendChild(favBtn(set.id,cur.n));
  if(set.key&&pk&&window.AtlForum){var fb=window.AtlForum.btn(set.id,cur.n);if(fb)card.appendChild(fb)}
  card.appendChild(reportBtn(set.id,cur.n));
  w.appendChild(card);
  w.appendChild(h('div',{class:'atl-nav atl-pn'},[h('button',{type:'button',class:'atl-btn',disabled:idx===0?'':false,onclick:function(){window.__qin=true;window.__qd='p';state.pos=idx-1;window.__qin=true;render();qTop()}},['← Previous']),h('button',{type:'button',class:'atl-btn p','data-done':idx>=list.length-1?'1':null,onclick:function(){if(idx>=list.length-1){var un=list.filter(function(q){return !p[q.n]}).length,go2=function(){state.res=true;window.__qin=true;render();window.scrollTo(0,0)};if(un>0){askYes('لسه فاضل '+un+' سؤال من غير إجابة. تعرض النتيجة؟',go2,'نعم، اعرض النتيجة');return}go2();return}window.__qin=true;window.__qd='n';state.pos=idx+1;window.__qin=true;render();qTop()}},[idx>=list.length-1?'Done ✓':'Next →'])]))}
 w.appendChild(h('div',{class:'atl-nav'},[h('button',{type:'button',class:'atl-btn atl3-rs',onclick:function(){askYes('تمسح كل اختياراتك في الأسئلة دي؟',function(){save(set.id,{});state.pos=0;state.wrong=false;render()})}},['ابدأ من الأول (يمسح اختياراتك)'])]));
 var d=h('div');d.appendChild(top(set.title,answered+' / '+set.items.length+' answered'+(set.key?' · '+correct+' correct':''),function(){go(bk)}));d.appendChild(w);return d}
applyContent(contentCache());snapIt();applyQE(qeCache());applyTheme();var _cold=!!cpr()&&(!lsget('atlas.news')||!lsget('atlas.content'));if(_cold)BOOTG=1;var _p=[bgPull(),refreshQE(),refreshContent(),newsPull()];if(_cold){var _d=0,_go=function(){if(_d)return;_d=1;BOOTG=0;render()};setTimeout(_go,700);Promise.all(_p.map(function(p){return Promise.resolve(p).catch(function(){})})).then(_go)}else render();
/* swipe: left = next, right = previous (nav is ltr) */
(function(){var x0=null,y0=0;app.addEventListener('touchstart',function(e){var t=e.touches[0];x0=t.clientX;y0=t.clientY;if(e.target&&e.target.closest&&e.target.closest('.atl-grid'))x0=null},{passive:true});
app.addEventListener('touchend',function(e){if(x0===null)return;var t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;if(Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*1.5)return;if(document.activeElement&&/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;var b=app.querySelector('.atl-pn');if(!b)return;var bt=b.querySelectorAll('.atl-btn');if(bt.length<2)return;var tgt=dx<0?bt[1]:bt[0];if(tgt.getAttribute('data-done'))return;if(!tgt.disabled)tgt.click()},{passive:true})})();
/* v7: swipe between tabs (passive listeners, horizontal intent only, RTL order: tab bar runs right to left, content follows the finger, so swipe right = tab on the left) */
(function(){var sx=0,sy=0,st=0,ok=false;
 function hs(e){for(var n=e;n&&n!==document.body;n=n.parentNode){if(n.nodeType!==1)continue;var t=n.tagName;if(t==='INPUT'||t==='TEXTAREA'||t==='SELECT'||t==='CANVAS')return true;if(n.scrollWidth>n.clientWidth+4){var o=getComputedStyle(n).overflowX;if(o==='auto'||o==='scroll')return true}}return false}
 document.addEventListener('touchstart',function(e){ok=false;return;if(e.touches.length!==1||!window.__tab||RM.matches||TABIX[state.view]===undefined||window.__tab!==state.view||app.classList.contains('atl-vt'))return;if(hs(e.target))return;if(getSelection&&String(getSelection()))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=Date.now();ok=true},{passive:true});
 document.addEventListener('touchend',function(e){if(!ok)return;ok=false;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Date.now()-st>700||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2)return;var i=TABIX[state.view]+(dx>0?1:-1);var names=['home','study','acct'];if(i<0||i>2)return;go(names[i])},{passive:true});
})();

/* v7: keyboard on the tab bar (arrows move between tabs, RTL order: Left = next) */
document.addEventListener('keydown',function(e){var t=e.target;if(!t||!t.classList||!t.classList.contains('atl-tab')||e.altKey||e.ctrlKey||e.metaKey)return;var k=e.key,d=k==='ArrowLeft'?1:k==='ArrowRight'?-1:0;if(!d)return;var i=TABIX[window.__tab]+d;if(i<0||i>2)return;e.preventDefault();var names=['home','study','acct'];go(names[i]);setTimeout(function(){if(window.__tab!==names[i])return;var b=document.querySelector('body > .atl-tabs .atl-tab[data-t="'+names[i]+'"]');if(b)b.focus({preventScroll:true})},420)});
})();

/* Home tile icons: Fluent UI Emoji 3D, https://github.com/microsoft/fluentui-emoji
MIT License

Copyright (c) Microsoft Corporation.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE
*/


