'use strict';
(() => {
  const $=q=>document.querySelector(q);
  const points=[
    [120,440,'谷口营地','核对出发记录，检查备用电池。'],
    [255,215,'西坡观测塔','读取风向计，检查天线固定螺栓。'],
    [467,127,'北岭中继站','记录中继链路延迟和供电电压。'],
    [654,274,'东侧引水渠','清理拦网，记录水位。'],
    [555,460,'风机平台','记录转速，查看轴承监测日志。'],
    [355,385,'河谷测站','回收采样盒，核对设备编号。']
  ].map(([x,y,name,desc],id)=>({x,y,name,desc,code:String(id+1).padStart(2,'0'),
      alt:Math.round(EFContours.height(x,y))}));
  const initial=[0,1,2,3], dialog=$('dialog'), media=matchMedia('(prefers-reduced-motion: reduce)');
  let plan=initial.slice(), mode='plan', current, origin;
  const key='ef-survey-v1';
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)&&new Set(saved).size===saved.length&&
        saved.every(id=>Number.isInteger(id)&&id>=0&&id<points.length)) plan=saved;
  } catch {}
  const paths=EFContours.paths({width:1440,height:1640,step:9,sample:(x,y)=>EFContours.height(x-320,y-520)});
  for(const k of ['major','minor']) $('#'+k).setAttribute('d',paths[k]);
  const pins=points.map((p,id)=>{
    const pin=document.createElement('button');
    pin.type='button';
    pin.textContent=p.code;
    pin.dataset.name=p.name;
    pin.style.left=p.x/8+'%';
    pin.style.top=p.y/6+'%';
    pin.setAttribute('aria-haspopup','dialog');
    pin.onclick=()=>openPoint(id,pin);
    $('#pins').append(pin);
    return pin;
  });
  function animate(el,frames,duration,delay=0) {
    el.getAnimations?.().forEach(anim=>anim.cancel());
    if(!media.matches && !['off','light'].includes(document.body.dataset.motion))
      el.animate?.(frames,{duration,delay,fill:'backwards',easing:'cubic-bezier(.17,.78,.28,1)'});
  }
  function render(enter=false){
    const route=plan.map(id=>points[id]);
    let distance=0, rise=0;
    for(let i=1;i<route.length;i++){
      const a=route[i-1],b=route[i];
      distance+=Math.hypot(b.x-a.x,b.y-a.y);
      rise+=Math.max(0,b.alt-a.alt);
    }
    $('#km').textContent=(distance/100).toFixed(2);
    $('#up').textContent=rise;
    $('#export').disabled=plan.length<2;
    $('#reset').disabled=String(plan)===String(initial);
    const vertices=route.map(p=>p.x+','+p.y).join(' ');
    if ($('#trace').getAttribute('points')!==vertices){
      for (const q of ['#under','#trace']) $(q).setAttribute('points',vertices);
      if(!distance) $('#trace').getAnimations?.().forEach(a=>a.cancel());
      if(distance) animate($('#trace'),[
        {strokeDasharray:distance,strokeDashoffset:distance},{strokeDasharray:distance,strokeDashoffset:0}
      ],360);
    }
    pins.forEach((pin,id)=>{
      const idx=plan.indexOf(id);
      pin.classList.toggle('picked',idx!==-1);
      pin.classList.toggle('first',idx===0);
      pin.setAttribute('aria-label',points[id].code+' '+points[id].name+(idx===-1?'，未加入':'，第 '+(idx+1)+' 站'));
    });
    const list=$('#list');
    list.replaceChildren();
    const ids=mode==='plan'?plan:points.map((_,i)=>i);
    ids.forEach((id,i)=>{
      const p=points[id],li=document.createElement('li'),b=document.createElement('button');
      b.dataset.id=id;
      b.classList.toggle('picked',plan.includes(id));
      b.setAttribute('aria-haspopup','dialog');
      b.innerHTML='<b>'+p.code+'</b>'+p.name+'<small>'+p.alt+' m</small>';
      b.onclick=()=>openPoint(id,b);
      li.append(b);
      list.append(li);
      if(enter) animate(li,[{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'none'}],215,i*32);
    });
    $('#status').textContent=plan.length<2?'从地图或全部站点中选择至少两站。':'选择编号可调整顺序。距离按平面直线计算。';
  }
  function commit(){
    render();
    try {localStorage.setItem(key,JSON.stringify(plan))}
    catch {$('#status').textContent='浏览器未能保存本次修改，请导出路线。'}
  }
  function details(){
    const p=points[current], idx=plan.indexOf(current);
    $('#code').textContent='STATION / '+p.code;
    $('#station').textContent=p.name;
    $('#desc').textContent=p.desc;
    $('#alt').textContent=p.alt+' m';
    $('#xy').textContent=p.x+' / '+p.y;
    $('#order').textContent=idx===-1?'未加入':(idx+1)+' / '+plan.length;
    $('#move').hidden=idx===-1;
    $('#earlier').disabled=idx<=0;
    $('#later').disabled=idx===plan.length-1;
    $('#toggle').textContent=idx===-1?'加入路线':'移出路线';
  }
  function openPoint(id,el){
    current=id;
    origin=el;
    details();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  dialog.addEventListener('close',()=>{
    const target=origin.isConnected?origin:$('#list [data-id="'+current+'"]')||$('.ef-dock [aria-pressed=true]');
    target.focus();
  });
  $('#close').onclick=()=>dialog.close();
  $('#toggle').onclick=()=>{
    if (plan.includes(current)) plan=plan.filter(id=>id!==current);
    else plan.push(current);
    commit();
    dialog.close();
  };
  function move(by){
    const i=plan.indexOf(current),j=i+by;
    if(i<0||j<0||j>=plan.length)return;
    [plan[i],plan[j]]=[plan[j],plan[i]];
    commit();
    details();
    if(document.activeElement===document.body || document.activeElement.matches(':disabled'))
      $(by>0?'#earlier':'#later').focus();
  }
  $('#earlier').onclick=()=>move(-1);
  $('#later').onclick=()=>move(1);
  $('#reset').onclick=()=>{plan=initial.slice();commit();$('.ef-dock [aria-pressed=true]').focus()};
  $('#export').onclick=()=>{
    const rows=plan.map((id,i)=>{
      const p=points[id];
      return [i+1,'S'+p.code,p.name,p.x,p.y,p.alt].join(',');
    });
    const csv='\uFEFF顺序,编号,站点,X,Y,模拟海拔(m)\r\n'+rows.join('\r\n');
    const link=document.createElement('a');
    link.download='north-ridge.csv';
    link.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    link.click();
    setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  };
  EFUI.segments($('.ef-dock'),b=>{mode=b.dataset.list;render(true)});
  for (const id of ['night','lines']) {
    const el=$('#'+id);
    el.onclick=()=>{
      const enabled=el.getAttribute('aria-pressed')!=='true';
      el.setAttribute('aria-pressed',String(enabled));
      if(id==='night') document.body.dataset.theme=enabled?'dark':'light';
      else $('#relief').style.opacity=enabled?'1':'0';
    };
  }
  media.addEventListener('change',()=>{if(media.matches) document.getAnimations().forEach(a=>a.cancel())});
  render(true);
})();
