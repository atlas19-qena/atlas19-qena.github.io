(function(){
var ST='body{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}'
+'body img{-webkit-user-drag:none;-webkit-touch-callout:none}'
+'input,textarea,[contenteditable="true"],.ad-pg,.ad-pg *,.ad-shell,.ad-shell *{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}'
+'@media print{body *{display:none!important}body:before{content:"الطباعة غير متاحة";display:block;padding:40px;font-size:24px}}';
var s=document.createElement('style');s.id='nc-style';s.textContent=ST;document.head.appendChild(s);
var OK='input,textarea,select,[contenteditable="true"],.ad-pg,.ad-shell';
function ok(e){var t=e.target;if(t&&t.nodeType===3)t=t.parentElement;try{return !!(t&&t.closest&&t.closest(OK))}catch(x){return false}}
['copy','cut','contextmenu','dragstart','selectstart'].forEach(function(n){
document.addEventListener(n,function(e){if(ok(e))return;e.preventDefault();if(e.clipboardData){try{e.clipboardData.setData('text/plain','')}catch(x){}}},true)});
document.addEventListener('keydown',function(e){if((e.ctrlKey||e.metaKey)&&(e.key==='p'||e.key==='P')&&!ok(e)){e.preventDefault()}},true);
})();
