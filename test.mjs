import {audit} from './audit.mjs';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

const rows = JSON.parse(readFileSync('example.json'));
const main = audit(rows);
assert.deepEqual(main, JSON.parse(readFileSync('example-report.json')));
assert.equal(main.strictReversal,true);
assert.equal(main.pooled.higher,'B');
assert.deepEqual(main.adjusted,{A:0.55,B:0.45});
const swapped = audit(rows.map(({A,B,channel}) => ({A:B,B:A,channel})));
assert.equal(swapped.strictReversal,true);
assert.equal(swapped.pooled.higher,'A');
assert.deepEqual(swapped.adjusted,{A:0.45,B:0.55});
for (const value of [[0,0],[3,2],[1.2,2],[-1,5],[0,Number.MAX_SAFE_INTEGER+1],null,[],[2,3,4]]) {
  assert.throws(()=>audit([{...rows[0],B:value},rows[1]]),TypeError);
}
assert.throws(()=>audit([rows[0],rows[0]]),TypeError);
assert.throws(()=>audit([rows[0]]),TypeError);
const n=Number.MAX_SAFE_INTEGER;
const hard = audit([{channel:'near',A:[n-1,n],B:[n-2,n-1]},rows[1]]);
assert.equal(hard.channels[0].higher,'A');
const pairs=[];
for (let d=1;d<=4;d++) for (let c=0;c<=d;c++) pairs.push([c,d]);
let count=0;
const rate=([x,y])=>x/y;
const pool=([x,n],[y,m])=>(x+y)/(n+m);
for (const A of pairs) for (const B of pairs) for (const C of pairs) for (const D of pairs) {
  const result=audit([{channel:'x',A,B},{channel:'y',A:C,B:D}]);
  const sameA=rate(A)>rate(B) && rate(C)>rate(D);
  const sameB=rate(A)<rate(B) && rate(C)<rate(D);
  const expected=(sameA && pool(A,C)<pool(B,D)) || (sameB && pool(A,C)>pool(B,D));
  assert.equal(result.strictReversal,expected);
  count++;
}
assert.equal(count,38416);
console.log('PASS: missing data, close rates, swapped arms and',count,'two-channel tables');
const read = path=>JSON.parse(readFileSync(path,'utf8'));
const receipt = read('proof/receipt.json');
const args = ['node_modules/@knolo/cli/bin/knolo.mjs','receipt'];
for (const op of ['verify','cite']) {
  const result = JSON.parse(execFileSync(process.execPath,[...args,op,'proof/receipt.json','--pack','proof/files.v5']));
  assert.deepEqual(result,read('proof/'+op+'.json'));
}
assert.equal(receipt.receipt.query,'traffic reversal');
assert.equal(receipt.receipt.hitCount,1);
assert.equal(receipt.receipt.match,'all');
console.log('PASS: verified query replay and citation');
const damaged = readFileSync('proof/files.v5');
damaged[Math.floor(damaged.length/2)] ^= 1;
const path = join(mkdtempSync(join(tmpdir(),'mix-test-')),'changed.v5');
writeFileSync(path,damaged);
const negative = spawnSync(process.execPath,[...args,'verify','proof/receipt.json','--pack',path]);
assert.ok(negative.status>0);
console.log('PASS: changed image rejected');
