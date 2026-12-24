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
node tools/test/prices.mjs --check
node tools/test/guard.mjs | tail -1
