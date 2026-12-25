#!/bin/bash
# 重新開測試瀏覽器：up.sh 埠 寬x高
pkill -f "srv.py $1 " 2>/dev/null; sleep .5; cd .; (setsid nohup python3 srv.py $1 ${2:-390x844} > ./srv$1.log 2>&1 &); for i in 1 2 3 4 5 6 7 8 9 10; do grep -q ready ./srv$1.log 2>/dev/null && break; sleep .7; done; cat ./srv$1.log
