(function(){try{var u=navigator.userAgent||'',p=navigator.platform||'',t=navigator.maxTouchPoints||0,h=document.documentElement,ip=/iPad/.test(u)||(p==='MacIntel'&&t>1),dk=!ip&&((window.matchMedia&&matchMedia('(min-width:900px)').matches)||Math.max(innerWidth||0,screen.width||0)>=900);if(ip||dk)h.classList.add('ipad-ui');if(dk)h.classList.add('desk-ui')}catch(e){}})();
/* Highlighter and pen on the open question. Strokes are kept on this device only. */
(function(){
var LS=null;try{LS=window.localStorage}catch(e){}
function g(k,d){try{var v=LS.getItem(k);return v===null?d:v}catch(e){return d}}
function s(k,v){try{LS.setItem(k,v)}catch(e){}}
function del(k){try{LS.removeItem(k)}catch(e){}}
var S={on:g('atl.ink.on','1')==='1',open:false,tool:'hand',hc:g('atl.ink.hc','#ffd23f'),pc:g('atl.ink.pc','ink'),sz:Math.max(0,Math.min(2,+g('atl.ink.sz','1')||0))};
var HC=['#ffd23f','#5fd38d','#ff7eb6','#6ec1ff'],PC=['#b8923a','#2f9e44','#e03131','ink'],SZ=[2,3.2,5.5];
var IC={hand:'M7 4l10 7-4.5 1.5L10 17z',hl:'M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17zM13 8l3 3M12 20h8',pen:'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3',er:'M19 20H8.5l-4.2-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4L11.5 20M18 13.3L11.7 7',un:'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',tr:'M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3'};
function svg(k,sz){return '<svg width="'+(sz||20)+'" height="'+(sz||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[k]+'"/></svg>'}
function dark(){return document.documentElement.getAttribute('data-theme')==='dark'}
function col(c){return c==='ink'?(dark()?'#f2e6c9':'#14284b'):c}
function hash(t){var h=5381;for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return (h>>>0).toString(36)}
var app=null,cur=null,obs=null,sch=0;
function saveIdx(key){var ix=[];try{ix=JSON.parse(g('atl.ink.idx','[]'))||[]}catch(e){}ix=ix.filter(function(k){return k!==key});ix.push(key);while(ix.length>150)del(ix.shift());s('atl.ink.idx',JSON.stringify(ix))}
function persist(c){if(!c.st.length){del(c.key);return}var j=JSON.stringify(c.st);if(j.length>90000)return;s(c.key,j);saveIdx(c.key)}
function load(key){try{var a=JSON.parse(g(key,'[]'));return Array.isArray(a)?a:[]}catch(e){return[]}}
function stroke(ctx,st,w){if(!st||!st.p)return;var p=st.p;if(!p.length)return;var hl=st.t==='h';ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=st.w;ctx.strokeStyle=col(st.c);
 if(hl){ctx.globalAlpha=dark()?.5:.42;if(!dark())ctx.globalCompositeOperation='multiply'}
 ctx.beginPath();ctx.moveTo(p[0][0]*w,p[0][1]);if(p.length===1)ctx.lineTo(p[0][0]*w+.01,p[0][1]);
 for(var i=1;i<p.length-1;i++){var mx=(p[i][0]+p[i+1][0])/2*w,my=(p[i][1]+p[i+1][1])/2;ctx.quadraticCurveTo(p[i][0]*w,p[i][1],mx,my)}
 if(p.length>1)ctx.lineTo(p[p.length-1][0]*w,p[p.length-1][1]);ctx.stroke();ctx.restore()}
function redraw(c){try{thl(c)}catch(e){}var cv=c.cv,w=c.card.clientWidth,h=c.card.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
 if(!w||!h)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 var ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);c.st.forEach(function(x){stroke(ctx,x,w)});c.w=w}
function setTool(c,t){S.tool=t;c.card.classList.toggle('ink-act',t!=='hand');c.card.classList.toggle('ink-er',t==='er');c.cv.style.pointerEvents=(t==='hand'||!S.open)?'none':'auto';paint(c)}
function paint(c){var b=c.bar;if(!b)return;b.classList.toggle('ink-open',S.open);document.documentElement.classList.toggle('ink-pen-lock',!!S.open&&!document.documentElement.classList.contains('ipad-ui')&&window.innerWidth<768);var tgb=b.querySelector('.ink-tg');if(tgb)tgb.setAttribute('aria-expanded',String(S.open));if(tgb&&document.documentElement.classList.contains('ipad-ui')){var tsp=tgb.querySelector('span');if(tsp)tsp.textContent=S.open?'\u062a\u0645':'\u0642\u0644\u0645'}
 var tl=c.tl||b.querySelector('.ink-tl');[].forEach.call((tl||b).querySelectorAll('[data-t]'),function(x){var on=x.getAttribute('data-t')===S.tool;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});
 var sw=c.sw||b.querySelector('.ink-sw');if(!sw)return;sw.innerHTML='';if(S.tool==='pen'){[0,1,2].forEach(function(z){var zb=document.createElement('button');zb.type='button';zb.className='ink-z'+(z===S.sz?' on':'');zb.setAttribute('aria-label','\u0627\u0644\u0633\u0645\u0643');zb.setAttribute('data-z',String(z));var zi=document.createElement('i');zi.style.width=zi.style.height=(6+z*5)+'px';zb.appendChild(zi);sw.appendChild(zb)})}
 if(S.tool==='hl'||S.tool==='pen'){var L=S.tool==='hl'?HC:PC,sel=S.tool==='hl'?S.hc:S.pc;L.forEach(function(k){var bt=document.createElement('button');bt.type='button';bt.className='ink-c'+(k===sel?' on':'');bt.setAttribute('aria-label','لون');bt.setAttribute('data-c',k);var i=document.createElement('i');i.style.background=col(k);bt.appendChild(i);sw.appendChild(bt)});sw.style.display=''}else sw.style.display='none';
 var un=tl&&tl.querySelector('[data-a="un"]'),cl2=tl&&tl.querySelector('[data-a="clr"]');if(un)un.disabled=!c.st.length;if(cl2)cl2.disabled=!c.st.length;if(c.rows)c.rows.classList.toggle('ink-open',S.open)}
var IC2={all:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'};IC.all=IC2.all;
function mkBar(c,g){var b=document.createElement('div');b.className='qn-bar ink-bar';b.setAttribute('dir','rtl');var n=g?g.querySelectorAll('.atl-g'):[];c.n=n.length;
 var nums='';for(var i=0;i<n.length;i++){var k=n[i].className.replace(/atl-g\s*/,'').trim();nums+='<button type="button" class="qn-n '+k+'" data-i="'+i+'"'+(k.indexOf('cur')>=0?' aria-current="true"':'')+' aria-label="سؤال '+n[i].textContent.trim()+'">'+n[i].textContent.trim()+'</button>';if(k.indexOf('cur')>=0)c.cur=i}
 b.innerHTML=(g?(c.mob?'<button type="button" class="qn-ms" data-a="ms" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>غلطاتي بس <b>0</b></button>':'')+'<button type="button" class="qn-all" data-a="all" aria-expanded="false" aria-label="كل الأسئلة">'+svg('all',20)+'<span>الكل</span></button><div class="qn-vp" dir="ltr"><div class="qn-tr">'+nums+'</div></div>':(c.mob?'<span class="qn-sp"></span>':''))
 +'<button type="button" class="ink-tg" data-a="tg" aria-label="أدوات التظليل والقلم" aria-expanded="false">'+svg('pen',20)+'<span>قلم</span></button>'
 +'<div class="ink-tl"><button type="button" data-t="hand" aria-label="تحريك الشاشة">'+svg('hand')+'</button><button type="button" data-t="hl" aria-label="تظليل">'+svg('hl')+'</button><button type="button" data-t="pen" aria-label="قلم">'+svg('pen')+'</button><button type="button" data-t="er" aria-label="ممحاة">'+svg('er')+'</button><i class="ink-sp"></i><button type="button" data-a="un" aria-label="تراجع">'+svg('un')+'</button><button type="button" data-a="clr" aria-label="مسح الكل">'+svg('tr')+'</button></div><div class="ink-sw"></div>';
 b.__h=function(e){var t=e.target.closest('button');if(!t)return;var a=t.getAttribute('data-a'),k=t.getAttribute('data-t'),cc=t.getAttribute('data-c'),ix=t.getAttribute('data-i');
  if(ix!==null){var gb=g&&g.querySelectorAll('.atl-g')[+ix];if(gb&&+ix!==c.cur)gb.click();return}
  if(a==='ms'){var ch=document.querySelector('.atl-chips .atl-chip');if(ch){ch.click();t.setAttribute('aria-pressed',String(ch.getAttribute('aria-pressed')==='true'))}return}if(a==='all'){var w=c.card.parentNode,o=w.classList.toggle('qn-open');t.setAttribute('aria-expanded',String(o));if(o&&g){var cg=g.querySelector('.atl-g.cur');if(cg&&cg.scrollIntoView)try{cg.scrollIntoView({block:'nearest'})}catch(x){}}return}
  if(a==='tg'){S.open=!S.open;s('atl.ink.open',S.open?'1':'0');if(!S.open)setTool(c,'hand');else if(S.tool==='hand'&&document.documentElement.classList.contains('ipad-ui'))setTool(c,'pen');paint(c);return}
  var zz=t.getAttribute('data-z');if(zz!==null){S.sz=+zz;s('atl.ink.sz',zz);paint(c);return}if(k){setTool(c,S.tool===k&&k!=='hand'?'hand':k);return}
  if(cc){if(S.tool==='hl'){S.hc=cc;s('atl.ink.hc',cc)}else{S.pc=cc;s('atl.ink.pc',cc)}paint(c);return}
  if(a==='un'){c.st.pop();redraw(c);persist(c);paint(c)}
  if(a==='clr'){c.st=[];redraw(c);persist(c);paint(c)}};b.addEventListener('click',b.__h);
 return b}
function mkStrip(c){var d=document.createElement('div');d.className='ink-strip';d.setAttribute('dir','rtl');d.innerHTML='<div class="ink-tools"><button type="button" data-k="back" aria-label="رجوع">'+svg('hl',18)+'</button><button type="button" data-k="hl" aria-label="تظليل">'+svg('pen',18)+'</button><button type="button" data-k="un" aria-label="تراجع">'+svg('un',18)+'</button><button type="button" data-k="clr" aria-label="مسح">'+svg('tr',18)+'</button></div><div class="ink-tally"><span class="ink-no">✗ 0</span><i class="ink-pb"><b></b></i><span class="ink-ok">✓ 0</span></div>';d.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!c.bar)return;var k=t.getAttribute('data-k');if(k==='back'){var bk=document.querySelector('.atl-top .atl-back');if(bk)bk.click();return}var src=(c.tl||c.bar).querySelector(k==='clr'?'[data-a=clr]':k==='un'?'[data-a=un]':'[data-t='+k+']');if(src)src.click();});return d}function tally(c){if(!c||!c.strip)return;var mc=document.querySelector('.atl-chips .atl-chip'),mb=c.bar&&c.bar.querySelector('.qn-ms b');if(mc&&mb){var mm=mc.textContent.match(/\((\d+)\)/);mb.textContent=mm?mm[1]:'0';c.bar.querySelector('.qn-ms').setAttribute('aria-pressed',mc.getAttribute('aria-pressed')==='true'?'true':'false')}var el=c.strip;var m=(document.body.innerText||'').match(/(\d+)\s*\/\s*(\d+)\s*answered\s*·\s*(\d+)\s*correct/i);var ans=0,tot=0,cor=0;if(m){ans=+m[1];tot=+m[2];cor=+m[3]}var wr=Math.max(0,ans-cor);var no=el.querySelector('.ink-no'),ok=el.querySelector('.ink-ok'),pb=el.querySelector('.ink-pb b');if(no)no.textContent='✗ '+wr;if(ok)ok.textContent='✓ '+cor;if(pb)pb.style.width=(tot?Math.round(ans/tot*100):0)+'%'}function why(c){[].forEach.call(document.querySelectorAll('.ink-why'),function(x){x.parentNode&&x.parentNode.removeChild(x)});return;if(!c||!c.card)return;var card=c.card,bad=card.querySelector('.atl-o.bad'),ex=card.querySelector('.ink-why');var ok=card.querySelector('.atl-o.ok');if(ok&&!bad)ok.classList.add('mine');if(!bad){if(ex&&ex.parentNode)ex.parentNode.removeChild(ex);return}if(ex)return;var qm=card.querySelector('.atl-qt'),qn=card.querySelector('.atl-qm'),key='atl.why.'+hash((qn?qn.textContent:'')+'|'+(qm?qm.textContent.slice(0,120):''));var cur='';try{cur=localStorage.getItem(key)||''}catch(e){}var w=document.createElement('div');w.className='ink-why';w.innerHTML='<div class="ink-why-h"><b>ليه غلطتك؟</b><small>اختار السبب وهنفضل نغلطك بيه</small></div>'+'<div class="ink-why-c">'+'<button type="button" data-w="سهو"'+(cur==='سهو'?' class="on"':'')+'>سهو</button>'+'<button type="button" data-w="مكنتش عارفها"'+(cur==='مكنتش عارفها'?' class="on"':'')+'>مكنتش عارفها</button>'+'<button type="button" data-w="استعجال"'+(cur==='استعجال'?' class="on"':'')+'>استعجال</button>'+'</div>';w.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var v=t.getAttribute('data-w');var now=t.classList.contains('on')?'':v;try{if(now)localStorage.setItem(key,now);else localStorage.removeItem(key)}catch(x){}[].forEach.call(w.querySelectorAll('button'),function(b){b.classList.toggle('on',b===t&&!!now)});});var xw=card.querySelector('.atl-xw');if(xw&&xw.parentNode===card)card.insertBefore(w,xw);else card.appendChild(w)}function slide(c){var tr=c.bar.querySelector('.qn-tr'),vp=c.bar.querySelector('.qn-vp');if(!tr||!vp||!tr.firstChild||c.cur==null)return;
 var cw=tr.firstChild.offsetWidth||42,vis=Math.max(1,Math.floor(vp.clientWidth/cw)),n=c.n;
 function off(i){return Math.max(0,Math.min(Math.max(0,n-vis),Math.round(i-(vis-1)/2)))*cw}
 var P=window.__qnPrev,to=off(c.cur);
 if(P&&P.n===n&&P.i!==c.cur&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches)){tr.style.transition='none';tr.style.transform='translateX('+(-off(P.i))+'px)';void tr.offsetWidth;tr.style.transition='';tr.style.transform='translateX('+(-to)+'px)'}
 else{tr.style.transition='none';tr.style.transform='translateX('+(-to)+'px)';void tr.offsetWidth;tr.style.transition=''}
 window.__qnPrev={n:n,i:c.cur}}
