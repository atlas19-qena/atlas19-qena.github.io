/* exam-answer fix: keep the picked letter in exam mode */
(function(){
  if(window.__atlFix)return; window.__atlFix=1;
  function user(){try{return localStorage.getItem('atlas.cur')||''}catch(e){return ''}}
  function deck(){try{var u=user();var l=JSON.parse(localStorage.getItem('atlas.last.'+u)||'{}');return String(l.v||'').replace(/^quiz:/,'')}catch(e){return ''}}
  document.addEventListener('click',function(e){
    if(window.__atlExam!==1)return;
    var t=e.target; var b=t&&t.closest?t.closest('.atl-q .atl-o'):null;
    if(!b)return;
    var card=b.closest('.atl-q'); if(!card)return;
    var sp=b.querySelector('.l'); var letter=sp?String(sp.textContent||'').trim():'';
    if(!/^[A-Z]$/.test(letter))return;
    var n=null; var qm=card.querySelector('.atl-qm');
    if(qm){var m=/Question\s+(\d+)/.exec(qm.textContent||''); if(m)n=m[1];}
    if(!n)return;
    var u=user(); var d=deck(); if(!u||!d)return;
    var key='atlas.p.'+u+'.'+d;
    var p={}; try{p=JSON.parse(localStorage.getItem(key)||'{}')}catch(x){}
    if(String(p[n])===letter)return;
    e.stopPropagation(); e.preventDefault();
    p[n]=letter;
    try{localStorage.setItem(key,JSON.stringify(p))}catch(x){}
    var tile=document.querySelector('.atl-g.cur')||document.querySelector('.atl-g');
    if(tile){try{tile.click()}catch(x){}}
  },true);
})();
