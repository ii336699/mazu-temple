# 同一個造型：左邊小鎮、右邊雲湖
from tn import *
import tn,base64,json,sys,struct,cv2,numpy as np
import g,lab
from bod import pack
def town_pic(name):
    r=ev("""(()=>{const av=meAv,R=renderer,S=scene,old=new T.Vector2();R.getSize(old);const pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(420,520,false);const p=av.root.position,a=av.root.rotation.y;const out=[];for(const d of [.35,2.6]){const c=new T.PerspectiveCamera(24,420/520,.05,400);c.position.set(p.x+Math.sin(a+d)*4,p.y+1.0,p.z+Math.cos(a+d)*4);c.lookAt(p.x,p.y+.72,p.z);c.updateMatrixWorld();R.render(S,c);out.push(R.domElement.toDataURL('image/jpeg',.92))}R.setPixelRatio(pr);R.setSize(old.x,old.y,false);return out})()""")
    if isinstance(r,str): print(r); return
    for i,u in enumerate(r): open('/tmp/cave/s/%s_%d.jpg'%(name,i),'wb').write(base64.b64decode(u.split(',',1)[1]))
def lake_pic(name,bin):
    b=base64.b64encode(open(bin,'rb').read()).decode()
    g.js("(async()=>{const s=atob('%s'),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);const d=await new Promise(ok=>{const r=indexedDB.open('mz.body',1);r.onupgradeneeded=()=>r.result.createObjectStore('b');r.onsuccess=()=>ok(r.result)});await new Promise(ok=>{const t=d.transaction('b','readwrite');t.objectStore('b').put({sig:'t',b:u.buffer},'me');t.oncomplete=ok});d.close();return 1})()"%b)
    lab.start(); lab.at(10); print(g.js("JSON.stringify([LakeMe.own,LakeMe.data&&[LakeMe.data.parts.length,LakeMe.data.tris,+LakeMe.data.h.toFixed(2)]])"),g.c({'log':1}).get('log'))
    lab.stage("put(A.me,-20.6,60.2,-1.45);A.stone.visible=false",20)
    import math
    for i,d in enumerate((.35,2.6)):
        a=-1.45+d; r=g.js("""(()=>{const X=Lake.ctx,R=X.renderer,T=THREE,old=new T.Vector2();R.getSize(old);const pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(420,520,false);const y=X.zone.ground(-20.6,60.2),c=new T.PerspectiveCamera(24,420/520,.08,900);c.position.set(-20.6+%g,y+1.0,60.2+%g);c.lookAt(-20.6,y+.72,60.2);c.updateMatrixWorld();for(let i=0;i<5;i++)(R.__o||R.render).call(R,X.scene,c);const u=R.domElement.toDataURL('image/jpeg',.92);R.setPixelRatio(pr);R.setSize(old.x,old.y,false);return u})()"""%(math.sin(a)*4,math.cos(a)*4))
        open('/tmp/cave/s/%s_%d.jpg'%(name,i),'wb').write(base64.b64decode(r.split(',',1)[1]))
if __name__=='__main__':
    n=sys.argv[1]; look=json.loads(sys.argv[2]); eq=json.loads(sys.argv[3]) if len(sys.argv)>3 else None
    ev("meAv.setLook(%s)"%json.dumps(look)); c({'sleep':1500})
    if eq is not None: ev("meAv.setAcc(%s)"%json.dumps(eq)); c({'sleep':16000})
    town_pic('ct_'+n); pack(None,'/tmp/cave/me_%s.bin'%n); lake_pic('cl_'+n,'/tmp/cave/me_%s.bin'%n)
    a=[cv2.imread('/tmp/cave/s/%s_%s_%d.jpg'%(k,n,i)) for k in('ct','cl') for i in(0,1)]; cv2.imwrite('/tmp/cave/s/cmp_%s.jpg'%n,cv2.hconcat(a),[1,88])
