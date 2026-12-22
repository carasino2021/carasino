import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decide} from './decision.mjs';

// Independent exhaustive oracle. Small denominators make division safe here.
function reversal(rows) {
  const rate = ([x,n]) => x/n;
  const pooled = arm => rows.reduce((s,r)=>s+r[arm][0],0)/rows.reduce((s,r)=>s+r[arm][1],0);
  const dir = Math.sign(pooled('A')-pooled('B'));
  return dir !== 0 && rows.every(r => Math.sign(rate(r.A)-rate(r.B)) === -dir);
}
let n=0, strict=0, changed=0;
function check(rows) {
  const copy = structuredClone(rows);
  const r = decide(rows);
  assert.deepEqual(rows,copy);
  n++;
  assert.equal(r.strictReversal,reversal(rows));
  if (!r.strictReversal) return assert.equal(r.sensitivity,null);
  strict++;
  let minimum = Infinity;
  for (const row of copy) for (const arm of ['A','B']) {
    const [x,m] = row[arm];
    for (let i=0;i<=m;i++) {
      if (x===i) continue;
      changed++;
      row[arm][0]=i;
      if (!reversal(copy)) minimum=Math.min(minimum, Math.abs(x-i));
    }
    row[arm][0]=x;
  }
  const w = r.sensitivity;
  assert.equal(w.edits,minimum);
  const pair = copy.find(row=>row.channel===w.channel)[w.arm];
  assert.equal(pair[0],w.from);
  assert.equal(Math.abs(w.from-w.to),minimum);
  assert.ok(w.to>=0 && w.to<=pair[1]);
  pair[0]=w.to;
  assert.equal(reversal(copy),false);
}
const pairs=[];
for(let d=1;d<=4;d++) for(let c=0;c<=d;c++) pairs.push([c,d]);
for(const A of pairs) for(const B of pairs) for(const C of pairs) for(const D of pairs)
  check([{channel:'x',A:[...A],B:[...B]},{channel:'y',A:[...C],B:[...D]}]);
console.log('PASS',n,'tables,',strict,'strict reversals,',changed,'alternative counts');
const json = name => JSON.parse(readFileSync(name+'.json'));
const demo = json('example');
assert.deepEqual(decide(demo),json('decision'));
assert.equal(decide(demo).sensitivity.edits,10);
check(demo);
check([...demo,{channel:'z',A:[5,8],B:[4,8]}]);
const big = demo.map(({channel,A,B})=>({channel,A:A.map(x=>x*9e12),B:B.map(x=>x*9e12)}));
assert.equal(decide(big).sensitivity.edits,9e13);
const narrow = [{channel:'x',A:[62,100],B:[67,110]},{channel:'y',A:[20,110],B:[16,100]}];
assert.equal(decide(narrow).sensitivity.scope,'pooled');
check(narrow);
// Sweep larger, skewed populations, including reversals in both directions.
for(let gap=1;gap<=12;gap++) for(let size=2;size<=16;size++) {
  const rows = [{channel:'x',A:[75+gap,100],B:[75*size,100*size]},
                {channel:'y',A:[(12+gap)*size,100*size],B:[12,100]}];
  check(rows);
  check(rows.map(({channel,A,B})=>({channel,A:B,B:A})));
}
console.log('PASS total',n,'tables,',strict,'strict reversals,',changed,'alternative counts');
