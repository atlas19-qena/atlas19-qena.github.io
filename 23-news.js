/* ATLAS 19: news look. A rotating "latest news" card at the top of Home (auto-rotate, dots, swipe), a drop-from-top flash the
   first time a new item is seen, a news ticker and side-stripe cards for the older items. Display only: it reads the news the
   app already loaded, no server calls. */
(function(){
var CSS=`
.nwc{position:relative;margin-bottom:12px;animation:nwin .55s cubic-bezier(.2,.9,.3,1.2) both}
.nwv{position:relative;overflow:hidden;border-radius:18px;box-shadow:0 0 0 1.5px #ffd24a,0 10px 22px rgba(11,26,61,.45),0 0 22px rgba(255,210,74,.25)}
.nws{display:flex;direction:ltr;align-items:stretch;transition:transform .45s cubic-bezier(.25,.85,.3,1);will-change:transform;touch-action:pan-y}
.nws>*{direction:rtl;flex:0 0 100%;min-width:100%}
.nwh{position:relative;border-radius:18px;padding:11px 14px 12px;color:#fff;overflow:hidden;height:100%;display:flex;flex-direction:column;justify-content:center;background:radial-gradient(120% 160% at 100% 0%,#2a56b8 0%,#0e2457 48%,#070f26 100%);box-shadow:0 0 0 1.5px #ffd24a,0 10px 22px rgba(11,26,61,.45),0 0 22px rgba(255,210,74,.25)}
.nwv .nwh{box-shadow:none;border-radius:0}
.nwh:before{content:"";position:absolute;top:-60%;left:-40%;width:30%;height:240%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);transform:rotate(20deg);animation:nwsh 3.6s ease-in-out 1s infinite}
.nwh>*{position:relative;z-index:1}
.nwr{display:flex;align-items:center;justify-content:space-between;gap:8px}
.nwx{display:inline-flex;align-items:center;gap:6px;font:800 11px/1 sans-serif;letter-spacing:1.6px;background:linear-gradient(90deg,#ffe58a,#ffb800);color:#2a1b00;padding:4px 10px;border-radius:20px;direction:ltr}
.nwx i{width:6px;height:6px;border-radius:50%;background:#c40018;box-shadow:0 0 0 3px rgba(196,0,24,.35);animation:nwp 1.4s infinite}
.nwd{font-size:11px;color:#c3d1f2}
.nwh h3{margin:7px 0 7px;font-size:15.5px;line-height:1.5;color:#fff;font-weight:800;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.nwb{display:inline-block;align-self:flex-start;background:#ffd24a;color:#0b1a3d;font-weight:800;font-size:12.5px;padding:6px 16px;border-radius:11px;border:0;font-family:inherit;cursor:pointer}
.nwdts{display:flex;justify-content:center;align-items:center;gap:6px;margin-top:9px;height:8px}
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
@keyframes nwsh{0%{left:-40%}60%,100%{left:140%}}
@keyframes nwp{50%{box-shadow:0 0 0 6px rgba(196,0,24,0)}}
@keyframes nwtk{to{transform:translateX(-100%)}}
@media (prefers-reduced-motion:reduce){.nwc,.nwh:before,.nwx i,.nwt span,.nwf .nwh{animation:none!important}.nws{transition:none!important}}`;
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lw(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function items(){try{var a=JSON.parse(ls('atlas.news')||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
/* newest first */
function all(){var a=items().filter(function(x){return x&&x.t&&x.id!=null});a.sort(function(p,q){return (q.id|0)-(p.id|0)});return a}
function fs(){try{return JSON.parse(ls('atlas.nwfs')||'{}')||{}}catch(e){return {}}}
/* an item counts as new while its date is today and this device first saw it less than 24h ago */
function fresh(x){if(!x||String(x.d)!==today())return false;var m=fs(),k=String(x.id),n=Date.now();if(!m[k]){m[k]=n;var ks=Object.keys(m);if(ks.length>40)delete m[ks[0]];lw('atlas.nwfs',JSON.stringify(m))}return n-m[k]<86400000}
function reduced(){try{return window.matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}}

var hero=null,track=null,dots=null,idx=0,sig='',nsl=0,timer=null,fl=null;

function openFor(x,rows){
 for(var i=0;i<rows.length;i++){var b=rows[i].querySelector('b');
  if(b&&b.textContent.trim()===String(x.t).trim()){
   if(rows[i].style.cursor==='pointer'){var r=rows[i];return function(){r.click()}}
   return null}}
 return null}

function slide(x,first,open){
 var c=el('div','nwh');
 var r=el('div','nwr');var b=el('span','nwx');
 if(first)b.appendChild(el('i'));
 b.appendChild(document.createTextNode(first?'EXCLUSIVE':(String(x.d)===today()?'جديد':'أخبار')));
 r.appendChild(b);r.appendChild(el('span','nwd',first?'جديد · '+x.d:String(x.d)));
 c.appendChild(r);c.appendChild(el('h3','',x.t));
 if(open){var bt=el('button','nwb','افتح الخبر');bt.type='button';bt.onclick=open;c.appendChild(bt)}
 return c}

function go(i,anim){
 if(!track||!nsl)return;
 idx=((i%nsl)+nsl)%nsl;
 track.style.transition=anim===false?'none':'';
 track.style.transform='translateX('+(-idx*100)+'%)';
 if(dots)for(var j=0;j<dots.children.length;j++)dots.children[j].className=j===idx?'on':'';
}
function stopT(){if(timer){clearInterval(timer);timer=null}}
function startT(){stopT();if(nsl<2||reduced())return;timer=setInterval(function(){if(document.hidden)return;go(idx+1)},4500)}

function build(con,use,rows){
 if(hero&&hero.parentNode)hero.parentNode.removeChild(hero);
 hero=el('div','nwc');
 var v=el('div','nwv');track=el('div','nws');
 use.forEach(function(x,i){track.appendChild(slide(x,i===0,openFor(x,rows)))});
 v.appendChild(track);hero.appendChild(v);
 dots=null;
 if(use.length>1){
  dots=el('div','nwdts');
  use.forEach(function(x,i){var d=el('i','',null);if(i===0)d.className='on';
   d.addEventListener('click',function(){stopT();go(i);startT()});
   dots.appendChild(d)});
  hero.appendChild(dots)}
 idx=0;nsl=use.length;track.style.transform='translateX(0%)';
 var sx=0,sy=0,dx=0,drag=false,hor=false;
 v.addEventListener('touchstart',function(e){if(nsl<2)return;var t=e.touches[0];sx=t.clientX;sy=t.clientY;dx=0;drag=true;hor=false;stopT();track.style.transition='none'},{passive:true});
 v.addEventListener('touchmove',function(e){if(!drag)return;var t=e.touches[0],ax=t.clientX-sx,ay=t.clientY-sy;
  if(!hor){if(Math.abs(ax)<6&&Math.abs(ay)<6)return;if(Math.abs(ay)>Math.abs(ax)){drag=false;track.style.transition='';go(idx);startT();return}hor=true}
  dx=ax;track.style.transform='translateX('+(-idx*100+dx/(v.clientWidth||1)*100)+'%)'},{passive:true});
 function end(){if(!drag)return;drag=false;track.style.transition='';var p=dx/(v.clientWidth||1)*100;
  if(p<-18)go(idx+1);else if(p>18)go(idx-1);else go(idx);
  startT()}
 v.addEventListener('touchend',end);v.addEventListener('touchcancel',end);
 if(con.firstChild)con.insertBefore(hero,con.firstChild);else con.appendChild(hero);
}

function fcard(x){
 var c=el('div','nwh');var r=el('div','nwr');var b=el('span','nwx');b.appendChild(el('i'));
 b.appendChild(document.createTextNode('EXCLUSIVE'));r.appendChild(b);r.appendChild(el('span','nwd','اضغط لتفتح'));
 c.appendChild(r);c.appendChild(el('h3','',x.t));return c}

function flash(x,open){
 if(fl||ls('atlas.nwseen')===String(x.id)||String(x.d)!==today())return;
 lw('atlas.nwseen',String(x.id));
 var w=el('div','nwf');var c=fcard(x);w.appendChild(c);
 function close(){if(!w.parentNode)return;w.classList.add('out');setTimeout(function(){if(w.parentNode)w.parentNode.removeChild(w);fl=null;if(hero)hero.style.visibility=''},380)}
 c.addEventListener('click',function(){close();if(open)open()});
 fl=w;document.body.appendChild(w);setTimeout(close,6000)}

function ticker(nl,rows){
 if(!nl||document.querySelector('.nwt')||!rows.length)return;
 var t=el('div','nwt');t.appendChild(el('b','','آخر الأخبار'));var d=el('div');
 var s=el('span','',rows.map(function(r){var b=r.querySelector('b');return b?b.textContent.trim():''}).filter(Boolean).join('   ◂   '));
 d.appendChild(s);t.appendChild(d);nl.parentNode.insertBefore(t,nl)}

function enhance(){
 var con=document.querySelector('.con.h');if(!con)return;
 var nl=document.querySelector('.pm-news');
 var rows=nl?[].slice.call(nl.querySelectorAll('.pm-nr')):[];
 var a=all();if(!a.length)return;
 /* the card carries the latest items and always leaves at least one for the list below */
 var n=a.length===1?1:Math.min(4,Math.max(1,a.length-1));
 var use=a.slice(0,n);
 var s=use.map(function(x){return x.id+'|'+x.t}).join('~');
 if(!hero||!hero.parentNode||sig!==s){build(con,use,rows);sig=s;startT()}
 var t={};use.forEach(function(x){t[String(x.t).trim()]=1});
 rows.forEach(function(r){var b=r.querySelector('b');var k=b?b.textContent.trim():'';var w=(k&&t[k])?'none':'';
  if(r.style.display!==w)r.style.display=w});
 ticker(nl,rows);
 var x=use[0];
 if(x&&fresh(x)){flash(x,openFor(x,rows));if(fl&&hero)hero.style.visibility='hidden'}
}

var busy=false;
function run(){if(busy)return;busy=true;try{enhance()}catch(e){}busy=false}
var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;run()})}).observe(document.body,{childList:true,subtree:true});
run();
})();
