# 照時間點看：fe.py 名字 秒 秒 秒…（中間真的一格一格走過去）
from fm import *
import sys
tag=sys.argv[1]; ts=[float(a) for a in sys.argv[2:] if not a.startswith('-')]; TALL='-t' in sys.argv
if '-r' not in sys.argv: start(); js("window.__rt=0")
ns=[]; t=max(0,ts[0]-2.0)
js("(()=>{const f=LakeStory.film.dev.on;f.hold=true;f.t=%g;f.shot=-9})()"%t); run(60); js("LakeStory.film.dev.on.hold=false")
for x in ts:
    run(max(0,int((x-t)*1000))); t=x; js("LakeStory.film.dev.on.hold=true;LakeStory.film.dev.on.t=%g;window.__rt=1;window.__draw=1"%x); run(120); js('window.__rt=0;window.__draw=0'); n='%s_%04d'%(tag,int(x*10)); shot(n); ns.append(n); js("LakeStory.film.dev.on.hold=false")
print(c({'log':1}).get('log')); sheet(tag,6 if TALL else 3,270 if TALL else 600,*ns)
