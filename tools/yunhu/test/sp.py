from cam import *
import sys
tag=sys.argv[1]
P={'gate':1,'eve':20000,'note':1,'cup':2,'bell':1,'tab':3,'steleOk':1,'sh':2,'plate':1,'open':1,'stone':'洞','see':3,'tip':1,'tag2':1,'dusk':1}
load('/three-maps/?zone=cloudlake',{'v':4,'main':27,'shadow':1,'part':P}); js("YunhuWild.tod=.15")
for i in range(20): run(500)
# 時鐘是停住的，用外面的時間量
import time
for n,x,z,a in [('門',-24,60,0),('渡口',-1.2,36,0),('洞府',88,19,1.4),('茶亭',58,-46,0),('竹林',52,18,1.2),('花圃',20,40,2.4),('門外',-20,75,.3)]:
    js("(()=>{const X=Lake.ctx;X.put(%g,%g);X.look(%g,-.12);X.camera.updateMatrixWorld();window.ONE=k=>{const R=X.renderer,r=R.__o||R.render,gl=R.getContext(),px=new Uint8Array(4),old=X.scene.userData.lakeSun?0:1;for(let i=0;i<k;i++){if(old)R.shadowMap.needsUpdate=i%%4===0;r.call(R,X.scene,X.camera);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}};ONE(16)})()"%(x,z,a))
    t=time.time(); js("ONE(12)"); print(tag,n,round((time.time()-t)/12*1000),'毫秒/張',flush=True)
