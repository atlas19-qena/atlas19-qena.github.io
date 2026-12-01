/* ATLAS 19 · PDF question reader (admin "ملفات الأسئلة")
   Reads a PDF on the device with a bundled copy of pdf.js (pdfjs/, same origin). Nothing is uploaded and no AI or outside service is used.
   Numbered MCQs with options A-E. The correct option is the one highlighted in the PDF (or an "Answer:" line / answer key as text).
   Output: plain text lines ("12. stem", "A. option", highlighted option ends with \uE000) that parseQuestions() in 15-content.js turns into items. */
(function(){
'use strict';
var MARK='\uE000',LET='ABCDE',lib=null;
function loadLib(){
 if(lib)return lib;
 lib=new Promise(function(ok,bad){
  if(window.pdfjsLib){ok(window.pdfjsLib);return}
  var s=document.createElement('script');s.src='pdfjs-lib.min.js?v=3.11.174';
  s.onload=function(){if(window.pdfjsLib){window.pdfjsLib.GlobalWorkerOptions.workerSrc='pdfjs-worker.min.js?v=3.11.174';ok(window.pdfjsLib)}else bad(new Error('lib'))};
  s.onerror=function(){bad(new Error('lib'))};document.head.appendChild(s)});
 lib.catch(function(){lib=null});return lib}

function quadRects(a){
 var q=a.quadPoints,out=[],i,j,xs,ys,p;
 if(q&&q.length){
  if(typeof q[0]==='number'){for(i=0;i+7<q.length;i+=8){xs=[q[i],q[i+2],q[i+4],q[i+6]];ys=[q[i+1],q[i+3],q[i+5],q[i+7]];out.push([Math.min.apply(0,xs),Math.min.apply(0,ys),Math.max.apply(0,xs),Math.max.apply(0,ys)])}}
  else{for(i=0;i<q.length;i++){p=q[i];if(!p||!p.length)continue;xs=[];ys=[];for(j=0;j<p.length;j++){xs.push(p[j].x);ys.push(p[j].y)}out.push([Math.min.apply(0,xs),Math.min.apply(0,ys),Math.max.apply(0,xs),Math.max.apply(0,ys)])}}}
 if(!out.length&&a.rect&&a.rect.length===4)out.push([a.rect[0],a.rect[1],a.rect[2],a.rect[3]]);
 return out}

/* flattened highlights: coloured filled rectangles in the page itself (fallback only) */
function contentRects(pdfjs,page,W,H){
 var OPS=pdfjs.OPS;
 return page.getOperatorList().then(function(ol){
  var fa=ol.fnArray,aa=ol.argsArray,ctm=[1,0,0,1,0,0],stack=[],col=null,rects=[],pend=[],i,k;
  function mul(m,n){return [m[0]*n[0]+m[1]*n[2],m[0]*n[1]+m[1]*n[3],m[2]*n[0]+m[3]*n[2],m[2]*n[1]+m[3]*n[3],m[4]*n[0]+m[5]*n[2]+n[4],m[4]*n[1]+m[5]*n[3]+n[5]]}
  function pt(x,y){return [ctm[0]*x+ctm[2]*y+ctm[4],ctm[1]*x+ctm[3]*y+ctm[5]]}
  function keep(c){if(!c)return false;var mx=Math.max(c[0],c[1],c[2]),mn=Math.min(c[0],c[1],c[2]);return mx-mn>0.25&&mx>0.5}
  function hex2(s){var m=/^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(s||'');return m?[parseInt(m[1],16)/255,parseInt(m[2],16)/255,parseInt(m[3],16)/255]:null}
  for(i=0;i<fa.length;i++){
   var f=fa[i],a=aa[i];
   if(f===OPS.save)stack.push(ctm.slice());
   else if(f===OPS.restore){if(stack.length)ctm=stack.pop()}
   else if(f===OPS.transform)ctm=mul(a,ctm);
   else if(f===OPS.setFillRGBColor)col=hex2(a[0])||(a.length>=3?[a[0]/255,a[1]/255,a[2]/255]:null);
   else if(f===OPS.constructPath){
    var ops=a[0],ar=a[1],p=0;pend=[];
    for(k=0;k<ops.length;k++){if(ops[k]===OPS.rectangle){var x=ar[p],y=ar[p+1],w=ar[p+2],h=ar[p+3],p1=pt(x,y),p2=pt(x+w,y+h);pend.push([Math.min(p1[0],p2[0]),Math.min(p1[1],p2[1]),Math.max(p1[0],p2[0]),Math.max(p1[1],p2[1])]);p+=4}
     else if(ops[k]===OPS.moveTo||ops[k]===OPS.lineTo)p+=2;else if(ops[k]===OPS.curveTo)p+=6;else if(ops[k]===OPS.curveTo2||ops[k]===OPS.curveTo3)p+=4}}
   else if(f===OPS.fill||f===OPS.eoFill||f===OPS.fillStroke||f===OPS.eoFillStroke){
    if(keep(col))pend.forEach(function(r){var rw=r[2]-r[0],rh=r[3]-r[1];if(rh>4&&rh<36&&rw>8&&rw<W*0.9)rects.push(r)});pend=[]}
   else if(f===OPS.endPath)pend=[];
  }
  return rects})}

function pageSegments(tc,H){
 var items=tc.items.filter(function(t){return t.str&&t.str.trim()}).map(function(t){var h=Math.abs(t.transform[3])||t.height||10;return {s:t.str,x:t.transform[4],y:t.transform[5],w:t.width,h:h}});
 items.sort(function(a,b){return b.y-a.y||a.x-b.x});
 var rows=[],i,it,r;
 items.forEach(function(t){r=rows[rows.length-1];if(r&&Math.abs(r.y-t.y)<=Math.max(3,t.h*0.7))r.it.push(t);else rows.push({y:t.y,it:[t]})});
 var segs=[];
 rows.forEach(function(r){
  r.it.sort(function(a,b){return a.x-b.x});
  var cur=null,prevEnd=0;
  r.it.forEach(function(t){
   var gap=cur?t.x-prevEnd:0;
   if(!cur||gap>Math.max(14,t.h*1.6)){cur={x:t.x,y:r.y,h:t.h,s:'',items:[]};segs.push(cur)}
   else if(gap>t.h*0.12&&!/\s$/.test(cur.s)&&!/^\s/.test(t.s))cur.s+=' ';
   cur.s+=t.s;cur.items.push(t);prevEnd=t.x+t.w});
 });
 segs.forEach(function(s){s.s=s.s.replace(/\s+/g,' ').trim()});
 return segs.filter(function(s){return s.s&&s.y>H*0.06&&s.y<H*0.95})}

function inRect(t,rs){
 var cx=t.x+t.w/2,cy=t.y+t.h*0.3,i;
 for(i=0;i<rs.length;i++){var r=rs[i];if(cx>=r[0]-1&&cx<=r[2]+1&&cy>=r[1]-1&&cy<=r[3]+1)return true}
 return false}

function build(pages){
 var out=[],cur=null,last=0,reOpt=/^[\(\[]?([A-Ea-e])\s*[\)\]\.]\s*(.*)$/,reNum=/^(?:Q(?:uestion)?\s*)?(\d{1,3})(?:\s*[\.\)\-:]\s*(.*))?$/i,qx=null;
 function flush(){
  if(!cur)return;
  out.push(cur.n+'. '+cur.stem.join(' '));
  cur.opts.forEach(function(o,i){out.push(LET.charAt(i)+'. '+o.t.join(' ')+(o.hl?MARK:''))});
  if(cur.tail.length)out.push(cur.tail.join(' '));
  cur=null}
 pages.forEach(function(pg){
  var lastEntry=null,lastY=null;
  pg.segs.forEach(function(s){
   var m=reNum.exec(s.s),hl=s.items.some(function(t){return inRect(t,pg.rects)});
   if(m&&(m[1]-0===last+1||(!cur&&last===0&&m[1]-0===1)||(m[2]!=null&&qx!=null&&Math.abs(s.x-qx)<12&&!(cur&&cur.opts.length<2&&m[1]-0!==last+1)))){
    flush();last=m[1]-0;if(qx==null||m[2]!=null)qx=m[2]!=null?s.x:qx;
    cur={n:last,stem:m[2]?[m[2]]:[],opts:[],tail:[],x:s.x};lastEntry=cur;lastY=s.y;return}
   if(!cur)return;
   var om=reOpt.exec(s.s);
   if(om&&om[1].toUpperCase()===LET.charAt(cur.opts.length)&&om[2]!==undefined){
    var o={t:[om[2]],x:s.x,y:s.y,hl:hl};cur.opts.push(o);lastEntry=o;lastY=s.y;return}
   /* continuation: nearest option on the left (two-column layouts), else the question text */
   var tgt=null,bd=1e9;
   if(cur.opts.length){var bg=1e9;cur.opts.forEach(function(o){var d=s.x-o.x,ly=o.ly==null?o.y:o.ly,g=ly-s.y;
     if(d>=-6&&g>=s.h*0.5&&g<=s.h*2.2&&(d<bd||(d===bd&&g<bg))){bd=d;bg=g;tgt=o}})}
   else if(lastEntry===cur){if(lastY!=null&&lastY-s.y>s.h*3)return;tgt={t:cur.stem,x:cur.x,y:s.y,stemRef:1}}
   else if(lastEntry&&lastY!=null&&lastY-s.y<=s.h*3)tgt={t:cur.stem,stemRef:1};
   if(!tgt){/* Answer line or key text after the options */
    if(/^(answer|correct|ans|الإجابة|الاجابة)/i.test(s.s)&&cur.opts.length)cur.tail.push(s.s);
    return}
   tgt.t.push(s.s);tgt.ly=s.y;if(hl&&tgt.hl!==undefined)tgt.hl=true;
   if(tgt.stemRef){lastEntry=cur;lastY=s.y}else{lastEntry=tgt;lastY=s.y}
  });
 });
 flush();return out.join('\n')}

function extract(buf,onProgress){
 return loadLib().then(function(pdfjs){
  return pdfjs.getDocument({data:new Uint8Array(buf),isEvalSupported:false,disableFontFace:true,useSystemFonts:false}).promise.then(function(doc){
   var n=doc.numPages,pages=[],anyAnn=false,k=1;
   function one(){
    if(k>n)return;
    var p=k++;
    return doc.getPage(p).then(function(page){
     var vp=page.getViewport({scale:1}),H=vp.height,W=vp.width;
     return Promise.all([page.getTextContent(),page.getAnnotations()]).then(function(r){
      var rs=[];
      (r[1]||[]).forEach(function(a){if(a.subtype==='Highlight'||(a.subtype==='Square'&&a.interiorColor))rs=rs.concat(quadRects(a))});
      if(rs.length)anyAnn=true;
      pages[p-1]={segs:pageSegments(r[0],H),rects:rs,page:page,W:W,H:H};
      if(onProgress)onProgress(p,n)}).then(one)})}
   return one().then(function(){
    if(anyAnn)return;
    var j=0;
    function two(){if(j>=pages.length)return;var pg=pages[j++];return contentRects(pdfjs,pg.page,pg.W,pg.H).then(function(rr){pg.rects=rr}).then(two)}
    return two()}).then(function(){
     var txt=build(pages);try{doc.destroy()}catch(e){}return txt})})})}
window.AtlPdf={extract:extract,MARK:MARK};
})();
