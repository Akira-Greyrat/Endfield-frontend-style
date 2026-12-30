/* Optional. Independent of the canvas engine. */
(() => {
  function segments(root,onPick){
    const abort=new AbortController();
    const buttons=Array.from(root.querySelectorAll('button'));
    function measure(){
      const b=buttons.find(el=>el.getAttribute('aria-pressed')==='true');
      if(!b||!b.offsetWidth){delete root.dataset.ready;return}
      for(const [k,n] of Object.entries({x:b.offsetLeft,y:b.offsetTop,w:b.offsetWidth,h:b.offsetHeight}))
        root.style.setProperty('--'+k,n+'px');
      if(!root.hasAttribute('data-ready')){
        void root.offsetWidth;
        root.dataset.ready='';
      }
    }
    buttons.forEach(b=>b.addEventListener('click',()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      buttons.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
      measure();onPick(b);
    },{signal:abort.signal}));
    const observer=window.ResizeObserver?new ResizeObserver(measure):null;
    [root,...buttons].forEach(el=>observer?.observe(el));
    window.addEventListener('resize',measure,{signal:abort.signal});
    measure();
    return ()=>{abort.abort();observer?.disconnect();delete root.dataset.ready};
  }
  function grid(root){
    function move(e){
      const list=Array.from(root.querySelectorAll('button:enabled:not([hidden])'));
      const at=list.indexOf(e.target);
      if(at<0||e.ctrlKey||e.metaKey||e.altKey)return;
      const cols=list.findIndex(b=>b.offsetTop>list[0].offsetTop);
      const step=cols>0?cols:list.length;
      const map={ArrowLeft:at-1,ArrowRight:at+1,ArrowUp:at-step,ArrowDown:at+step,Home:0,End:list.length-1};
      if(!Object.hasOwn(map,e.key))return;
      e.preventDefault();list[map[e.key]]?.focus();
    }
    root.addEventListener('keydown',move);
    return ()=>root.removeEventListener('keydown',move);
  }
  window.EFUI={segments,grid};
})();