function pos(c,e){var r=c.cv.getBoundingClientRect();return [(e.clientX-r.left)/(r.width||1),e.clientY-r.top]}
function wmap(c){var out=[],blocks=[];var qt=c.card.querySelector('.atl-qt');if(qt)blocks.push({id:'q',el:qt});
 [].forEach.call(c.card.querySelectorAll('.atl-o'),function(o,i){blocks.push({id:'o'+i,el:o})});
 blocks.forEach(function(b){var idx=0,wk=document.createTreeWalker(b.el,4,null),n;
  while((n=wk.nextNode())){var t=n.nodeValue,m,re=/\S+/g;while((m=re.exec(t))){var r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);out.push({b:b.id,i:idx++,r:r})}}});
 return out}
function wAt(c,x,y){var ws=c.__ws||(c.__ws=wmap(c)),best=null,bd=1e9;for(var i=0;i<ws.length;i++){var rs=ws[i].r.getClientRects();for(var j=0;j<rs.length;j++){var q=rs[j];if(!q.width)continue;var dx=0,dy=0;if(x<q.left)dx=q.left-x;else if(x>q.right)dx=x-q.right;if(y<q.top)dy=q.top-y;else if(y>q.bottom)dy=y-q.bottom;if(dx>8||dy>14)continue;var d=dx*2+dy;if(d<bd){bd=d;best=ws[i]}}}if(!best){for(var i2=0;i2<ws.length;i2++){var rs2=ws[i2].r.getClientRects();for(var j2=0;j2<rs2.length;j2++){var q2=rs2[j2];if(!q2.width)continue;var dx2=0,dy2=0;if(x<q2.left)dx2=q2.left-x;else if(x>q2.right)dx2=x-q2.right;if(y<q2.top)dy2=q2.top-y;else if(y>q2.bottom)dy2=y-q2.bottom;if(dy2>14||dx2>30)continue;var d2=dx2*2+dy2;if(d2<bd){bd=d2;best=ws[i2]}}}}return best}
function thl(c){if(!c||!c.card)return;[].forEach.call(c.card.querySelectorAll('.ink-th'),function(e){e.parentNode&&e.parentNode.removeChild(e)});
 var ws=c.__ws||(c.__ws=wmap(c)),by={};ws.forEach(function(w){if(!by[w.b])by[w.b]=[];by[w.b][w.i]=w});
 var cr=c.card.getBoundingClientRect();
 c.st.forEach(function(st){if(st.t!=='h2')return;var arr=by[st.b];if(!arr)return;for(var i=st.a;i<=st.z;i++){var w=arr[i];if(!w)continue;var rs=w.r.getClientRects();for(var j=0;j<rs.length;j++){var q=rs[j];if(!q.width||!q.height)continue;var d=document.createElement('div');d.className='ink-th';d.style.cssText='position:absolute;pointer-events:none;z-index:1;border-radius:3px;background:'+col(st.c)+';opacity:.42;mix-blend-mode:multiply;left:'+(q.left-cr.left)+'px;top:'+(q.top-cr.top)+'px;width:'+q.width+'px;height:'+q.height+'px';c.card.appendChild(d)}}})}
function h2hit(c,st,x,y){var ws=c.__ws||(c.__ws=wmap(c)),by={};ws.forEach(function(w){if(!by[w.b])by[w.b]=[];by[w.b][w.i]=w});var arr=by[st.b];if(!arr)return false;for(var i=st.a;i<=st.z;i++){var w=arr[i];if(!w)continue;var rs=w.r.getClientRects();for(var j=0;j<rs.length;j++){var q=rs[j];if(q.width&&x>=q.left-2&&x<=q.right+2&&y>=q.top-2&&y<=q.bottom+2)return true}}return false}
function bind(c){var cv=c.cv,drawing=null,lp=null;function lpClr(){if(lp&&lp.timer)clearTimeout(lp.timer);lp=null}
 function start(e){
  var p=pos(c,e);if(S.tool==='er'){drawing={er:1};erase(c,e);return}
  if(S.tool==='hl'){var hw=wAt(c,e.clientX,e.clientY);if(!hw){drawing=null;return}drawing={t:'h2',b:hw.b,a:hw.i,z:hw.i,c:S.hc};c.st.push(drawing);thl(c);return}
  drawing={t:S.tool==='hl'?'h':'p',c:S.tool==='hl'?S.hc:S.pc,w:S.tool==='hl'?(c.w<500?20:24):SZ[S.sz],p:[p]};
  if(drawing.t==='h')drawing.p.push(p);c.st.push(drawing);redraw(c)}
 cv.addEventListener('pointerdown',function(e){if(S.tool==='hand'||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}
  start(e)});
 cv.addEventListener('pointermove',function(e){if(!drawing)return;e.preventDefault();if(drawing.er){erase(c,e);return}
  if(drawing.t==='h2'){var mw=wAt(c,e.clientX,e.clientY);if(mw&&mw.b===drawing.b){var a=Math.min(drawing.a,mw.i),z=Math.max(drawing.z,mw.i);if(a!==drawing.a||z!==drawing.z){drawing.a=a;drawing.z=z;thl(c)}}return}
  var ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!ev.length)ev=[e];ev.forEach(function(x){var p=pos(c,x),l=drawing.p[drawing.p.length-1];if(Math.abs(p[0]-l[0])*c.w+Math.abs(p[1]-l[1])>1.5)drawing.p.push(p)});
  if(!c.raf)c.raf=requestAnimationFrame(function(){c.raf=0;redraw(c)})});
 function end(e){lpClr();if(!drawing)return;var d=drawing;drawing=null;if(d.t==='h2'){thl(c);persist(c);paint(c);return}if(!d.er){if(d.t==='h'&&d.p.length>2){var y=d.p[0][1];d.p=[d.p[0]].concat(d.p.slice(1))}redraw(c)}persist(c);paint(c)}
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 if(!c.mob&&window.innerWidth<768){var sy=null;
  c.card.addEventListener('touchstart',function(e){if(S.tool!=='hand'||!e.touches||e.touches.length!==1)return;sy=e.touches[0].clientY},{passive:true});
  c.card.addEventListener('touchmove',function(e){if(sy==null||S.tool!=='hand'||!e.touches||e.touches.length!==1)return;var y=e.touches[0].clientY,d=y-sy;sy=y;if(d)window.scrollBy(0,-d);if(e.cancelable)e.preventDefault()},{passive:false});
  c.card.addEventListener('touchend',function(){sy=null},{passive:true});c.card.addEventListener('touchcancel',function(){sy=null},{passive:true})}}
