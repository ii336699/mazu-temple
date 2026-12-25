from g import *
import sys
# top.py x z 半徑 名稱 ：從正上方看一塊地
x,z,r,n=float(sys.argv[1]),float(sys.argv[2]),float(sys.argv[3]),sys.argv[4]
js("""(()=>{const X=Lake.ctx,H=LakeStory.H;window.__h0=H.cam;H.cam={fix:1,apply(){const c=X.camera,y=X.zone.ground(%g,%g)+%g/Math.tan(c.fov*Math.PI/360)/Math.min(1,c.aspect);c.position.set(%g,y,%g+.01);c.lookAt(%g,0,%g)}}})()"""%(x,z,r,x,z,x,z)); run(100); shot(n); js("LakeStory.H.cam=null"); run(60)
