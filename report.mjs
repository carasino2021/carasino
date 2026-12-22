import {readFileSync} from 'node:fs';
import {decide} from './decision.mjs';
const file = process.argv[2] ?? 'example.json';
const input = JSON.parse(readFileSync(file === '-' ? 0 : file, 'utf8'));
console.log(JSON.stringify(decide(input), null, 2));
