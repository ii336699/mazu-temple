from g import *
import base64
# 自由鏡頭：從哪裡看哪裡（公尺，世界座標）
def view(name,pos,to,fov=50,w=900,h=620,near=.05):
    r=js("""(()=>{const X=Lake.ctx,R=X.renderer,T=THREE,old=new T.Vector2();R.getSize(old);const pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(%d,%d,false);const c=new T.PerspectiveCamera(%g,%d/%d,%g,900);c.position.set(%s);c.lookAt(%s);c.updateMatrixWorld();c.updateProjectionMatrix();
    (R.__o||R.render).call(R,X.scene,c);const u=R.domElement.toDataURL('image/jpeg',.9);R.setPixelRatio(pr);R.setSize(old.x,old.y,false);return u})()"""%(w,h,fov,w,h,near,','.join(map(str,pos)),','.join(map(str,to))))
    open('/tmp/cave/s/%s.jpg'%name,'wb').write(base64.b64decode(r.split(',',1)[1]))
