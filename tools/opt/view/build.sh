# mods → packed files → pictures and list → page
set -e; cd /home/claude/work/opt; python3 mods.py >/tmp/mods.txt; rm -rf view2; node --max-old-space-size=5000 viewpack.mjs /home/claude/work/opt/view2 > /tmp/vp.txt; tail -1 /tmp/vp.txt | cut -c1-60; python3 viewfin.py; cp view_index.html view2/index.html
