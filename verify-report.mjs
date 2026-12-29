import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {mountKnowledgeImageV5, verifyKnoloReceiptBundleV1} from '@knolo/core';
import {parseInput} from './input.mjs';
import {decide} from './decision.mjs';

const read = file => JSON.parse(readFileSync(file,'utf8'));
const readInput = file => parseInput(readFileSync(file,'utf8'));
const rules = read('rules.json');
const image = readFileSync('proof/files.v5');
const pin = read('proof/cite.json').pack;
const mounted = mountKnowledgeImageV5(image);

// Select paths from this pack's rules, never from fields supplied by a report.
export function verifyReport(input, report, loadBundle) {
  assert.deepEqual(report.pin, pin, 'Different image pin');
  assert.deepEqual(report.decision, decide(input), 'Decision differs from recomputed result');
  assert.deepEqual(Object.keys(report.evidence).sort(), Object.keys(rules).sort());
  const seen = new Set();
  for (const [key, [query, name]] of Object.entries(rules)) {
    const bytes = loadBundle(key);
    const bundle = JSON.parse(bytes.toString('utf8'));
    const verified = verifyKnoloReceiptBundleV1(bundle, image);
    assert.equal(verified.ok, true);
    assert.equal(verified.decision, 'allow');
    assert.equal(verified.stateRoot, pin.stateRoot);
    assert.equal(verified.byteSha256, pin.byteSha256);
    const {receipt} = bundle;
    assert.equal(receipt.query, query, key+' has the wrong query');
    assert.equal(receipt.match, 'all');
    assert.equal(receipt.hitCount, 1);
    assert.equal(receipt.returned.length, 1);
    const {objectId} = receipt.returned[0];
    const object = mounted.objects.find(obj=>obj.id===objectId);
    assert.equal(object?.kind, 'chunk');
    const card = Buffer.from(object.bytes).toString('utf8');
    assert.equal(card.split('\n')[0], 'source: notes/'+name);
    assert.equal(card.slice(card.indexOf('\n\n')+2).trimEnd(),readFileSync(join('notes',name),'utf8').trimEnd());
    assert(!seen.has(objectId), 'Each rule must have a distinct card');
    seen.add(objectId);
    const bundleSha256 = 'sha256-'+createHash('sha256').update(bytes).digest('hex');
    assert.deepEqual(report.evidence[key], {query, name, objectId, receiptId:verified.receiptId, bundleSha256});
  }
  assert.equal(seen.size, 4);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file='example.json', dir='proof/review'] = process.argv.slice(2);
  const report = read(join(dir,'report.json'));
  verifyReport(readInput(file), report, key=>readFileSync(join(dir,key+'.json')));
  console.log('Verified four independent card references and recomputed',report.decision.action);
}
