'use strict';
const ids=Object.keys(M.tracks);
let kind=ids.includes(location.hash.slice(1))?location.hash.slice(1):'boot';
let stop,position=0,running=false;
$('#view').innerHTML=`
<div class="workspace lab"><div>
 <div class="stage"><canvas width="820" height="400" id="screen" aria-label="动效预览"></canvas></div>
 <div class="timeline">
  <div class="between"><h2 id="sceneName"></h2><output for="seek" class="ef-code" id="elapsed"></output></div>
  <input type="range" step="1" min="0" id="seek" aria-label="时间轴（毫秒）">
  <div class="toolbar">
   <div class="ef-group"><button class="ef-btn primary" id="toggle"></button><button class="ef-btn" id="replay">${icon('replay')}重播</button></div>
   <select class="ef-input" id="speed" aria-label="播放速度"><option value=".25">0.25 ×</option><option value=".5">0.5 ×</option><option value="1" selected>1.0 ×</option><option value="2">2.0 ×</option></select>
  </div>
  <p id="desc" class="fine"></p>
 </div>
 <div class="action"><button class="ef-btn hold solid" id="testHold"><i></i>按住 1 秒</button><span class="fine">松开回退，键盘可直接确认</span></div>
</div><div><div class="between card-head"><h2>动效目录</h2><span class="ef-label">${ids.length} TRACKS</span></div>
<div class="sequence">${ids.map((key,i)=>`<button data-kind="${key}"><small>${String(i+1).padStart(2,'0')}</small>${M.tracks[key][0]}<small>${M.tracks[key][1]} ms</small></button>`).join('')}</div>
</div></div>`;
const stage=$('#screen'),seek=$('#seek'),toggle=$('#toggle'),speed=$('#speed');
let key=accent();
function paint(p){
  position=p;
  const ms=Math.round(p*M.tracks[kind][1]);
  seek.value=ms;
  $('#elapsed').textContent=ms+' / '+M.tracks[kind][1]+' ms';
  EFScenes.draw(stage,kind,p,key);
}
function state(playing){
  running=playing;
  toggle.innerHTML=playing?icon('pause')+'暂停':icon('play')+'播放';
}
function pause(){stop?.();state(false)}
function start(from){
  pause();if(M.reduced(body))return;
  state(true);
  stop=M.play(stage,M.tracks[kind][1]/Number(speed.value),paint,()=>state(false),from);
}
function select(id,autoplay=true){
  pause();kind=id;key=accent();
  const [title,duration,caption]=M.tracks[id];
  const reduced=M.reduced(body);
  $('#sceneName').textContent=title;
  seek.max=duration;
  $('#desc').textContent=caption+(reduced?'。静态模式下可拖动时间轴逐帧查看。':'');
  $$('.sequence button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.kind===id)));
  toggle.disabled=$('#replay').disabled=speed.disabled=reduced;
  paint(['click','trail','deploy','resume'].includes(id) ? .46 : 1);
  if(autoplay&&!reduced)start(0);
}
toggle.onclick=()=>running?pause():start(position>=1?0:position);
$('#replay').onclick=()=>{cue(kind==='resume'?'scan':'tap');start(0)};
speed.onchange=()=>{if(running)start(position)};
seek.oninput=()=>{pause();paint(Number(seek.value)/Number(seek.max))};
$$('.sequence button').forEach(b=>b.onclick=()=>select(b.dataset.kind));
const holdBtn=$('#testHold');
holdBtn.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)cue('hold')});
for(const type of ['pointercancel','lostpointercapture','pointerup'])holdBtn.addEventListener(type,()=>cues.stop('hold'));
M.hold(holdBtn,p=>{if(!p)cues.stop('hold');holdBtn.style.setProperty('--p',p*100+'%')},()=>{
  cue('confirm');select('complete');toast('已确认演示操作');
  setTimeout(()=>holdBtn.style.setProperty('--p','0%'),450);
});
document.addEventListener('ef-change',()=>select(kind,false));
select(kind);
