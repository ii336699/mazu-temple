from cam import *
import numpy as np,cv2,base64
P={'gate':1,'eve':20000,'note':1,'cup':2,'bell':1,'tab':3,'steleOk':1,'sh':2,'plate':1,'open':1,'stone':'洞','see':3,'tip':1,'tag2':1,'dusk':1}
load('/three-maps/?zone=cloudlake',{'v':4,'main':27,'shadow':1,'part':P}); js("YunhuWild.tod=.15")
for i in range(20): run(500)
js("""window.PIC=(x,z,a,p=-.2,n=1)=>{const X=Lake.ctx,R=X.renderer,r=R.__o||R.render,c=window.CM||(window.CM=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,900));c.layers.enable(1);c.position.set(x,X.zone.ground(x,z)+1.6,z);c.lookAt(x+Math.sin(a),c.position.y+p,z-Math.cos(a));c.updateMatrixWorld();for(let i=0;i<n;i++)r.call(R,X.scene,c);return R.domElement.toDataURL('image/png')};0""")
def pic(*a): 
    r=js("PIC(%s)"%','.join(map(str,a))); return cv2.imdecode(np.frombuffer(base64.b64decode(r.split(',',1)[1]),np.uint8),1).astype(np.int16)
info=lambda:js("(()=>{const S=Lake.ctx.scene.userData.lakeSun;return [S.N.n,S.F.n,+S.N.u.toFixed(2),+S.N.v.toFixed(2)]})()")
js('Lake.ctx.put(-20,70)');run(1500)
for n,x,z,a in (('月洞門外',-20,75,.3),('竹林',52,18,1.2),('門裡',-24,60,2.8)):
    A=pic(x,z,a,-.2,14); i0=info(); B=pic(x,z,a,-.2,1)
    pic(x,z,a+.7,-.2,14); C=pic(x,z,a,-.2,1); i1=info(); D=pic(x,z,a,-.2,14); i2=info()
    f=lambda p,q:(int(np.abs(p-q).max()),round(float((np.abs(p-q).max(2)>12).mean()*100),3))
    print(n,i0,i1,i2,'同一格',f(A,B),'轉過去再轉回來',f(A,C),f(A,D)); cv2.imwrite('s/fl_%s.png'%x,np.abs(A-C).clip(0,255).astype(np.uint8)*4)
