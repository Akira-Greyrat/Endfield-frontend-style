const L=require('./ledger.js');
const assert=require('node:assert/strict');
const demo=L.fresh(true);
assert.equal(demo.items.length,72);
assert.equal(new Set(demo.items.map(i=>i.code)).size,72);
const create=code=>({code,name:'配件',icon:'cell',start:4,min:2});
const base=L.add(L.add(L.fresh(),create('ab')),create('CD'));
assert.throws(()=>L.add(base,create('AB')));
assert.throws(()=>L.add(base,{...create('A'),start:-1}));
assert.throws(()=>L.add(base,{...create('A'),icon:'../../unsafe'}));
const parsed=L.parse(base,'编号,数量\nab 2\nAB,1\nCD\t3');
assert.equal(parsed.issues.length,0);
assert.deepEqual(parsed.rows,[{code:'AB',qty:3},{code:'CD',qty:3}]);
for(const text of ['','AB,0','CD,1.5','AB,-2','XX,3','AB,1,2','CD,12345678']){
  assert(L.parse(base,text).issues.length>0);
}
const out=L.apply(base,parsed.rows,-1,'领用');
assert.equal(out.items[0].qty,1);
assert.throws(()=>L.apply(out,parsed.rows,-1));
assert.throws(()=>L.apply(out,[{code:'AB',qty:1},{code:'CD',qty:3}],-1));
assert.equal(out.items[0].qty,1);
assert.throws(()=>L.apply(base,[{code:'AB',qty:9999999}],1));
assert.throws(()=>L.apply(base,[parsed.rows[0],parsed.rows[0]],1));
const reverse=L.reverse(out);
assert.deepEqual(reverse.items,base.items);
assert.equal(reverse.log.length,2);
assert.throws(()=>L.reverse(reverse));
const copy=o=>JSON.parse(JSON.stringify(o));
assert.deepEqual(L.restore(copy(reverse)),reverse);
for(const corrupt of [
 b=>b.items[0].qty++,b=>b.log[1].rows[1].qty++,b=>b.log[1].id++,
 b=>b.log[0].rows[0].code='NO',b=>b.items.push(b.items[0]),b=>b.log[0].at='bad'
]){
 const bad=copy(reverse);corrupt(bad);assert.throws(()=>L.restore(bad));
}
assert(L.csv([['=2+2','a"b']]).includes('"\'=2+2","a""b"'));
console.log('PASS: 72 items, parsing, atomic changes, reversal, restoration and CSV');
