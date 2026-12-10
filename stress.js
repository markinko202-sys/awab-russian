/* Stress mark exactly over the centre of the vowel.
   Handwriting fonts (Caveat) draw the combining accent after the letter. In such text the accent is removed
   and drawn by CSS at a position measured from the real shape of the letter (canvas), in any browser.
   Master copy: ~/.claude/skills/preply-stress/stress.js. Extra fonts: window.STRESS_FONTS = ['Caveat', 'Neucha']. */
(function(){
  var FONTS=window.STRESS_FONTS||['Caveat'],S=200,W=.075,H=.22,GAP=.005,HALF=.11,cache={};
  var css=document.createElement('style');
  css.textContent='.ax{position:relative;display:inline-block;line-height:1}'
    +'.ax::after{content:"";position:absolute;left:var(--ax,40%);top:var(--ay,.06em);width:'+W+'em;height:'+H+'em;border-radius:1em;background:currentColor;-webkit-text-fill-color:initial;transform:rotate(38deg)}';
  document.head.appendChild(css);
  function family(el){
    var f=getComputedStyle(el).fontFamily.split(',')[0].replace(/["']/g,'').trim();
    return FONTS.indexOf(f)>=0?f:null;
  }
  /* centre of the upper part of the letter and its top edge, in em, inside a box with line-height 1 */
  function measure(ch,fam,weight){
    var key=ch+fam+weight;if(cache[key])return cache[key];
    var c=document.createElement('canvas');c.width=S*2;c.height=S*2;
    var g=c.getContext('2d',{willReadFrequently:true}),x0=S/2,base=Math.round(S*1.4);
    g.font=weight+' '+S+'px "'+fam+'"';g.fillText(ch,x0,base);
    var m=g.measureText(ch),d=g.getImageData(0,0,c.width,c.height).data,top=-1,x,y;
    var asc=m.fontBoundingBoxAscent||S*.96,desc=m.fontBoundingBoxDescent||S*.3,l=1e9,r=-1;
    for(y=0;y<c.height&&top<0;y++)for(x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>100){top=y;break}
    var to=top+Math.round((base-top)*.35);
    for(y=top;y<=to;y++)for(x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>100){if(x<l)l=x;if(x>r)r=x}
    var baseline=(S-asc-desc)/2+asc;
    return cache[key]={cx:((l+r)/2-x0)/S, top:(baseline-(base-top))/S};
  }
  function place(b,fam){
    var weight=getComputedStyle(b).fontWeight,ch=b.textContent;
    var done=function(){
      var p=measure(ch,fam,weight);
      b.style.setProperty('--ax',(p.cx-W/2).toFixed(3)+'em');
      b.style.setProperty('--ay',(p.top-GAP-HALF-H/2).toFixed(3)+'em');
    };
    if(document.fonts&&document.fonts.load)document.fonts.load(weight+' '+S+'px "'+fam+'"',ch).then(done,done);else done();
  }
  function fix(root){
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[],n;
    if(root.nodeType===3)list.push(root);else while(n=w.nextNode())list.push(n);
    list.forEach(function(t){
      var s=t.nodeValue,p=t.parentElement,fam;
      if(!p||s.indexOf('́')<0||/^(SCRIPT|STYLE|TEXTAREA|OPTION)$/.test(p.tagName)||!(fam=family(p)))return;
      var f=document.createDocumentFragment(),re=/([аеиоуыэюяАЕИОУЫЭЮЯ])́|([ёЁ])́/g,m,i=0,made=[];
      while(m=re.exec(s)){
        f.appendChild(document.createTextNode(s.slice(i,m.index)));
        if(m[2])f.appendChild(document.createTextNode(m[2]));   /* ё never needs a mark */
        else{var b=document.createElement('span');b.className='ax';b.textContent=m[1];f.appendChild(b);made.push(b)}
        i=re.lastIndex;
      }
      if(!i)return;
      f.appendChild(document.createTextNode(s.slice(i)));p.replaceChild(f,t);
      made.forEach(function(b){place(b,fam)});
    });
  }
  fix(document.body);
  new MutationObserver(function(ms){ms.forEach(function(m){
    if(m.type==='characterData')fix(m.target);else m.addedNodes.forEach(function(x){if(x.isConnected)fix(x)});
  })}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
