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
  const result = {action,order,conflict,issues,rows,impact:compareOrders(rows)};
  if (action === 'READY') result.iso = rows.map(r => r.date);
  return result;
}

// Explain the cost of each possible contract without picking one.
// Both candidates have already passed calendar validation. UTC midnight
// avoids DST, and ISO strings preserve years 0001..0099 unlike Date.UTC(y,...).
function compareOrders(rows) {
  const rejected = {DMY:[], MDY:[]};
  let changed = 0, largestShift = null;
  for (const {row, DMY, MDY} of rows) {
    if (!DMY) rejected.DMY.push(row);
    if (!MDY) rejected.MDY.push(row);
    if (!DMY || !MDY || DMY === MDY) continue;
    changed++;
    const days = Math.abs(Date.parse(DMY) - Date.parse(MDY)) / 86400000;
    if (!largestShift || days > largestShift.days) largestShift = {row, days};
  }
  return {rejected, changed, largestShift};
}
