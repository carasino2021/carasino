import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const read = name => readFileSync(name,'utf8');
const core = ['audit.mjs','decision.mjs'].map(name => read(name)
  .split('if (process.argv[1]')[0].replace(/^import .*$/gm,'').replace(/^export /gm,'').trim()).join('\n\n');
const rules = Object.entries(JSON.parse(read('rules.json'))).map(([key,[query,name]]) =>
  ({key,query,text:read('notes/'+name)}));
const data = JSON.stringify({rules,sample:JSON.parse(read('example.json'))}).replaceAll('<','\\u003c');
const output = read('demo.template.html').replace('/* ENGINE */',()=>core+'\nconst {rules,sample} = '+data+';');
if (process.argv.includes('--check')) assert.equal(read('index.html'),output,'Rebuild with npm run demo');
else writeFileSync('index.html',output);
