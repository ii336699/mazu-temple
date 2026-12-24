#!/bin/bash
# go.sh name < script   -> waits and prints output
D=${LV:-/home/claude/work/live/in}; n=$1; T=${2:-560}; rm -f $D/$n.out; cat > $D/$n.py.new; mv $D/$n.py.new $D/$n.py
for ((i=0;i<T*2;i++)); do [ -f $D/$n.out ] && { cat $D/$n.out; exit; }; sleep .5; done; echo TIMEOUT
