'use strict';
(() => {
 const L=FieldLedger, $=q=>document.querySelector(q), $$=q=>Array.from(document.querySelectorAll(q));
 const text=(q,t)=>$(q).textContent=t, val=q=>$(q).value;
 const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
 const groups=L.categories.map(([id,title])=>'<option value="'+id+'">'+title+'</option>').join('');
 $('#group').innerHTML='<option value="">全部分类</option>'+groups;
 $('#create select').innerHTML=groups;
 const views={home:['库存总览','OVERVIEW'],items:['物资库','CATALOG'],batch:['出入库','TRANSFER'],log:['库存流水','JOURNAL']};
 const fx=EFAudio.create();
 let dispose,toastTimer,store,book,raw,index,picked,scope='demo',filtered=[],logs=[],page=1,limit=20,selectedAction;
 const prefix='ef-field-stock-v1:',temp=new Map();
 const memory={getItem:k=>temp.get(k)??null,setItem:(k,v)=>temp.set(k,v)};
 try{store=localStorage;store.getItem(prefix)}catch{store=memory}
 function key(){return prefix+scope}
 function warning(s){
   $('#warning').hidden=!s;text('#warning',s);
 }
 function notify(s,kind='confirm'){
   clearTimeout(toastTimer);text('#toast',s);fx.play(kind);
   toastTimer=setTimeout(()=>text('#toast',''),3500);
 }
 const defaults={tone:'signal',dark:false,motion:true,audio:false};
 let prefs={...defaults};
 try{
   const saved=JSON.parse(store.getItem(prefix+'prefs'));
   const tone=saved?.tone==='rhine'?'orange':saved?.tone;
   if(['orange','gold','signal'].includes(tone))prefs.tone=tone;
   for(const k of ['dark','motion','audio'])if(typeof saved?.[k]==='boolean')prefs[k]=saved[k];
   if(store.getItem(prefix+'last')==='mine')scope='mine';
 }catch{}
 function style(){
   const root=document.body;
   Object.assign(root.dataset,{theme:prefs.dark?'dark':'light',tone:prefs.tone,motion:prefs.motion?'full':'off'});
   dispose?.();if(prefs.motion)dispose=EFEffects.mount(root,{click:true});
   fx.setEnabled(prefs.audio);
 }
 style();
 function modal(id){const d=$(id);d.showModal();if(!d.classList.contains('ef-banner'))EFMotion.reveal(d)}
 $('#settings').onclick=()=>{
   const fields=$('#styleForm').elements;
   for(const [k,v] of Object.entries(prefs))if(k==='tone')fields[k].value=v;else fields[k].checked=v;
   modal('#prefs');
 };
 $('#styleForm').onsubmit=e=>{
   e.preventDefault();const f=e.target.elements;
   prefs={tone:f.tone.value,dark:f.dark.checked,audio:f.audio.checked,motion:f.motion.checked};
   style();$('#prefs').close();
   try{store.setItem(prefix+'prefs',JSON.stringify(prefs));notify('已应用设置')}catch{notify('设置仅对本页有效','error')}
 };
 $$('[data-close]').forEach(el=>el.onclick=()=>el.closest('dialog').close());
 function ask(title,desc,fn){
   selectedAction=fn;text('#ask',title);text('#explain',desc);modal('#confirm');
 }
 $('#accept').onclick=()=>{
   const fn=selectedAction;selectedAction=null;$('#confirm').close();
   try{fn?.()}catch(e){notify(e.message,'error')}
 };
 function read(){
   $('#book').value=scope;
   raw=store.getItem(key());
   try{
     book=raw===null?L.fresh(scope==='demo'):L.restore(JSON.parse(raw));
     warning(store===memory?'当前浏览器不允许存储。关闭页面前请导出备份。':'');
   }catch{
     book=L.fresh();warning('本地数据校验失败，已锁定写入。请先导出原始备份，再从有效备份恢复。');
     book.locked=true;
   }
   picked=book.items[0]?.code;page=1;limit=20;
   $('#search').value=$('#logSearch').value=$('#group').value='';
   $('#direction').value='0';$('#short').checked=false;
   $('#batchForm').reset();refresh();
 }
 function commit(next,recover=false){
   if(book.locked&&!recover)throw Error('账本已锁定，请先恢复备份');
   const newRaw=JSON.stringify(next);
   if(next.log.length>10000||new Blob([newRaw]).size>4000000)throw Error('账本超过本地容量，请先备份');
   if(store.getItem(key())!==raw)throw Error('其他页面已更新此账本，请刷新再提交');
   try{store.setItem(key(),newRaw)}catch{throw Error('保存失败，库存没有变动。请检查浏览器存储并备份。')}
   raw=newRaw;book=next;warning(store===memory?'仅本次打开期间有效，请备份。':'');refresh();
 }
 window.addEventListener('storage',e=>{
   if(e.key===key()||e.key===null)warning('账本在其他页面发生变化，请刷新后操作。');
 });
 $('#book').onchange=e=>{
   const target=e.target.value;e.target.value=scope;
   function change(){
     scope=target;read();go('home');
     try{store.setItem(prefix+'last',scope)}catch{}
   }
   if(val('#lines')||val('#note'))ask('切换账本？','当前未提交的单据草稿将被清空。',change);
   else change();
 };
 function route(){const id=location.hash.slice(1);return Object.hasOwn(views,id)?id:'home'}
 function go(id){if(route()===id)show();else location.hash=id}
 function show(){
   const id=route();
   for(const k in views)$('#'+k).hidden=k!==id;
   for(const a of $$('nav a'))if(a.hash==='#'+id)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
   text('h1',views[id][0]);text('#eyebrow',views[id][1]+' / '+(scope==='demo'?'示例账本':'我的账本'));
   $('#quick').hidden=id==='batch';
   EFMotion.reveal($('#'+id));$('h1').focus({preventScroll:true});
 }
 window.addEventListener('hashchange',show);
 function refresh(){
   index=new Map(book.items.map(i=>[i.code,i]));
   text('#saveStatus',store===memory?'临时存储，请导出备份':book.locked?'写入已锁定':(scope==='demo'?'示例账本':'我的账本')+' · 数据仅保存在当前浏览器');
   const short=book.items.filter(i=>i.qty<=i.min).sort((a,b)=>(a.qty-a.min)-(b.qty-b.min));
   text('#total',book.items.reduce((s,i)=>s+i.qty,0).toLocaleString('zh-CN'));
   const normal=book.items.length-short.length;
   $('.meter i').style.width=(book.items.length?100*normal/book.items.length:0)+'%';
   text('#status',normal+' / '+book.items.length+' 种高于预警线');
   $('#metrics').innerHTML=[['物资种类',book.items.length],['需要补货',short.length],['库存为零',short.filter(i=>!i.qty).length],['单据数',book.log.length]].map(([k,n])=>'<div><dt>'+k+'</dt><dd>'+n+'</dd></div>').join('');
   $('#warnings').innerHTML=short.slice(0,5).map(i=>'<button class="row" data-find="'+i.code+'"><span>'+i.code+'　'+escape(i.name)+'</span><b class="bad">'+i.qty+' / '+i.min+'</b></button>').join('')||'<p>'+(book.items.length?'暂无补货提醒':'点击“新增物资”录入第一项库存。')+'</p>';
   $('#recent').innerHTML=book.log.slice(-5).reverse().map(r=>entry(r,false)).join('')||'<p>登记出入库后，这里会显示变动。</p>';
   $('#sample').disabled=!book.items.length;
   renderCatalog();preview();journal();show();
 }
 function openItem(code){
   picked=code;$('#search').value=$('#group').value='';$('#short').checked=false;
   renderCatalog(true);go('items');
 }
 $('#warnings').onclick=e=>{const b=e.target.closest('[data-find]');if(b)openItem(b.dataset.find)};
 $('#more').onclick=()=>{$('#short').checked=true;$('#search').value=$('#group').value='';page=1;renderCatalog();go('items')};
 $('#new').onclick=()=>{$('#create').reset();text('#create .error','');modal('#itemDialog')};
 $('#create').onsubmit=e=>{
   e.preventDefault();
   const f=e.target.elements;
   try{
     const next=L.add(book,{name:f.name.value,code:f.code.value,start:+f.start.value,min:+f.min.value,icon:f.icon.value});
     commit(next);$('#itemDialog').close();openItem(next.items.at(-1).code);notify('物资已添加');
   }catch(err){text('#create .error',err.message);fx.play('error')}
 };
 function renderCatalog(locate=false){
   const q=val('#search').trim().toLowerCase();
   filtered=book.items.filter(i=>(i.code+i.name+i.group).toLowerCase().includes(q)&&(!val('#group')||val('#group')===i.icon)&&(!$('#short').checked||i.qty<=i.min));
   const order=val('#order');
   filtered.sort((a,b)=>(order==='code'?0:order==='low'?a.qty-b.qty:b.qty-a.qty)||a.code.localeCompare(b.code));
   const count=Math.max(1,Math.ceil(filtered.length/12));
   if(locate)page=Math.floor(filtered.findIndex(i=>i.code===picked)/12)+1;
   page=Math.max(1,Math.min(count,page));
   text('#matches',filtered.length+' 种物资');text('#pageNum',page+' / '+count);
   $('#prev').disabled=page===1;$('#next').disabled=page===count;$('#pages').hidden=count===1;
   $('#exportItems').disabled=!filtered.length;
   const rows=filtered.slice((page-1)*12,page*12);
   if(!rows.some(i=>i.code===picked))picked=rows[0]?.code;
   $('#cards').innerHTML=rows.map(i=>'<button data-code="'+i.code+'" aria-pressed="'+(i.code===picked)+'"><img alt="" src="../../assets/items/'+i.icon+'.svg"><small>'+i.code+'</small><strong>'+escape(i.name)+'</strong><span class="'+(i.qty<=i.min?'bad':'')+'">'+(i.qty<=i.min?'补货 · ':'')+i.qty+' 件</span></button>').join('')||'<p>未找到物资，请调整筛选或新增物资。</p>';
   details();
 }
 function details(){
   const i=index.get(picked);
   $('#details').hidden=!i;if(!i)return;
   const history=book.log.filter(r=>r.rows.some(a=>a.code===picked)).slice(-3).reverse();
   $('#details').innerHTML='<div class="line"><span class="ef-label">'+i.code+'</span><b>'+i.group+'</b></div><div class="product"><img alt="" src="../../assets/items/'+i.icon+'.svg"></div><h2>'+escape(i.name)+'</h2><p>期初 '+i.start+'　预警线 '+i.min+'</p><strong class="balance">'+i.qty+' 件</strong><div class="ef-group"><button class="ef-action primary" id="plus">入库</button><button class="ef-action" id="minus" '+(!i.qty?'disabled':'')+'>出库</button></div><h3>最近变动</h3>'+history.map(r=>'<div class="line">#'+r.id+'　'+stamp(r.at)+'<b>'+signed(r.dir,r.rows.find(x=>x.code===picked).qty)+'</b></div>').join('');
   $('#plus').onclick=()=>draft(1);$('#minus').onclick=()=>draft(-1);
 }
 $('#cards').onclick=e=>{
   const b=e.target.closest('[data-code]');if(!b)return;
   picked=b.dataset.code;$$('[data-code]').forEach(el=>el.setAttribute('aria-pressed',String(el===b)));
   details();fx.play('tap');EFMotion.reveal($('#details'));
   if(matchMedia('(max-width:760px)').matches)$('#details').scrollIntoView({block:'nearest'});
 };
 for(const id of ['search','order','group','short'])$('#'+id).oninput=()=>{page=1;renderCatalog()};
 $('#prev').onclick=()=>{page--;renderCatalog()};$('#next').onclick=()=>{page++;renderCatalog()};
 function draft(dir){
   const fill=()=>{$('#lines').value=picked+', 1';$('#note').value='';$('#batchForm').elements.direction.value=dir;preview();go('batch')};
   if(val('#lines')||val('#note'))ask('替换单据草稿？','当前输入的明细与备注会被替换。',fill);else fill();
 }
 $('#quick').onclick=()=>go('batch');
 $('#sample').onclick=()=>{
   const fill=()=>{$('#lines').value=book.items.slice(0,4).map((i,k)=>i.code+', '+(k+1)).join('\n');preview()};
   if(val('#lines'))ask('替换当前明细？','保留备注与操作方向。',fill);else fill();
 };
 function preview(){
   const {rows,issues}=L.parse(book,val('#lines')),dir=+$('#batchForm').elements.direction.value;
   const html=rows.map(r=>{
     const i=index.get(r.code),qty=i.qty+dir*r.qty;
     if(qty<0||qty>9999999)issues.push(i.code+' 结余超出范围');
     return '<div class="row"><span>'+r.code+'　'+escape(i.name)+'</span><b>'+i.qty+' → '+qty+'</b></div>';
   }).join('');
   $('#preview').innerHTML=html+(val('#lines').trim()?issues.slice(0,8).map(x=>'<p class="bad">'+x+'</p>').join(''):'');
   $('#post').disabled=!!issues.length;
   return {rows,dir,issues};
 }
 $('#batchForm').oninput=preview;
 $('#batchForm').onsubmit=e=>{
   e.preventDefault();const {rows,dir,issues}=preview();if(issues.length)return;
   const note=val('#note').trim();
   ask('确认'+(dir>0?'入库':'出库')+'？',rows.length+' 种，共 '+rows.reduce((s,r)=>s+r.qty,0)+' 件。确认后写入当前账本。',()=>{
     commit(L.apply(book,rows,dir,note));$('#batchForm').reset();preview();resetLog();notify('已记账');
   });
 };
 function stamp(ms){return new Date(ms).toLocaleString('zh-CN',{hour12:false})}
 function signed(dir,n){return (dir>0?'+':'−')+n}
 function entry(r,full){
   const head='<span>#'+r.id+'　'+(r.undo?'冲销':r.dir>0?'入库':'出库')+'<small>'+stamp(r.at)+'</small></span><b>'+signed(r.dir,r.rows.reduce((s,x)=>s+x.qty,0))+'</b>';
   if(!full)return '<a href="#log" class="row">'+head+'</a>';
   return '<details><summary class="row">'+head+'</summary><p>'+escape(r.note||'无备注')+'</p>'+r.rows.map(x=>'<div class="row">'+x.code+'　'+escape(index.get(x.code).name)+'<b>'+signed(r.dir,x.qty)+'</b></div>').join('')+'</details>';
 }
 function journal(){
   const q=val('#logSearch').toLowerCase(),d=+val('#direction');
   logs=book.log.filter(r=>(!d||r.dir===d)&&(!q||('#'+r.id+' '+r.note).toLowerCase().includes(q)||r.rows.some(x=>(x.code+index.get(x.code).name).toLowerCase().includes(q)))).reverse();
   $('#journal').innerHTML=logs.slice(0,limit).map(r=>entry(r,true)).join('')||'<p>没有符合条件的流水。</p>';
   $('#undo').disabled=!book.log.length||!!book.log.at(-1).undo;$('#exportLog').disabled=!logs.length;$('#loadMore').hidden=logs.length<=limit;
 }
 function resetLog(){
   $('#logSearch').value='';$('#direction').value='0';limit=20;journal();go('log');
 }
 $('#logSearch').oninput=$('#direction').onchange=()=>{limit=20;journal()};
 $('#loadMore').onclick=()=>{limit+=20;journal()};
 $('#undo').onclick=()=>ask('撤销最新单据 #'+book.log.at(-1).id+'？','对整个账本的最新单据生成反向流水，原记录保留。',()=>{commit(L.reverse(book));resetLog();notify('已生成冲销记录')});
 function download(file,data,mime='text/csv'){
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:mime+';charset=utf-8'}));
   a.download='field-'+scope+'-'+Date.now()+'-'+file;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
 }
 $('#exportItems').onclick=()=>download('stock.csv',L.csv([['编号','名称','类别','期初','库存','预警线'],...filtered.map(i=>[i.code,i.name,i.group,i.start,i.qty,i.min])]));
 $('#exportLog').onclick=()=>download('log.csv',L.csv([['单号','时间','操作','编号','物资','件数','备注'],...logs.flatMap(r=>r.rows.map(x=>[r.id,stamp(r.at),r.dir>0?'入库':'出库',x.code,index.get(x.code).name,x.qty,r.note]))]));
 $('#backup').onclick=()=>download('backup.json',book.locked?raw:JSON.stringify(book),'application/json');
 for(const id of ['restore','csvFile'])$('#'+id).onchange=async e=>{
   const f=e.target.files[0],original=book;e.target.value='';if(!f)return;
   try{
     if(f.size>(id==='restore'?4000000:45000))throw Error('文件太大');
     const source=await f.text();
     if(original!==book||$('dialog[open]'))throw Error('页面状态已变动，请重新导入');
     if(id==='restore'){
       const next=L.restore(JSON.parse(source));
       ask('替换当前账本？','备份含 '+next.items.length+' 种物资、'+next.log.length+' 张单据。当前账本及未提交草稿会被覆盖，请先备份。',()=>{
         commit(next,true);read();go('home');notify('已恢复备份');
       });
     }else{
       const fill=()=>{$('#lines').value=source;preview()};
       if(val('#lines'))ask('替换当前明细？','导入后仍需核对并提交。',fill);else fill();
     }
   }catch(err){notify(err instanceof SyntaxError?'不是有效的 JSON 备份':err.message,'error')}
 };
 read();
})();
