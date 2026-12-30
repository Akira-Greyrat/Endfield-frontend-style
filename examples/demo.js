'use strict';
const profiles=[
 ['电源监测','剩余电量 · 充电功率','bolt','76','%','充电中','42','W',76],
 ['处理器','实时负载 · 核心温度','cpu','32','%','CPU 占用','48','°C',32],
 ['网络速率','下行速度 · 延迟','signal','18.6','MB/s','下载速度','26','ms',62],
 ['专注计时','已用时间 · 本轮进度','clock','18:00','','专注中','25','min',72]
];
let current=prefs.applied,detail=prefs.detail,ring=prefs.ring;
$('#view').innerHTML=`
<div class="workspace"><div>
 <div class="stage ef-scene"><canvas id="map" width="820" height="400" aria-label="模拟山地地形"></canvas>
 <img class="ef-landscape" id="landscape" alt="">
 <div class="overlay"><b>HUD PREVIEW</b><span>SECTOR 07</span></div>
 <div class="ef-hud"><span class="plate"></span><div class="hud-data"></div><span class="ring"></span></div></div>
 <div class="config"><div class="card-head"><h2 id="profile"></h2><span class="ef-label">DISPLAY</span></div>
 <label class="ef-row">预览背景<select class="ef-input" id="scene" style="max-width:62%"><option value="relay">雪岭中继站</option><option value="turbine">环形涡轮舱</option><option value="terrain">测绘线框</option></select></label>
 <label class="ef-row ef-choice">显示辅助读数<input type="checkbox" role="switch" id="more"></label>
 <label class="ef-row ef-choice">显示环形指示器<input type="checkbox" role="switch" id="gauge"></label>
 </div>
 <div class="action"><span class="fine" id="status" role="status"></span><div class="ef-group"><button class="ef-btn" id="restore">还原</button><button class="ef-btn primary apply" id="apply">应用方案 ${icon('next')}</button></div></div>
</div>
<aside>
 <div class="card-head"><h2>方案库</h2><span class="ef-label" id="count"></span></div>
 <label class="search">${icon('search')}<input type="search" id="query" aria-label="搜索方案" placeholder="搜索方案"></label>
 <div id="profiles">${profiles.map(([name,meta,id],i)=>`<button class="profile" data-index="${i}"><span class="no">0${i+1}</span><span><b>${name}</b><small>${meta}</small></span>${icon(id)}</button>`).join('')}</div>
 <p id="empty" class="hint" hidden>没有匹配的方案。请尝试其他关键词。</p>
 <div class="hint">选择方案即可预览。应用后只保存在本浏览器，不会修改系统桌面。</div>
 <div class="ef-group"><button class="ef-btn solid" id="intro">${icon('play')}启动预览</button>
 <a class="ef-btn" href="motion-lab.html#hud">HUD 动效</a></div>
</aside></div>
<dialog class="transient" aria-label="启动演示" id="splash">
 <canvas width="820" height="400" aria-label="标尺锁定并揭开测绘地形"></canvas>
 <button class="ef-btn" id="skip" autofocus>跳过 · Esc</button>
</dialog>`;
const splash=$('#splash'),introCanvas=$('#splash canvas');
let stopIntro;
function closeIntro(){
  cues.stop("dial");
  stopIntro?.();
  if(splash.open)splash.close();
}
$('#intro').onclick=()=>{
  if(M.reduced(body)){toast('静态模式已跳过启动演示');return}
  const key=accent();
  splash.showModal();cue("dial");
  stopIntro=M.play(introCanvas,M.tracks.boot[1],p=>EFScenes.draw(introCanvas,'boot',p,key),closeIntro);
};
$('#skip').onclick=closeIntro;
splash.oncancel=()=>{stopIntro?.();cues.stop("dial")};
function preview(i,animate=true){
  const dir=i<current?-1:1;current=i;
  const [name,,id,v,u,caption,alt,unit,level]=profiles[i];
  $('#profile').textContent=name;
  $('#more').checked=detail;$('#gauge').checked=ring;
  $$('.profile').forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  const paint=()=>{
    $('.plate').innerHTML=icon(id);
    $('.hud-data').innerHTML=`<span>${v} <small>${u}</small></span><small class="optional">${caption}</small>${detail?`<span class="end">${alt} <small>${unit}</small></span>`:''}`;
    $('.ring').hidden=!ring;$('.ring').style.setProperty('--level',level+'%');$('.ring').innerHTML=icon(id);
  };
  const data=$('.hud-data');
  if(animate&&prefs.motion==='full')M.roll(data,paint,dir);
  else M.play(data,0,()=>{data.style.translate='';paint()});
  const dirty=i!==prefs.applied||prefs.detail!==detail||prefs.ring!==ring;
  $('#status').textContent=(dirty?'预览中 · ':'已应用 · ')+name;
  $('#restore').disabled=$('#apply').disabled=!dirty;
}
$$('.profile').forEach((button,i)=>button.onclick=()=>{if(i!==current)preview(i)});
$('#more').onchange=e=>{detail=e.target.checked;preview(current,false)};
$('#gauge').onchange=e=>{ring=e.target.checked;preview(current,false)};
$('#restore').onclick=()=>{detail=prefs.detail;ring=prefs.ring;preview(prefs.applied)};
$('#apply').onclick=()=>{
  cue('confirm');Object.assign(prefs,{applied:current,detail,ring});save();preview(current,false);
  toast(persistent?'✓  已保存并应用方案':'已应用，当前环境无法持久保存');
};
function filter(){
  const q=$('#query').value.trim().toLowerCase();
  let count=0;
  $$('.profile').forEach(b=>{
    b.hidden=!b.textContent.toLowerCase().includes(q);
    if(!b.hidden)count++;
  });
  $('#count').textContent=String(count).padStart(2,'0')+' / 04';
  $('#empty').hidden=!!count;
}
$('#query').oninput=filter;
function scene(){
  const img=$('#landscape');
  $('#scene').value=prefs.scene;
  if(prefs.scene==='terrain'){img.hidden=true;return}
  img.onerror=()=>{img.hidden=true;toast('背景不可用，已显示测绘线框')};
  img.src='../assets/background/'+prefs.scene+'.png';img.hidden=false;
}
$('#scene').onchange=e=>{prefs.scene=e.target.value;save();scene()};
scene();
function refresh(){EFScenes.terrain($('#map'),accent());preview(current,false)}
document.addEventListener('ef-change',refresh);filter();refresh();
