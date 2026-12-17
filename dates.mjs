// Narrow import contract. No locale detection or clock conversion.
function calendar(year, month, day) {
  const y = Number(year), m = Number(month), d = Number(day);
  const leap = y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0);
  const last = [0,31,leap ? 29 : 28,31,30,31,30,31,31,30,31,30,31];
  return y > 0 && m >= 1 && m <= 12 && d >= 1 && d <= last[m]
    ? [year,month,day].join('-') : null;
}

export function review(raw, order = 'UNKNOWN') {
  if (!['DMY','MDY','UNKNOWN'].includes(order)) throw new TypeError('Unknown column order');
  const invalid = rule => ({raw, status:'invalid', rule});
  if (typeof raw !== 'string') return invalid('FORMAT');
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  if (iso) return calendar(...iso.slice(1)) ? {raw,status:'ok',date:raw} : invalid('VALID');
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw);
  if (!match) return invalid('FORMAT');
  const [,a,b,y] = match;
  const choices = {DMY:calendar(y,b,a), MDY:calendar(y,a,b)};
  if (order !== 'UNKNOWN') {
    if (choices[order]) return {raw,status:'ok',date:choices[order]};
    return invalid(choices.DMY || choices.MDY ? 'ORDER' : 'VALID');
  }
  const unique = new Set(Object.values(choices).filter(Boolean));
  if (unique.size === 0) return invalid('VALID');
  if (unique.size === 1) return {raw,status:'ok',date:[...unique][0]};
  return {raw,status:'review',rule:'ASK',choices};
}
