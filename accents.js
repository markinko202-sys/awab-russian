/* Draws the stress mark as a real overlay above the vowel, so it sits exactly on the letter in any font. */
(function(){
 var st=document.createElement('style');
 st.textContent='.st{position:relative;display:inline}.st::after{content:"\\00B4";position:absolute;left:0;right:0;text-align:center;top:.04em;line-height:1;font-size:1em;pointer-events:none}.st.up::after{top:-.12em}';
 document.head.appendChild(st);
 var RX=/([А-Яа-яЁё])́/g;
 function fix(root){
  if(!root||root.nodeType===8)return;
  var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|OPTION|TEXTAREA|TITLE)$/.test(p.nodeName))return NodeFilter.FILTER_REJECT;
   return n.nodeValue.indexOf('́')>-1?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}});
  var list=[],n;while((n=w.nextNode()))list.push(n);
  list.forEach(function(t){
   var s=t.nodeValue,f=document.createDocumentFragment(),last=0,m;RX.lastIndex=0;
   while((m=RX.exec(s))){f.appendChild(document.createTextNode(s.slice(last,m.index)));
    var sp=document.createElement('span');sp.className='st'+(m[1]===m[1].toUpperCase()&&m[1]!==m[1].toLowerCase()?' up':'');sp.textContent=m[1];f.appendChild(sp);last=m.index+m[0].length}
   f.appendChild(document.createTextNode(s.slice(last).replace(/́/g,'')));
   t.parentNode.replaceChild(f,t)});
 }
 function start(){fix(document.body);
  new MutationObserver(function(ms){ms.forEach(function(m){m.addedNodes.forEach(function(a){if(a.nodeType===1)fix(a);else if(a.nodeType===3&&a.parentNode)fix(a.parentNode)})})}).observe(document.body,{childList:true,subtree:true})}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
