#!/bin/bash
# tr.sh TAG "INIT js"
D=/home/claude/work/live/in2; rm -f $D/*; cd /root/mz-sim; LV=$D MZ_PORT=8802 MZ_SIM=/root/mz-sim INIT="$2" TTAG=$1 nohup python3 -u /home/claude/work/live/live.py > /home/claude/work/live/log2.txt 2>&1 &
D=/home/claude/work/live/in2; for i in $(seq 1 200); do [ -f $D/READY ] && break; sleep 2; done; TTAG=$1 LV=$D bash /home/claude/work/live/go.sh truth 1500 < /home/claude/work/live/truth.py > /home/claude/work/opt/truth_$1.txt; pkill -f live.py; pkill -9 -f chrom; echo done >> /home/claude/work/opt/truth_$1.txt
