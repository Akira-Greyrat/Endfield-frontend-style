'use strict';
$('#view').innerHTML=`
<div class="catalog">
 <article class="ef-panel">
  <div class="card-head"><h2>强调与状态</h2><span class="ef-label">01 / ACTIONS</span></div>
  <div class="ef-group"><button class="ef-btn primary" id="confirm">提交任务 ${icon('next')}</button><button class="ef-btn solid" id="run">执行测试</button><button class="ef-btn" id="reset">重置</button><button class="ef-btn" disabled>已锁定</button></div>
  <label class="ef-choice"><input id="enabled" type="checkbox" role="switch" checked>开启遥测</label>
  <div class="ef-group"><label class="ef-choice"><input id="all" type="checkbox">全选</label>
  ${['温度','电量','速度'].map((t,i)=>`<label class="ef-choice"><input class="unit" type="checkbox" ${i?'':'checked'}>${t}</label>`).join('')}</div>
 </article>
 <article class="ef-panel">
  <div class="card-head"><h2>表单与校验</h2><span class="ef-label">02 / INPUT</span></div>
  <form id="sampleForm" novalidate>
   <label>方案名称<input id="name" class="ef-input" placeholder="输入 2–16 个字符" aria-describedby="err" required></label>
   <p class="ef-error" role="alert" id="err"></p>
   <div class="action"><div class="ef-group"><label class="ef-choice"><input type="radio" name="scope" checked>当前窗口</label><label class="ef-choice"><input type="radio" name="scope">全部</label></div>
   <button class="ef-btn solid">校验</button></div>
  </form>
 </article>
 <article class="ef-panel">
  <div class="card-head"><h2>候选与切换</h2><span class="ef-label">03 / SELECTION</span></div>
  <div class="ef-list" id="list">${['终末地','终端','终点'].map((t,i)=>`<button aria-pressed="${!i}"><small>${i+1}.</small>${t}</button>`).join('')}</div>
  <div class="between"><span class="fine" id="result">已选 · 终末地</span><button class="ef-btn" id="reveal">${icon('replay')}重播</button></div>
 </article>
 <article class="ef-panel">
  <div class="card-head"><h2>进度与等待</h2><span class="ef-label">04 / PROGRESS</span></div>
  <label class="between" for="amount">采集进度<output for="amount" id="percent">65%</output></label>
  <progress class="ef-meter" aria-label="采集进度" max="100" value="65"></progress>
  <input type="range" min="0" max="100" value="65" step="5" id="amount">
  <div class="between"><span id="jobStatus" class="fine" role="status">等待任务</span><button class="ef-btn" id="wait">开始部署</button></div>
  <div hidden id="busy" class="ef-wait" role="progressbar" aria-label="部署中"></div>
 </article>
</div>
<dialog class="ef-dialog ef-trim" aria-labelledby="prompt" id="question">
 <form method="dialog"><div class="ef-label">// CONFIRM</div><h2 id="prompt">提交模拟任务？</h2><p class="hint">只更新本页进度，不会发送网络请求。</p><div class="ef-group"><button class="ef-btn" value="cancel" autofocus>取消</button><button class="ef-btn primary" value="ok">确认提交</button></div></form>
</dialog>`;
const units=$$('.unit'),all=$('#all');
function sync(){
  const n=units.filter(el=>el.checked).length;
  all.checked=n===units.length;all.indeterminate=n>0&&!all.checked;
  for(const el of [all,...units])el.disabled=!$('#enabled').checked;
}
$('#enabled').onchange=sync;
all.onchange=()=>{units.forEach(el=>el.checked=all.checked);sync()};
units.forEach(el=>el.onchange=sync);sync();
const field=$('#name');
function error(msg){
  field.setAttribute('aria-invalid',String(!!msg));$('#err').textContent=msg;
}
field.oninput=()=>error('');
$('#sampleForm').onsubmit=e=>{
  e.preventDefault();
  const n=Array.from(field.value.trim()).length;
  if(n<2||n>16){cue("error");error('请输入 2–16 个字符，不计首尾空格。');field.focus()}
  else{cue('confirm');error('');toast('名称校验通过')}
};
function choose(b){
  $$('#list button').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
  $('#result').textContent='已选 · '+b.lastChild.textContent;
}
$$('#list button').forEach(b=>b.onclick=()=>choose(b));
$('#reveal').onclick=()=>M.reveal($('#list'),'candidate',prefs.motion==='light');
const amount=$('#amount');
amount.oninput=()=>{$('progress').value=Number(amount.value);$('#percent').textContent=amount.value+'%'};
let timer;
function job(status,busy){
  clearTimeout(timer);$('#busy').hidden=!busy;$('#jobStatus').textContent=status;
  $('#wait').textContent=busy?'取消部署':'开始部署';
}
function run(){
  job('正在部署…',true);
  timer=setTimeout(()=>{cue('confirm');job('部署完成',false);amount.value=100;amount.oninput();toast('任务完成')},2600);
}
$('#run').onclick=run;
$('#wait').onclick=()=>$('#busy').hidden?run():job('已取消',false);
const question=$('#question');
$('#confirm').onclick=()=>{question.returnValue='';question.showModal();M.reveal(question)};
question.onclose=()=>{if(question.returnValue==='ok')run()};
$('#reset').onclick=()=>{
  $('#sampleForm').reset();error('');$('#enabled').checked=true;
  units.forEach((el,i)=>el.checked=!i);sync();choose($('#list button'));
  job('等待任务',false);amount.value=65;amount.oninput();toast('演示状态已重置');
};
