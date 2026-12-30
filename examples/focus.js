'use strict';
(() => {
  const root=$('#view');
  root.innerHTML=`
    <div class="workspace">
      <div>
        <section class="ef-scene clock-scene">
          <img class="ef-landscape" src="../assets/background/turbine.png" alt="">
          <div class="ef-scene-content">
            <b id="mode" role="status"></b>
            <div class="digits" role="timer" id="counter"></div>
            <span id="currentTask"></span>
            <progress class="ef-meter" aria-label="本轮已用时间" id="elapsed"></progress>
          </div>
        </section>
        <form id="plan">
          <div class="focus-fields">
            <label>本轮任务<input class="ef-input" maxlength="50" id="task" placeholder="例如 整理素材"></label>
            <label>时长<select class="ef-input" id="duration">
             <option value="300">5 分钟</option><option value="1500" selected>25 分钟</option>
             <option value="3000">50 分钟</option><option value="10">10 秒试用</option>
            </select></label>
          </div>
          <div class="ef-group"><button id="runFocus" type="submit" class="ef-btn primary"></button>
          <button id="resetFocus" type="button" class="ef-btn">重置本轮</button></div>
        </form>
      </div>
      <aside>
        <div class="card-head"><h2>完成记录</h2><span id="rounds" class="ef-code"></span></div>
        <p class="hint" id="storageHint">当前标签页保留计时状态。最近 30 条记录保存在本机浏览器。</p>
        <ol class="history"></ol>
        <button class="ef-btn solid" id="exportLog">导出 JSON</button>
      </aside>
    </div>`;
  const task=$('#task'),duration=$('#duration'),bar=$('#elapsed'),run=$('#runFocus');
  $('.clock-scene img').onerror=e=>{e.currentTarget.hidden=true};
  const storageKey='ef-focus-v1';
  let records=[],state=null,job;
  function fallback(){
    $('#storageHint').textContent='存储不可用，关闭页面前请导出记录。';
  }
  const valid=s=>s&&typeof s.title==='string'&&[10,300,1500,3000].includes(s.seconds);
  try{
    const list=JSON.parse(localStorage.getItem(storageKey));
    if(Array.isArray(list))records=list.filter(s=>valid(s)&&Number.isFinite(s.end)&&Math.abs(s.end)<8.64e15).slice(0,30);
    const pending=JSON.parse(sessionStorage.getItem(storageKey));
    if(valid(pending)&&Number.isFinite(pending.until)&&Number.isFinite(pending.left)&&pending.left>0&&pending.left<=pending.seconds*1000){
      state=pending;task.value=state.title;duration.value=String(state.seconds);
    }
  }catch{fallback()}
  function persist(){
    try{sessionStorage.setItem(storageKey,JSON.stringify(state))}catch{fallback()}
  }
  function history(){
    const list=$('.history');
    list.replaceChildren();
    $('#rounds').textContent=records.length+' / 30';
    $('#exportLog').disabled=!records.length;
    if(!records.length)list.textContent='完成第一轮后，记录会显示在这里。';
    for(const r of records){
      const li=document.createElement('li'),name=document.createElement('b'),meta=document.createElement('small');
      name.textContent=r.title;
      meta.textContent=new Date(r.end).toLocaleString('zh-CN',{hour12:false})+' · '+(r.seconds===10?'10 秒':r.seconds/60+' 分钟');
      li.append(name,meta);list.append(li);
    }
  }
  function render(){
    const running=!!state?.until;
    if(!running)cues.stop('dial');
    task.disabled=duration.disabled=!!state;
    $('#resetFocus').disabled=!state;
    run.textContent=running?'暂停':state?'继续':'开始专注';
    $('#mode').textContent=running?'专注中':state?'已暂停':'准备就绪';
    $('#currentTask').textContent=state?.title||task.value.trim()||'自由专注';
    tick();
  }
  function tick(){
    clearTimeout(job);
    const max=Number(duration.value)*1000;
    const remaining=state?.until?Math.min(max,state.until-Date.now()):state?.left??max;
    if(remaining<=0){
      records.unshift({title:state.title,seconds:state.seconds,end:state.until});
      records.length=Math.min(records.length,30);
      state=null;persist();
      try{localStorage.setItem(storageKey,JSON.stringify(records))}catch{fallback()}
      history();render();$('#mode').textContent='本轮已完成';
      $('#counter').textContent='00:00';bar.value=bar.max;
      M.reveal($('.history li'));cue('confirm');return;
    }
    const sec=Math.ceil(remaining/1000);
    $('#counter').textContent=[Math.floor(sec/60),sec%60].map(v=>String(v).padStart(2,'0')).join(':');
    bar.max=max;bar.value=max-remaining;
    if(state?.until)job=setTimeout(tick,Math.max(20,remaining%1000||1000));
  }
  $('#plan').onsubmit=e=>{
    e.preventDefault();
    if(state?.until){
      if(state.until<=Date.now()){tick();return}
      state.left=Math.max(1,Math.min(state.seconds*1000,state.until-Date.now()));state.until=0;
      cue('toggle');
    }else{
      if(!state)state={title:task.value.trim()||'自由专注',seconds:+duration.value,left:duration.value*1000};
      state.until=Date.now()+state.left;cue('dial');
    }
    persist();render();
  };
  $('#resetFocus').onclick=()=>{state=null;persist();render()};
  task.oninput=duration.onchange=render;
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&state?.until)tick()});
  $('#exportLog').onclick=()=>{
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([JSON.stringify(records,null,2)],{type:'application/json'}));
    a.download='focus-log.json';document.body.append(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  history();render();
})();
