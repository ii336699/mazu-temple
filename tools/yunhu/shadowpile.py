"""照影子（主委 12/29 01:16「左右上下都要 找到一個對的角度 可以是很多塊 可以有重複的部位 合起來隱約看出是什麼」、01:17「我不要這種破裂 然後最後像拼圖一樣合起來」）。
   用石頭、葉子、樹枝、碗這些完整的東西，互相疊著，湊出五個剪影。每一塊都不是身體的某一部分，邊緣也對不起來，所以不能當拼圖拼。
   跑法：python shadowpile.py 剪影資料夾(m0.png～m4.png，1000×720) 輸出.json 預覽.png"""
import sys,json,math
import numpy as np,cv2
D,OUT,PRE=sys.argv[1:4]; rng=np.random.default_rng(41); K=.25; W,H=250,180
def smooth(P,n=6):
    P=np.array(P,float); N=len(P); o=[]
    for i in range(N):
        a,b,c,d=P[i-1],P[i],P[(i+1)%N],P[(i+2)%N]
        for t in np.arange(n)/n: o.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    return np.array(o)
# 每一樣東西都放在 -1～1 的框裡
S={'石1':smooth([(-.98,.10),(-.80,-.55),(-.25,-.92),(.40,-.86),(.88,-.42),(.98,.20),(.62,.80),(-.05,.96),(-.70,.78)]),
'石2':smooth([(-1,-.05),(-.70,-.72),(-.05,-.80),(.55,-1),(1,-.30),(.82,.52),(.25,.90),(-.45,.80),(-.90,.60)]),
'石3':smooth([(-.92,.42),(-1,-.25),(-.45,-.95),(.25,-.72),(.92,-.66),(.95,.30),(.42,.95),(-.30,.70)]),
'葉1':smooth([(-1,0),(-.55,-.62),(.05,-.95),(.55,-.66),(.98,-.08),(1,.06),(.50,.60),(-.05,.98),(-.60,.66)]),
'葉2':smooth([(-1,.05),(-.62,-.80),(-.10,-1),(.30,-.62),(.72,-.42),(1,.02),(.66,.34),(.22,.66),(-.18,1),(-.66,.72)]),
'枝1':np.array([(-1,-.35),(-.5,-.75),(-.05,-.45),(.22,-1),(.34,-.95),(.18,-.25),(.6,.1),(1,.55),(.98,.85),(.5,.55),(.0,.2),(-.5,-.05),(-.98,.2)]),
'枝2':np.array([(-1,.2),(-.4,-.2),(.2,-.5),(1,-.6),(1,-.1),(.3,.05),(-.05,.25),(-.3,1),(-.46,.95),(-.35,.42),(-1,.75)]),
'碗':smooth([(-1,-.95),(-.5,-1),(.5,-1),(1,-.95),(.86,.0),(.45,.72),(.40,1),(-.40,1),(-.45,.72),(-.86,.0)],4)}
NM=list(S); LIM={'石':((.09,.31),(.55,1)),'葉':((.12,.42),(.26,.6)),'枝':((.20,.55),(.14,.3)),'碗':((.12,.30),(.45,.85))}
def ras(p):
    k,x,y,r,a,b=p; q=S[k]*[a,b]; c,s=math.cos(r),math.sin(r); q=np.stack([q[:,0]*c-q[:,1]*s+x,q[:,0]*s+q[:,1]*c+y],1); m=np.zeros((H,W),np.uint8); cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],1,shift=4); return m
def new(k,todo,size):
    ys,xs=todo; i=rng.integers(len(ys)); (l0,l1),(r0,r1)=LIM[k[0]]; a=size*(l0+(l1-l0)*rng.random()**1.6); return [k,xs[i]+rng.normal(0,5),ys[i]+rng.normal(0,5),rng.uniform(0,2*math.pi),a/2,a/2*rng.uniform(r0,r1)]
def fit(M,cov,kinds,size,spill,n=1500,h=420,ov=.10,need=None):
    todo=np.nonzero((M>0)&(cov==0)) if need is None else np.nonzero(need)
    if len(todo[0])<20: return None
    sc=lambda p:(lambda m:float((m&M&(cov==0)).sum())-spill*float((m&(1-M)).sum())-ov*float((m&(cov>0)).sum()))(ras(p)) if need is None else (lambda m:float((m&need).sum())+.15*float((m&M).sum())-3*spill*float((m&(1-M)).sum()))(ras(p))
    best=max((new(kinds[rng.integers(len(kinds))],todo,size) for _ in range(n)),key=sc); v=sc(best)
    for i in range(h):
        t=1-i/h; p=list(best); p[1]+=rng.normal(0,5*t+.4); p[2]+=rng.normal(0,5*t+.4); p[3]+=rng.normal(0,.35*t+.02); (r0,r1)=LIM[p[0][0]][1]; p[4]=float(np.clip(p[4]*math.exp(rng.normal(0,.14*t+.01)),size*LIM[p[0][0]][0][0]/2,size*LIM[p[0][0]][0][1]/2)); p[5]=float(np.clip(p[5]*math.exp(rng.normal(0,.14*t+.01)),p[4]*r0,p[4]*r1)); q=sc(p)
        if q>v: best,v=p,q
    return best if v>12 else None
