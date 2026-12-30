'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const M=EFMotion,body=document.body;
const icons={
  depot:'M3 9 12 3l9 6v12H3zM7 21V11h10v10M7 16h10',
  surface:'M3 4h18v16H3zM3 9h18M9 9v11',
  download:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
  sort:'M3 5h13M3 11h9M3 17h6M18 8v13m-4-4 4 4 4-4',
  box:'M3 7l9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4m-9 4v10M8 5l9 4',
  filter:'M3 4h18l-7 9v6l-4 2v-8z',
  image:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 9a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
  mark:'M3 21L12 3l9 18H3zM9 21l3-6 3 6',
  loud:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 9l6 6m-6 0 6-6',
  home:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  play:'M5 3l15 9-15 9z',pause:'M7 4v16M17 4v16',
  prefs:'M3 6h5m4 0h9M8 4h4v4H8zM3 17h10m4 0h4m-8-2h4v4h-4z',
  moon:'M18 16A9 9 0 0 1 8 4a9 9 0 1 0 12 12z',
  sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
  ok:'M4 12l5 5L20 6',close:'M5 5l14 14M5 19 19 5',
  search:'M16 10a6 6 0 1 1-12 0 6 6 0 1 1 12 0M15 15l6 6',
  bolt:'M14 2L5 14h6l-1 8 9-13h-6z',
  cpu:'M5 5h14v14H5zM9 9h6v6H9zM9 2v3m6-3v3M9 19v3m6-3v3M2 9h3m-3 6h3m14-6h3m-3 6h3',
  signal:'M3 19v-3m6 3v-7m6 7V8m6 11V4',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l4 2',
  replay:'M4 11a8 8 0 1 1 2 7M4 5v6h6',next:'M5 12h14M13 6l6 6-6 6'
};
function icon(id){return '<svg class="ef-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[id]+'"/></svg>'}
const pages=[['demo','桌面方案','Workspace','home'],['variants-lab','组件样式','Components','layers'],['motion-lab','动效实验室','Motion lab','play'],['media-lab','素材库','Assets','image'],['brand-lab','标志工坊','Identity','mark'],['focus','专注计时','Focus','clock'],['surfaces','场景对照','Surfaces','surface'],['depot','物资仓库','Depot','depot']];
const page=pages.findIndex(p=>p[0]===body.dataset.page);
const prefs={theme:'light',tone:'signal',motion:'full',sound:false,volume:28,scene:'relay',click:true,trail:false,cursor:false,applied:0,detail:true,ring:true};
let persistent=true;
try{
  const saved=JSON.parse(localStorage.getItem('ef-demo-v1')||'{}');
  for(const k of Object.keys(prefs)){
    const v=k==='tone'&&saved[k]==='rhine'?'orange':saved[k];
    if(typeof prefs[k]==='boolean'?typeof v==='boolean':
      k==='volume'?Number.isInteger(v)&&v>=0&&v<=100:
      k==='scene'?['relay','turbine','terrain'].includes(v):
      k==='applied'?Number.isInteger(v)&&v>=0&&v<4:
      ({theme:['light','dark'],tone:['signal','gold','orange'],motion:['full','light','off']})[k].includes(v)) prefs[k]=v;
  }
}catch{persistent=false}
function save(){
  try{localStorage.setItem('ef-demo-v1',JSON.stringify(prefs))}
  catch{persistent=false}
}
const cues=EFAudio.create({enabled:prefs.sound,volume:prefs.volume/100});
function cue(key){return cues.play(key)}
function soundState(){
  cues.setEnabled(prefs.sound);cues.setVolume(prefs.volume/100);
  const b=$('#sound');
  b.innerHTML=icon(prefs.sound?'loud':'mute');
  b.setAttribute('aria-pressed',String(prefs.sound));
  b.title=prefs.sound?'关闭界面音效':'开启界面音效';
}
body.innerHTML=`
<aside class="rail">
 <div class="wordmark"><svg viewBox="0 0 40 34" aria-hidden="true"><path fill="currentColor" d="M0 31 15 3h9L9 31zm13 0L28 3h12l-4 7h-4L21 31zm12 0 6-11 7 11z"/></svg>FIELDKIT</div>
 <div class="edition">UI SYSTEM &nbsp; / &nbsp; 1.3.1</div>
 <nav aria-label="示例导航">${pages.map(([file,label,en,id],i)=>`<a href="${file}.html" ${page===i?'aria-current="page"':''}>${icon(id)}<span><small>0${i+1} / ${en.toUpperCase()}</small>${label}</span></a>`).join('')}</nav>
 <div class="rail-art" aria-hidden="true"><svg viewBox="0 0 220 212" stroke="#ddd" fill="none">${Array.from({length:22},(_,i)=>`<path transform="translate(${i*6} ${i*5})" d="M-200 205 Q-130 152 -62 156 T44 98 Q49 43 136 62 T250 13"/>`).join('')}</svg></div>
 <button id="prefs" aria-label="外观设置">${icon('prefs')}<span>外观设置</span></button>
 <div class="stamp">ENDFIELD &nbsp; // &nbsp; UI<i></i></div>
</aside>
<main class="frame">
 <div class="top"><span class="ef-label"><i class="ef-hatch"></i>FIELDKIT &nbsp;/&nbsp; ${pages[page][2]}</span>
 <div class="ef-group"><button type="button" class="tool" id="sound" aria-label="界面音效"></button><button type="button" class="tool" id="theme" aria-label="切换明暗"></button><button class="tool" id="options" aria-label="主题与动效设置">${icon('prefs')}</button></div></div>
 <div class="page-head"><div><div class="ef-label">// ${pages[page][2]}</div><h1 class="ef-title">${pages[page][1]}</h1></div><span class="index">0${page+1} / 08</span></div>
 <div id="view" data-ef-enter></div>
 <footer class="foot"><div class="settings-line"><i class="color-chip"></i><span class="fine" id="settingState"></span></div><a class="ef-code" style="color:inherit" href="field-stock/index.html">远境物资台 ↗</a></footer>
</main>
<dialog class="ef-dialog ef-trim" id="settings" aria-labelledby="settingsTitle">
 <form method="dialog"><div class="between"><h2 id="settingsTitle">外观与动效</h2><button class="tool" value="cancel" type="button" id="closePrefs" aria-label="关闭">${icon('close')}</button></div>
 <label class="ef-row">配色<select class="ef-input" name="tone"><option value="signal">终末地 · 信号黄</option><option value="gold">工业金</option><option value="orange">暖橙</option></select></label>
 <label class="ef-row">明暗<select class="ef-input" name="theme"><option value="light">浅色</option><option value="dark">深色</option></select></label>
 <label class="ef-row">动态效果<select class="ef-input" name="motion"><option value="full">完整</option><option value="light">轻量</option><option value="off">关闭</option></select></label>
 <label class="ef-row ef-choice">点击准星<input type="checkbox" role="switch" name="click"></label>
 <label class="ef-row ef-choice">鼠标拖尾<input type="checkbox" role="switch" name="trail"></label>
 <label class="ef-row ef-choice">信号黄指针<input type="checkbox" role="switch" name="cursor"></label>
 <label class="ef-row ef-choice">界面音效<input type="checkbox" role="switch" name="sound"></label>
 <label class="ef-row">音量<input name="volume" type="range" min="0" max="100" style="width:48%"></label>
 <p class="hint">轻量模式保留控件反馈，关闭指针特效。系统减少动态效果设置优先。</p>
 <div class="ef-group"><button type="button" id="cancel" class="ef-btn">取消</button><button class="ef-btn primary" value="save">保存设置</button></div></form>
</dialog>
<div class="note" role="status"></div>`;
let timeout,disposeEffects;
function toast(s){
  clearTimeout(timeout);$('.note').textContent=s;
  M.reveal($('.note'));timeout=setTimeout(()=>$('.note').textContent='',2200);
}
function accent(){return getComputedStyle(body).getPropertyValue('--key').trim()||'#fffa00'}
function update(){
  soundState();
  Object.assign(body.dataset,{theme:prefs.theme,tone:prefs.tone,motion:prefs.motion});
  body.dataset.cursor=prefs.cursor?'signal':'system';
  $('#theme').innerHTML=icon(prefs.theme==='light'?'moon':'sun');
  $('#theme').title=prefs.theme==='light'?'切到深色':'切到浅色';
  $('#settingState').textContent=({signal:'信号黄',gold:'工业金',orange:'暖橙'})[prefs.tone]+'  /  '+
    (prefs.theme==='dark'?'深色':'浅色')+'  /  '+(M.reduced(body)?'静态':prefs.motion==='light'?'轻量动效':'完整动效');
  disposeEffects?.();
  if(!M.reduced(body)&&prefs.motion==='full')disposeEffects=EFEffects.mount(body,prefs);
  document.dispatchEvent(new Event('ef-change'));
}
const dialog=$('#settings'),form=dialog.querySelector('form');
$('#prefs').onclick=$('#options').onclick=()=>{
  for(const el of form.elements)if(el.name)el[el.type==='checkbox'?'checked':'value']=prefs[el.name];
  dialog.showModal();M.reveal(dialog);
};
$('#cancel').onclick=$('#closePrefs').onclick=()=>dialog.close();
form.onsubmit=e=>{
  e.preventDefault();
  for(const el of form.elements)if(el.name)prefs[el.name]=el.type==='checkbox'?el.checked:el.type==='range'?+el.value:el.value;
  dialog.close();save();update();cue("confirm");toast(persistent?'已保存外观设置':'已应用到当前页');
};
$('#sound').onclick=()=>{
  prefs.sound=!prefs.sound;
  if(prefs.sound&&!prefs.volume)prefs.volume=28;
  save();soundState();cue('toggle');
  toast(prefs.sound?'已开启界面音效':'界面音效已关闭');
  document.dispatchEvent(new Event('ef-audio'));
};
body.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if(!button||button.disabled||button.closest('dialog')||button.matches('#sound,#runFocus,#replay,#apply,#intro,#testHold,[data-audition],[type=submit],#stopAudio'))return;
  cue(button.matches('.profile,#theme')?'toggle':'tap');
},true);
body.addEventListener('change',e=>{
  if(!e.target.closest('dialog')&&e.target.matches('input[type=checkbox],input[type=radio],select'))cue('toggle');
});
let transition;
$('#theme').onclick=()=>{
  const apply=()=>{prefs.theme=prefs.theme==='dark'?'light':'dark';save();update()};
  if(!document.startViewTransition||M.reduced(body)||prefs.motion!=='full'){apply();return}
  transition?.skipTransition();
  transition=document.startViewTransition(apply);
  transition.ready.catch(()=>{});
};
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',update);
update();
