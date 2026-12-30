'use strict';
(() => {
  const modes=[
    ['desktop','桌面','切角按钮与工具栏，适合连续操作。'],
    ['web','官网','滑块、箭头和标题依次进入，主操作保留强调色。'],
    ['game','游戏','方括号标题与楔形分类，适合高密度的选择界面。'],
    ['cloud','云游戏','全幅主图、品牌黄标记与胶囊入口。'],
    ['promo','宣传','使用主色底、偏心构图和大号章节编号。']
  ];
  const pics=[['relay','雪岭中继站'],['turbine','环形涡轮舱']];
  let mode='web',pic=0;
  $('#view').innerHTML=`<div class="ef-segments" role="group" aria-label="选择界面类型">${modes.map(([k,n])=>'<button data-kind="'+k+'" aria-pressed="'+(k===mode)+'">'+n+'</button>').join('')}</div>
   <p class="hint" id="explain" role="status"></p><section class="showcase"></section>
   <div class="action"><span class="fine">各场景共享当前图片。右上角可切换明暗与配色。</span><a href="depot.html" class="ef-btn solid">体验仓库操作</a></div>`;
  const card=$('.showcase');
  function sync(){
    const [id,title]=pics[pic],src='../assets/background/'+id+'.png';
    $('#art').src=src;$('#art').alt=title;
    $('#titlePic').textContent=title;$('#savePic').href=src;
    $('#number').textContent='0'+(pic+1)+' / 02';
  }
  function show(){
    const desktop=mode==='desktop',button=desktop?'ef-btn':'ef-action',cloud=mode==='cloud',poster=mode==='promo';
    card.dataset.surface=mode;
    $('#explain').textContent=modes.find(a=>a[0]===mode)[2];
    card.innerHTML=`
     ${mode==='game'?'<span class="ef-ghost" aria-hidden="true">DEPOT</span>':''}
     <div class="${mode==='web'?'ef-chapter':'serial'}">${mode==='web'?'<i aria-hidden="true"><b></b></i>':''}<span>LANDSCAPES</span></div>
     <h2 class="${mode==='game'?'ef-bracket-title':''}">场景素材</h2>
     <div class="art-layout">
      <figure><img id="art" alt=""></figure>
      <div class="art-copy">
       <b id="number" class="serial"></b><h3 id="titlePic" aria-live="polite"></h3>
       <p class="ef-code">1817 × 866　PNG</p>
       <div class="ef-group"><a class="${button} ${poster?'light':'primary'}" id="savePic" download>${icon('download')}下载原图</a>
       <button class="${button} ${cloud?'light':desktop?'solid':''}" id="nextPic">下一张</button></div>
      </div>
     </div>`;
    $('#nextPic').onclick=()=>{pic=1-pic;sync()};
    sync();
  }
  EFUI.segments($('.ef-segments'),b=>{mode=b.dataset.kind;show()});
  show();
})();
