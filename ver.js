/* build beacon + phone pen order guard.
   The strip (pen + numbers + الكل) is the pinned element; the tool row belongs under it in normal flow.
   This keeps that order even if the pen markup is inserted the other way round. */
window.ATL_BUILD='20261205kl8';
(function(){
 var B='20261205kl8', last=Date.now(), done=false;
 ['touchstart','pointerdown','keydown','wheel','scroll'].forEach(function(ev){
  document.addEventListener(ev,function(){last=Date.now()},{passive:true,capture:true});
 });
 function reloadOnce(){
  if(done)return;done=true;
  try{var k='atl-rl-'+B;if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1')}catch(e){}
  location.reload();
 }
 function check(){
  if(document.hidden)return;
  var s=document.createElement('script');
  s.src='ver.js?x='+Date.now();
  s.onload=function(){
   if(window.ATL_BUILD&&window.ATL_BUILD!==B&&Date.now()-last>20000)reloadOnce();
   if(s.parentNode)s.parentNode.removeChild(s);
  };
  s.onerror=function(){if(s.parentNode)s.parentNode.removeChild(s)};
  document.head.appendChild(s);
 }
 setInterval(check,300000);
 document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(check,2000)});

 /* order guard */
 function fixOrder(){
  try{
   if(document.documentElement.classList.contains('ipad-ui'))return;
   var bars=document.querySelectorAll('.qn-bar.ink-bar');
   for(var i=0;i<bars.length;i++){
    var b=bars[i],p=b.parentNode;if(!p)continue;
    var r=null,k=p.children;
    for(var j=0;j<k.length;j++){if(k[j].classList&&k[j].classList.contains('ink-rows')){r=k[j];break}}
    if(r&&r.previousElementSibling!==b){p.insertBefore(r,b.nextSibling)}
   }
  }catch(e){}
 }
 var t=0;
 function soon(){if(t)return;t=setTimeout(function(){t=0;fixOrder()},120)}
 document.addEventListener('click',soon,true);
 document.addEventListener('touchstart',soon,{passive:true,capture:true});
 if(window.MutationObserver){try{new MutationObserver(soon).observe(document.body,{childList:true,subtree:true})}catch(e){}}
 soon();
})();
