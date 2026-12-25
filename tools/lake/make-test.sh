#!/bin/bash
# 做雲湖測試站：最新的正式版＋雲湖地圖＋圖鑑「雲湖」分頁＋測試設定。分支 lake-test 不要併進 main（設定只給測試站用）。
# 用法：tools/lake/make-test.sh /home/claude/laketest
set -e
SRC=$(cd "$(dirname "$0")/../.." && pwd); T=$1
rm -rf "$T/public/three-maps"; cp -r "$SRC/public/three-maps" "$T/public/three-maps"
cp "$SRC/public/v35/lake-dex.js" "$T/public/v35/lake-dex.js"
python3 "$SRC/tools/lake/hook-dex.py" "$T/public/index.html"
python3 - "$T" <<'PY'
import sys,re
t=sys.argv[1]; p=t+'/package.json'; s=open(p).read(); s=re.sub(r'"wrangler": "[^"]+"','"wrangler": "4.173.1"',s); open(p,'w').write(s)
p=t+'/wrangler.jsonc'; s=open(p).read()
if '"previews"' not in s:
    i=s.rindex('}'); b=s[:i].rstrip(); b+=',\n  // 只給測試網址：每個測試站有自己的存檔，碰不到正式站\n  "previews": {\n    "durable_objects": { "bindings": [ { "name": "HALL", "class_name": "Hall" }, { "name": "LOBBY", "class_name": "Lobby" } ] },\n    "secrets_store_secrets": [ { "binding": "ADMIN_KEY", "store_id": "264cd6c49e2b47809468b5c44cb053b8", "secret_name": "mazu_admin_key" } ]\n  }\n}\n'; open(p,'w').write(b)
print('設定好了')
PY
