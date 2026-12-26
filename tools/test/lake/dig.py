from g import *
import random
print('挖',js("(()=>{const b=document.querySelector('#yw .chips .dig');if(b.hidden)return 0;b.click();return 1})()")); run(900); shot('d1')
def pt(): return js("(()=>{const D=YunhuWild.digDev.D;if(!D)return null;const v=new THREE.Vector3(),c=Lake.ctx.camera;D.g.getWorldPosition(v).project(c);return [(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight,D.ph,D.n,YunhuWild.digDev.left()]})()")
print(pt())
for i in range(4): tap(195,560); run(260); (shot('d2') if i==1 else None); run(460)
print(pt()); shot('d3'); p=pt(); k=0; done=False
for r in range(6):
    if done: break
    for a in (-46,-15,15,46):
        q=pt()
        if not q or q[2]!='wipe': done=True; break
        mdown([p[0]-90,p[1]+a]); run(40)
        for x in range(-90,100,24): mmove([p[0]+x,p[1]+a+random.uniform(-6,6)]); run(30); k+=1
        mup(); run(60)
        if r==0 and a==-15: shot('d4')
print('撥了',k,'下',pt()); run(420); shot('d5'); run(1300); shot('d6'); run(300)
print(js("[YunhuWild.W.d,YunhuWild.W.q,YunhuWild.W.dug.L,YunhuWild.count('d')]"),st()['err'],js("YunhuWild.err||null"),js("[!!LakeStory.H.lock,!!LakeStory.H.cam]"))
run(4200); shot('d7'); sheet('sh',4,390,*['d%d'%i for i in range(8)])
