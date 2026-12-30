/* Pure ledger functions. All quantities are whole units. */
(function(global){
'use strict';
const categories=[
 ['cell','电源','储能电芯 电池盒 电源模块 保险丝 充电座 稳压板 电源线 电池夹 电量表'],
 ['relay','通信','信号中继器 通信天线 网关 网线 转接头 无线模块 串口线 馈线 分线器'],
 ['spool','线材','导线卷 屏蔽线 接地线 排线 热缩管 线鼻子 编织套 扎带 线标'],
 ['chip','电子','控制核心 存储卡 采样板 电阻包 电容包 继电器 驱动板 传感器 接线端子'],
 ['lens','测量','光学透镜 滤镜 水平仪 测距仪 游标卡尺 卷尺 照度计 放大镜 标定板'],
 ['tool','工具','维护扳手 尖嘴钳 剥线钳 螺丝刀 六角批头 焊台 吸锡器 绝缘手套 工具袋'],
 ['case','包装','密封箱 收纳盒 干燥剂 泡棉 标签纸 防静电袋 防水布 封箱带 周转筐'],
 ['module','散热','冷却单元 散热片 风扇 防尘网 导热垫 温度探头 水管 接头 水泵']
];
const max=9999999;
const validQty=n=>Number.isInteger(n)&&n>=0&&n<=max;
const check=(ok,msg)=>{if(!ok)throw Error(msg)};
const clean=(s,n)=>typeof s==='string'&&s.length<=n&&!/[\x00-\x1f]/.test(s);
function fresh(demo=false){
 const items=[];
 if(demo)categories.forEach(([icon,group,words],i)=>words.split(' ').forEach((name,j)=>{
   const start=(i*17+j*11+27)%63;
   items.push({code:String.fromCharCode(65+i)+'0'+(j+1),name,group,icon,start,min:8+j,qty:start});
 }));
 return {version:1,items,log:[]};
}
function itemOf(raw){
 check(raw&&typeof raw.code==='string'&&typeof raw.name==='string','缺少物资编号或名称');
 const code=raw.code.trim().toUpperCase(),name=raw.name.trim();
 check(/^[A-Z0-9][A-Z0-9_-]{0,23}$/.test(code),'编号需以字母或数字开头，限 24 位，仅支持字母、数字、下划线和短横线');
 check(name&&clean(name,40),'名称应为 1–40 个字符');
 const cat=categories.find(c=>c[0]===raw.icon);
 check(cat,'未知分类');
 check(validQty(raw.start)&&validQty(raw.min),'期初库存和预警线需为 0–9999999 的整数');
 return {code,name,group:cat[1],icon:cat[0],start:raw.start,min:raw.min,qty:raw.start};
}
function add(book,raw){
 const it=itemOf(raw);
 check(book.items.length<3000,'每册最多 3000 种物资');
 check(!book.items.some(i=>i.code===it.code),'物资编号已存在');
 return {...book,items:[...book.items,it]};
}
function parse(book,text){
 const sums=new Map(),codes=new Set(book.items.map(i=>i.code)),issues=[];
 const lines=text.trim().split(/\r?\n/);
 if(lines.length>1000)return {rows:[],issues:['一次最多 1000 行']};
 lines.forEach((line,i)=>{
   if(!line.trim())return;
   const a=line.trim().split(/[,，\t ]+/),code=a[0].toUpperCase();
   if(!i&&['编号','CODE'].includes(code)&&['数量','QTY'].includes(a[1]?.toUpperCase()))return;
   if(a.length!==2||!codes.has(code)||!/^[1-9]\d{0,6}$/.test(a[1])){
     issues.push('第 '+(i+1)+' 行需填写现有编号和正整数数量');return;
   }
   sums.set(code,(sums.get(code)||0)+Number(a[1]));
 });
 if(!sums.size&&!issues.length)issues.push('请填写至少一行物资');
 return {rows:Array.from(sums,([code,qty])=>({code,qty})),issues};
}
function apply(book,rows,dir,note='',undo=0,at=Date.now()){
 check([1,-1].includes(dir)&&clean(note,80)&&Number.isSafeInteger(at)&&at>0&&at<8640000000000000,'单据类型、时间或备注不正确');
 check(Array.isArray(rows)&&rows.length>0&&rows.length<=1000,'明细数量无效');
 const changes=new Map();
 for(const r of rows){
   check(r&&typeof r.code==='string'&&validQty(r.qty)&&r.qty>0&&!changes.has(r.code),'数量超限或编号重复');
   changes.set(r.code,r.qty);
 }
 if(undo!==0){
   const prev=book.log.at(-1);
   check(prev&&!prev.undo&&prev.id===undo&&prev.dir===-dir&&prev.rows.length===rows.length&&prev.rows.every(r=>changes.get(r.code)===r.qty),'撤销记录不匹配');
 }
 const items=book.items.map(i=>{
   if(!changes.has(i.code))return i;
   const qty=i.qty+dir*changes.get(i.code);
   check(validQty(qty),i.code+' '+(qty<0?'库存不足':'超过库存上限'));
   changes.delete(i.code);
   return {...i,qty};
 });
 check(!changes.size,'未知物资编号');
 const entry={id:book.log.length+1,dir,note,undo,at,rows:rows.map(({code,qty})=>({code,qty}))};
 return {...book,items,log:book.log.concat(entry)};
}
function reverse(book){
 const prev=book.log.at(-1);
 check(prev&&!prev.undo,'只能撤销最近一张未撤销的单据');
 return apply(book,prev.rows,-prev.dir,'冲销单据 #'+prev.id,prev.id);
}
function restore(raw){
 check(raw?.version===1&&Array.isArray(raw.items)&&Array.isArray(raw.log)&&raw.items.length<=3000&&raw.log.length<=10000,'无效备份或数据超限');
 let b=fresh();
 const ids=new Set();
 for(const rawItem of raw.items){
   const item=itemOf(rawItem);
   check(!ids.has(item.code),'编号重复');ids.add(item.code);b.items.push(item);
 }
 for(const r of raw.log){
   check(r&&r.id===b.log.length+1&&Number.isInteger(r.undo)&&Number.isSafeInteger(r.at),'单据顺序或字段无效');
   b=apply(b,r.rows,r.dir,r.note,r.undo,r.at);
 }
 check(b.items.every((i,k)=>i.qty===raw.items[k].qty),'备份余额与流水不符');
 return b;
}
function csv(rows){
 const cell=v=>{
   let s=String(v);if(/^[\s]*[=+\-@]/.test(s))s="'"+s;
   return '"'+s.replaceAll('"','""')+'"';
 };
 return '\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\r\n');
}
const api={fresh,add,parse,apply,reverse,restore,csv,categories};
if(typeof module!=='undefined')module.exports=api;else global.FieldLedger=api;
})(globalThis);
