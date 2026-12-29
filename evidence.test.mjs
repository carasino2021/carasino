import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {verifyReport} from './verify-report.mjs';

const input = JSON.parse(readFileSync('example.json','utf8'));
const saved = JSON.parse(readFileSync('proof/review/report.json','utf8'));
const load = key=>readFileSync('proof/review/'+key+'.json');
const [one,two] = Object.keys(saved.evidence);
verifyReport(input,saved,load);

// A genuine receipt for the wrong card should fail just like a damaged one.
assert.throws(()=>verifyReport(input,saved,k=>load(k===one?two:k)),/wrong query/);
const wrong = structuredClone(saved);
wrong.evidence[one].objectId=saved.evidence[two].objectId;
assert.throws(()=>verifyReport(input,wrong,load),assert.AssertionError);
const changed = structuredClone(saved);
changed.decision.action='APPROVE';
assert.throws(()=>verifyReport(input,changed,load),/recomputed/);
const missing = structuredClone(saved);
delete missing.evidence[two];
assert.throws(()=>verifyReport(input,missing,load),assert.AssertionError);
console.log('PASS: saved review verified; swapped receipt, wrong object, altered decision and missing rule rejected');