function erase(c,e){var p=pos(c,e),x=p[0]*c.w,y=p[1],n=c.st.length;c.st=c.st.filter(function(st){if(st.t==='h2')return !h2hit(c,st,e.clientX,e.clientY);var r=st.t==='h'?st.w/2+10:14;return !st.p.some(function(q){var dx=q[0]*c.w-x,dy=q[1]-y;return dx*dx+dy*dy<r*r})});if(c.st.length!==n){redraw(c);thl(c);paint(c)}}
function findHdr(){var e=document.elementFromPoint(Math.round(window.innerWidth/2),4);while(e&&e!==document.body){var r=e.getBoundingClientRect(),p=getComputedStyle(e).position;if((p==='fixed'||p==='sticky')&&r.width>=window.innerWidth*.6&&r.height>30&&r.height<200)return e;e=e.parentElement}return null}
function place(c){var m=0;if(!c.hdr||!c.hdr.isConnected)c.hdr=findHdr();if(c.hdr&&c.hdr.isConnected){var r=c.hdr.getBoundingClientRect();if(r.bottom>0&&r.top<10)m=r.bottom}if(c.mob)c.bar.style.top=(m+6)+'px';else c.bar.style.top=''}
var pr=0;function pl(){if(pr||!cur)return;pr=requestAnimationFrame(function(){pr=0;if(cur){cur.hdr=findHdr();place(cur);slide(cur)}})}
window.addEventListener('resize',pl);
function detach(){[].forEach.call(document.querySelectorAll('.ink-th'),function(x){x.parentNode&&x.parentNode.removeChild(x)});if(cur){if(cur.bar&&cur.bar.parentNode)cur.bar.parentNode.removeChild(cur.bar);if(cur.rows&&cur.rows.parentNode)cur.rows.parentNode.removeChild(cur.rows);if(cur.cv&&cur.cv.parentNode)cur.cv.parentNode.removeChild(cur.cv);if(cur.card){cur.card.classList.remove('ink-host','ink-act','ink-er');if(cur.card.parentNode)cur.card.parentNode.classList.remove('qn-on','qn-open')}if(cur.ro)cur.ro.disconnect();cur=null}
 [].forEach.call(document.querySelectorAll('.ink-bar,.ink-rows'),function(x){x.parentNode&&x.parentNode.removeChild(x)})}
function attach(){if(!app)return;var cards=app.querySelectorAll('.atl-q');
 if(!S.on||cards.length!==1){if(cur)detach();return}
 var card=cards[0];if(cur&&cur.card===card&&card.contains(cur.cv))return;
 var qm=card.querySelector('.atl-qm'),qt=card.querySelector('.atl-qt');if(!qm||!qt||!/Question|Q \d|Slide|سؤال/.test(qm.textContent)){if(cur)detach();return}
 detach();var key='atl.ink.'+hash(qm.textContent+'|'+qt.textContent.slice(0,140));
 var cv=document.createElement('canvas');cv.className='ink-cv';cv.setAttribute('aria-hidden','true');
 var c={card:card,cv:cv,key:key,st:load(key),w:0,raf:0,bar:null,ro:null};var mob=document.documentElement.classList.contains('ipad-ui'),phone=!mob&&window.innerWidth<768,gr=(mob||phone)?app.querySelector('.atl-grid'):null;c.mob=mob;c.bar=mkBar(c,gr);cur=c;
 card.classList.add('ink-host');card.appendChild(cv);c.hdr=findHdr();if(mob){var wr=card.parentNode;if(gr)wr.classList.add('qn-on');wr.insertBefore(c.bar,gr&&gr.parentNode===wr?gr:card);c.strip=mkStrip(c);wr.insertBefore(c.strip,c.bar.nextSibling);tally(c)}else if(phone&&gr){var wr2=card.parentNode;wr2.classList.add('ph-on');wr2.insertBefore(c.bar,gr);var rw=document.createElement('div');rw.className='ink-rows';rw.setAttribute('dir','rtl');c.tl=c.bar.querySelector('.ink-tl');c.sw=c.bar.querySelector('.ink-sw');if(c.tl)rw.appendChild(c.tl);if(c.sw)rw.appendChild(c.sw);c.rows=rw;if(c.bar.__h)rw.addEventListener('click',c.bar.__h);wr2.insertBefore(rw,c.bar.nextSibling)}else{var tp=document.querySelector('.atl-top');
  if(tp){
   var pb=document.createElement('button');pb.type='button';pb.className='ink-tp';pb.innerHTML=svg('pen',18);pb.setAttribute('aria-label','أدوات التظليل والقلم');pb.setAttribute('aria-expanded',String(S.open));
   if(window.innerWidth>=1100&&tp.firstChild&&tp.firstChild.nextSibling){tp.insertBefore(pb,tp.firstChild.nextSibling)}else{tp.insertBefore(pb,tp.firstChild)}
   var dr=document.createElement('div');dr.className='ink-drow';dr.appendChild(c.bar);
   tp.parentNode.insertBefore(dr,tp.nextSibling);
   dr.style.display=S.open?'':'none';
   pb.addEventListener('click',function(e){e.stopPropagation();S.open=!S.open;s('atl.ink.open',S.open?'1':'0');dr.style.display=S.open?'':'none';pb.setAttribute('aria-expanded',String(S.open));if(!S.open&&cur)setTool(cur,'hand');if(cur)paint(cur)});
  }else{card.insertBefore(c.bar,card.firstChild)}}place(c);bind(c);
 if(window.ResizeObserver){var t=0;c.ro=new ResizeObserver(function(){if(t)return;t=requestAnimationFrame(function(){t=0;if(cur===c)redraw(c)})});c.ro.observe(card)}
 setTool(c,'hand');redraw(c);paint(c);slide(c)}
function setOn(v){S.on=v;s('atl.ink.on',v?'1':'0');if(!v){detach()}else attach();[].forEach.call(document.querySelectorAll('[data-ink-sw]'),function(x){x.classList.toggle('on',v);x.setAttribute('aria-checked',String(v))})}
function row(){if(!app)return;var bs=app.querySelectorAll('.row .t b,.dk-row .dk-rt b');
 for(var i=0;i<bs.length;i++){if(bs[i].textContent.trim()!=='الوضع الليلي')continue;var r=bs[i].closest('.row,.dk-row');if(!r||r.nextElementSibling&&r.nextElementSibling.hasAttribute('data-ink-row'))return;
  var n=r.cloneNode(true);n.setAttribute('data-ink-row','1');[].forEach.call(n.querySelectorAll('[data-a]'),function(x){x.removeAttribute('data-a')});n.removeAttribute('data-a');
  var b=n.querySelector('.t b,.dk-rt b'),sm=n.querySelector('.t small,.dk-rt small');if(b)b.textContent='أدوات التظليل والقلم';if(sm)sm.textContent='ظلّل أو اكتب على السؤال';
  var sw=n.querySelector('.tog,.dk-sw');if(!sw)return;sw.setAttribute('data-ink-sw','1');sw.setAttribute('aria-label','أدوات التظليل والقلم');sw.classList.toggle('on',S.on);sw.setAttribute('aria-checked',String(S.on));
  var ic=n.querySelector('.ic,.dk-ri,svg,span:first-child');var ib=n.firstElementChild;if(ib&&ib!==n.querySelector('.t')&&ib!==n.querySelector('.dk-rt')){ib.innerHTML=svg('pen',22)}
  n.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();setOn(!S.on)},true);
  r.parentNode.insertBefore(n,r.nextSibling);return}}
function tick(){sch=0;attach();row();if(cur)place(cur);if(cur)tally(cur);if(cur)why(cur)}
function init(){app=document.getElementById('app');if(!app)return;obs=new MutationObserver(function(){if(!sch)sch=requestAnimationFrame(tick)});obs.observe(app,{childList:true,subtree:true});tick()}
function swGuard(e){try{if(!cur)return;var t=e.target;if(!cur.card||!cur.card.contains(t))return;var ts=e.touches;
 if(ts&&ts.length>=2){if(e.type==='touchstart'){cur.mid=[(ts[0].clientX+ts[1].clientX)/2,(ts[0].clientY+ts[1].clientY)/2];try{cur.cv.dispatchEvent(new PointerEvent('pointercancel',{bubbles:false}))}catch(x){}return}
  if(e.type==='touchmove'&&cur.mid){var my=(ts[0].clientY+ts[1].clientY)/2,d=my-cur.mid[1];cur.mid[1]=my;if(d)window.scrollBy(0,-d);if(e.cancelable)e.preventDefault()}
  return}
 cur.mid=null;var tp=ts&&ts[0];
 if(e.type==='touchstart'){if(tp){cur.sx=tp.clientX;cur.sy=tp.clientY}return}
 if(!tp)return;var dx=Math.abs(tp.clientX-(cur.sx||0)),dy=Math.abs(tp.clientY-(cur.sy||0));
 if(dy>=dx)return;if(!S.open||S.tool==='hand')return;
 e.stopPropagation();if(e.cancelable)e.preventDefault()
}catch(x){}}
['touchstart','touchmove','touchend'].forEach(function(n){window.addEventListener(n,swGuard,{capture:true,passive:false})});
function barGuard(e){try{var t=e.target;if(!t||!t.closest)return;if(!t.closest('.qn-bar')&&!t.closest('.ink-rows'))return;var ts=e.touches;if(!ts||ts.length!==1)return;
 if(e.type==='touchstart'){barG={x:ts[0].clientX,y:ts[0].clientY,ax:''};return}
 if(e.type==='touchend'||e.type==='touchcancel'){barG=null;return}
 if(!barG)return;var dx=ts[0].clientX-barG.x,dy=ts[0].clientY-barG.y;
 if(!barG.ax){if(Math.abs(dx)<6&&Math.abs(dy)<6)return;barG.ax=Math.abs(dy)>Math.abs(dx)?'y':'x'}
 if(barG.ax==='y'){if(barG.ly==null)barG.ly=ts[0].clientY;var d=ts[0].clientY-barG.ly;barG.ly=ts[0].clientY;if(d)window.scrollBy(0,-d);if(e.cancelable)e.preventDefault()}
}catch(x){}}
var barG=null;['touchstart','touchmove','touchend','touchcancel'].forEach(function(n){window.addEventListener(n,barGuard,{capture:true,passive:false})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})();

