import {parseInput} from './input.mjs';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function counts(pair) {
  if (!Array.isArray(pair) || pair.length !== 2 ||
      !Number.isSafeInteger(pair[0]) || !Number.isSafeInteger(pair[1]) ||
      pair[1] <= 0 || pair[0] < 0 || pair[0] > pair[1]) {
    throw new TypeError('Expected [conversions, visitors] with 0 <= conversions <= visitors and visitors > 0');
  }
  return pair.map(BigInt);
}
function compare([a,n],[b,m]) {
  const d = b*n - a*m;
  return d > 0n ? 'B' : d < 0n ? 'A' : 'tie';
}
const ratio = ([events, visitors]) => Number(events)/Number(visitors);
const add = ([a,n],[b,m]) => [a+b,n+m];
// Keep 53 bits of output precision even at the smallest nonzero input rate
// (about 2^-53). The extra bits keep rounding well below that threshold.
const scale = 1n << 112n;
function weightedCount([events, visitors], traffic) {
  return (events * traffic * scale + visitors / 2n) / visitors;
}
export function audit(rows) {
  if (!Array.isArray(rows) || rows.length < 2) throw new TypeError('At least two matched channels required');
  const labels = new Set();
  let A = [0n,0n], B = [0n,0n];
  let weightedA = 0n, weightedB = 0n;
  const channels = Array.from(rows, row => {
    const name = row?.channel;
    if (typeof name !== 'string' || !name.trim() || labels.has(name.trim())) throw new TypeError('Missing or duplicate channel');
    labels.add(name.trim());
    const a = counts(row.A), b = counts(row.B);
    A = add(A,a);
    B = add(B,b);
    const traffic = a[1] + b[1];
    weightedA += weightedCount(a,traffic);
    weightedB += weightedCount(b,traffic);
    return {channel:name.trim(),A:a.map(Number),B:b.map(Number),higher:compare(a,b)};
  });
  const higher = compare(A,B);
  const strictReversal = higher !== 'tie' && channels.every(v => v.higher === (higher === 'A' ? 'B' : 'A'));
  const total = A[1]+B[1];
  const denominator = Number(total * scale);
  const adjusted = {A:Number(weightedA)/denominator,B:Number(weightedB)/denominator};
  for (const c of channels) {
    c.weight = Number(BigInt(c.A[1])+BigInt(c.B[1])) / Number(total);
  }
  return {strictReversal,pooled:{higher,A:A.map(String),B:B.map(String),rateA:ratio(A),rateB:ratio(B)},adjusted,channels};
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(audit(parseInput(readFileSync(process.argv[2] ?? 'example.json','utf8'))),null,2));
}
