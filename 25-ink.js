(function(){var done=0;
function go(){if(done)return;done=1;try{
var l=document.createElement('link');l.rel='stylesheet';l.href='25-ink-core.css?v=20261207y50';document.head.appendChild(l);
var s=document.createElement('script');s.src='25-ink-core.js?v=20261207y50';s.async=true;s.onerror=function(){done=0};document.head.appendChild(s);
}catch(e){done=0}}
function want(){try{return !!document.querySelector('.atl-q')}catch(e){return true}}
try{if(want()){go()}else{
var mo=new MutationObserver(function(){if(want()){mo.disconnect();go()}});mo.observe(document.documentElement,{childList:true,subtree:true});
document.addEventListener('pointerdown',go,{once:true,passive:true});
}}catch(e){go()}})();
