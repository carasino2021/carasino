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

// Compare actual blocking sets against forced-order reviews of the same batch.
const raw = ['04/05/2026','13/08/2026','08/13/2026','2026-12-01','', '01/01/2026'];
const impact = {rejected:{DMY:[3,5],MDY:[2,5]},changed:1,largestShift:{row:1,days:29}};
for (const order of ['DMY','MDY','UNKNOWN']) {
  assert.deepEqual(decide({values:raw, order}).impact,impact);
}
for (const a of cases) for (const b of cases) for (const c of cases) {
  const values = [a[0],b[0],c[0]];
  const result = decide({values});
  for (const order of ['DMY','MDY']) {
    const fixed = decide({values, order});
    assert.deepEqual(result.impact.rejected[order],fixed.issues.map(i=>i.row));
    assert.equal(fixed.action==='READY', !result.impact.rejected[order].length);
  }
}
// Count days on a separate Gregorian calendar using month lengths only.
let shifts = 0;
for (const y of ['0001','0004','0099','1900','2000','2024','2100','9999']) {
  const feb = ['0004','2000','2024'].includes(y) ? 29 : 28;
  const months = [31,feb,31,30,31,30,31,31,30,31,30,31];
  const ordinal = (m,d) => months.slice(0,m-1).reduce((sum,n)=>sum+n,d);
  for (let a=1;a<=12;a++) for (let b=1;b<=12;b++) {
    const cell = [a,b,y].map(x=>String(x).padStart(2,'0')).join('/');
    const r = decide({values:['2026-01-01',cell,cell]});
    const days = Math.abs(ordinal(a,b)-ordinal(b,a));
    assert.deepEqual(r.impact.largestShift,days ? {row:2, days} : null);
    assert.equal(r.impact.changed, days ? 2 : 0);
    shifts++;
  }
}
console.log('PASS: 1,000 batches under both contracts and',shifts,'calendar shifts');
