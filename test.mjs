import {review} from './dates.mjs';
import assert from 'node:assert/strict';
import {readFileSync, mkdtempSync, writeFileSync} from 'node:fs';
import {execFileSync,spawnSync} from 'node:child_process';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const raw='04/05/2026';
assert.deepEqual(review(raw), {raw,status:'review',rule:'ASK',choices:{DMY:'2026-05-04',MDY:'2026-04-05'}});
assert.equal(review(raw,'MDY').date,'2026-04-05');
assert.equal(review(raw,'DMY').date,'2026-05-04');
assert.equal(review('01/01/2020').date,'2020-01-01');
assert.equal(review('13/08/2026','MDY').rule,'ORDER');
assert.equal(review('08/13/2026','DMY').rule,'ORDER');
assert.equal(review('13/08/2026').date,'2026-08-13');
assert.equal(review('2026-12-01','MDY').date,'2026-12-01');
assert.equal(review('29/02/2000').date,'2000-02-29');
assert.equal(review('01/02/0001','DMY').date,'0001-02-01');
for (const text of ['29/02/1900','31/04/2026','00/00/0000','2026-02-29','0000-01-01']) {
  assert.equal(review(text).rule,'VALID');
}
for (const text of [null,44204,'1/2/26',' 02/03/2026','2026-01-01T00:00Z','2025-02-05\n']) {
  assert.equal(review(text).rule,'FORMAT');
}
assert.throws(()=>review(raw,'AUTO'),TypeError);
// Exhaustive round-trip for both orders over a full Gregorian cycle.
let n=0;
for (let t=Date.UTC(2000,0,1);t<Date.UTC(2400,0,1);t+=86400000) {
  const iso = new Date(t).toISOString().slice(0,10);
  const [y,m,d] = iso.split('-');
  assert.equal(review([d,m,y].join('/'),'DMY').date,iso);
  assert.equal(review([m,d,y].join('/'),'MDY').date,iso);
  assert.equal(review([m,d,y].join('/')).status,m===d || Number(d)>12?'ok':'review');
  n++;
}
assert.equal(n,146097);
console.log('PASS: input boundaries and',n,'calendar days in both orders');
const read = path=>JSON.parse(readFileSync(path,'utf8'));
const receipt = read('proof/receipt.json');
const args = ['node_modules/@knolo/cli/bin/knolo.mjs','receipt'];
for (const op of ['verify','cite']) {
  const result = JSON.parse(execFileSync(process.execPath,[...args,op,'proof/receipt.json','--pack','proof/files.v5']));
  assert.deepEqual(result,read('proof/'+op+'.json'));
}
assert.equal(receipt.receipt.query,'ambiguous dates');
assert.equal(receipt.receipt.hitCount,1);
assert.equal(receipt.receipt.match,'all');
console.log('PASS: verified query replay and citation');
const damaged = readFileSync('proof/files.v5');
damaged[Math.floor(damaged.length/2)] ^= 1;
const path = join(mkdtempSync(join(tmpdir(),'calendar-test-')),'changed.v5');
writeFileSync(path,damaged);
const negative = spawnSync(process.execPath,[...args,'verify','proof/receipt.json','--pack',path]);
assert.ok(negative.status>0);
console.log('PASS: changed image rejected');
