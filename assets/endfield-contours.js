/* Compact SVG isolines on a triangulated elevation grid. No DOM or timers. */
(function (api) {
  if (typeof module === 'object' && module.exports) module.exports = api;
  else window.EFContours = api;
})((() => {
  const {cos, sin, exp} = Math;
  function height(x, y) {
    const u = x + 25*sin(y/65) + 8*cos(y/19+x/44);
    const v = y + 32*cos(x/91) + 5*sin(x/17+y/24);
    const hill = (cx,cy,w,h) => exp(-(((u-cx)/w)**2 + ((v-cy)/h)**2));
    return 520 + 430*hill(135,110,170,143) + 610*hill(630,390,184,165)
      + 280*hill(710,30,145,110) + 270*hill(180,560,155,135)
      + 62*sin((u+v)/86) + 13*sin(v/19)*cos(u/32);
  }

  // Each triangle crosses a level at zero or two edges, even at saddle points.
  function paths({sample=height, width=800, height:rows=600, step=8, interval=24}={}) {
    if (![width,rows,step,interval].every(n=>Number.isFinite(n)&&n>0)
        || Math.max(1,Math.ceil(width/step))*Math.max(1,Math.ceil(rows/step))>250000)
      throw new RangeError('Invalid terrain grid');
    const result = {major:[], minor:[]};
    let budget=300000;
    function triangle(a,b,c) {
      const points=[a,b,c].sort((p,q)=>p.z-q.z);
      const [low,mid,high]=points;
      if (low.z===high.z) return;
      const start=Math.floor(low.z/interval)+1, end=Math.floor(high.z/interval);
      if (!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||(budget-=end-start+1)<0)
        throw new RangeError('Too many elevation levels');
      for (let i=start; i<=end; i++) {
        const level=i*interval;
        const cross=(p,q)=>{
          const f=(level-p.z)/(q.z-p.z);
          return [p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f].map(n=>n.toFixed(1)).join(' ');
        };
        const from=cross(low,high), to=level<=mid.z?cross(low,mid):cross(mid,high);
        if (from!==to) result[i%5?'minor':'major'].push('M'+from+'L'+to);
      }
    }
    let prev;
    for (let j=0;j<=Math.ceil(rows/step);j++) {
      const y=Math.min(j*step,rows), row=[];
      for (let i=0;i<=Math.ceil(width/step);i++) {
        const x=Math.min(i*step,width), z=sample(x,y);
        if (!Number.isFinite(z)) throw new RangeError('Invalid elevation');
        row.push({x,y,z});
        if (i&&j) {
          triangle(prev[i-1],prev[i],row[i]);
          triangle(prev[i-1],row[i-1],row[i]);
        }
      }
      prev=row;
    }
    return {minor:result.minor.join(''),major:result.major.join('')};
  }
  return {height,paths};
})());