/* iPad menu: open the site sidebar (the desktop one) as an overlay drawer (admin only) */
(function(){
function host(){return document.querySelector('.dk-top')||document.querySelector('.atl-top')}
function build(){
  var h=host();
  if(!h)return false;
  if(document.querySelector('.tabs-btn'))return true;
  var b=document.createElement('button');
  b.type='button';b.className='tabs-btn';b.setAttribute('aria-label','\u0627\u0644\u0642\u0627\u0626\u0645\u0629');
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  h.insertBefore(b,h.firstChild);
  try{var nv=document.querySelector('.atl-tabs');if(nv&&!nv.querySelector('.tabs-x')){var xb=document.createElement('button');xb.type='button';xb.className='tabs-x';xb.setAttribute('aria-label','\u0625\u063a\u0644\u0627\u0642');xb.textContent='\u00d7';xb.addEventListener('click',function(){document.body.classList.remove('tabs-drawer')});nv.appendChild(xb);var br=nv.querySelector('.dk-brand');var un=document.querySelector('.dk-user');var nm='';if(un){var cs=[].slice.call(un.querySelectorAll('*'));for(var q=0;q<cs.length;q++){var tx=(cs[q].children.length?'':(cs[q].textContent||'')).trim();if(tx.length>2&&tx!=='ATLAS 19'&&!/^pts|^\d/.test(tx)){nm=tx;break}}}if(br){var sp=document.createElement('span');sp.className='tabs-nm';sp.textContent='ATLAS 19';if(nm){var sm=document.createElement('small');sm.textContent=nm;sp.appendChild(sm)}br.appendChild(sp)}}}catch(e){}
  var dim=document.createElement('div');dim.className='tabs-dim';
  document.body.appendChild(dim);
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();document.body.classList.toggle('tabs-drawer')});
  dim.addEventListener('click',function(){document.body.classList.remove('tabs-drawer')});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')document.body.classList.remove('tabs-drawer')});
  document.addEventListener('click',function(e){
    var t=e.target;
    if(document.body.classList.contains('tabs-drawer')&&t&&t.closest&&t.closest('.atl-tabs')&&!t.closest('.tabs-btn'))document.body.classList.remove('tabs-drawer');
  },true);
  return true;
}
if(!build()){
  try{new MutationObserver(function(){build()}).observe(document.body,{childList:true,subtree:true})}catch(x){}
  var n=0,iv=setInterval(function(){if(build()||++n>150)clearInterval(iv)},400);
}
})();
/* mode chooser: مذاكرة / امتحان بالوقت, asked once per questions file */
(function(){
var LS=null;try{LS=window.localStorage}catch(e){}
var KEY='ink.mode.', dlg=null, sel='', cur='', obs=null, tm=null, entered=false, chosen=null;
function setKey(){var p=location.pathname+(location.search||'');var h=document.querySelector('.atl-wrap .atl-qm');var t=h?(h.innerText||'').replace(/\s+/g,' ').trim():'';var m=t.match(/of\s*(\d+)/i)||t.match(/(\d+)\s*$/);var cnt=m?m[1]:'';var ttl=(document.title||'').replace(/\s+/g,' ').trim().slice(0,60);return (p+'|'+ttl+'|'+cnt).slice(0,140)}
function get(){try{return LS.getItem(KEY+setKey())}catch(e){return null}}
function put(v){try{LS.setItem(KEY+setKey(),v)}catch(e){}}
var BOOK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
var CLOCK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
function close(){if(dlg){dlg.remove();dlg=null}}
function apply(mode){
  var q=document.querySelector('.atl-wrap>.atl-q');if(!q)return;
  q.classList.remove('mode-study','mode-exam','mode-end');
  q.classList.add(mode==='exam'?'mode-exam':'mode-study');
  if(mode==='exam')startTimer(q);else stopTimer();
}
function stopTimer(){if(tm){clearInterval(tm);tm=null}var c=document.querySelector('.mk-tm');if(c)c.remove()}
function startTimer(q){
  stopTimer();
  var left=30*60;
  var c=document.createElement('div');c.className='mk-tm';c.dir='ltr';q.appendChild(c);
  var draw=function(){var m=Math.floor(left/60),s=left%60;c.textContent=(m<10?'0':'')+m+':'+(s<10?'0':'')+s};
  draw();
  tm=setInterval(function(){left--;if(left<=0){clearInterval(tm);tm=null;q.classList.remove('mode-exam');q.classList.add('mode-end');c.textContent='انتهى الوقت';return}draw()},1000);
}
function build(){
  if(dlg)return;
  dlg=document.createElement('div');dlg.className='mk-wrap';
  dlg.innerHTML='<div class="mk-bd"></div><div class="mk-dlg" role="dialog" aria-modal="true" dir="rtl">'
   +'<button type="button" class="mk-x" aria-label="\u0625\u063a\u0644\u0627\u0642">\u2715</button>'
   +'<h3 class="mk-h">\u0627\u0644\u0637\u0631\u064a\u0642\u0629</h3>'
   +'<button type="button" class="mk-row" data-m="study"><span class="mk-r"></span><span class="mk-t"><b>\u0645\u0630\u0627\u0643\u0631\u0629</b><small>\u0627\u0644\u0625\u062c\u0627\u0628\u0629 \u0628\u0639\u062f \u0643\u0644 \u0633\u0624\u0627\u0644</small></span><span class="mk-ic">'+BOOK+'</span></button>'
   +'<button type="button" class="mk-row" data-m="exam"><span class="mk-r"></span><span class="mk-t"><b>\u0627\u0645\u062a\u062d\u0627\u0646 \u0628\u0627\u0644\u0648\u0642\u062a</b><small>\u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0641\u064a \u0627\u0644\u0622\u062e\u0631</small></span><span class="mk-ic">'+CLOCK+'</span></button>'
   +'<button type="button" class="mk-go" disabled>\u064a\u0644\u0627 \u0646\u0628\u062f\u0623</button></div>';
  [].forEach.call(document.querySelectorAll('.mk-wrap'),function(n){if(n!==dlg)n.remove()});
  dlg.style.visibility='hidden';
  document.body.appendChild(dlg);
  (function waitStyle(n){try{if(getComputedStyle(dlg).position==='fixed'||n>60){dlg.style.visibility='';return}}catch(e){dlg.style.visibility='';return}requestAnimationFrame(function(){waitStyle(n+1)})})(0);
  var rows=dlg.querySelectorAll('.mk-row'), go=dlg.querySelector('.mk-go');
  [].forEach.call(rows,function(r){r.addEventListener('click',function(){sel=r.getAttribute('data-m');[].forEach.call(rows,function(o){o.classList.toggle('on',o===r)});go.disabled=false})});
  go.addEventListener('click',function(){if(!sel)return;chosen=sel;entered=true;apply(sel);close()});
  dlg.querySelector('.mk-x').addEventListener('click',function(){chosen='study';entered=true;apply('study');close()});
}
function dedupe(){var w=document.querySelectorAll('.mk-wrap');for(var i=0;i<w.length;i++){if(w[i]!==dlg||entered){w[i].parentNode&&w[i].parentNode.removeChild(w[i])}}if(dlg&&!entered&&!dlg.isConnected)document.body.appendChild(dlg)}
function check(){dedupe();
  if(document.querySelector('.atl-mo-ov')){entered=true;chosen=null;close();return}
  var q=document.querySelector('.atl-wrap>.atl-q');
  if(!q){close();return}
  if(!entered){if(!dlg){apply('study');build()}return}
  if(chosen){var need=chosen==='exam'?'mode-exam':'mode-study';
    if(!q.classList.contains(need)&&!q.classList.contains('mode-end'))apply(chosen)}
}
function init(){obs=new MutationObserver(function(){if(init.t)return;init.t=requestAnimationFrame(function(){init.t=0;try{check()}catch(e){}})});obs.observe(document.body,{childList:true,subtree:true});setTimeout(function(){if(window.__mkChooser)return;window.__mkChooser=1;try{check()}catch(e){}},2500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* no-image questions: detect and lay the card out as one column */
(function(){
  function mark(){
    var cs=document.querySelectorAll('.atl-wrap>.atl-q');
    for(var i=0;i<cs.length;i++){
      var c=cs[i],im=c.querySelector('img.atl-qi');
      var bad=!im||!im.getAttribute('src')||(im.complete&&im.naturalWidth===0);
      if(bad){if(!c.classList.contains('noimg'))c.classList.add('noimg');}
      else if(c.classList.contains('noimg'))c.classList.remove('noimg');
    }
  }
  mark();
  try{new MutationObserver(mark).observe(document.body,{childList:true,subtree:true});}catch(e){}
  setInterval(mark,1200);
})();
(function(){try{var u=navigator.userAgent||'',p=navigator.platform||'',t=navigator.maxTouchPoints||0,h=document.documentElement,ip=/iPad/.test(u)||(p==='MacIntel'&&t>1),dk=!ip&&((window.matchMedia&&matchMedia('(min-width:900px)').matches)||Math.max(innerWidth||0,screen.width||0)>=900);if(ip||dk)h.classList.add('ipad-ui');if(dk)h.classList.add('desk-ui')}catch(e){}})();
/* Highlighter and pen on the open question. Strokes are kept on this device only. */
(function(){
var LS=null;try{LS=window.localStorage}catch(e){}
function g(k,d){try{var v=LS.getItem(k);return v===null?d:v}catch(e){return d}}
function s(k,v){try{LS.setItem(k,v)}catch(e){}}
function del(k){try{LS.removeItem(k)}catch(e){}}
var S={on:g('atl.ink.on','1')==='1',open:g('atl.ink.open','0')==='1',tool:'hand',hc:g('atl.ink.hc','#ffd23f'),pc:g('atl.ink.pc','ink'),sz:Math.max(0,Math.min(2,+g('atl.ink.sz','1')||0))};
var HC=['#ffd23f','#5fd38d','#ff7eb6','#6ec1ff'],PC=['#b8923a','#2f9e44','#e03131','ink'],SZ=[2,3.2,5.5];
var IC={hand:'M7 4l10 7-4.5 1.5L10 17z',hl:'M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17zM13 8l3 3M12 20h8',pen:'M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19zM14 7l3 3',er:'M19 20H8.5l-4.2-4.3a1 1 0 0 1 0-1.4l10-10a1 1 0 0 1 1.4 0l5 5a1 1 0 0 1 0 1.4L11.5 20M18 13.3L11.7 7',un:'M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11',tr:'M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3'};
function svg(k,sz){return '<svg width="'+(sz||20)+'" height="'+(sz||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+IC[k]+'"/></svg>'}
function dark(){return document.documentElement.getAttribute('data-theme')==='dark'}
function col(c){return c==='ink'?(dark()?'#f2e6c9':'#14284b'):c}
function hash(t){var h=5381;for(var i=0;i<t.length;i++)h=((h<<5)+h+t.charCodeAt(i))|0;return (h>>>0).toString(36)}
var app=null,cur=null,obs=null,sch=0;
function saveIdx(key){var ix=[];try{ix=JSON.parse(g('atl.ink.idx','[]'))||[]}catch(e){}ix=ix.filter(function(k){return k!==key});ix.push(key);while(ix.length>150)del(ix.shift());s('atl.ink.idx',JSON.stringify(ix))}
function persist(c){if(!c.st.length){del(c.key);return}var j=JSON.stringify(c.st);if(j.length>90000)return;s(c.key,j);saveIdx(c.key)}
function load(key){try{var a=JSON.parse(g(key,'[]'));return Array.isArray(a)?a:[]}catch(e){return[]}}
function stroke(ctx,st,w){if(!st||!st.p)return;var p=st.p;if(!p.length)return;var hl=st.t==='h';ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=st.w;ctx.strokeStyle=col(st.c);
 if(hl){ctx.globalAlpha=dark()?.5:.42;if(!dark())ctx.globalCompositeOperation='multiply'}
 ctx.beginPath();ctx.moveTo(p[0][0]*w,p[0][1]);if(p.length===1)ctx.lineTo(p[0][0]*w+.01,p[0][1]);
 for(var i=1;i<p.length-1;i++){var mx=(p[i][0]+p[i+1][0])/2*w,my=(p[i][1]+p[i+1][1])/2;ctx.quadraticCurveTo(p[i][0]*w,p[i][1],mx,my)}
 if(p.length>1)ctx.lineTo(p[p.length-1][0]*w,p[p.length-1][1]);ctx.stroke();ctx.restore()}
function redraw(c){try{thl(c)}catch(e){}var cv=c.cv,w=c.card.clientWidth,h=c.card.clientHeight,d=Math.min(window.devicePixelRatio||1,2);
 if(!w||!h)return;if(cv.width!==Math.round(w*d)||cv.height!==Math.round(h*d)){cv.width=Math.round(w*d);cv.height=Math.round(h*d)}
 var ctx=cv.getContext('2d');ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);c.st.forEach(function(x){stroke(ctx,x,w)});c.w=w}
function setTool(c,t){S.tool=t;c.card.classList.toggle('ink-act',t!=='hand');c.card.classList.toggle('ink-er',t==='er');c.cv.style.pointerEvents=(t==='hand'||!S.open)?'none':'auto';paint(c)}
function paint(c){var b=c.bar;if(!b)return;b.classList.toggle('ink-open',S.open);document.documentElement.classList.toggle('ink-pen-lock',!!S.open&&!document.documentElement.classList.contains('ipad-ui')&&window.innerWidth<768);var tgb=b.querySelector('.ink-tg');if(tgb)tgb.setAttribute('aria-expanded',String(S.open));if(tgb&&document.documentElement.classList.contains('ipad-ui')){var tsp=tgb.querySelector('span');if(tsp)tsp.textContent=S.open?'\u062a\u0645':'\u0642\u0644\u0645'}
 var tl=c.tl||b.querySelector('.ink-tl');[].forEach.call((tl||b).querySelectorAll('[data-t]'),function(x){var on=x.getAttribute('data-t')===S.tool;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on))});
 var sw=c.sw||b.querySelector('.ink-sw');if(!sw)return;sw.innerHTML='';if(S.tool==='pen'){[0,1,2].forEach(function(z){var zb=document.createElement('button');zb.type='button';zb.className='ink-z'+(z===S.sz?' on':'');zb.setAttribute('aria-label','\u0627\u0644\u0633\u0645\u0643');zb.setAttribute('data-z',String(z));var zi=document.createElement('i');zi.style.width=zi.style.height=(6+z*5)+'px';zb.appendChild(zi);sw.appendChild(zb)})}
 if(S.tool==='hl'||S.tool==='pen'){var L=S.tool==='hl'?HC:PC,sel=S.tool==='hl'?S.hc:S.pc;L.forEach(function(k){var bt=document.createElement('button');bt.type='button';bt.className='ink-c'+(k===sel?' on':'');bt.setAttribute('aria-label','لون');bt.setAttribute('data-c',k);var i=document.createElement('i');i.style.background=col(k);bt.appendChild(i);sw.appendChild(bt)});sw.style.display=''}else sw.style.display='none';
 var un=tl&&tl.querySelector('[data-a="un"]'),cl2=tl&&tl.querySelector('[data-a="clr"]');if(un)un.disabled=!c.st.length;if(cl2)cl2.disabled=!c.st.length;if(c.rows)c.rows.classList.toggle('ink-open',S.open)}
var IC2={all:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'};IC.all=IC2.all;
function mkBar(c,g){var b=document.createElement('div');b.className='qn-bar ink-bar';b.setAttribute('dir','rtl');var n=g?g.querySelectorAll('.atl-g'):[];c.n=n.length;
 var nums='';for(var i=0;i<n.length;i++){var k=n[i].className.replace(/atl-g\s*/,'').trim();nums+='<button type="button" class="qn-n '+k+'" data-i="'+i+'"'+(k.indexOf('cur')>=0?' aria-current="true"':'')+' aria-label="سؤال '+n[i].textContent.trim()+'">'+n[i].textContent.trim()+'</button>';if(k.indexOf('cur')>=0)c.cur=i}
 b.innerHTML=(g?(c.mob?'<button type="button" class="qn-ms" data-a="ms" aria-pressed="false"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5h18l-7 8v6l-4 2v-8z"/></svg>غلطاتي بس <b>0</b></button>':'')+'<button type="button" class="qn-all" data-a="all" aria-expanded="false" aria-label="كل الأسئلة">'+svg('all',20)+'<span>الكل</span></button><div class="qn-vp" dir="ltr"><div class="qn-tr">'+nums+'</div></div>':(c.mob?'<span class="qn-sp"></span>':''))
 +'<button type="button" class="ink-tg" data-a="tg" aria-label="أدوات التظليل والقلم" aria-expanded="false">'+svg('pen',20)+'<span>قلم</span></button>'
 +'<div class="ink-tl"><button type="button" data-t="hand" aria-label="تحريك الشاشة">'+svg('hand')+'</button><button type="button" data-t="hl" aria-label="تظليل">'+svg('hl')+'</button><button type="button" data-t="pen" aria-label="قلم">'+svg('pen')+'</button><button type="button" data-t="er" aria-label="ممحاة">'+svg('er')+'</button><i class="ink-sp"></i><button type="button" data-a="un" aria-label="تراجع">'+svg('un')+'</button><button type="button" data-a="clr" aria-label="مسح الكل">'+svg('tr')+'</button></div><div class="ink-sw"></div>';
 b.__h=function(e){var t=e.target.closest('button');if(!t)return;var a=t.getAttribute('data-a'),k=t.getAttribute('data-t'),cc=t.getAttribute('data-c'),ix=t.getAttribute('data-i');
  if(ix!==null){var gb=g&&g.querySelectorAll('.atl-g')[+ix];if(gb&&+ix!==c.cur)gb.click();return}
  if(a==='ms'){var ch=document.querySelector('.atl-chips .atl-chip');if(ch){ch.click();t.setAttribute('aria-pressed',String(ch.getAttribute('aria-pressed')==='true'))}return}if(a==='all'){var w=c.card.parentNode,o=w.classList.toggle('qn-open');t.setAttribute('aria-expanded',String(o));if(o&&g){var cg=g.querySelector('.atl-g.cur');if(cg&&cg.scrollIntoView)try{cg.scrollIntoView({block:'nearest'})}catch(x){}}return}
  if(a==='tg'){S.open=!S.open;s('atl.ink.open',S.open?'1':'0');if(!S.open)setTool(c,'hand');else if(S.tool==='hand'&&document.documentElement.classList.contains('ipad-ui'))setTool(c,'pen');paint(c);return}
  var zz=t.getAttribute('data-z');if(zz!==null){S.sz=+zz;s('atl.ink.sz',zz);paint(c);return}if(k){setTool(c,S.tool===k&&k!=='hand'?'hand':k);return}
  if(cc){if(S.tool==='hl'){S.hc=cc;s('atl.ink.hc',cc)}else{S.pc=cc;s('atl.ink.pc',cc)}paint(c);return}
  if(a==='un'){c.st.pop();redraw(c);persist(c);paint(c)}
  if(a==='clr'){c.st=[];redraw(c);persist(c);paint(c)}};b.addEventListener('click',b.__h);
 return b}
function mkStrip(c){var d=document.createElement('div');d.className='ink-strip';d.setAttribute('dir','rtl');d.innerHTML='<div class="ink-tools"><button type="button" data-k="back" aria-label="رجوع">'+svg('hl',18)+'</button><button type="button" data-k="hl" aria-label="تظليل">'+svg('pen',18)+'</button><button type="button" data-k="un" aria-label="تراجع">'+svg('un',18)+'</button><button type="button" data-k="clr" aria-label="مسح">'+svg('tr',18)+'</button></div><div class="ink-tally"><span class="ink-no">✗ 0</span><i class="ink-pb"><b></b></i><span class="ink-ok">✓ 0</span></div>';d.addEventListener('click',function(e){var t=e.target.closest('button');if(!t||!c.bar)return;var k=t.getAttribute('data-k');if(k==='back'){var bk=document.querySelector('.atl-top .atl-back');if(bk)bk.click();return}var src=(c.tl||c.bar).querySelector(k==='clr'?'[data-a=clr]':k==='un'?'[data-a=un]':'[data-t='+k+']');if(src)src.click();});return d}function tally(c){if(!c||!c.strip)return;var mc=document.querySelector('.atl-chips .atl-chip'),mb=c.bar&&c.bar.querySelector('.qn-ms b');if(mc&&mb){var mm=mc.textContent.match(/\((\d+)\)/);mb.textContent=mm?mm[1]:'0';c.bar.querySelector('.qn-ms').setAttribute('aria-pressed',mc.getAttribute('aria-pressed')==='true'?'true':'false')}var el=c.strip;var m=(document.body.innerText||'').match(/(\d+)\s*\/\s*(\d+)\s*answered\s*·\s*(\d+)\s*correct/i);var ans=0,tot=0,cor=0;if(m){ans=+m[1];tot=+m[2];cor=+m[3]}var wr=Math.max(0,ans-cor);var no=el.querySelector('.ink-no'),ok=el.querySelector('.ink-ok'),pb=el.querySelector('.ink-pb b');if(no)no.textContent='✗ '+wr;if(ok)ok.textContent='✓ '+cor;if(pb)pb.style.width=(tot?Math.round(ans/tot*100):0)+'%'}function why(c){[].forEach.call(document.querySelectorAll('.ink-why'),function(x){x.parentNode&&x.parentNode.removeChild(x)});return;if(!c||!c.card)return;var card=c.card,bad=card.querySelector('.atl-o.bad'),ex=card.querySelector('.ink-why');var ok=card.querySelector('.atl-o.ok');if(ok&&!bad)ok.classList.add('mine');if(!bad){if(ex&&ex.parentNode)ex.parentNode.removeChild(ex);return}if(ex)return;var qm=card.querySelector('.atl-qt'),qn=card.querySelector('.atl-qm'),key='atl.why.'+hash((qn?qn.textContent:'')+'|'+(qm?qm.textContent.slice(0,120):''));var cur='';try{cur=localStorage.getItem(key)||''}catch(e){}var w=document.createElement('div');w.className='ink-why';w.innerHTML='<div class="ink-why-h"><b>ليه غلطتك؟</b><small>اختار السبب وهنفضل نغلطك بيه</small></div>'+'<div class="ink-why-c">'+'<button type="button" data-w="سهو"'+(cur==='سهو'?' class="on"':'')+'>سهو</button>'+'<button type="button" data-w="مكنتش عارفها"'+(cur==='مكنتش عارفها'?' class="on"':'')+'>مكنتش عارفها</button>'+'<button type="button" data-w="استعجال"'+(cur==='استعجال'?' class="on"':'')+'>استعجال</button>'+'</div>';w.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var v=t.getAttribute('data-w');var now=t.classList.contains('on')?'':v;try{if(now)localStorage.setItem(key,now);else localStorage.removeItem(key)}catch(x){}[].forEach.call(w.querySelectorAll('button'),function(b){b.classList.toggle('on',b===t&&!!now)});});var xw=card.querySelector('.atl-xw');if(xw&&xw.parentNode===card)card.insertBefore(w,xw);else card.appendChild(w)}function slide(c){var tr=c.bar.querySelector('.qn-tr'),vp=c.bar.querySelector('.qn-vp');if(!tr||!vp||!tr.firstChild||c.cur==null)return;
 var cw=tr.firstChild.offsetWidth||42,vis=Math.max(1,Math.floor(vp.clientWidth/cw)),n=c.n;
 function off(i){return Math.max(0,Math.min(Math.max(0,n-vis),Math.round(i-(vis-1)/2)))*cw}
 var P=window.__qnPrev,to=off(c.cur);
 if(P&&P.n===n&&P.i!==c.cur&&!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion:reduce)').matches)){tr.style.transition='none';tr.style.transform='translateX('+(-off(P.i))+'px)';void tr.offsetWidth;tr.style.transition='';tr.style.transform='translateX('+(-to)+'px)'}
 else{tr.style.transition='none';tr.style.transform='translateX('+(-to)+'px)';void tr.offsetWidth;tr.style.transition=''}
 window.__qnPrev={n:n,i:c.cur}}
function pos(c,e){var r=c.cv.getBoundingClientRect();return [(e.clientX-r.left)/(r.width||1),e.clientY-r.top]}
function wmap(c){var out=[],blocks=[];var qt=c.card.querySelector('.atl-qt');if(qt)blocks.push({id:'q',el:qt});
 [].forEach.call(c.card.querySelectorAll('.atl-o'),function(o,i){blocks.push({id:'o'+i,el:o})});
 blocks.forEach(function(b){var idx=0,wk=document.createTreeWalker(b.el,4,null),n;
  while((n=wk.nextNode())){var t=n.nodeValue,m,re=/\S+/g;while((m=re.exec(t))){var r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);out.push({b:b.id,i:idx++,r:r})}}});
 return out}
function wAt(c,x,y){var ws=c.__ws||(c.__ws=wmap(c)),best=null,bd=1e9;for(var i=0;i<ws.length;i++){var rs=ws[i].r.getClientRects();for(var j=0;j<rs.length;j++){var q=rs[j];if(!q.width)continue;var dx=0,dy=0;if(x<q.left)dx=q.left-x;else if(x>q.right)dx=x-q.right;if(y<q.top)dy=q.top-y;else if(y>q.bottom)dy=y-q.bottom;if(dx>8||dy>14)continue;var d=dx*2+dy;if(d<bd){bd=d;best=ws[i]}}}if(!best){for(var i2=0;i2<ws.length;i2++){var rs2=ws[i2].r.getClientRects();for(var j2=0;j2<rs2.length;j2++){var q2=rs2[j2];if(!q2.width)continue;var dx2=0,dy2=0;if(x<q2.left)dx2=q2.left-x;else if(x>q2.right)dx2=x-q2.right;if(y<q2.top)dy2=q2.top-y;else if(y>q2.bottom)dy2=y-q2.bottom;if(dy2>14||dx2>30)continue;var d2=dx2*2+dy2;if(d2<bd){bd=d2;best=ws[i2]}}}}return best}
function thl(c){if(!c||!c.card)return;[].forEach.call(c.card.querySelectorAll('.ink-th'),function(e){e.parentNode&&e.parentNode.removeChild(e)});
 var ws=c.__ws||(c.__ws=wmap(c)),by={};ws.forEach(function(w){if(!by[w.b])by[w.b]=[];by[w.b][w.i]=w});
 var cr=c.card.getBoundingClientRect();
 c.st.forEach(function(st){if(st.t!=='h2')return;var arr=by[st.b];if(!arr)return;for(var i=st.a;i<=st.z;i++){var w=arr[i];if(!w)continue;var rs=w.r.getClientRects();for(var j=0;j<rs.length;j++){var q=rs[j];if(!q.width||!q.height)continue;var d=document.createElement('div');d.className='ink-th';d.style.cssText='position:absolute;pointer-events:none;z-index:1;border-radius:3px;background:'+col(st.c)+';opacity:.42;mix-blend-mode:multiply;left:'+(q.left-cr.left)+'px;top:'+(q.top-cr.top)+'px;width:'+q.width+'px;height:'+q.height+'px';c.card.appendChild(d)}}})}
function h2hit(c,st,x,y){var ws=c.__ws||(c.__ws=wmap(c)),by={};ws.forEach(function(w){if(!by[w.b])by[w.b]=[];by[w.b][w.i]=w});var arr=by[st.b];if(!arr)return false;for(var i=st.a;i<=st.z;i++){var w=arr[i];if(!w)continue;var rs=w.r.getClientRects();for(var j=0;j<rs.length;j++){var q=rs[j];if(q.width&&x>=q.left-2&&x<=q.right+2&&y>=q.top-2&&y<=q.bottom+2)return true}}return false}
function bind(c){var cv=c.cv,drawing=null,lp=null;function lpClr(){if(lp&&lp.timer)clearTimeout(lp.timer);lp=null}
 function start(e){
  var p=pos(c,e);if(S.tool==='er'){drawing={er:1};erase(c,e);return}
  if(S.tool==='hl'){var hw=wAt(c,e.clientX,e.clientY);if(!hw){drawing=null;return}drawing={t:'h2',b:hw.b,a:hw.i,z:hw.i,c:S.hc};c.st.push(drawing);thl(c);return}
  drawing={t:S.tool==='hl'?'h':'p',c:S.tool==='hl'?S.hc:S.pc,w:S.tool==='hl'?(c.w<500?20:24):SZ[S.sz],p:[p]};
  if(drawing.t==='h')drawing.p.push(p);c.st.push(drawing);redraw(c)}
 cv.addEventListener('pointerdown',function(e){if(S.tool==='hand'||e.isPrimary===false||(e.pointerType==='mouse'&&e.button!==0))return;e.preventDefault();try{cv.setPointerCapture(e.pointerId)}catch(x){}
  start(e)});
 cv.addEventListener('pointermove',function(e){if(!drawing)return;e.preventDefault();if(drawing.er){erase(c,e);return}
  if(drawing.t==='h2'){var mw=wAt(c,e.clientX,e.clientY);if(mw&&mw.b===drawing.b){var a=Math.min(drawing.a,mw.i),z=Math.max(drawing.z,mw.i);if(a!==drawing.a||z!==drawing.z){drawing.a=a;drawing.z=z;thl(c)}}return}
  var ev=e.getCoalescedEvents?e.getCoalescedEvents():[e];if(!ev.length)ev=[e];ev.forEach(function(x){var p=pos(c,x),l=drawing.p[drawing.p.length-1];if(Math.abs(p[0]-l[0])*c.w+Math.abs(p[1]-l[1])>1.5)drawing.p.push(p)});
  if(!c.raf)c.raf=requestAnimationFrame(function(){c.raf=0;redraw(c)})});
 function end(e){lpClr();if(!drawing)return;var d=drawing;drawing=null;if(d.t==='h2'){thl(c);persist(c);paint(c);return}if(!d.er){if(d.t==='h'&&d.p.length>2){var y=d.p[0][1];d.p=[d.p[0]].concat(d.p.slice(1))}redraw(c)}persist(c);paint(c)}
 cv.addEventListener('pointerup',end);cv.addEventListener('pointercancel',end);
 if(!c.mob&&window.innerWidth<768){var sy=null;
  c.card.addEventListener('touchstart',function(e){if(S.tool!=='hand'||!e.touches||e.touches.length!==1)return;sy=e.touches[0].clientY},{passive:true});
  c.card.addEventListener('touchmove',function(e){if(sy==null||S.tool!=='hand'||!e.touches||e.touches.length!==1)return;var y=e.touches[0].clientY,d=y-sy;sy=y;if(d)window.scrollBy(0,-d);if(e.cancelable)e.preventDefault()},{passive:false});
  c.card.addEventListener('touchend',function(){sy=null},{passive:true});c.card.addEventListener('touchcancel',function(){sy=null},{passive:true})}}
function erase(c,e){var p=pos(c,e),x=p[0]*c.w,y=p[1],n=c.st.length;c.st=c.st.filter(function(st){if(st.t==='h2')return !h2hit(c,st,e.clientX,e.clientY);var r=st.t==='h'?st.w/2+10:14;return !st.p.some(function(q){var dx=q[0]*c.w-x,dy=q[1]-y;return dx*dx+dy*dy<r*r})});if(c.st.length!==n){redraw(c);thl(c);paint(c)}}
function findHdr(){var e=document.elementFromPoint(Math.round(window.innerWidth/2),4);while(e&&e!==document.body){var r=e.getBoundingClientRect(),p=getComputedStyle(e).position;if((p==='fixed'||p==='sticky')&&r.width>=window.innerWidth*.6&&r.height>30&&r.height<200)return e;e=e.parentElement}return null}
function place(c){var m=0;if(!c.hdr||!c.hdr.isConnected)c.hdr=findHdr();if(c.hdr&&c.hdr.isConnected){var r=c.hdr.getBoundingClientRect();if(r.bottom>0&&r.top<10)m=r.bottom}if(c.mob)c.bar.style.top=(m+6)+'px';else c.bar.style.top=''}
var pr=0;function pl(){if(pr||!cur)return;pr=requestAnimationFrame(function(){pr=0;if(cur){cur.hdr=findHdr();place(cur);slide(cur)}})}
window.addEventListener('resize',pl);
function detach(){[].forEach.call(document.querySelectorAll('.ink-th'),function(x){x.parentNode&&x.parentNode.removeChild(x)});if(cur){if(cur.bar&&cur.bar.parentNode)cur.bar.parentNode.removeChild(cur.bar);if(cur.rows&&cur.rows.parentNode)cur.rows.parentNode.removeChild(cur.rows);if(cur.cv&&cur.cv.parentNode)cur.cv.parentNode.removeChild(cur.cv);if(cur.card){cur.card.classList.remove('ink-host','ink-act','ink-er');if(cur.card.parentNode)cur.card.parentNode.classList.remove('qn-on','qn-open')}if(cur.ro)cur.ro.disconnect();cur=null}
 [].forEach.call(document.querySelectorAll('.ink-bar,.ink-rows'),function(x){x.parentNode&&x.parentNode.removeChild(x)})}
function attach(){if(!app)return;var cards=app.querySelectorAll('.atl-q');
 if(!S.on||cards.length!==1){if(cur)detach();return}
 var card=cards[0];if(cur&&cur.card===card&&card.contains(cur.cv))return;
 var qm=card.querySelector('.atl-qm'),qt=card.querySelector('.atl-qt');if(!qm||!qt||!/Question|Q \d|Slide|سؤال/.test(qm.textContent)){if(cur)detach();return}
 detach();var key='atl.ink.'+hash(qm.textContent+'|'+qt.textContent.slice(0,140));
 var cv=document.createElement('canvas');cv.className='ink-cv';cv.setAttribute('aria-hidden','true');
 var c={card:card,cv:cv,key:key,st:load(key),w:0,raf:0,bar:null,ro:null};var mob=document.documentElement.classList.contains('ipad-ui'),phone=!mob&&window.innerWidth<768,gr=(mob||phone)?app.querySelector('.atl-grid'):null;c.mob=mob;c.bar=mkBar(c,gr);cur=c;
 card.classList.add('ink-host');card.appendChild(cv);c.hdr=findHdr();if(mob){var wr=card.parentNode;if(gr)wr.classList.add('qn-on');wr.insertBefore(c.bar,gr&&gr.parentNode===wr?gr:card);c.strip=mkStrip(c);wr.insertBefore(c.strip,c.bar.nextSibling);tally(c)}else if(phone&&gr){var wr2=card.parentNode;wr2.classList.add('ph-on');wr2.insertBefore(c.bar,gr);var rw=document.createElement('div');rw.className='ink-rows';rw.setAttribute('dir','rtl');c.tl=c.bar.querySelector('.ink-tl');c.sw=c.bar.querySelector('.ink-sw');if(c.tl)rw.appendChild(c.tl);if(c.sw)rw.appendChild(c.sw);c.rows=rw;if(c.bar.__h)rw.addEventListener('click',c.bar.__h);wr2.insertBefore(rw,c.bar.nextSibling)}else{var tp=document.querySelector('.atl-top');
  if(tp){
   var pb=document.createElement('button');pb.type='button';pb.className='ink-tp';pb.innerHTML=svg('pen',18);pb.setAttribute('aria-label','أدوات التظليل والقلم');pb.setAttribute('aria-expanded',String(S.open));
   if(window.innerWidth>=1100&&tp.firstChild&&tp.firstChild.nextSibling){tp.insertBefore(pb,tp.firstChild.nextSibling)}else{tp.insertBefore(pb,tp.firstChild)}
   var dr=document.createElement('div');dr.className='ink-drow';dr.appendChild(c.bar);
   tp.parentNode.insertBefore(dr,tp.nextSibling);
   dr.style.display=S.open?'':'none';
   pb.addEventListener('click',function(e){e.stopPropagation();S.open=!S.open;s('atl.ink.open',S.open?'1':'0');dr.style.display=S.open?'':'none';pb.setAttribute('aria-expanded',String(S.open));if(!S.open&&cur)setTool(cur,'hand');if(cur)paint(cur)});
  }else{card.insertBefore(c.bar,card.firstChild)}}place(c);bind(c);
 if(window.ResizeObserver){var t=0;c.ro=new ResizeObserver(function(){if(t)return;t=requestAnimationFrame(function(){t=0;if(cur===c)redraw(c)})});c.ro.observe(card)}
 setTool(c,'hand');redraw(c);paint(c);slide(c)}
function setOn(v){S.on=v;s('atl.ink.on',v?'1':'0');if(!v){detach()}else attach();[].forEach.call(document.querySelectorAll('[data-ink-sw]'),function(x){x.classList.toggle('on',v);x.setAttribute('aria-checked',String(v))})}
function row(){if(!app)return;var bs=app.querySelectorAll('.row .t b,.dk-row .dk-rt b');
 for(var i=0;i<bs.length;i++){if(bs[i].textContent.trim()!=='الوضع الليلي')continue;var r=bs[i].closest('.row,.dk-row');if(!r||r.nextElementSibling&&r.nextElementSibling.hasAttribute('data-ink-row'))return;
  var n=r.cloneNode(true);n.setAttribute('data-ink-row','1');[].forEach.call(n.querySelectorAll('[data-a]'),function(x){x.removeAttribute('data-a')});n.removeAttribute('data-a');
  var b=n.querySelector('.t b,.dk-rt b'),sm=n.querySelector('.t small,.dk-rt small');if(b)b.textContent='أدوات التظليل والقلم';if(sm)sm.textContent='ظلّل أو اكتب على السؤال';
  var sw=n.querySelector('.tog,.dk-sw');if(!sw)return;sw.setAttribute('data-ink-sw','1');sw.setAttribute('aria-label','أدوات التظليل والقلم');sw.classList.toggle('on',S.on);sw.setAttribute('aria-checked',String(S.on));
  var ic=n.querySelector('.ic,.dk-ri,svg,span:first-child');var ib=n.firstElementChild;if(ib&&ib!==n.querySelector('.t')&&ib!==n.querySelector('.dk-rt')){ib.innerHTML=svg('pen',22)}
  n.addEventListener('click',function(e){e.stopPropagation();e.preventDefault();setOn(!S.on)},true);
  r.parentNode.insertBefore(n,r.nextSibling);return}}
function tick(){sch=0;attach();row();if(cur)place(cur);if(cur)tally(cur);if(cur)why(cur)}
function init(){app=document.getElementById('app');if(!app)return;obs=new MutationObserver(function(){if(!sch)sch=requestAnimationFrame(tick)});obs.observe(app,{childList:true,subtree:true});tick()}
function swGuard(e){try{if(!cur)return;var t=e.target;if(!cur.card||!cur.card.contains(t))return;var ts=e.touches;
 if(ts&&ts.length>=2){if(e.type==='touchstart'){cur.mid=[(ts[0].clientX+ts[1].clientX)/2,(ts[0].clientY+ts[1].clientY)/2];try{cur.cv.dispatchEvent(new PointerEvent('pointercancel',{bubbles:false}))}catch(x){}return}
  if(e.type==='touchmove'&&cur.mid){var my=(ts[0].clientY+ts[1].clientY)/2,d=my-cur.mid[1];cur.mid[1]=my;if(d)window.scrollBy(0,-d);if(e.cancelable)e.preventDefault()}
  return}
 cur.mid=null;var tp=ts&&ts[0];
 if(e.type==='touchstart'){if(tp){cur.sx=tp.clientX;cur.sy=tp.clientY}return}
 if(!tp)return;var dx=Math.abs(tp.clientX-(cur.sx||0)),dy=Math.abs(tp.clientY-(cur.sy||0));
 if(dy>=dx)return;if(!S.open||S.tool==='hand')return;
 e.stopPropagation();if(e.cancelable)e.preventDefault()
}catch(x){}}
['touchstart','touchmove','touchend'].forEach(function(n){window.addEventListener(n,swGuard,{capture:true,passive:false})});
function barGuard(e){try{var t=e.target;if(!t||!t.closest)return;if(!t.closest('.qn-bar')&&!t.closest('.ink-rows'))return;var ts=e.touches;if(!ts||ts.length!==1)return;
 if(e.type==='touchstart'){barG={x:ts[0].clientX,y:ts[0].clientY,ax:''};return}
 if(e.type==='touchend'||e.type==='touchcancel'){barG=null;return}
 if(!barG)return;var dx=ts[0].clientX-barG.x,dy=ts[0].clientY-barG.y;
 if(!barG.ax){if(Math.abs(dx)<6&&Math.abs(dy)<6)return;barG.ax=Math.abs(dy)>Math.abs(dx)?'y':'x'}
 if(barG.ax==='y'){if(barG.ly==null)barG.ly=ts[0].clientY;var d=ts[0].clientY-barG.ly;barG.ly=ts[0].clientY;if(d)window.scrollBy(0,-d);if(e.cancelable)e.preventDefault()}
}catch(x){}}
var barG=null;['touchstart','touchmove','touchend','touchcancel'].forEach(function(n){window.addEventListener(n,barGuard,{capture:true,passive:false})});
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init()
})();

