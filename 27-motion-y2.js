/* ATLAS 19 - motion timing. Two jobs, both small: mark the instant the theme
   flips so the crossfade plays once, and flag a real screen change so screens
   transition without flashing on every re-render of the same screen. The list
   animation needs no help - the grid is display:none until it opens, so its
   CSS animation restarts by itself. No dependencies, nothing else touched. */
(function(){
  var html=document.documentElement;
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;

  try{
    var tt=0;
    new MutationObserver(function(ms){
      for(var i=0;i<ms.length;i++){
        if(ms[i].attributeName==='data-theme'){
          html.classList.add('mt-theme');
          clearTimeout(tt);
          tt=setTimeout(function(){html.classList.remove('mt-theme')},340);
        }
      }
    }).observe(html,{attributes:true,attributeFilter:['data-theme']});
  }catch(e){}

  /* A screen is identified by its wrapper class, its first block and, on a
     question, the question text itself. Answering rebuilds the wrapper but
     leaves those the same, so it never counts as a screen change. During a
     switch the app can hold the old wrapper and the new one at once, so take
     the newest one, and keep flagging replacements for a moment afterwards. */
  function keyOf(w){
    var f=w.firstElementChild;
    var fc=f?String(f.className||f.tagName).split(' ').filter(function(c){return c.indexOf('atl-sc-')!==0;}).join(' '):'';
    var q=w.querySelector('.atl-q');
    var id='';
    if(q){
      var t=q.textContent.replace(/\s+/g,' ');
      var m=t.match(/(?:Question|السؤال)\s*[:#]?\s*(\d+)/);
      id=m?('q'+m[1]):t.slice(0,24);
    }
    return String(w.className).replace(/\bqn-open\b|\bmt-screen-in\b/g,'').trim()+'#'+fc+'#'+id;
  }
  var last=null,until=0;
  function check(){
    var ws=document.querySelectorAll('.atl-wrap');
    var w=ws.length?ws[ws.length-1]:null;
    if(!w)return;
    var k=keyOf(w);
    if(k!==last){
      var first=last===null;
      last=k;
      if(!first)until=Date.now()+400;
    }
    if(Date.now()<until&&!w.classList.contains('mt-screen-in')){
      w.classList.add('mt-screen-in');
      setTimeout(function(){w.classList.remove('mt-screen-in')},420);
    }
  }
  try{
    var _cp=0;
    function checkSoon(){if(_cp)return;_cp=requestAnimationFrame(function(){_cp=0;check()})}
    new MutationObserver(checkSoon).observe(document.body,{childList:true,characterData:true,subtree:true});
    /* Some screens swap their content without a mutation this observer sees
       (the phone shell updates the question in place). Watching the key during
       the couple of seconds after a tap catches those without a permanent
       timer, and the observer still handles everything else instantly. */
    var acted=0;
    ['pointerdown','keydown','click'].forEach(function(ev){
      document.addEventListener(ev,function(){acted=Date.now()},true);
    });
    setInterval(function(){ if(Date.now()-acted<2500) check(); },120);
    check();
  }catch(e){}
})();
