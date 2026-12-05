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

/* TEMP identifier badge (ES5, cannot throw) */
try {
  (function () {
    var tries = 0, timer = null;
    function nm(el) {
      var c = (el.className || '') + '';
      c = c.replace(/^\s+|\s+$/g, '');
      return c.length > 26 ? c.slice(0, 26) : c;
    }
    function boot() {
      try {
        if (!document.querySelector('.qn-bar')) return false;
        if (document.getElementById('fixdiag')) return true;
        var d = document.createElement('div');
        d.id = 'fixdiag';
        d.style.cssText = 'position:fixed;left:4px;right:4px;bottom:70px;z-index:99999;background:#000;color:#0f0;font:10px/1.25 monospace;padding:3px 5px;border-radius:5px;pointer-events:none;direction:ltr;text-align:left;opacity:.95';
        document.body.appendChild(d);
        function upd() {
          try {
            var out = [];
            var w = window.innerWidth, h = window.innerHeight;
            var fb = (getComputedStyle(document.documentElement).getPropertyValue('--fixbuild') || '').replace(/^\s+|\s+$/g, '');
            out.push('v' + w + 'x' + h + ' fb:' + (fb || 'none') + ' sy' + Math.round(window.scrollY));
            var el = document.elementFromPoint(Math.round(w / 2), 100);
            if (el) { var r = el.getBoundingClientRect(); out.push('p100 ' + el.tagName + '.' + nm(el) + ' ' + getComputedStyle(el).position + ' ' + Math.round(r.top) + '..' + Math.round(r.bottom)); }
            var all = document.querySelectorAll('body *'), hits = [], i, e, txt;
            for (i = 0; i < all.length && hits.length < 6; i++) {
              e = all[i];
              txt = e.textContent || '';
              if (txt.indexOf('\u0627\u0644\u0643\u0644') < 0 && txt.indexOf('\u0642\u0644\u0645') < 0) continue;
              var p = e.parentNode, dup = false;
              while (p && p !== document.body) {
                var pt = p.textContent || '';
                if (pt.indexOf('\u0627\u0644\u0643\u0644') >= 0 || pt.indexOf('\u0642\u0644\u0645') >= 0) { dup = true; break; }
                p = p.parentNode;
              }
              if (!dup) hits.push(e);
            }
            for (i = 0; i < hits.length; i++) {
              e = hits[i];
              var rr = e.getBoundingClientRect();
              out.push('s' + i + ' ' + e.tagName + '.' + nm(e) + ' ' + getComputedStyle(e).position + ' ' + Math.round(rr.top) + '..' + Math.round(rr.bottom));
            }
            d.textContent = out.join('\n');
            d.style.whiteSpace = 'pre';
          } catch (er) {}
        }
        upd();
        window.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
        setInterval(upd, 700);
        return true;
      } catch (er) { return false; }
    }
    if (!boot()) { timer = setInterval(function () { if (boot() || (++tries > 25)) clearInterval(timer); }, 400); }
  })();
} catch (e) {}
        var a = document.createElement('div'), b = document.createElement('div'), c = document.createElement('div'), e = document.createElement('div');
        d.appendChild(a); d.appendChild(b); d.appendChild(c); d.appendChild(e);
        document.body.appendChild(d);
        function upd() {
          try {
            var bar = document.querySelector('.qn-bar');
            var rows = document.querySelector('.ink-rows');
            var cb = bar ? getComputedStyle(bar) : null;
            var cr = rows ? getComputedStyle(rows) : null;
            var fb = (getComputedStyle(document.documentElement).getPropertyValue('--fixbuild') || '').replace(/^\s+|\s+$/g, '');
            var rb = bar ? bar.getBoundingClientRect() : null;
            var rr = rows ? rows.getBoundingClientRect() : null;
            a.textContent = 'v' + window.innerWidth + 'x' + window.innerHeight + ' dpr' + (window.devicePixelRatio || 1) + ' fb:' + (fb || 'none');
            b.textContent = 'bar ' + (cb ? cb.position + ' top' + cb.top : '-') + ' y' + (rb ? num(rb.top) + '..' + num(rb.bottom) : '-');
            c.textContent = 'rows ' + (cr ? cr.position + ' disp' + cr.display : '-') + ' y' + (rr ? num(rr.top) + ' h' + num(rr.height) : '-');
            e.textContent = 'html[' + (document.documentElement.className || '') + '] sy' + num(window.scrollY);
          } catch (er) {}
        }
        upd();
        window.addEventListener('scroll', function () { requestAnimationFrame(upd); }, { passive: true });
        setInterval(upd, 700);
        return true;
      } catch (er) { return false; }
    }
    if (!boot()) { timer = setInterval(function () { if (boot() || (++tries > 25)) clearInterval(timer); }, 400); }
  })();
} catch (e) {}
