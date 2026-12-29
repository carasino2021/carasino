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

import {parseInput} from './input.mjs';
// The rounded JS value would survive an ordinary isSafeInteger check.
for (const token of ['0.99999999999999999', '1e-400', '9007199254740991.1', '9007199254740992', '1e0', '1.0', '-0']) {
  const raw = JSON.stringify(demo).replace('[90,100]', '['+token+',100]');
  assert.throws(()=>parseInput(raw), TypeError);
}
assert.deepEqual(parseInput(JSON.stringify(demo)),demo);
assert.throws(()=>decide([demo[0],,demo[1]]),TypeError);
assert.deepEqual(decide(demo).traffic.shares.map(x=>x.higher),['B','A']);
assert.equal(decide(demo).traffic.distance,9/11);
const edge = Number.MAX_SAFE_INTEGER;
const almost = decide([{channel:'a',A:[0,edge-1],B:[0,edge-2]},
                       {channel:'b',A:[0,1],B:[0,1]}]).traffic;
assert.equal(almost.numerator,'1');
assert.equal(almost.shares[0].higher,'A');
assert.equal(almost.shares[1].higher,'B');
// Independent check: maximum discrepancy over all subsets of channels.
let scenarios=0;
for (let i=1;i<=4;i++) for (let j=1;j<=4;j++) for (let k=1;k<=4;k++)
for (let r=1;r<=4;r++) for (let s=1;s<=4;s++) for (let t=1;t<=4;t++) {
  const a=[i,j,k], b=[r,s,t];
  const rows=a.map((v,p)=>({channel:String(p),A:[0,v],B:[0,b[p]]}));
  const {numerator,denominator,distance}=decide(rows).traffic;
  let largest=0;
  for(let mask=0;mask<8;mask++){
    const selected=counts=>counts.reduce((sum,v,p)=>sum+(mask&(1<<p)?v:0),0);
    largest=Math.max(largest,Math.abs(selected(a)*(r+s+t)-selected(b)*(i+j+k)));
  }
  assert.equal(BigInt(numerator),BigInt(largest));
  assert.equal(BigInt(denominator),BigInt((i+j+k)*(r+s+t)));
  assert.equal(distance,largest/((i+j+k)*(r+s+t)));
  scenarios++;
}
console.log('PASS: exact JSON boundaries and',scenarios,'traffic distributions across all subsets');
