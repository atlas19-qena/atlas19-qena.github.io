/* ATLAS 19 - motion timing. One job: mark the instant the theme changes so the
   crossfade in 27-motion.css plays once and stops. The list animation needs no
   help - the grid is display:none until it opens, so the CSS animation restarts
   by itself every time it is shown. No dependencies, nothing else touched. */
(function(){
  try{
    var html=document.documentElement;
    if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
    var t=0;
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        if(ms[i].attributeName==='data-theme'){
          html.classList.add('mt-theme');
          clearTimeout(t);
          t=setTimeout(function(){html.classList.remove('mt-theme')},340);
        }
      }
    }).observe(html,{attributes:true,attributeFilter:['data-theme']});
  }catch(e){}
})();
