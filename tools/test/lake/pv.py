# 每張畫走幾個地方看看：pv.py 地圖 張數
import sys
from g import *
z=sys.argv[1]; n=int(sys.argv[2]); pre=sys.argv[3] if len(sys.argv)>3 else z[0]; S={'main':27,'shadow':1,'part':{'note':1}}
load('/three-maps/?zone='+z,S); run(1500); print(st()['zone'],st()['at'],st()['view'])
B=js("(()=>{const X=Lake.ctx,o=[];for(let x=-140;x<=140;x+=4)for(let z=-140;z<=140;z+=4)if(X.walk(x,z))o.push([x,z]);return o})()"); xs=[p[0] for p in B]; zs=[p[1] for p in B]; print('走得到的點',len(B),min(xs),max(xs),min(zs),max(zs)); print('景點',js("(Lake.ctx.zone.landmarks||[]).map(o=>[o.name,Math.round(o.x),Math.round(o.z)])"))
import random; random.seed(5)
# 每次挑離已選點最遠的點
A=[st()['at']]
while len(A)<n: 
    A.append(max(B,key=lambda p:min((p[0]-q[0])**2+(p[1]-q[1])**2 for q in A)))
cx,cz=sum(xs)/len(xs),sum(zs)/len(zs)
for i,p in enumerate(A):
    put(p[0],p[1],cx,cz); run(700); shot(pre+str(i)); run(20); shot(pre+str(i)); run(20); shot(pre+str(i)); print(i,[round(v,1) for v in p],end=' ')
sheet('sh',6,300,*[pre+str(i) for i in range(n)])
