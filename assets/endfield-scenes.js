/* Fixed 820 × 400 design space. Cached terrain, pure time sampling. */
(() => {
  const M=window.EFMotion,{tracks,phase,out,smooth,mechanical}=M;
  const tau=2*Math.PI,cache=new Map();
  function path(c,points,color,width=1,fill=false){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);
    if(fill){c.closePath();c.fillStyle=color;c.fill()}
    else{c.strokeStyle=color;c.lineWidth=width;c.stroke()}
  }
  function arc(c,x,y,r,portion,color,width=1,start=-tau/4){
    c.beginPath();c.arc(x,y,r,start,start+tau*portion);c.strokeStyle=color;c.lineWidth=width;c.stroke();
  }
  function text(c,s,x,y,size,color,align='center',weight=500){
    c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    c.font=weight+' '+size+'px Consolas, "Microsoft YaHei UI", monospace';c.fillText(s,x,y);
  }
  function box(c,x,y,w,h,color,r=0){
    c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  }
  function ticks(c,x,y,r,n,color,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);
    for(let i=0;i<n;i++){c.rotate(tau/n);box(c,0,-r,1.4,i%5?4:10,color)}
    c.restore();
  }
  function relief(key){
    if(cache.has(key))return cache.get(key);
    const src=document.createElement('canvas');src.width=1640;src.height=800;
    const c=src.getContext('2d');c.scale(2,2);
    const g=c.createRadialGradient(495,170,15,490,200,510);
    g.addColorStop(0,'#3b4243');g.addColorStop(1,'#151719');box(c,0,0,820,400,g);
    for(let x=10;x<820;x+=40)for(let y=0;y<400;y+=40){
      box(c,x-3,y,7,1,'#d7e6de33');box(c,x,y-3,1,7,'#d7e6de33');
    }
    c.save();c.translate(449,201);c.scale(1,.45);
    for(let r=100;r<430;r+=75)arc(c,0,0,r,1,'#b6c7c54d',1.5);
    ticks(c,0,0,325,120,'#acb9b9aa');c.restore();
    const peak=(x,z,a,b,w,d)=>Math.exp(-(((x-a)/w)**2+((z-b)/d)**2));
    function project(x,z){
      const h=171*peak(x,z,455,43,92,20)+90*peak(x,z,285,50,85,21)+
        111*peak(x,z,605,48,83,21)+51*peak(x,z,154,37,70,15);
      const noise=Math.sin(.052*x+.1*z)*.08+Math.sin(x*.12-z*.2)*.037+Math.cos(x*.24+z*.36)*.017;
      return [x+(z-44)*1.48,139+z*2.8-h*(1+noise)-6*Math.sin(x*.022+z*.1)];
    }
    // Back-to-front painted mesh. Hidden segments are occluded by the next ridge.
    for(let z=0;z<96;z++){
      const row=[];
      for(let x=-80;x<=900;x+=4)row.push(project(x,z));
      path(c,[...row,[1000,500],[-200,500]],z<45?'#282e30':'#202527',1,true);
      path(c,row,z%5===0?'#dce3dc99':'#bac8c64d',z%5===0?1:.65);
      for(let x=-60;x<=900;x+=20)path(c,[project(x,z),project(x,z+1)],'#d0e1d952',.72);
    }
    const [px,py]=project(455,43);
    path(c,[[px,py],[px,58],[px+23,35],[px+92,35]],key,1.3);
    arc(c,px,py,12,1,key);arc(c,px,py,4,1,key,6);
    text(c,'PT.07',px+66,24,13,key);
    const shade=c.createLinearGradient(0,240,0,400);shade.addColorStop(0,'#11141600');shade.addColorStop(1,'#111416ed');
    box(c,0,240,820,160,shade);
    for(const [x,y,dx,dy] of [[18,18,1,1],[802,18,-1,1],[18,382,1,-1],[802,382,-1,-1]])
      path(c,[[x+dx*13,y],[x,y],[x,y+dy*13]],'#ccc',1.5);
    if(cache.size>=4)cache.clear();cache.set(key,src);return src;
  }
  function surface(canvas){
    const ratio=Math.min(2,window.devicePixelRatio||1);
    if(canvas.width!==820*ratio||canvas.height!==400*ratio){
      canvas.width=820*ratio;canvas.height=400*ratio;
    }
    const c=canvas.getContext('2d');
    c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,820,400);
    return c;
  }
  function terrain(canvas,key='#fffa00'){
    surface(canvas).drawImage(relief(key),0,0,820,400);
  }
  function draw(canvas,kind,progress,key='#fffa00'){
    const c=surface(canvas),p=phase(progress,0,1),t=p*tracks[kind][1];
    const white='#f5f5ef',gray='#bfc4c4';
    c.drawImage(relief(key),0,0,820,400);c.save();
    if(!['boot','resume'].includes(kind))box(c,0,0,820,400,'#101214ab');
    if(kind==='boot'){
      const lock=out(phase(t,0,960)),open=mechanical(phase(t,1420,2200));
      box(c,0,0,820,201*(1-open),'#161819');
      box(c,0,400-201*(1-open),820,201*(1-open),'#161819');
      c.globalAlpha=1-phase(t,1390,1730);
      ticks(c,410,186,121+60*(1-lock),80,'#9ba19f',lock*1.35);
      arc(c,410,186,105,lock,key,3);
      arc(c,410,186,92,1,'#555');
      for(const d of [-1,1])path(c,[[410+d*138,186],[410+d*(138+240*lock),186]],'#888');
      text(c,String(Math.round(100*lock)).padStart(3,'0'),410,181,56,white,'center',700);
      text(c,lock<1?'SYNC':'LOCKED',410,224,15,key);
      text(c,'FIELD SYSTEM   /   07',410,345,16,gray);
    }else if(kind==='resume'){
      const y=400*smooth(phase(t,0,760));
      box(c,0,y,820,400-y,'#101315bb');
      c.globalAlpha=1-phase(t,670,900);
      box(c,0,y,820,2,key);text(c,Math.round(y/4)+' %',780,Math.max(32,y-20),18,key,'right');
      const r=80-30*out(phase(t,0,250));
      for(const x of [-1,1])for(const y of [-1,1])
        path(c,[[410+x*(r-18),200+y*r],[410+x*r,200+y*r],[410+x*r,200+y*(r-18)]],white,2);
    }else if(kind==='hud'||kind==='roll'){
      const isRoll=kind==='roll';
      const size=isRoll?1:out(phase(p,.04,.43));
      const expand=isRoll?0:smooth(phase(p,.16,.29))-smooth(phase(p,.71,.86));
      const w=60+500*size,h=60+30*expand;
      const cx=410-(w-60)/2;
      c.save();c.beginPath();c.roundRect(410-w/2,200-h/2,w,h,30-12*expand);c.clip();
      box(c,100,135,620,130,'#312f30');
      if(!isRoll){
        c.save();c.globalAlpha=1-phase(p,.18,.59);
        for(let i=0;i<3;i++)arc(c,cx,200,(62+i*44)*out(phase(p,.06,.57)),1,'#ddd6',2);
        c.restore();
      }
      arc(c,cx,200,13,1,'#e9e7e4',6);text(c,'ϟ',cx,200,26,white);
      if(!isRoll){c.globalAlpha=phase(p,.43,.58)*(1-phase(p,.71,.83));text(c,'系统状态',410,197,26,white);text(c,'POWER  /  07',410,225,13,key)}
      c.globalAlpha=isRoll?1:phase(p,.84,1);
      const dy=isRoll?(t<360?-60*(t/360)**3:60*(1-out((t-360)/460))):18*(1-phase(p,.84,1));
      const alt=isRoll&&t>=360;
      text(c,alt?'32 %   CPU':'76 %   BAT',202,200+dy,24,white,'left');
      text(c,alt?'48 °C':'42 W',610,200+dy,22,gray,'right');
      arc(c,656,200+dy,20,alt?.32:.76,'#c6ca4c',4);c.restore();
    }else if(kind==='candidate'){
      const w=560*mechanical(p);box(c,130,158,560,84,'#222');
      c.beginPath();c.rect(130,158,w,84);c.clip();
      ['终末地','终末','终端','终结'].forEach((s,i)=>{
        text(c,(i+1)+'.',155+i*143,200,20,gray,'left');text(c,s,185+i*143,200,24,i?white:key,'left');
      });
      if(p<1)box(c,118+w,158,12,84,white);
    }else if(kind==='panel'){
      c.globalAlpha=out(p);c.translate(0,10*(1-out(p)));
      box(c,180,120,460,160,'#f5f5f2');box(c,180,120,7,160,key);
      text(c,'01  /  TELEMETRY',212,153,15,'#555','left');
      text(c,'实时监测',212,199,28,'#171717','left',700);
      for(let i=0;i<20;i++)box(c,212+i*20,240,17,8,i<13?'#222':'#ccc');
    }else if(kind==='confirm'||kind==='complete'){
      const confirm=kind==='confirm',q=confirm?p:out(phase(p,0,.64));
      ticks(c,410,185,100,60,gray);arc(c,410,185,84,q,key,5);
      if(confirm&&p<1)text(c,Math.round(p*100)+'%',410,185,38,white);
      else{
        const a=confirm?1:phase(p,.35,.55),b=confirm?1:phase(p,.55,.82);
        path(c,[[375,183],[375+a*23,183+a*23],[398+46*b,206-46*b]],key,7);
      }
      c.globalAlpha=confirm?1:phase(p,.55,1);
      text(c,confirm&&p<1?'按住确认':'方案已应用',410,324,21,white);
    }else if(kind==='deploy'){
      text(c,'正在部署方案',144,166,22,white,'left');text(c,'03 / 04',676,166,18,gray,'right');
      c.beginPath();c.rect(144,215,532,12);c.clip();box(c,144,215,532,12,'#393b3b');
      for(let i=130;i<700;i+=10)path(c,[[i,227],[i+12,215]],'#676969');
      box(c,144-149+681*p,215,149,12,key);
    }else if(kind==='chapter'){
      box(c,174,142,130*out(phase(t,0,300)),42,'#d9d9d9');
      c.save();const a=out(phase(t,100,400));c.translate(282,163);c.rotate(-Math.PI/4*(1-a));
      c.globalAlpha=a;path(c,[[-11,-11],[10,10],[10,-5],[10,10],[-5,10]],'#181818',3);c.restore();
      c.globalAlpha=phase(t,200,500);text(c,'FIELD ARCHIVE',326,164,34,white,'left',700);
      text(c,'站点档案',174,235,56,white,'left',700);
    }else if(kind==='brackets'){
      box(c,327,116,166,166,'#303334');box(c,327,276,166,6,key);
      for(const dx of [-1,1])for(const dy of [-1,1]){
        const x=410+dx*94,y=199+dy*94,l=28*out(p);
        path(c,[[x-dx*l,y],[x,y],[x,y-dy*l]],white,3);
      }
      ticks(c,410,187,46,32,gray);arc(c,410,187,32,.82,key,4);text(c,'× 12',461,253,18,white);
    }else if(kind==='underline'){
      text(c,'站点编号',190,131,18,gray,'left');box(c,190,165,440,75,'#272929');
      text(c,'RELAY-07',212,202,24,white,'left');box(c,190,237,440,3,'#757575');box(c,190,237,440*out(p),3,key);
    }else if(kind==='indicator'){
      const a=smooth(p),x=218+144*a,w=136+104*a;
      box(c,218,170,390,60,'#212427');path(c,[[x,170],[x+w,170],[x+w-18,230],[x,230]],key,1,true);
      text(c,'零件',280,200,21,a<.4?'#141414':white);text(c,'维护装备',476,200,21,a>.58?'#141414':white);
    }else if(kind==='modal'){
      c.globalAlpha=phase(t,0,200);c.translate(0,8*(1-out(p)));
      box(c,176,86,468,228,white);box(c,176,86,468,38,key);
      text(c,'确认领用',208,169,30,'#141414','left',700);
      text(c,'储能电芯 × 1',208,212,19,'#414141','left');
      box(c,500,245,116,44,'#242424',22);text(c,'确认',558,267,17,white);
    }else if(kind==='fill'){
      text(c,'已完成',153,164,22,white,'left');text(c,'96 / 128',667,164,22,white,'right');
      box(c,153,212,514,14,'#444');box(c,153,212,514*.75*out(p),14,key);
    }else if(kind==='click'){
      c.save();c.scale(2.5,2.5);M.reticle(c,164,80,p,key);c.restore();
    }else if(kind==='trail'){
      function at(s){return [135+550*s,200+66*Math.sin(tau*s)]}
      for(let i=1;i<91;i++){
        const age=t-i*8;if(age<0||age>240)continue;
        c.globalAlpha=1-age/240;path(c,[at((i-1)/90),at(i/90)],key,5*c.globalAlpha);
      }
      c.globalAlpha=1;arc(c,...at(Math.min(t/720,1)),4,1,white,5);
    }
    c.restore();
  }
  window.EFScenes={draw,terrain};
})();
