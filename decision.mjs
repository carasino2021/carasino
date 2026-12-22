import {audit} from './audit.mjs';

// Change outcomes in one arm of one channel, keeping all denominators fixed.
// Each edit changes the signed cross product by exactly the other denominator.
export function decide(rows) {
  const report = audit(rows);
  const {channels, pooled} = report;
  const action = report.strictReversal ? 'HOLD_REVERSAL' :
    channels.every(c => c.higher === pooled.higher && c.higher !== 'tie') ?
    'CHECK_ASSIGNMENT' : 'REVIEW_MIXED_OR_TIED';
  if (!report.strictReversal) return {action, ...report, sensitivity:null};
  let best = null;
  for (const cell of channels) {
    for (const arm of ['A','B']) {
      const [from, visitors] = cell[arm];
      for (const scope of ['channel','pooled']) {
        const table = scope === 'channel' ? cell : pooled;
        const [a,n] = table[arm].map(BigInt);
        const [b,m] = table[arm === 'A' ? 'B' : 'A'].map(BigInt);
        const gap = a*m - b*n;
        const edits = ((gap > 0n ? gap : -gap) + m - 1n) / m;
        const to = BigInt(from) + (gap > 0n ? -edits : edits);
        if (to < 0n || to > BigInt(visitors) || (best && edits >= BigInt(best.edits))) continue;
        best = {channel:cell.channel,arm,scope,from,to:Number(to),edits:Number(edits)};
      }
    }
  }
  const scenario = channels.map(({channel,A,B}) => ({channel,A:[...A],B:[...B]}));
  scenario.find(c => c.channel === best.channel)[best.arm][0] = best.to;
  const check = audit(scenario);
  if (check.strictReversal) throw new Error('Counterexample failed verification');
  const after = {pooled:check.pooled.higher,channel:check.channels.find(c => c.channel === best.channel).higher};
  return {action,...report,sensitivity:{...best,after}};
}
