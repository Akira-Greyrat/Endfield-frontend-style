'use strict';
$('#view').innerHTML=`
<div class="workspace">
 <div>
  <div class="logo-canvas ef-texture" data-pattern="survey"><div id="lockup"></div></div>
  <div class="action"><p class="fine">导出透明背景，不含预览网格。</p><div class="ef-group">
    <button id="getSVG" class="ef-btn solid">导出 SVG</button>
    <button id="getPNG" class="ef-btn primary">导出 2× PNG</button></div></div>
 </div>
 <div class="ef-panel">
  <div class="card-head"><h2>标题设置</h2><span class="ef-label">TITLE</span></div>
  <label class="brand-field">项目名称<input id="titleText" class="ef-input" value="远境测绘" maxlength="24"></label>
  <label class="brand-field">英文副标<input id="subText" class="ef-input" value="SURVEY DIVISION" maxlength="36"></label>
  <label class="ef-choice ef-row">深底白字<input type="checkbox" role="switch" id="lightInk"></label>
  <p class="hint">标记颜色跟随主题。SVG 保留可编辑文字，跨设备保持字形可导出 PNG。</p>
 </div>
</div>`;
function renderLogo(){
  const light=$('#lightInk').checked;
  $('.logo-canvas').style.backgroundColor=light?'#191b1f':'#f4f4f2';
  $('#lockup').replaceChildren(EFBrand.build({name:$('#titleText').value,caption:$('#subText').value,light,accent:accent()}));
}
$('#lightInk').checked=prefs.theme==='dark';
$$('#view input').forEach(el=>el.oninput=renderLogo);
document.addEventListener('ef-change',renderLogo);renderLogo();
async function downloadLogo(ext){
  const svg=$('#lockup svg');
  try{
    const file=ext==='png'?await EFBrand.png(svg):EFBrand.asBlob(svg);
    const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='field-title.'+ext;
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  }catch{toast('导出失败，请尝试 SVG 格式')}
}
$('#getSVG').onclick=()=>downloadLogo('svg');
$('#getPNG').onclick=()=>downloadLogo('png');
