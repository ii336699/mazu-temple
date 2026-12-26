# 一格一格演給我看：fs.py 名字 [格...] [-t 直的]
from fm import *
import sys,json
TALL='-t' in sys.argv
def play(i,us,tag):
    q=js("(()=>{const q=LakeStory.film.dev.SHOTS[%d];return [q.k,q.at]})()"%i); ns=[]
    js("(()=>{const f=LakeStory.film.dev.on;f.hold=true;f.t=%g;f.shot=-9})()"%(q[1]-.02)); run(60); js("LakeStory.film.dev.on.hold=false"); t=-.02
    for u in us:
        run(max(0,int((2+u-t)*1000))); t=2+u; js("LakeStory.film.dev.on.hold=true"); n='%s_%s%d'%(tag,q[0],int(u*10)); run(60); shot(n); ns.append(n); js("LakeStory.film.dev.on.hold=false")
    return ns
if __name__=='__main__':
    tag=sys.argv[1]; want=[a for a in sys.argv[2:] if not a.startswith('-')]
    if '-r' not in sys.argv: start(); js("window.__rt=0")
    ks=js("LakeStory.film.dev.SHOTS.map(q=>q.k)"); ns=[]
    for i,k in enumerate(ks):
        if want and k not in want: continue
        ns+=play(i,(-.5,1.0,3.2),tag)
    print(c({'log':1}).get('log')); sheet(tag,6 if TALL else 3,260 if TALL else 560,*ns)
