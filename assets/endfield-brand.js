/* Local title lockups. Untrusted names are always text nodes. */
(() => {
  const ns='http://www.w3.org/2000/svg';
  function svgNode(tag,attrs,content){
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    if(content!==undefined)n.textContent=content;
    return n;
  }
  function build({name,caption='',accent='#fffa00',light=false}){
    const safe=s=>Array.from(String(s||'').trim()).slice(0,36).join('');
    const title=safe(name)||'FIELDKIT',sub=safe(caption).toUpperCase();
    const ink=light?'#f2f3f0':'#17181a';
    const key=/^#[0-9a-f]{6}$/i.test(accent)?accent:'#fffa00';
    const ctx=document.createElement('canvas').getContext('2d');
    const family='Arial, Microsoft YaHei UI, PingFang SC, sans-serif';
    ctx.font='900 66px '+family;
    const w=ctx.measureText(title).width;
    ctx.font='bold 18px '+family;
    const width=Math.ceil(194+Math.max(w,ctx.measureText(sub).width+4*sub.length));
    const svg=svgNode('svg',{viewBox:'0 0 '+width+' 144',width,height:144,role:'img','aria-label':title});
    svg.append(
      svgNode('path',{d:'M10 10H134V110L110 134H10Z',fill:'#171818',stroke:light?'#909391':'none'}),
      svgNode('path',{d:'M0 62 30 6h18L18 62zm26 0 30-56h24L72 20h-8L42 62zm24 0 12-22 14 22z',transform:'translate(23 30) scale(1.24)',fill:key}),
      svgNode('text',{x:158,y:sub?82:95,fill:ink,'font-family':family,'font-size':66,'font-weight':900},title)
    );
    if(sub)svg.append(svgNode('text',{x:161,y:118,fill:ink,'font-family':family,'font-size':18,'font-weight':700,'letter-spacing':3},sub));
    return svg;
  }
  const asBlob=svg=>new Blob([new XMLSerializer().serializeToString(svg)],{type:'image/svg+xml;charset=utf-8'});
  async function png(svg){
    const url=URL.createObjectURL(asBlob(svg));
    try{
      const img=new Image();img.src=url;await img.decode();
      const canvas=document.createElement('canvas');
      canvas.width=img.naturalWidth*2;canvas.height=img.naturalHeight*2;
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
      return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error('PNG export failed')),'image/png'));
    }finally{URL.revokeObjectURL(url)}
  }
  window.EFBrand={build,asBlob,png};
})();
