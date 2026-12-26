#!/bin/bash
# 重新開測試瀏覽器：up.sh 埠 寬x高（只關自己開的那一個）
cd /tmp/cave; [ -f pid$1 ] && kill $(cat pid$1) 2>/dev/null; sleep .5
setsid nohup python3 srv.py $1 ${2:-390x844} ${3:-http://127.0.0.1:8780} > srv$1.log 2>&1 & echo $! > pid$1
for i in $(seq 20); do grep -q ready srv$1.log 2>/dev/null && break; sleep .7; done; cat srv$1.log
