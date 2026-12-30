'use strict';
const samples=[
  ['decoration/signal-banner','横幅底纹'],['decoration/wedge','斜楔页签'],['decoration/locator','四角定位'],['decoration/chapter','章节滑块'],
  ['background/survey-grid','工程网格'],['background/dot-field','点阵'],['background/hatch','斜纹'],['background/contours','等高线'],
  ['decoration/window-strip','窗口色带'],['decoration/bracket','定位角'],['decoration/dialog-edge','弹窗边饰'],['decoration/ruler','刻度尺'],
  ['decoration/reticle','准星'],['decoration/energy-ring','仪表环'],['brand/mark','几何标记'],['brand/badge','应用徽章']
];
const pointers=['arrow','select','move','grab','crosshair','resizeX','resizeY','blocked'];
const fileLink=(file,label)=>`<a class="resource" href="../assets/${file}" download title="下载 ${file}"><img loading="lazy" src="../assets/${file}" alt=""><b>${label}</b><code>${file}</code></a>`;
$('#view').innerHTML=`
<div class="catalog">
 <article>
  <div class="card-head"><h2>场景背景</h2><span class="ef-label">1817 × 866</span></div>
  <div class="landscapes">${fileLink('background/relay.png','雪岭中继站')}${fileLink('background/turbine.png','环形涡轮舱')}</div>
 </article>
 <article>
  <div class="card-head"><h2>界面音效</h2><button class="ef-btn" id="stopAudio">停止</button></div>
  <p class="fine">点播只播放一次。右上角的扬声器单独控制操作反馈。</p>
  <label class="between">音量 <input type="range" min="0" max="100" id="level" style="width:60%"><output id="gain" for="level"></output></label>
  <div>${Object.entries(EFAudio.library).map(([id,x])=>`<div class="sound-item">
   <button data-audition="${id}">${icon('play')}${x.label}</button>
   <a download href="../assets/audio/${x.file}">${x.file} ↓</a>
  </div>`).join('')}</div>
  <p class="fine" id="playing" role="status">选择音效即可试听。</p>
 </article>
</div>
<div class="card-head"><h2>纹理、边饰与标记</h2><span class="ef-label">SVG / 16</span></div>
<p class="hint">点击卡片下载。路径相对于 assets 目录，透明图形以深灰底展示。</p>
<div class="tiles">${samples.map(([file,name])=>fileLink(file+'.svg',name)).join('')}</div>
<div class="card-head"><h2>仓库物资</h2><span class="ef-label">SVG / 08</span></div>
<div class="tiles items">${[["items/cell","储能电芯"],["items/relay","信号中继器"],["items/spool","导线卷"],["items/chip","控制核心"],["items/lens","光学透镜"],["items/tool","维护扳手"],["items/case","密封箱"],["items/module","冷却单元"]].map(([file,name])=>fileLink(file+'.svg',name)).join('')}</div>
<div class="card-head"><h2>指针</h2><span class="ef-label">SVG / 08</span></div>
<div class="tiles pointers">${pointers.map(key=>fileLink('cursors/'+key+'.svg',key)).join('')}</div>
<div class="card-head"><h2>功能图标</h2><a class="ef-btn" download href="../assets/icons.svg">下载图标集</a></div>
<div class="tiles glyphs">${Object.keys(icons).map(id=>`<div>${icon(id)}<code>#${id}</code></div>`).join('')}</div>`;
const gainInput=$('#level');
function showVolume(){gainInput.value=prefs.volume;$('#gain').textContent=prefs.volume+'%'}
showVolume();
document.addEventListener('ef-change',showVolume);
document.addEventListener('ef-audio',showVolume);
gainInput.oninput=()=>{prefs.volume=+gainInput.value;cues.setVolume(prefs.volume/100);showVolume()};
gainInput.onchange=save;
let audition=0;
$$('[data-audition]').forEach(b=>b.onclick=async()=>{
  const id=b.dataset.audition,stamp=++audition;
  const ok=await cues.play(id,{preview:true});
  if(stamp!==audition)return;
  $('#playing').textContent=ok?'已试听 · '+EFAudio.library[id].label:!prefs.volume?'请先调高音量':'未能播放，请确认浏览器支持该格式或下载试听。';
});
$('#stopAudio').onclick=()=>{audition++;cues.stop();$('#playing').textContent='试听已停止'};
