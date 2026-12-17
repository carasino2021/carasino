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
export function audit(rows) {
  if (!Array.isArray(rows) || rows.length < 2) throw new TypeError('At least two matched channels required');
  const labels = new Set();
  let A = [0n,0n], B = [0n,0n];
  const channels = rows.map(row => {
    const name = row?.channel;
    if (typeof name !== 'string' || !name.trim() || labels.has(name.trim())) throw new TypeError('Missing or duplicate channel');
    labels.add(name.trim());
    const a = counts(row.A), b = counts(row.B);
    A = add(A,a);
    B = add(B,b);
    return {channel:name.trim(),A:row.A,B:row.B,higher:compare(a,b)};
  });
  const higher = compare(A,B);
  const strictReversal = higher !== 'tie' && channels.every(v => v.higher === (higher === 'A' ? 'B' : 'A'));
  const adjusted = {A:0,B:0};
  for (const c of channels) {
    c.weight = Number(BigInt(c.A[1])+BigInt(c.B[1])) / Number(A[1]+B[1]);
    for (const arm of ['A','B']) adjusted[arm] += c.weight * ratio(c[arm]);
  }
  return {strictReversal,pooled:{higher,A:A.map(String),B:B.map(String),rateA:ratio(A),rateB:ratio(B)},adjusted,channels};
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  console.log(JSON.stringify(audit(JSON.parse(readFileSync(process.argv[2] ?? 'example.json','utf8'))),null,2));
}
