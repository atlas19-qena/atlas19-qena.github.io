/* Minimal activity tracking: one visit ping per page load, and answer counts batched about every 45 s. No question text, no IP, no user agent. */
(function(){
var P=null,R=null,pend=0,mode=null,subj=null,tm=null,sent=false;
function dev(){return window.innerWidth<768?'phone':'desktop'}
function send(visit,n,m,s){var pr=P&&P();if(!pr||!pr.dh||pr.name==null)return;try{R('atlas_track',{p_name:pr.name,p_pin:pr.dh,p_device:dev(),p_visit:!!visit,p_solved:n||0,p_mode:m||null,p_subject:s||null}).catch(function(){})}catch(e){}}
function flush(){tm=null;if(pend>0){var n=pend;pend=0;send(false,n,mode,subj)}}
window.AtlTrack={init:function(getProf,rpc){P=getProf;R=rpc;setTimeout(function(){if(!sent){var pr=P();if(pr&&pr.dh){sent=true;send(true,0)}}},4000)},
 ans:function(title,rnd){pend++;mode=rnd?'random':'subject';subj=rnd?null:title;if(!tm)tm=setTimeout(flush,45000)}};
document.addEventListener('visibilitychange',function(){if(document.visibilityState==='hidden')flush()});
})();
