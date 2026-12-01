/* ATLAS 19: news look. Pinned "exclusive" card on Home for today's newest item, a drop-from-top flash the first time it is seen,
   a news ticker and side-stripe cards for the list. Display only: reads the news the app already loaded, no server calls. */
(function(){
var CSS='\
.nwh{position:relative;border-radius:18px;padding:11px 14px 12px;color:#fff;overflow:hidden;margin-bottom:12px;background:radial-gradient(120% 160% at 100% 0%,#2a56b8 0%,#0e2457 48%,#070f26 100%);box-shadow:0 0 0 1.5px #ffd24a,0 10px 22px rgba(11,26,61,.45),0 0 22px rgba(255,210,74,.25);animation:nwin .55s cubic-bezier(.2,.9,.3,1.2) both}\
.nwh:before{content:"";position:absolute;top:-60%;left:-40%;width:30%;height:240%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.22),transparent);transform:rotate(20deg);animation:nwsh 3.6s ease-in-out 1s infinite}\
.nwh>*{position:relative;z-index:1}\
.nwr{display:flex;align-items:center;justify-content:space-between;gap:8px}\
.nwx{display:inline-flex;align-items:center;gap:6px;font:800 11px/1 sans-serif;letter-spacing:1.6px;background:linear-gradient(90deg,#ffe58a,#ffb800);color:#2a1b00;padding:4px 10px;border-radius:20px;direction:ltr}\
.nwx i{width:6px;height:6px;border-radius:50%;background:#c40018;box-shadow:0 0 0 3px rgba(196,0,24,.35);animation:nwp 1.4s infinite}\
.nwd{font-size:11px;color:#c3d1f2}\
.nwh h3{margin:8px 0 8px;font-size:15.5px;line-height:1.55;color:#fff;font-weight:800}\
.nwb{display:inline-block;background:#ffd24a;color:#0b1a3d;font-weight:800;font-size:12.5px;padding:6px 16px;border-radius:11px;border:0;font-family:inherit;cursor:pointer}\
.nwt{display:flex;align-items:center;gap:0;height:32px;border-radius:11px;overflow:hidden;background:#0f2147;margin:8px 0 10px;color:#ffd24a;font-size:12px;font-weight:700}\
.nwt b{flex:none;background:#e11d2e;color:#fff;font-size:11px;padding:0 10px;height:100%;display:flex;align-items:center}\
.nwt div{flex:1;overflow:hidden;white-space:nowrap;direction:ltr}\
.nwt span{display:inline-block;padding-left:100%;direction:rtl;animation:nwtk 22s linear infinite}\
.pm-news .pm-nr{border-right:5px solid var(--nwc,#1d4190)!important;border-radius:14px!important}\
.pm-news .pm-nr:nth-child(3n+1){--nwc:#16a34a}.pm-news .pm-nr:nth-child(3n+2){--nwc:#a855f7}.pm-news .pm-nr:nth-child(3n){--nwc:#1d4190}\
.nwf{position:fixed;top:0;left:0;right:0;z-index:99999;padding:8px 10px 0;pointer-events:none}\
.nwf .nwh{pointer-events:auto;margin:0;padding:10px 14px;animation:nwdrop .6s cubic-bezier(.2,.9,.3,1.15) both}\
.nwf.out .nwh{animation:nwup .35s ease-in both}\
.nwf h3{font-size:14px;margin:6px 0 0}\
@keyframes nwdrop{from{transform:translateY(-130%)}to{transform:none}}\
@keyframes nwup{to{transform:translateY(-140%)}}\
@keyframes nwin{from{opacity:0;transform:translateY(-14px)}to{opacity:1;transform:none}}\
@keyframes nwsh{0%{left:-40%}60%,100%{left:140%}}\
@keyframes nwp{50%{box-shadow:0 0 0 6px rgba(196,0,24,0)}}\
@keyframes nwtk{to{transform:translateX(-100%)}}\
@media (prefers-reduced-motion:reduce){.nwh,.nwh:before,.nwx i,.nwt span,.nwf .nwh{animation:none!important}}';
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lw(k,v){try{localStorage.setItem(k,v)}catch(e){}}
function today(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function items(){try{var a=JSON.parse(ls('atlas.news')||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function newest(){var a=items().filter(function(x){return x&&x.t&&x.id!=null});if(!a.length)return null;a.sort(function(p,q){return (q.id|0)-(p.id|0)});return a[0]}
function fs(){try{return JSON.parse(ls('atlas.nwfs')||'{}')||{}}catch(e){return {}}}
/* an item counts as new while its date is today and this device first saw it less than 24h ago */
function fresh(x){if(!x||String(x.d)!==today())return false;var m=fs(),k=String(x.id),n=Date.now();if(!m[k]){m[k]=n;var ks=Object.keys(m);if(ks.length>40)delete m[ks[0]];lw('atlas.nwfs',JSON.stringify(m))}return n-m[k]<86400000}
function card(x,compact,open){
 var c=el('div','nwh');var r=el('div','nwr');var b=el('span','nwx');b.appendChild(el('i'));b.appendChild(document.createTextNode('EXCLUSIVE'));r.appendChild(b);r.appendChild(el('span','nwd','جديد · '+x.d));c.appendChild(r);
 c.appendChild(el('h3','',x.t));
 if(!compact&&open){var bt=el('button','nwb','افتح الخبر');bt.type='button';bt.onclick=open;c.appendChild(bt)}
 return c}
var busy=false,fl=null;
function flash(x,open){
 if(fl||ls('atlas.nwseen')===String(x.id)||String(x.d)!==today())return;
 lw('atlas.nwseen',String(x.id));
 var w=el('div','nwf');var c=card(x,true);c.querySelector('.nwd').textContent='اضغط لتفتح';w.appendChild(c);
 function close(){if(!w.parentNode)return;w.classList.add('out');setTimeout(function(){if(w.parentNode)w.parentNode.removeChild(w);fl=null;var h=document.querySelector('.con.h .nwh');if(h)h.style.visibility=''},380)}
 c.addEventListener('click',function(){close();if(open)open()});
 fl=w;document.body.appendChild(w);setTimeout(close,6000)}
function enhance(){
 var nl=document.querySelector('.pm-news');var con=document.querySelector('.con.h');
 if(!con||!document.querySelector('.pm-news, .con.h .card.ban'))return;
 var x=newest();var rows=nl?[].slice.call(nl.querySelectorAll('.pm-nr')):[];
 var row=null;if(x)rows.forEach(function(r){var b=r.querySelector('b');if(!row&&b&&b.textContent.trim()===String(x.t).trim())row=r});
 var open=row&&row.style.cursor==='pointer'?function(){row.click()}:null;
 if(x&&fresh(x)&&row&&!con.querySelector('.nwh')){con.insertBefore(card(x,false,open),con.firstChild);row.style.display='none';flash(x,open);if(fl)con.firstChild.style.visibility='hidden'}
 else if(row&&con.querySelector('.nwh'))row.style.display='none';
 if(nl&&!document.querySelector('.nwt')&&rows.length){
  var t=el('div','nwt');t.appendChild(el('b','','آخر الأخبار'));var d=el('div');var s=el('span','',rows.map(function(r){var b=r.querySelector('b');return b?b.textContent.trim():''}).filter(Boolean).join('   ◂   '));d.appendChild(s);t.appendChild(d);
  nl.parentNode.insertBefore(t,nl)}}
function run(){if(busy)return;busy=true;try{enhance()}catch(e){}busy=false}
var q=0;new MutationObserver(function(){if(q)return;q=requestAnimationFrame(function(){q=0;run()})}).observe(document.body,{childList:true,subtree:true});
run();
})();