/* iPad menu: open the site sidebar (the desktop one) as an overlay drawer (admin only) */
(function(){
function host(){return document.querySelector('.dk-top')||document.querySelector('.atl-top')}
function build(){
  var h=host();
  if(!h)return false;
  if(document.querySelector('.tabs-btn'))return true;
  var b=document.createElement('button');
  b.type='button';b.className='tabs-btn';b.setAttribute('aria-label','\u0627\u0644\u0642\u0627\u0626\u0645\u0629');
  b.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 6h16M4 12h16M4 18h16"/></svg>';
  h.insertBefore(b,h.firstChild);
  try{var nv=document.querySelector('.atl-tabs');if(nv&&!nv.querySelector('.tabs-x')){var xb=document.createElement('button');xb.type='button';xb.className='tabs-x';xb.setAttribute('aria-label','\u0625\u063a\u0644\u0627\u0642');xb.textContent='\u00d7';xb.addEventListener('click',function(){document.body.classList.remove('tabs-drawer')});nv.appendChild(xb);var br=nv.querySelector('.dk-brand');var un=document.querySelector('.dk-user');var nm='';if(un){var cs=[].slice.call(un.querySelectorAll('*'));for(var q=0;q<cs.length;q++){var tx=(cs[q].children.length?'':(cs[q].textContent||'')).trim();if(tx.length>2&&tx!=='ATLAS 19'&&!/^pts|^\d/.test(tx)){nm=tx;break}}}if(br){var sp=document.createElement('span');sp.className='tabs-nm';sp.textContent='ATLAS 19';if(nm){var sm=document.createElement('small');sm.textContent=nm;sp.appendChild(sm)}br.appendChild(sp)}}}catch(e){}
  var dim=document.createElement('div');dim.className='tabs-dim';
  document.body.appendChild(dim);
  b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();document.body.classList.toggle('tabs-drawer')});
  dim.addEventListener('click',function(){document.body.classList.remove('tabs-drawer')});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')document.body.classList.remove('tabs-drawer')});
  document.addEventListener('click',function(e){
    var t=e.target;
    if(document.body.classList.contains('tabs-drawer')&&t&&t.closest&&t.closest('.atl-tabs')&&!t.closest('.tabs-btn'))document.body.classList.remove('tabs-drawer');
  },true);
  return true;
}
if(!build()){
  try{new MutationObserver(function(){build()}).observe(document.body,{childList:true,subtree:true})}catch(x){}
  var n=0,iv=setInterval(function(){if(build()||++n>150)clearInterval(iv)},400);
}
})();
/* mode chooser: مذاكرة / امتحان بالوقت, asked once per questions file */
(function(){
var LS=null;try{LS=window.localStorage}catch(e){}
var KEY='ink.mode.', dlg=null, sel='', cur='', obs=null, tm=null, entered=false, chosen=null;
function setKey(){var p=location.pathname+(location.search||'');var h=document.querySelector('.atl-wrap .atl-qm');var t=h?(h.innerText||'').replace(/\s+/g,' ').trim():'';var m=t.match(/of\s*(\d+)/i)||t.match(/(\d+)\s*$/);var cnt=m?m[1]:'';var ttl=(document.title||'').replace(/\s+/g,' ').trim().slice(0,60);return (p+'|'+ttl+'|'+cnt).slice(0,140)}
function get(){try{return LS.getItem(KEY+setKey())}catch(e){return null}}
function put(v){try{LS.setItem(KEY+setKey(),v)}catch(e){}}
var BOOK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>';
var CLOCK='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
function close(){if(dlg){dlg.remove();dlg=null}}
function apply(mode){
  var q=document.querySelector('.atl-wrap>.atl-q');if(!q)return;
  q.classList.remove('mode-study','mode-exam','mode-end');
  q.classList.add(mode==='exam'?'mode-exam':'mode-study');
  if(mode==='exam')startTimer(q);else stopTimer();
}
function stopTimer(){if(tm){clearInterval(tm);tm=null}var c=document.querySelector('.mk-tm');if(c)c.remove()}
function startTimer(q){
  stopTimer();
  var left=30*60;
  var c=document.createElement('div');c.className='mk-tm';c.dir='ltr';q.appendChild(c);
  var draw=function(){var m=Math.floor(left/60),s=left%60;c.textContent=(m<10?'0':'')+m+':'+(s<10?'0':'')+s};
  draw();
  tm=setInterval(function(){left--;if(left<=0){clearInterval(tm);tm=null;q.classList.remove('mode-exam');q.classList.add('mode-end');c.textContent='انتهى الوقت';return}draw()},1000);
}
function build(){
  if(dlg)return;
  dlg=document.createElement('div');dlg.className='mk-wrap';
  dlg.innerHTML='<div class="mk-bd"></div><div class="mk-dlg" role="dialog" aria-modal="true" dir="rtl">'
   +'<button type="button" class="mk-x" aria-label="\u0625\u063a\u0644\u0627\u0642">\u2715</button>'
   +'<h3 class="mk-h">\u0627\u0644\u0637\u0631\u064a\u0642\u0629</h3>'
   +'<button type="button" class="mk-row" data-m="study"><span class="mk-r"></span><span class="mk-t"><b>\u0645\u0630\u0627\u0643\u0631\u0629</b><small>\u0627\u0644\u0625\u062c\u0627\u0628\u0629 \u0628\u0639\u062f \u0643\u0644 \u0633\u0624\u0627\u0644</small></span><span class="mk-ic">'+BOOK+'</span></button>'
   +'<button type="button" class="mk-row" data-m="exam"><span class="mk-r"></span><span class="mk-t"><b>\u0627\u0645\u062a\u062d\u0627\u0646 \u0628\u0627\u0644\u0648\u0642\u062a</b><small>\u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0641\u064a \u0627\u0644\u0622\u062e\u0631</small></span><span class="mk-ic">'+CLOCK+'</span></button>'
   +'<button type="button" class="mk-go" disabled>\u064a\u0644\u0627 \u0646\u0628\u062f\u0623</button></div>';
  [].forEach.call(document.querySelectorAll('.mk-wrap'),function(n){if(n!==dlg)n.remove()});
  dlg.style.visibility='hidden';
  document.body.appendChild(dlg);
  (function waitStyle(n){try{if(getComputedStyle(dlg).position==='fixed'||n>60){dlg.style.visibility='';return}}catch(e){dlg.style.visibility='';return}requestAnimationFrame(function(){waitStyle(n+1)})})(0);
  var rows=dlg.querySelectorAll('.mk-row'), go=dlg.querySelector('.mk-go');
  [].forEach.call(rows,function(r){r.addEventListener('click',function(){sel=r.getAttribute('data-m');[].forEach.call(rows,function(o){o.classList.toggle('on',o===r)});go.disabled=false})});
  go.addEventListener('click',function(){if(!sel)return;chosen=sel;entered=true;apply(sel);close()});
  dlg.querySelector('.mk-x').addEventListener('click',function(){chosen='study';entered=true;apply('study');close()});
}
function dedupe(){var w=document.querySelectorAll('.mk-wrap');for(var i=0;i<w.length;i++){if(w[i]!==dlg||entered){w[i].parentNode&&w[i].parentNode.removeChild(w[i])}}if(dlg&&!entered&&!dlg.isConnected)document.body.appendChild(dlg)}
function check(){dedupe();
  if(document.querySelector('.atl-mo-ov')){entered=true;chosen=null;close();return}
  var q=document.querySelector('.atl-wrap>.atl-q');
  if(!q){close();return}
  if(!entered){if(!dlg){apply('study');build()}return}
  if(chosen){var need=chosen==='exam'?'mode-exam':'mode-study';
    if(!q.classList.contains(need)&&!q.classList.contains('mode-end'))apply(chosen)}
}
function init(){obs=new MutationObserver(function(){if(init.t)return;init.t=requestAnimationFrame(function(){init.t=0;try{check()}catch(e){}})});obs.observe(document.body,{childList:true,subtree:true});setTimeout(function(){if(window.__mkChooser)return;window.__mkChooser=1;try{check()}catch(e){}},2500)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* no-image questions: detect and lay the card out as one column */
(function(){
  function mark(){
    var cs=document.querySelectorAll('.atl-wrap>.atl-q');
    for(var i=0;i<cs.length;i++){
      var c=cs[i],im=c.querySelector('img.atl-qi');
      var bad=!im||!im.getAttribute('src')||(im.complete&&im.naturalWidth===0);
      if(bad){if(!c.classList.contains('noimg'))c.classList.add('noimg');}
      else if(c.classList.contains('noimg'))c.classList.remove('noimg');
    }
  }
  mark();
  try{new MutationObserver(mark).observe(document.body,{childList:true,subtree:true});}catch(e){}
  setInterval(mark,1200);
})();
