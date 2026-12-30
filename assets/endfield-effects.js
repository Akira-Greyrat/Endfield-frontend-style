/* Optional pointer layer. Mount on a theme root or a modal dialog. */
(() => {
  const layers=new WeakMap();
  function mount(root,options={}){
    layers.get(root)?.();
    const {click=true,trail=false}=options, motion=window.EFMotion;
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    if(!ctx)return ()=>{};
    canvas.setAttribute('aria-hidden','true');
    canvas.style.cssText='position:fixed;inset:0;pointer-events:none;width:100vw;height:100vh;z-index:2147483646';
    const abort=new AbortController(),opts={signal:abort.signal,passive:true};
    let id=0,bursts=[],points=[],color;
    function clear(){
      cancelAnimationFrame(id);id=0;bursts=[];points=[];
      canvas.remove();
    }
    function draw(now){
      id=0;
      if(document.hidden||motion.reduced(root)||!root.isConnected)return clear();
      bursts=bursts.filter(b=>now-b.t<420);
      points=points.filter(b=>now-b.t<240);
      if(!bursts.length&&!points.length)return clear();
      ctx.clearRect(0,0,innerWidth,innerHeight);
      for(const b of bursts)motion.reticle(ctx,b.x,b.y,Math.max(0,(now-b.t)/420),color);
      ctx.strokeStyle=color;
      for(let i=1;i<points.length;i++){
        const a=points[i-1],b=points[i];
        ctx.globalAlpha=Math.max(0,1-(now-a.t)/240)*.7;
        ctx.lineWidth=1+2*ctx.globalAlpha;ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();
      }
      ctx.globalAlpha=1;id=requestAnimationFrame(draw);
    }
    function sample(e){
      if(!e.isPrimary||document.hidden||motion.reduced(root)||e.target.closest('[data-ef-fx=off]'))return;
      if(e.target.closest('dialog')&&root!==e.target.closest('dialog'))return;
      if(e.type==='pointerdown'&&e.button!==0)return;
      if(e.type==='pointermove'&&e.pointerType!=='mouse')return;
      if(!canvas.isConnected){
        const d=Math.min(2,devicePixelRatio||1);
        canvas.width=innerWidth*d;canvas.height=innerHeight*d;
        ctx.setTransform(d,0,0,d,0,0);root.append(canvas);
        color=getComputedStyle(root).getPropertyValue('--mark').trim()||'#fffa00';
      }
      const b={x:e.clientX,y:e.clientY,t:performance.now()};
      if(e.type==='pointerdown'){bursts.push(b);if(bursts.length>10)bursts.shift()}
      else {points.push(b);if(points.length>28)points.shift()}
      if(!id)id=requestAnimationFrame(draw);
    }
    if(click)root.addEventListener('pointerdown',sample,opts);
    if(trail)root.addEventListener('pointermove',sample,opts);
    window.addEventListener('resize',clear,opts);
    document.addEventListener('visibilitychange',clear,opts);
    function dispose(){abort.abort();clear();if(layers.get(root)===dispose)layers.delete(root)}
    layers.set(root,dispose);return dispose;
  }
  window.EFEffects={mount};
})();
