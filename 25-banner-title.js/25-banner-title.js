(function(){
  var target = 'مع أطلس .. طريقك للنجاح';
  var replacement = 'مع أطلس طريقك للنجاح أسهل';
  function update(){
    var el = document.querySelector('.dk-bant b');
    if(el && el.textContent.indexOf(target) !== -1){ el.textContent = replacement; }
  }
  update();
  new MutationObserver(update).observe(document.documentElement,{childList:true,subtree:true});
})();
