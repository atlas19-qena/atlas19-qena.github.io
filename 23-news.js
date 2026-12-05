/* ATLAS 19: news look. A rotating "latest news" card at the top of Home (auto-rotate, dots, swipe), a drop-from-top flash the
   first time a new item is seen, a news ticker and side-stripe cards for the older items. Display only: it reads the news rows
   the app already rendered, no server calls. */
(function(){
var CSS=`
.pm-news,.sec:has(+.pm-news),.nwt{display:none!important}
.nwc{position:relative;margin-bottom:12px;animation:nwin .55s cubic-bezier(.2,.9,.3,1.2) both}
.nwk{animation:none!important}
.nwv{position:relative;overflow:hidden;border-radius:18px;box-shadow:0 0 0 1.5px #ffd24a,0 10px 22px rgba(11,26,61,.45),0 0 22px rgba(255,210,74,.25)}
.nws{display:flex;direction:ltr;align-items:stretch;transition:transform .45s cubic-bezier(.25,.85,.3,1);will-change:transform;touch-action:pan-y}
.nws>*{direction:rtl;flex:0 0 100%;min-width:100%}
.nwh{position:relative;border-radius:18px;padding:11px 14px 12px;color:#fff;overflow:hidden;height:100%;display:flex;flex-direction:column;justify-content:center;background:radial-gradient(120% 160% at 100% 0%,#2a56b8 0%,#0e2457 48%,#070f26 100%);box-shadow:0 0 0 1.5px #ffd24a,0 10px 22px rgba(11,26,61,.45),0 0 22px rgba(255,210,74,.25)}
.nwv .nwh{box-shadow:none;border-radius:0}
.nwh:before{content:"";position:absolute;top:-60%;left:-40%;width:30%;height:240%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);transform:translateX(0) rotate(20deg);will-change:transform;animation:nwsh 3.6s ease-in-out 1s infinite}
.nwh>*{position:relative;z-index:1}
.nwr{display:flex;align-items:center;justify-content:space-between;gap:8px}
.nwx{display:inline-flex;align-items:center;gap:6px;font:800 11px/1 sans-serif;letter-spacing:1.6px;background:linear-gradient(90deg,#ffe58a,#ffb800);color:#2a1b00;padding:4px 10px;border-radius:20px;direction:ltr}
.nwx i{width:6px;height:6px;border-radius:50%;background:#c40018;box-shadow:0 0 0 3px rgba(196,0,24,.35);position:relative}.nwx i:after{content:"";position:absolute;inset:-3px;border-radius:50%;background:rgba(196,0,24,.35);animation:nwp 1.4s infinite}
.nwd{font-size:11px;color:#c3d1f2}
.nwh h3{margin:7px 0 7px;font-size:15.5px;line-height:1.5;color:#fff;font-weight:800;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.nwb{display:inline-block;align-self:flex-start;background:#ffd24a;color:#0b1a3d;font-weight:800;font-size:12.5px;padding:6px 16px;border-radius:11px;border:0;font-family:inherit;cursor:pointer}
.nwdts{display:flex;justify-content:center;align-items:center;gap:6px;margin-top:9px;height:8px;margin-bottom:7px}
.nwdts i{width:6px;height:6px;border-radius:50%;background:#9fb0d6;opacity:.55;transition:width .25s,background .25s,opacity .25s;cursor:pointer}
.nwdts i.on{width:18px;border-radius:4px;background:#ffd24a;opacity:1}
.nwt{display:flex;align-items:center;gap:0;height:32px;border-radius:11px;overflow:hidden;background:#0f2147;margin:8px 0 10px;color:#ffd24a;font-size:12px;font-weight:700}
.nwt b{flex:none;background:#e11d2e;color:#fff;font-size:11px;padding:0 10px;height:100%;display:flex;align-items:center}
.nwt div{flex:1;overflow:hidden;white-space:nowrap;direction:ltr}
.nwt span{display:inline-block;padding-left:100%;direction:rtl;animation:nwtk 22s linear infinite}
.pm-news .pm-nr{border-right:5px solid var(--nwc,#1d4190)!important;border-radius:14px!important}
.pm-news .pm-nr:nth-child(3n+1){--nwc:#16a34a}.pm-news .pm-nr:nth-child(3n+2){--nwc:#a855f7}.pm-news .pm-nr:nth-child(3n){--nwc:#1d4190}
.nwf{position:fixed;top:0;left:0;right:0;z-index:99999;padding:8px 10px 0;pointer-events:none}
.nwf .nwh{pointer-events:auto;margin:0;padding:10px 14px;animation:nwdrop .6s cubic-bezier(.2,.9,.3,1.15) both}
.nwf.out .nwh{animation:nwup .35s ease-in both}
.nwf h3{font-size:14px;margin:6px 0 0}
@keyframes nwdrop{from{transform:translateY(-130%)}to{transform:none}}
@keyframes nwup{to{transform:translateY(-140%)}}
@keyframes nwin{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}
@keyframes nwsh{0%{transform:translateX(0) rotate(20deg)}60%,100%{transform:translateX(600%) rotate(20deg)}}
@keyframes nwp{0%{transform:scale(1);opacity:1}50%{transform:scale(2);opacity:0}100%{transform:scale(1);opacity:0}}
@keyframes nwtk{to{transform:translateX(-100%)}}
@media (prefers-reduced-motion:reduce){.nwc,.nwh:before,.nwx i,.nwt span,.nwf .nwh{animation:none!important}.nws{transition:none!important}}@media (min-width:768px){.nwc{width:calc(100% - 56px);max-width:844px;margin:14px auto 20px}}@media (min-width:1100px){.nwc{max-width:1024px}}`;
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lw(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function reduced(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}

/* the news the app itself rendered, in display order */
function rows(){
 var nl=document.querySelector('.pm-news');if(!nl)return [];
 return [].slice.call(nl.querySelectorAll('.pm-nr')).map(function(r){
  var b=r.querySelector('b'),s=r.querySelector('small');
  return {el:r,t:b?b.textContent.trim():'',d:s?s.textContent.trim():'',p:r.getAttribute('data-pin')==='1'};
 }).filter(function(x){return x.t});
}

var hero=null,track=null,dots=null,idx=0,nsl=0,timer=null,fl=null,used=[],usedK='',wt=0;

function slide(x,first,open){
 var c=el('div','nwh');
 var r=el('div','nwr');var b=el('span','nwx');
 if(first&&!x.p)b.appendChild(el('i'));
 if(x.p){var pi=document.createElementNS('http://www.w3.org/2000/svg','svg');pi.setAttribute('width','12');pi.setAttribute('height','12');pi.setAttribute('viewBox','0 0 24 24');pi.setAttribute('fill','currentColor');pi.style.marginInlineEnd='4px';pi.innerHTML='<path d="M16 3l5 5-2 1-3.5 3.5.5 5-1.5 1.5-4-4-5.5 5.5-1-1L9.5 14l-4-4L7 8.5l5 .5L15.5 5.5z"/>';b.appendChild(pi)}
 b.appendChild(document.createTextNode(x.p?'مثبّت':(first?'EXCLUSIVE':(x.d===today()?'جديد':'أخبار'))));
 r.appendChild(b);r.appendChild(el('span','nwd',(first&&!x.p)?'جديد · '+x.d:x.d));
 c.appendChild(r);c.appendChild(el('h3','',x.t));
 if(open){var bt=el('button','nwb','افتح الخبر');bt.type='button';bt.onclick=open;c.appendChild(bt)}
 return c}

function dotsUp(){if(dots)for(var j=0;j<dots.children.length;j++)dots.children[j].className=j===idx?'on':''}
function go(i,anim){
 if(!track||!nsl)return;
 var tr=track;
 if(wt){clearTimeout(wt);wt=0;tr.style.transition='none';tr.style.transform='translateX(0%)';void tr.offsetWidth;tr.style.transition=''}
 if(nsl>1&&i>=nsl){
  idx=0;tr.style.transition='';tr.style.transform='translateX('+(-nsl*100)+'%)';dotsUp();
  wt=setTimeout(function(){wt=0;tr.style.transition='none';tr.style.transform='translateX(0%)';void tr.offsetWidth;tr.style.transition=''},480);return}
 if(nsl>1&&i<0){
  tr.style.transition='none';tr.style.transform='translateX('+(-nsl*100)+'%)';void tr.offsetWidth;tr.style.transition='';
  idx=nsl-1;tr.style.transform='translateX('+(-idx*100)+'%)';dotsUp();return}
 idx=((i%nsl)+nsl)%nsl;
 tr.style.transition=anim===false?'none':'';
 tr.style.transform='translateX('+(-idx*100)+'%)';
 dotsUp();
}
function stopT(){if(timer){clearInterval(timer);timer=null}}
function startT(){stopT();if(nsl<2||reduced())return;timer=setInterval(function(){if(document.hidden)return;go(idx+1)},4500)}

function build(con,use,keep,before){
 keep=keep||0;
 if(hero&&hero.parentNode)hero.parentNode.removeChild(hero);
 hero=el('div',keep?'nwc nwk':'nwc');
 var v=el('div','nwv');track=el('div','nws');
 use.forEach(function(x,i){track.appendChild(slide(x,i===0,(function(r){return function(){r.click()}})(x.el)))});
 if(use.length>1)track.appendChild(slide(use[0],true,(function(r){return function(){r.click()}})(use[0].el)));
 v.appendChild(track);hero.appendChild(v);
 dots=null;
 if(use.length>1){
  dots=el('div','nwdts');
  use.forEach(function(x,i){var d=el('i');if(i===keep)d.className='on';
   d.addEventListener('click',function(){stopT();go(i);startT()});
   dots.appendChild(d)});
  hero.appendChild(dots)}
 idx=keep;nsl=use.length;track.style.transform='translateX('+(-keep*100)+'%)';
 var sx=0,sy=0,dx=0,drag=false,hor=false;
 v.addEventListener('touchstart',function(e){if(nsl<2)return;var t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;drag=true;hor=false;stopT();track.style.transition='none'},{passive:true});
 v.addEventListener('touchmove',function(e){if(!drag)return;var t=e.touches[0],ax=t.clientX-sx,ay=t.clientY-sy;
  if(!hor){if(Math.abs(ax)<6&&Math.abs(ay)<6)return;if(Math.abs(ay)>Math.abs(ax)){drag=false;track.style.transition='';go(idx);startT();return}hor=true}
  dx=ax;track.style.transform='translateX('+(-idx*100+dx/(v.clientWidth||1)*100)+'%)'},{passive:true});
 function end(){if(!drag)return;drag=false;track.style.transition='';var p=dx/(v.clientWidth||1)*100;
  if(p<-18)go(idx+1);else if(p>18)go(idx-1);else go(idx);
  startT()}
 v.addEventListener('touchend',end);v.addEventListener('touchcancel',end);
 if(before&&before.parentNode)before.parentNode.insertBefore(hero,before);else if(con.firstChild)con.insertBefore(hero,con.firstChild);else con.appendChild(hero);
 startT();
}

function fcard(x){
 var c=el('div','nwh');var r=el('div','nwr');var b=el('span','nwx');b.appendChild(el('i'));
 b.appendChild(document.createTextNode('EXCLUSIVE'));r.appendChild(b);r.appendChild(el('span','nwd','اضغط لتفتح'));
 c.appendChild(r);c.appendChild(el('h3','',x.t));return c}

function flash(x){
 var key='atlas.nwseen';
 if(!x||fl||ls(key)===String(x.t)||x.d!==today())return;
 lw(key,String(x.t));
 var w=el('div','nwf');var c=fcard(x);w.appendChild(c);
 function close(){if(!w.parentNode)return;w.classList.add('out');setTimeout(function(){if(w.parentNode)w.parentNode.removeChild(w);fl=null;if(hero)hero.style.visibility=''},380)}
 c.addEventListener('click',function(){close();try{x.el.click()}catch(e){}});
 fl=w;document.body.appendChild(w);setTimeout(close,6000)}

function ticker(rs){
 var nl=document.querySelector('.pm-news');
 if(!nl||document.querySelector('.nwt')||!rs.length)return;
 var t=el('div','nwt');t.appendChild(el('b','','آخر الأخبار'));var d=el('div');
 d.appendChild(el('span','',rs.map(function(x){return x.t}).join('   ◂   ')));
 t.appendChild(d);nl.parentNode.insertBefore(t,nl.nextSibling)}

function enhance(){
 var con=document.querySelector('.con.h'),before=null;
 if(!con){before=document.querySelector('.atl-wrap.atl-tw')||document.querySelector('.atl-wrap');if(!before)return;con=before.parentNode}
 var rs=rows();if(!rs.length)return;
 /* the card carries the latest items and always leaves at least one for the list below */
 var n=Math.min(5,rs.length);
 var use=rs.slice(0,n);
 var key=use.map(function(x){return x.t+'~'+(x.p?1:0)}).join('|');
 var same=hero&&hero.isConnected&&key===usedK;
 if(!same){var kp=(key===usedK&&idx<use.length)?idx:0;build(con,use,kp,before);usedK=key}
 /* the card stays in place while the flash shows, so no empty gap */
 var hide={};use.forEach(function(x){hide[x.t]=1});
 rs.forEach(function(x){var w=hide[x.t]?'none':'';if(x.el.style.display!==w)x.el.style.display=w});
 ticker(rs);
 flash(use[0]);
}

var busy=false;
function run(){if(busy)return;busy=true;try{enhance()}catch(e){}busy=false}
var q=0;
new MutationObserver(function(){if(q)return;q=setTimeout(function(){q=0;run()},40)}).observe(document.body,{childList:true,subtree:true});
document.addEventListener('visibilitychange',function(){if(!document.hidden)run()});
run();
var n=0,iv=setInterval(function(){run();if(++n>30)clearInterval(iv)},700);
})();
