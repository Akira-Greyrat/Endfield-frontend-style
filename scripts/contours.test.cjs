const assert = require('node:assert/strict');
const {paths, height} = require('../assets/endfield-contours.js');
const grid = {width:10, height:10, step:10, interval:1};
assert.deepEqual(paths({...grid,sample:()=>2}),{major:'',minor:''});
const line = paths({...grid,sample:x=>x/10+4.5});
assert.equal(line.minor,'');
assert.equal(line.major.split('M').length,3);
for (const pair of line.major.matchAll(/[ML]([\d.]+) ([\d.]+)/g))
  assert.equal(Number(pair[1]),5);
assert.equal(paths({...grid,sample:x=>x/10-0.5}).major,line.major);
assert.throws(()=>paths({step:0}),RangeError);
assert.throws(()=>paths({interval:0}),RangeError);
assert.throws(()=>paths({sample:()=>NaN}),RangeError);
assert.throws(()=>paths({sample:x=>x*1e15}),RangeError);
const a=paths();
assert.deepEqual(a,paths({sample:height}));
for (const d of Object.values(a)) assert.match(d,/^(M[\d.]+ [\d.]+L[\d.]+ [\d.]+)+$/);
console.log('PASS: deterministic terrain, intersections and sampling limits');