MIX=['石1','石2','石3','石1','葉1','葉2','葉1','枝1','枝2','碗']; NUM=[24,23,22,21,32]; EX=[6,6,6,6,5]; SP=[1.0,1.1,.9,1.0,1.35]
PRE_=[[(160,66,212,130)],[(134,15,157,76),(158,15,182,76)],[],[],[]]; res=[];rows=[]
for lv in range(5):
    g=cv2.imread(f'{D}/m{lv}.png',0); g=cv2.resize(g,(W,H),interpolation=cv2.INTER_AREA); M=(g>110).astype(np.uint8); M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,np.ones((7,7),np.uint8)); ys,xs=np.nonzero(M); size=max(np.ptp(xs),np.ptp(ys)); best=None
    for trial in range(2):
        P=[]
        for x0,y0,x1,y1 in PRE_[lv]:  # 認得出來的關鍵：耳朵、壺嘴用一整片長葉子
            R=np.zeros_like(M); R[y0:y1,x0:x1]=1; p=fit(M,np.zeros((H,W),np.uint8),['葉1'],size*1.55,1.1,900,400,0,R&M); P.append(p)
        for i in range(NUM[lv]):
            cov=sum((ras(p) for p in P),np.zeros((H,W),np.uint8)); p=fit(M,cov,MIX,size,SP[lv])
            if p: P.append(p)
        for rnd in range(2):
            for i in range(len(PRE_[lv]),len(P)):
                cov=sum((ras(p) for j,p in enumerate(P) if j!=i),np.zeros((H,W),np.uint8)); p=fit(M,cov,MIX,size,SP[lv],500,260)
                if p:
                    f=lambda q:float((ras(q)&M&(cov==0)).sum())-SP[lv]*float((ras(q)&(1-M)).sum())
                    if f(p)>f(P[i]): P[i]=p
        U=(sum((ras(p) for p in P),np.zeros((H,W),np.uint8))>0).astype(np.uint8); iou=(U&M).sum()/((U|M).sum())
        if best is None or iou>best[0]: best=(iou,P)
    iou,P=best
    for e in range(EX[lv]):  # 多疊幾塊在裡面的：同一個地方不只一塊影子
        p=fit(M,np.zeros((H,W),np.uint8),MIX,size*.8,1.2,260,160,0,M)
        if p: P.append(p)
    # 離門遠近：黏在一起的差多一點
    n=len(P); st=[.22+1.48*i/(n-1) for i in range(n)]; bm,bv=None,-1; C=np.array([[p[1],p[2]] for p in P]); DD=1/(30+np.hypot(*(C[:,None]-C[None]).transpose(2,0,1)))
    for t in range(4000):
        q=rng.permutation(st); v=(np.minimum(.45,np.abs(q[:,None]-q[None]))*DD).sum()
        if v>bv: bm,bv=q,v
    print(lv,'塊數',n,'像不像 %.3f'%iou); res.append([[NM.index(p[0]),round(p[1]/K),round(p[2]/K),round(p[3],2),round(p[4]/K),round(p[5]/K),round(float(m),2)] for p,m in zip(P,bm)])
    def view(du,dv):
        m=np.zeros((900,1600),np.uint8)
        for (k,x,y,r,a,b),mm in zip(P,bm): q=S[k]*[a/K,b/K]; c,s=math.cos(r),math.sin(r); q=np.stack([q[:,0]*c-q[:,1]*s+x/K+300-du*mm/.0031,q[:,0]*s+q[:,1]*c+y/K+230+dv*mm/.0031],1); cv2.fillPoly(m,[np.round(q*16).astype(np.int32)],1,shift=4,lineType=cv2.LINE_AA)
        return cv2.resize(np.where(m[...,None]>0,np.uint8([70,60,55]),np.uint8([150,200,240])),(400,225),interpolation=cv2.INTER_AREA)
    rows.append(np.hstack([view(.9,.5),view(.45,-.3),view(-.2,.12),view(.05,0),view(0,0)]))
json.dump({'S':[np.round(S[k],2).tolist() for k in NM],'P':res},open(OUT,'w'),separators=(',',':')); cv2.imwrite(PRE,np.vstack(rows))
