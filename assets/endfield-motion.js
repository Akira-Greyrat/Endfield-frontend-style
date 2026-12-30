/* Deterministic tracks, local playback and cancellable hold. No globals except EFMotion. */
(() => {
  'use strict';
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const reduced = el => media.matches || !!el.closest('[data-motion="off"]');
  const clamp = x => Math.max(0,Math.min(1,x));
  const phase = (t,a,b) => clamp((t-a)/(b-a));
  const out = t => 1-(1-t)**3;
  const smooth = t => t*t*(3-2*t);
  function mechanical(x) {
    if(x<=0 || x>=1) return clamp(x);
    let a=0,b=1;
    for(let i=0;i<16;i++) {
      const t=(a+b)/2,u=1-t;
      if(2.1*t*u*u+.6*t*t*u+t*t*t<x) a=t; else b=t;
    }
    return smooth((a+b)/2);
  }
  const tracks={
    boot:['终端启动',2200,'标尺定位 → 圆环锁定 → 双向揭幕'],
    resume:['唤醒扫描',900,'角标归位 → 扫描线下移 → 淡出'],
    hud:['状态条展开',2520,'图标脉冲 → 展开标题 → 收拢读数'],
    roll:['读数翻滚',820,'上移 60 px → 切换数据 → 从下方进入'],
    candidate:['候选揭示',240,'遮罩从左向右推进，前缘亮条收尾'],
    panel:['面板进入',280,'上移 10 px，透明度同步恢复'],
    confirm:['长按确认',1000,'沿顺时针蓄力，满圈确认'],
    complete:['任务完成',680,'描边合拢 → 勾选 → 显示结果'],
    click:['点击准星',420,'六边形扩散，刻度和碎片衰减'],
    trail:['指针拖尾',960,'轨迹保留 240 ms，末端逐渐消失'],
    deploy:['部署等待',1300,'斜纹轨道中单段扫过，不冒充真实进度'],
    chapter:['章节标题',500,'滑块进入 → 100 ms 后箭头转正 → 200 ms 后文字淡入'],
    brackets:['选中定位',200,'四角各自向两边伸展，锁定当前物资'],
    underline:['输入聚焦',300,'下边线从左向右展开，失焦时用 200 ms 收起'],
    indicator:['分类指示',200,'指示块滑动到下一分类，同时适应目标宽度'],
    modal:['对话框',300,'透明度 200 ms，向上归位 8 px 用 300 ms'],
    fill:['色带填充',600,'从左侧铺开至目标值，数字始终为确定结果']
  };
  const active=new WeakMap();
  function play(el,ms,frame,done=()=>{},from=0) {
    active.get(el)?.();
    let id=0,ended=false;
    const start=performance.now();
    function stop(){
      if(ended)return;
      ended=true;cancelAnimationFrame(id);
      document.removeEventListener('visibilitychange',skip);
      media.removeEventListener('change',skip);
      active.delete(el);
    }
    function finish(){if(ended)return;stop();frame(1);done()}
    function skip(){if(document.hidden||reduced(el))finish()}
    function step(now){
      if(ended)return;
      const p=clamp(from+(now-start)/ms);
      if(p>=1||reduced(el))return finish();
      frame(p);if(!ended)id=requestAnimationFrame(step);
    }
    active.set(el,stop);
    if(document.hidden||reduced(el)||ms<=0) finish();
    else {
      document.addEventListener('visibilitychange',skip);
      media.addEventListener('change',skip);
      step(start);
    }
    return stop;
  }
  function reveal(el,kind='panel',light=false){
    const wipe=kind==='candidate';
    return play(el,wipe?(light?140:240):280,p=>{
      if(wipe) el.style.clipPath=p===1?'':'inset(0 '+(100-100*mechanical(p))+'% 0 0)';
      else {el.style.opacity=p===1?'':out(p);el.style.translate=p===1?'':'0 '+10*(1-out(p))+'px'}
    });
  }
  function roll(el,swap,dir=1){
    let changed=false;
    return play(el,820,p=>{
      const t=p*820;
      if(t>=360&&!changed){changed=true;swap()}
      el.style.translate=p===1?'':'0 '+dir*60*(t<360?-((t/360)**3):(1-out((t-360)/460)))+'px';
    });
  }
  // Enter / Space offer a single action without a timing requirement.
  function hold(button,paint,commit){
    const ctl=new AbortController(),options={signal:ctl.signal};
    let pointer=null,start=0,id=0,progress=0;
    function reset(){
      cancelAnimationFrame(id);pointer=null;
      const prev=progress;progress=0;
      play(button,180,p=>paint(prev*(1-p)**3));
    }
    function tick(now){
      progress=clamp((now-start)/1000);paint(progress);
      if(progress>=1){pointer=null;progress=0;commit()}
      else id=requestAnimationFrame(tick);
    }
    button.addEventListener('pointerdown',e=>{
      if(e.button!==0||pointer!==null||!e.isPrimary)return;
      active.get(button)?.();pointer=e.pointerId;
      button.setPointerCapture(pointer);progress=0;start=performance.now();
      id=requestAnimationFrame(tick);
    },options);
    for(const type of ['pointerup','pointercancel','lostpointercapture','pointermove']){
      button.addEventListener(type,e=>{
        if(e.pointerId!==pointer)return;
        if(type==='pointermove'){
          const r=button.getBoundingClientRect();
          if(e.clientX>=r.left&&e.clientY>=r.top&&e.clientX<=r.right&&e.clientY<=r.bottom)return;
        }
        reset();
      },options);
    }
    button.addEventListener('click',e=>{if(e.detail===0&&pointer===null){active.get(button)?.();paint(1);commit()}},options);
    const abort=()=>{if(pointer!==null)reset()};
    window.addEventListener('blur',abort,options);
    document.addEventListener('visibilitychange',abort,options);
    return ()=>{ctl.abort();cancelAnimationFrame(id);active.get(button)?.();paint(0)};
  }
  // Vector animation in CSS pixels, also usable on a high-DPI canvas.
  function reticle(ctx,x,y,p,color){
    ctx.save();ctx.translate(x,y);ctx.strokeStyle=ctx.fillStyle=color;
    ctx.globalAlpha=(1-p)**1.35;ctx.lineWidth=1.6;
    ctx.rotate(p*.24);
    const r=7+out(p)*32;
    ctx.beginPath();
    for(let i=0;i<6;i++){ctx.lineTo(r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3))}
    ctx.closePath();ctx.stroke();
    for(let i=0;i<6;i++){
      ctx.rotate(Math.PI/3);ctx.fillRect(r-6,-1,10,2);
      ctx.fillRect(r*(1.15+.1*(i%3)),5,3,3);
    }
    ctx.restore();
  }
  window.EFMotion={tracks,reduced,phase,out,smooth,mechanical,play,reveal,roll,hold,reticle};
})();
