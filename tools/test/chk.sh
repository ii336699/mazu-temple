#!/bin/bash
# 語法檢查：把 public/index.html 裡每一段 <script> 抽出來用 node --check 跑一次。
#   bash tools/test/chk.sh        → 印 SYNTAX OK 或出錯的那段
# 伺服器另外跑：node --check src/worker.js
cd "$(dirname "$0")/../.." && python3 - <<'P'
import re, subprocess, tempfile, os
s = open('public/index.html').read()
bad = 0
d = tempfile.mkdtemp()
for i, b in enumerate(re.findall(r'<script>(.*?)</script>', s, re.S)):
    p = os.path.join(d, 's.js'); open(p, 'w').write(b)
    r = subprocess.run(['node', '--check', p], capture_output=True, text=True)
    if r.returncode: bad = 1; print('script', i, r.stderr[:900])
print('SYNTAX OK' if not bad else 'BAD')
P
node tools/test/unit/hairdye.test.cjs || echo 髮色測試沒過
node tools/test/unit/head2.test.cjs || echo 頭型測試沒過
node tools/test/unit/pgift-myst.test.cjs || echo 玩家送神秘昆蟲測試沒過
node tools/test/unit/people-colour.test.cjs || echo 人物顏色測試沒過
node tools/test/unit/sched-gift.test.cjs || echo 定時贈送測試沒過
node tools/test/unit/ny-sched.test.cjs || echo 跨年排程測試沒過
node tools/test/unit/yunhu-furn.test.cjs || echo 家具編號、廚房衛浴組裝沒過
node tools/test/unit/yunhu-ghost.test.cjs || echo 西山有鬼測試沒過
# 部署時會先跑的組裝（在暫存資料夾裡試一次；這裡沒過，網站就不會更新）
R=$PWD; B=$(mktemp -d); mkdir "$B/public"; cp -r atelier-v2 cozy prism couture src "$B/"; cp public/index.html "$B/public/"; [ -d hair-c6 ] && cp -r hair-c6 "$B/" && cp public/hair3-tianhou6.glb "$B/public/"
if (cd "$B" && node atelier-v2/build.cjs && node cozy/build.cjs && node prism/build.cjs && node couture/build.cjs && { [ ! -f hair-c6/build.cjs ] || env -u CF_WORKERS_BRANCH node hair-c6/build.cjs; } && node --check public/couture-v1/set.js && node "$R/tools/test/unit/code55.test.cjs" public/index.html && node couture/test-client.cjs public/index.html && node couture/test-worker.cjs src/worker.js && node couture/test-chair.cjs src/worker.js && node couture/test-storm.cjs "$R/tools/test/sim/lib/three.min.js" && node --check public/prism-v13.js && node prism/test-prism-worker.cjs src/worker.js) > "$B/log" 2>&1 && node --check "$B/src/worker.js"; then echo 組裝 OK; else echo 組裝失敗; grep -m1 Error "$B/log"; fi
rm -rf "$B"
# 跟正式站一模一樣：照 wrangler.jsonc 的每一步組裝（含跨年禮包、燈飾、新髮型、Annie），再檢查存檔代碼、髮型、跨年禮包
F=$(mktemp -d); (tar --exclude=.git --exclude='*.mp3' --exclude='*.mp4' --exclude='*.ktx2' -cf - .) | tar -xf - -C "$F"
if (cd "$F" && env -u CF_WORKERS_BRANCH bash -e -c "$(node -p 'require("fs").readFileSync("wrangler.jsonc","utf8").match(/"command": "([^"]+)"/)[1]')" && node --check src/worker.js && node tools/test/unit/code55.test.cjs public/index.html && node newyear27/test.cjs && node couture/test-worker.cjs src/worker.js && node couture/test-chair.cjs src/worker.js && node prism/test-prism-worker.cjs src/worker.js) > "$F/log" 2>&1; then echo 正式站完整組裝 OK; else echo 正式站完整組裝失敗; grep -m2 Error "$F/log"; fi
rm -rf "$F"
node tools/test/unit/annie-hair.test.cjs || echo 髮型、Annie、主委贈送的測試沒過
node tools/test/unit/cloud-mount.test.cjs || echo 雲朵坐騎測試沒過
