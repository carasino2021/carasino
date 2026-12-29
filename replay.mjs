import {parseInput} from './input.mjs';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync, readdirSync, mkdtempSync, mkdirSync} from 'node:fs';
import {resolve, join} from 'node:path';
import {execFileSync, spawn} from 'node:child_process';
import {createInterface} from 'node:readline';
import {decide} from './decision.mjs';
import {verifyReport} from './verify-report.mjs';

const read = path => JSON.parse(readFileSync(path,'utf8'));
const node = (...args) => execFileSync(process.execPath,args,{encoding:'utf8',timeout:30000});
const source = process.argv[2];
const input = parseInput(readFileSync(source === '-' ? 0 : source ?? 'example.json','utf8'));
const decision = decide(input);
if (source === undefined) assert.deepEqual(decision, read('decision.json'));
mkdirSync('work',{recursive:true});
const run = mkdtempSync(resolve('work/replay-'));
const file = name => join(run,name);
const save = (name,obj) => writeFileSync(file(name),JSON.stringify(obj,null,2)+'\n');
const pin = read('proof/cite.json').pack;
const rules = Object.entries(read('rules.json'));
assert.equal(rules.length,4);
node('build.mjs');
node('node_modules/@knolo/box/bin/knolo-box.mjs','export','--config',resolve('work/box.json'),
     '--out',run,'--scope','files','--license','Apache-2.0');
const pack = file('files.v5');
for (const image of [pack,'work/out/files.v5']) {
  assert.ok(readFileSync(image).equals(readFileSync('proof/files.v5')), 'Image differs from pinned bytes');
}
const config = read('work/out/knolo-mcp.json');
const auditDir = file('audit');
mkdirSync(auditDir);
save('config.json',{...config,auditDir});
const cfg = file('config.json');
const server = spawn(process.execPath,['node_modules/@knolo/mcp/bin/knolo-mcp.mjs','--config',cfg],
  {stdio:['pipe','pipe','inherit'],timeout:30000});
const lines = createInterface({input:server.stdout})[Symbol.asyncIterator]();
let seq = 0;
async function request(method,params) {
  const msg = {jsonrpc:'2.0',method,params,id:++seq};
  server.stdin.write(JSON.stringify(msg)+'\n');
  while (true) {
    const {done,value:line} = await lines.next();
    if (done) break;
    const response = JSON.parse(line);
    if (response.id === undefined) continue;
    assert.equal(response.id,seq);
    assert.ok(!response.error && !response.result.isError,line);
    return response.result.structuredContent ?? response.result;
  }
  throw new Error('MCP closed before replying');
}
const tool = (name,args) => request('tools/call',{name,arguments:args});
const hits = new Map();
try {
  await request('initialize',{protocolVersion:'2025-03-26',capabilities:{},clientInfo:{name:'pack-review',version:'1.0.0'}});
  server.stdin.write(JSON.stringify({jsonrpc:'2.0',method:'notifications/initialized'})+'\n');
  for (const [key,[query,name]] of rules) {
    const result = await tool('knolo_search',{query,limit:1});
    assert.equal(result.hits.length,1,query);
    const {imageId,objectId,stateRoot} = result.hits[0];
    assert.equal(stateRoot,pin.stateRoot);
    const card = await tool('knolo_get',{imageId,objectId,stateRoot});
    assert.equal(card.objectId,objectId);
    assert.ok(card.content.startsWith('source: notes/'+name+'\n'),query);
    const body = card.content.slice(card.content.indexOf('\n\n')+2);
    assert.equal(body.trimEnd(),readFileSync('notes/'+name,'utf8').trimEnd());
    hits.set(key,{objectId,query,name});
  }
} finally {
  server.stdin.end();
}
const records = readdirSync(auditDir).filter(s=>/^qr_.*\.json$/.test(s)).map(s=>read(join(auditDir,s)));
assert.equal(records.length,4);
const cli = (...args) => JSON.parse(node('node_modules/@knolo/cli/bin/knolo.mjs','receipt',...args));
const evidence = {};
for (const [key,{objectId,query,name}] of hits) {
  const record = records.find(r=>r.query===query);
  assert.equal(record?.match,'all',query);
  assert.equal(record.hitCount,1);
  assert.equal(record.returned[0].objectId,objectId);
  const bundle = file(key+'.json');
  cli('export',record.receiptId,'--config',cfg,'--out',bundle);
  const verification = cli('verify',bundle,'--pack',pack);
  assert.equal(verification.ok,true);
  assert.equal(verification.decision,'allow');
  assert.equal(verification.receiptId,record.receiptId);
  const citation = cli('cite',bundle,'--pack',pack);
  assert.deepEqual(citation.pack,pin);
  save(key+'-verify.json',verification);
  save(key+'-cite.json',citation);
  evidence[key] = {query,name,objectId,receiptId:record.receiptId,bundleSha256:citation.bundleSha256};
  console.log('Verified',key,query,record.receiptId);
}
const report = {pin,evidence,decision};
verifyReport(input,report,key=>readFileSync(file(key+'.json')));
save('report.json',report);
console.log(decision.action,file('report.json'));
