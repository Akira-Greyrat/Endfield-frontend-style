'use strict';
(() => {
  const data=[["cell","储能电芯","#fdd647"],["relay","信号中继器","#48bbda"],["spool","导线卷","#f68c4a"],["chip","控制核心","#b09ef4"],["lens","光学透镜","#53d2ba"],["tool","维护扳手","#e3b747"],["case","密封箱","#ec9b61"],["module","冷却单元","#78c8f9"]].map(([id,name,color],i)=>({
    id,name,color,category:i<4?'part':'gear',qty:[12,6,45,21,7,3,14,5][i],rank:[4,2,3,5,3,4,3,2][i]
  }));
  let filter='all',order='default',active=data[0],last=null;
  $('#view').innerHTML=`
  <section class="inventory" data-surface="game">
   <div aria-hidden="true" class="ef-ghost">DEPOT</div>
   <h2 class="ef-bracket-title">中继站库存</h2>
   <dl class="ef-stats"><div><dt>筛选种类</dt><dd id="kinds"></dd></div><div><dt>筛选件数</dt><dd id="stock"></dd></div><div><dt>本次已领用</dt><dd id="used">0</dd></div></dl>
   <div class="between"><span class="fine">总库存剩余</span><output id="remaining" class="ef-code"></output></div>
   <div class="stock-track" aria-hidden="true"><div class="ef-fill"></div></div>
   <div class="bar depot-tools"><div class="ef-segments" role="group" aria-label="物资分类">
    <button data-group="all" aria-pressed="true">全部</button>
    <button data-group="part" aria-pressed="false">零件</button>
    <button data-group="gear" aria-pressed="false">装备</button>
   </div>
   <label class="ef-group">${icon('sort')}排序<select id="order" class="ef-input"><option value="default">入库顺序</option><option value="qty">数量从高到低</option><option value="rank">等级从高到低</option></select></label>
   </div>
   <div class="workspace">
    <div>
     <label class="ef-underline"><input type="search" id="findItem" placeholder="按名称或英文编号筛选" aria-label="筛选物资"></label>
     <div class="ef-slots" role="group" aria-label="物资清单"></div>
     <p id="none" hidden>没有匹配的物资，请更换关键词或分类。</p>
     <p class="hint">方向键移动焦点，Enter 或空格选中。领用只影响当前页面的模拟库存。</p>
     <a class="ef-btn solid" href="field-stock/index.html">打开独立账本 ↗</a>
     <button class="ef-action back" id="undo" disabled>撤销上次领用</button>
    </div>
    <aside class="ef-panel" id="detail">
     <div class="between"><b>物资详情</b><span class="ef-label" id="serial"></span></div>
     <div class="item-art"><img alt=""></div>
     <h3 id="itemName"></h3>
     <div class="ef-row"><span>等级</span><b id="rank"></b></div>
     <div class="ef-row"><span>可用件数</span><b id="qty"></b></div>
     <ol class="ef-steps"><li>选择</li><li>确认</li><li>完成</li></ol>
     <label class="ef-choice"><input id="wide" type="checkbox" role="switch">通栏确认框</label>
     <button class="ef-action primary pill" id="take">${icon('box')}领用一件</button>
    </aside>
   </div>
  </section>
  <dialog class="ef-dialog ef-banner" id="issue" aria-labelledby="issueTitle">
   <form method="dialog"><h2 id="issueTitle">确认领用</h2><p id="summary"></p>
    <div class="ef-group"><button class="ef-action light pill" value="cancel" autofocus>取消</button><button class="ef-action primary pill" value="ok">确认领用</button></div>
   </form>
  </dialog>`;
  const list=$('.ef-slots'),issue=$('#issue'),detail=$('#detail');
  const total=data.reduce((n,r)=>n+r.qty,0);
  let used=0;
  function stage(index){
    $$('.ef-steps li').forEach((el,i)=>{
      el.classList.toggle('done',i<index);
      if(i===index)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
    });
  }
  function select(item,step=0){
    active=item;detail.hidden=!item;
    for(const b of list.children)b.setAttribute('aria-pressed',String(b.dataset.key===item?.id));
    if(!item)return;
    $('#serial').textContent=item.id;
    $('.item-art img').src='../assets/items/'+item.id+'.svg';
    $('#itemName').textContent=item.name;
    $('#rank').textContent='◆'.repeat(item.rank)+' '+item.rank;
    $('#qty').textContent=item.qty;
    $('#take').disabled=!item.qty;
    stage(step);
  }
  function render(step=0){
    const term=$('#findItem').value.trim().toLowerCase();
    const rows=data.filter(r=>(filter==='all'||r.category===filter)&&(r.name+r.id).includes(term));
    if(order!=='default')rows.sort((a,b)=>b[order]-a[order]);
    $('#kinds').textContent=rows.length;
    $('#stock').textContent=rows.reduce((sum,r)=>sum+r.qty,0);
    $('#remaining').textContent=(total-used)+' / '+total;
    $('.stock-track div').style.width=((total-used)/total*100)+'%';
    $('#used').textContent=used;$('#undo').disabled=!last;
    list.replaceChildren();
    for(const r of rows){
      const b=document.createElement('button');
      b.className='ef-slot';b.dataset.key=r.id;b.style.setProperty('--rank',r.color);
      b.innerHTML='<img alt="" src="../assets/items/'+r.id+'.svg">'+r.name+'<small>LV.'+r.rank+'　× '+r.qty+'</small>';
      b.onclick=()=>select(r);list.append(b);
    }
    $('#none').hidden=!!rows.length;
    select(rows.includes(active)?active:rows[0],step);
  }
  EFUI.grid(list);
  EFUI.segments($('.ef-segments'),b=>{filter=b.dataset.group;render()});
  $('#order').onchange=e=>{order=e.target.value;render()};
  $('#findItem').oninput=()=>render();
  $('#take').onclick=()=>{
    if(!active?.qty)return;
    stage(1);issue.returnValue='';
    issue.className='ef-dialog '+($('#wide').checked?'ef-wide':'ef-banner');
    $('#summary').textContent='领用 '+active.name+' × 1，剩余 '+(active.qty-1)+' 件。';
    issue.showModal();
  };
  issue.onclose=()=>{
    if(issue.returnValue!=='ok'||!active?.qty){stage(0);return}
    last=active;active.qty--;used++;render(2);
    cue('confirm');toast('已领用 '+last.name);
    if(!active.qty)$('#undo').focus();
  };
  $('#undo').onclick=()=>{
    if(!last)return;
    last.qty++;used--;last=null;render();toast('已归还一件物资');$('#findItem').focus();
  };
  render();
})();
