import {parseInput} from './input.mjs';
import {readFileSync} from 'node:fs';
import {decide} from './decision.mjs';
const file = process.argv[2] ?? 'example.json';
const input = parseInput(readFileSync(file === '-' ? 0 : file, 'utf8'));
console.log(JSON.stringify(decide(input), null, 2));
