/* phone pen order guard. The questions strip (pen + numbers + الكل) is the pinned element and the
   tool row belongs under it in normal flow; this keeps that order even if the pen markup is
   inserted the other way round. No reloads: the site must never reload under a student mid-question. */
(function(){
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
