# 排戲用：把演員擺好，從幾個鏡頭各拍一張（還沒變成水墨的樣子）
from fm import *
import base64,subprocess,json
def stage(code,settle=40):
    return js("""(()=>{const D=LakeStory.film.dev,{A,put,act,along,face,F,X}=D;D.hide();%s;const n=performance.now()/1000;for(let i=0;i<%d;i++)for(const g of Object.values(A).flat())if(g.visible)F.animate(g,n+i*.033,.033);return Object.entries(A).filter(([k,g])=>g.visible).map(([k,g])=>k+' '+g.position.toArray().map(v=>v.toFixed(2)))})()"""%(code,settle))
def cams(out,cs,H=330,maxw=1980,sun=True):
    import cv2,numpy as np
    I=[]
    for i,(c0,asp) in enumerate(cs):
        h=H*2 if asp<1 else H; h=int(H*1.25) if asp<1 else H; w=int(h*asp)
        r=js("""(()=>{const D=LakeStory.film.dev,X=Lake.ctx,R=X.renderer,T=THREE,old=new T.Vector2();R.getSize(old);const pr=R.getPixelRatio();R.setPixelRatio(1);R.setSize(%d,%d,false);const c0=%s,y0=c0.length>7?c0[7]:X.zone.ground(c0[3],c0[5]),c=new T.PerspectiveCamera(c0[6],%d/%d,.08,900);c.position.set(c0[0],y0+c0[1],c0[2]);c.lookAt(c0[3],y0+c0[4],c0[5]);c.updateMatrixWorld();c.updateProjectionMatrix();for(let i=0;i<%d;i++)(R.__o||R.render).call(R,X.scene,c);const u=R.domElement.toDataURL('image/jpeg',.9);R.setPixelRatio(pr);R.setSize(old.x,old.y,false);return u})()"""%(w,h,json.dumps(c0),w,h,6 if sun else 1))
        a=cv2.imdecode(np.frombuffer(base64.b64decode(r.split(',',1)[1]),np.uint8),1); cv2.putText(a,str(i),(6,h-8),cv2.FONT_HERSHEY_SIMPLEX,.6,(0,0,255),2); I.append(a)
    rows=[];cur=[];cw=0
    for a in I:
        if cur and (cw+a.shape[1]>maxw or a.shape[0]!=cur[0].shape[0]): rows.append(cur);cur=[];cw=0
        cur.append(a);cw+=a.shape[1]+4
    rows.append(cur); W=max(sum(a.shape[1]+4 for a in r) for r in rows); o=[]
    for r in rows:
        c=np.zeros((r[0].shape[0]+4,W,3),np.uint8);x=0
        for a in r: c[:a.shape[0],x:x+a.shape[1]]=a;x+=a.shape[1]+4
        o.append(c)
    cv2.imwrite('/tmp/cave/s/%s.jpg'%out,cv2.vconcat(o),[1,86])
