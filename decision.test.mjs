import assert from 'node:assert/strict';
import {decide} from './decision.mjs';
import {readFileSync} from 'node:fs';

// Independent hand-labelled interpretations. null means impossible.
const cases = [
  ['04/05/2026','2026-05-04','2026-04-05'],
  ['13/08/2026','2026-08-13',null],
  ['08/13/2026',null,'2026-08-13'],
  ['01/01/0001','0001-01-01','0001-01-01'],
  ['9999-12-31','9999-12-31','9999-12-31'],
  ['29/02/1900',null,null], ['2000-02-29','2000-02-29','2000-02-29'],
  [' 01/01/2000',null,null], [null,null,null], ['02/29/2000',null,'2000-02-29']
];
let checked = 0;
for (const a of cases) for (const b of cases) for (const c of cases) for (const d of cases) {
  const batch = [a,b,c,d];
  for (const order of ['UNKNOWN','DMY','MDY']) {
    const r = decide({values:batch.map(x=>x[0]),order});
    const only = i => batch.findIndex(x => x[i] && !x[3-i])+1;
    const witness = only(1) && only(2) ? {DMY:only(1), MDY:only(2)} : null;
    assert.deepEqual(r.conflict,witness);
    const choices = batch.map(([,day,month]) => [...new Set(
      (order === 'UNKNOWN' ? [day,month] : [order === 'DMY' ? day : month]).filter(Boolean)
    )]);
    const expected = witness ? 'SPLIT_OR_CORRECT' : choices.some(x=>!x.length) ? 'REPAIR' :
      choices.some(x=>x.length>1) ? 'CONFIRM_ORDER' : 'READY';
    assert.equal(r.action,expected);
    if (expected === 'READY') assert.deepEqual(r.iso,choices.flat());
    else assert.ok(!('iso' in r));
    checked++;
  }
}
for (const input of [{values:[]},{values:3},{values:['2001-01-01'],order:'AUTO'}]) assert.throws(()=>decide(input));
const json = name => JSON.parse(readFileSync(name+'.json'));
assert.deepEqual(decide(json('example')),json('decision'));
console.log('PASS',checked,'batch / order cases including conflicts and quarantine');
