# Who won the campaign?

A bilingual English and Spanish Knolo pack for an agent checking a marketing report before recommending a budget change. All data is synthetic. Built with AI assistance for [Knolo Challenge, Lane 3](https://github.com/HiveForensics-AI/knolo-core/issues/294). Apache-2.0.

| Channel | A conversions / visitors | B conversions / visitors | Higher rate |
|---|---:|---:|---|
| Search | 90 / 100 | 800 / 1,000 | A |
| Display | 200 / 1,000 | 10 / 100 | A |
| Pooled | 290 / 1,100 | 810 / 1,100 | B |
| Same mix, 50% each channel | 55% | 45% | A |

B received far more search traffic. The pooled result gives B 73.64% and A 26.36%, even though A leads in both channels. Check assignment and tracking before moving a budget. In Knolo search for **traffic reversal** or **inversión por composición**. The other notes cover comparable populations, exact comparisons and shared weights.

**En español.** La versión B recibió más visitas del canal con mayor conversión. El total favorece a B aunque A gane en ambos canales. Revisa la asignación del tráfico y la medición antes de recomendar cambios de presupuesto.

## Try it without installing anything

Open a local copy of [index.html](index.html). Edit the counts, switch between English and Spanish, simulate the smallest single-cell change and undo it. The page runs the CLI decision code without network requests. Save the JSON review to inspect the original counts, channel weights and hypothetical change.

**How fragile is the flag?** Reclassifying 10 Search A conversions as non-conversions makes 80/100 equal 800/1,000. Nine changes in any one cell cannot break this reversal. This is a hypothetical sensitivity check. It supplies no evidence that records are wrong.

## Agent contract

Run `node report.mjs example.json` with Node 24, or pipe a JSON array to `node report.mjs -`. Compare the [expected decision](decision.json). HOLD_REVERSAL pauses a pooled winner recommendation. REVIEW_MIXED_OR_TIED calls for inspection. CHECK_ASSIGNMENT still requires a human check of eligibility and assignment. No action authorizes a budget change.

For a strict reversal the agent checks every arm in each channel. If its rate is a/n and the other is b/m, changing one outcome moves the signed gap a×m − b×n by exactly m. The minimum to reach or cross zero is ceil(|gap|/m). Repeat for pooled counts, discard infeasible changes and choose the smallest feasible result. Those are all the ways one cell can break the strict flag with fixed traffic. The code rechecks the witness in a fresh audit. Ties between witnesses use traversal order. This takes linear time in channel count.

## Input details

Node.js 24 is sufficient for the analysis. In a terminal run `node audit.mjs example.json` and compare the output with [the saved report](example-report.json). To use other data, supply a JSON array with at least two unique channel names. Each arm has two integer counts in order, conversions and visitors. Count at most one conversion per visitor. Keep each visitor in just one row and arm. Check that denominators and observation windows match in meaning.

The strict flag requires all channels to agree and the pooled comparison to point the other way. Calculations use exact integer products for direction. Rates and shared weights are floating-point summaries. A false flag still permits mixed results or ties. Neither outcome establishes statistical significance or causality.

The report copies the original counts so later edits to an input row cannot change the evidence behind a result. To keep the adjusted rates in [0, 1], the calculation accumulates weighted counts with 112 fractional bits before dividing by total traffic. Nine equal channels at full conversion now return exactly 1. The tests check both adjusted rates against an independent fraction for every small table, including ties.

## Verify the evidence

Use Node.js 24 and npm. After the dependency install all checks run locally.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run replay
```

The replay rebuilds the files-only image and compares both the build and Box export to the archived bytes. It runs four fixed searches from [rules.json](rules.json), reads each full object with knolo_get and compares its text with the matching note. For each search it exports, verifies and cites a fresh receipt. Only after all four checks pass does it write the sample decision and evidence references to a new work/replay-*/report.json. Receipt IDs vary. The archived proof below covers one reference query. Receipts establish retrieval integrity. Independent tests check the decision logic.

Use `npm run demo` to regenerate the offline page. Tests reject an out-of-date page or a damaged pack. The offline page and standalone CLI run without MCP and do not issue receipts.

Tests check 38,416 small tables and additional skewed examples. An independent exhaustive check tries 725,132 alternative counts across 391 strict reversals, including a case where the cheapest change ties the pooled result.

- SHA-256 `611ea0b0d9a59d17e52f1b8f631b6e91b88d229ca078b8e7f8fdc2e95c9777ed`
- stateRoot `sha256-423641d64eced052b06eec568a8b5f906ec7955cac7c869fa6bff457d483c0f6`
- [Verified query](proof/verify.json) · [Citation](proof/cite.json) · [Receipt](proof/receipt.json)
