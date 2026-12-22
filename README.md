# Two calendars, one cell

A bilingual English and Spanish Knolo pack for an agent that checks date columns before a CSV import. The same cell, `04/05/2026`, can change a shipment date by 29 days. Ask the exporter which order applies. Keep the original value until the answer is known.

| Incoming value | Column contract | Decision |
|---|---|---|
| 04/05/2026 | unknown | Ask whether May 4 or April 5 was intended |
| 04/05/2026 | MDY | 2026-04-05 |
| 13/08/2026 | MDY | Flag an order conflict |
| 29/02/1900 | DMY | Reject an invalid calendar day |

## Try it without installing anything

Open a local copy of [index.html](index.html). Switch between English and Spanish, edit one value per line and compare the two calendars. A JSON download preserves the review. The page uses the same decision code as the CLI and makes no network requests.

In [the sample](example.json), row 2 can only be day-first and row 3 can only be month-first. These two rows alone disprove a single slash order. Removing either witness still leaves row 1 ambiguous. Choose a declared order only after asking the source owner.

**En español.** Las filas 2 y 3 exigen órdenes opuestos. Solicita una exportación corregida o separa las fuentes. Una fecha vecina nunca resuelve una celda ambigua.

## Agent contract

Run `node report.mjs example.json` with Node 24, or pipe JSON to `node report.mjs -`. Pass a nonempty array of raw strings in `values` and optionally `order` (DMY, MDY or UNKNOWN). Use the [expected response](decision.json) as a fixture. Row numbers start at 1. This is a column check after CSV parsing.

| Action in priority order | Next step |
|---|---|
| SPLIT_OR_CORRECT | Inspect the two row numbers in conflict, one per required order. Other issues may coexist. |
| REPAIR | Correct invalid dates, formats or violations of a declared order at source. |
| CONFIRM_ORDER | Ask which of the two distinct ISO candidates was intended. |
| READY | Only now is the complete iso array present. |

The batch check adds a conservative release rule to the individual cell rules. Invalid cells are never evidence for an order. ISO dates bypass slash order. The parser excludes timestamps, serial numbers and whitespace normalization.

## Verify the evidence

Use Node.js 24 and npm. After the dependency install all checks run locally.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run replay
```

The replay rebuilds the files-only image and compares both the build and Box export to the archived bytes. It runs four fixed searches from [rules.json](rules.json), reads each full object with knolo_get and compares its text with the matching note. For each search it exports, verifies and cites a fresh receipt. Only after all four checks pass does it write the sample decision and evidence references to a new work/replay-*/report.json. Receipt IDs vary. The archived proof below covers one reference query. Receipts establish retrieval integrity. Independent tests check the decision logic.

Use `npm run demo` to regenerate the offline page. Tests reject an out-of-date page or a damaged pack. The offline page and standalone CLI run without MCP and do not issue receipts.

Tests cover all 146,097 days of a Gregorian cycle and 30,000 four-cell batch and order combinations against hand-labelled interpretations.

## Evidence

- Image SHA-256 `1411c93663a704ec00c0b15793821aa9358c68970db8fa977d93fc0db85d9635`
- stateRoot `sha256-62a91112bdf377ec6316dfe6ed93d921e67af8b20d7b7d9550c01ca55379d798`
- [Receipt](proof/receipt.json) · [Verification](proof/verify.json) · [Citation](proof/cite.json)

The receipt checks the integrity of retrieval. The date decisions are tested separately in test.mjs.

## License and disclosure

Apache-2.0. An AI agent produced and tested the notes, code and proof for the Knolo Open-Source Challenge, Lane 3. All examples are synthetic.
