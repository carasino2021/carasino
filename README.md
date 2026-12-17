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

## Run locally

Node.js 24 is sufficient for the analysis. In a terminal run `node audit.mjs example.json` and compare the output with [the saved report](example-report.json). To use other data, supply a JSON array with at least two unique channel names. Each arm has two integer counts in order, conversions and visitors. Count at most one conversion per visitor. Keep each visitor in just one row and arm. Check that denominators and observation windows match in meaning.

The strict flag requires all channels to agree and the pooled comparison to point the other way. Calculations use exact integer products for direction. Rates and shared weights are floating-point summaries. A false flag still permits mixed results or ties. Neither outcome establishes statistical significance or causality.

The report copies the original counts so later edits to an input row cannot change the evidence behind a result. To keep the adjusted rates in [0, 1], the calculation accumulates weighted counts with 112 fractional bits before dividing by total traffic. Nine equal channels at full conversion now return exactly 1. The tests check both adjusted rates against an independent fraction for every small table, including ties.

## Reproduce the receipt

Install pinned tools once, then use Node and Bash locally.

```sh
npm ci --ignore-scripts --no-audit --no-fund
node test.mjs
bash replay.sh
```

The tests compare 38,416 small tables with an independent rate calculation, exercise malformed counts and high precision, verify the saved query and reject a changed image. The script builds a fresh files-only image from notes/, runs an MCP query and exports, verifies and cites its receipt under work/. Each replay creates a new receipt ID. The receipt verifies retrieval integrity. The analysis has separate tests.

- SHA-256 `611ea0b0d9a59d17e52f1b8f631b6e91b88d229ca078b8e7f8fdc2e95c9777ed`
- stateRoot `sha256-423641d64eced052b06eec568a8b5f906ec7955cac7c869fa6bff457d483c0f6`
- [Verified query](proof/verify.json) · [Citation](proof/cite.json) · [Receipt](proof/receipt.json)
