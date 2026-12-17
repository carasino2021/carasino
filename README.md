# Two calendars, one cell

A bilingual English and Spanish Knolo pack for an agent that checks date columns before a CSV import. The same cell, `04/05/2026`, can change a shipment date by 29 days. Ask the exporter which order applies. Keep the original value until the answer is known.

| Incoming value | Column contract | Decision |
|---|---|---|
| 04/05/2026 | unknown | Ask whether May 4 or April 5 was intended |
| 04/05/2026 | MDY | 2026-04-05 |
| 13/08/2026 | MDY | Flag an order conflict |
| 29/02/1900 | DMY | Reject an invalid calendar day |

## Quick check

Use Node.js 24 and npm. Dependency installation requires a network connection. All checks then run locally.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node test.mjs
bash replay.sh
```

The second command tests 146,097 dates in a Gregorian cycle, boundary errors and the exact saved receipt. It also changes a byte in a temporary copy of the image and expects verification to fail. The third command independently builds from the four notes, exports only the files scope, mounts it in Knolo MCP and searches for `ambiguous dates`. It checks for one full match, exports the audit record and runs verify and cite. Each new run saves its own evidence in work/query.*. Build times and receipt IDs may change. Verify the original receipt against its own image.

## Using it in an import

Call `review(raw, order)` from dates.mjs on each original cell after parsing the CSV. Pass DMY, MDY or UNKNOWN. For an ASK result, search the pack for “ambiguous dates” or “fechas ambiguas” and ask the owner to choose a column order. For ORDER search “declared order”, for VALID use “calendar validation” and for FORMAT use “date-only grammar”. Never silently assign an order based on country. This demo handles date strings only. It excludes timestamps, time zones and spreadsheet serial numbers.

## Evidence

- Image SHA-256 `1411c93663a704ec00c0b15793821aa9358c68970db8fa977d93fc0db85d9635`
- stateRoot `sha256-62a91112bdf377ec6316dfe6ed93d921e67af8b20d7b7d9550c01ca55379d798`
- [Receipt](proof/receipt.json) · [Verification](proof/verify.json) · [Citation](proof/cite.json)

The receipt checks the integrity of retrieval. The date decisions are tested separately in test.mjs.

## License and disclosure

Apache-2.0. An AI agent produced and tested the notes, code and proof for the Knolo Open-Source Challenge, Lane 3. All examples are synthetic.
