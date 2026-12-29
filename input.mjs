// Node 24 exposes the number's original spelling in the JSON reviver.
// A rounded decimal or underflow must never become an accepted event count.
export function parseInput(text) {
  return JSON.parse(text, (key, value, context) => {
    if (typeof value === 'number' &&
        (!Number.isSafeInteger(value) || !/^\d+$/.test(context?.source ?? ''))) {
      throw new TypeError('Expected unsigned safe integer literals in campaign JSON (Node 24)');
    }
    return value;
  });
}
