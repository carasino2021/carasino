import {review} from './dates.mjs';

// The batch is atomic. A neighbouring date never resolves an ambiguous cell.
export function decide({values, order = 'UNKNOWN'}) {
  if (!Array.isArray(values) || !values.length) throw new TypeError('Expected a non-empty values array');
  const first = {};
  const rows = Array.from(values, (raw, i) => {
    const row = i + 1;
    const result = review(raw, order);
    const DMY = review(raw, 'DMY').date ?? null;
    const MDY = review(raw, 'MDY').date ?? null;
    if (DMY && !MDY) first.DMY ??= row;
    if (MDY && !DMY) first.MDY ??= row;
    return {...result,row,DMY,MDY};
  });
  const conflict = first.DMY && first.MDY ? first : null;
  const issues = rows.filter(r => r.status !== 'ok').map(({row,rule}) => ({row,rule}));
  const action = conflict ? 'SPLIT_OR_CORRECT' :
    issues.some(i => i.rule !== 'ASK') ? 'REPAIR' :
    issues.length ? 'CONFIRM_ORDER' : 'READY';
  const result = {action,order,conflict,issues,rows};
  if (action === 'READY') result.iso = rows.map(r => r.date);
  return result;
}
