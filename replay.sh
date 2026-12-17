#!/usr/bin/env bash
set -euo pipefail
export PATH="$PWD/node_modules/.bin:$PATH"
node build.mjs
cfg="$PWD/work/out/knolo-mcp.json"
dir="$(mktemp -d "$PWD/work/query.XXXXXX")"
knolo-box export --config "$PWD/work/box.json" --out "$dir" --scope files --license Apache-2.0
node -e 'const fs=require("fs");const c=JSON.parse(fs.readFileSync(process.argv[1])); c.auditDir=process.argv[2]+"/audit"; fs.mkdirSync(c.auditDir); fs.writeFileSync(process.argv[2]+"/config.json",JSON.stringify(c));' "$cfg" "$dir"
knolo-mcp --config "$dir/config.json" <<'RPC'
{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-03-26","capabilities":{},"clientInfo":{"name":"mix-review","version":"1.0.0"}}}
{"jsonrpc":"2.0","method":"notifications/initialized"}
{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"knolo_search","arguments":{"query":"traffic reversal","limit":1}}}
RPC
records=("$dir"/audit/qr_*.json)
test "${#records[@]}" = 1
id=$(node -e 'const rec=JSON.parse(require("fs").readFileSync(process.argv[1])); if(rec.hitCount!==1 || rec.match!=="all")process.exit(1); console.log(rec.receiptId)' "${records[0]}")
knolo receipt export "$id" --config "$dir/config.json" --out "$dir/receipt.json"
knolo receipt verify "$dir/receipt.json" --pack "$dir/files.v5" | tee "$dir/verify.json"
knolo receipt cite "$dir/receipt.json" --pack "$dir/files.v5" | tee "$dir/cite.json"
