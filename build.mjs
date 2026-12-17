import {writeFileSync, mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {execFileSync} from 'node:child_process';
mkdirSync('work',{recursive:true});
const scopes = Object.fromEntries(['skills','memory','transcripts','files'].map(k=>[k,{roots:k==='files'?[resolve('notes')]:[]}]));
const config=resolve('work/box.json');
writeFileSync(config,JSON.stringify({scopes,output:resolve('work/out'),agents:['box'],grokHome:resolve('work/empty')}));
execFileSync(process.execPath,['node_modules/@knolo/box/bin/knolo-box.mjs','build','--config',config],{stdio:'inherit'});
