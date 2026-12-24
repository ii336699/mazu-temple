#!/usr/bin/env python3
"""把主委給的「一排人物」GLB（張開手的姿勢）拆成一人一個檔，裝上 10 根骨頭。
用法：python3 -I rig.py 輸入資料夾(g1..g4.glb) 輸出資料夾
輸出：<id>.glb（只有形狀和骨頭）＋ folk1..4.webp（四張共用貼圖）"""
import sys,json,struct,io,os
import numpy as np
from PIL import Image
from collections import defaultdict
SRC,OUT=sys.argv[1],sys.argv[2]
# 高度（公尺）、肩膀寬、脖子高、胯高（都是身高的比例）
CAST={1:['xingjiao','popo','dizi','chuanjia'],2:['zhu','ju','moxiansheng','heshang'],3:['xiangke','yuweng'],4:['xiaozhan','yeye','mei','lan']}
HGT=dict(xiaozhan=1.16,yeye=1.46,mei=1.40,lan=1.38,zhu=1.42,ju=1.24,moxiansheng=1.52,heshang=1.36,xiangke=1.40,yuweng=1.44,xingjiao=1.44,popo=1.30,dizi=1.46,chuanjia=1.46)
SHO=dict(xiaozhan=.120,heshang=.150,moxiansheng=.135,xiangke=.105,yuweng=.105,chuanjia=.115)
HIP=dict(xiaozhan=.235,xiangke=.165,yuweng=.165,chuanjia=.205); HIPD=.115
NECK=dict(heshang=.095,xiaozhan=.055,yuweng=.085,xiangke=.085,chuanjia=.085)
HAIR=dict(zhu=-.115,lan=-.105)       # 長髮：背後這個位置以後的都跟著頭
SLOPE=dict(heshang=.42,xiangke=.05,yuweng=.05,chuanjia=.05,xiaozhan=.05)
HEADBITS=('yeye','xingjiao','yuweng','moxiansheng')
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); bn=b[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); t={5126:'f4',5123:'u2',5125:'u4',5121:'u1'}[a['componentType']]; c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]; z=np.dtype(t).itemsize*c; s=v.get('byteStride') or z
        r=np.lib.stride_tricks.as_strided(np.frombuffer(bn,'u1',offset=o),(a['count'],z),(s,1)); return np.frombuffer(r.tobytes(),t).reshape(-1,c)
    p=j['meshes'][0]['primitives'][0]; A=p['attributes']; v=j['bufferViews'][j['images'][0]['bufferView']]; o=v.get('byteOffset',0)
    return acc(A['POSITION']).astype(float),acc(A['NORMAL']).astype(float),acc(A['TEXCOORD_0']).astype(float),acc(p['indices']).reshape(-1,3).astype(int),bn[o:o+v['byteLength']]
sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
BONES=[('root',-1),('hips',0),('chest',1),('head',2),('armL',2),('foreL',4),('armR',2),('foreR',6),('legL',1),('legR',1)]
def rig(name,P,N,U,F):
    H0=P[:,1].max()-P[:,1].min(); P=P.copy(); P[:,1]-=P[:,1].min(); low=P[:,1]<.05*H0; P[:,0]-=(P[low,0].min()+P[low,0].max())/2; P[:,2]-=(P[low,2].min()+P[low,2].max())/2*.8; P/=H0
    key={}; W=np.array([key.setdefault(tuple(k),len(key)) for k in np.round(P*4000).astype(int)]); n=len(key); Q=np.zeros((n,3)); Q[W]=P
    par=list(range(n))
    def fd(u):
        while par[u]!=u: par[u]=par[par[u]]; u=par[u]
        return u
    adj=[set() for _ in range(n)]
    for a,b,c in W[F]:
        for u,v in((a,b),(b,c),(c,a)):
            if u!=v: adj[u].add(v); adj[v].add(u); par[fd(u)]=fd(v)
    comp=np.array([fd(i) for i in range(n)]); C=defaultdict(list)
    for i,c in enumerate(comp): C[c].append(i)
    C={k:np.array(v) for k,v in C.items()}
    # 手：最外側、在胸口高度的點（長馬尾會更外側，所以只看手的高度和前後）
    ok=(Q[:,1]>.40)&(Q[:,1]<.66)&(Q[:,2]>-.13); ends={};ya=[]
    for s in(-1,1):
        x=np.where(ok,Q[:,0]*s,-9); e=np.sort(x)[-6:].mean(); ends[s]=e; ya.append(Q[x>e-.035,1].mean())
    yA=float(np.mean(ya)); xs=SHO.get(name,.118); yN=yA+NECK.get(name,.075); yH=HIP.get(name,HIPD); back=HAIR.get(name,-9)
    big=max(C,key=lambda k:len(C[k]))
    edge=lambda y:xs+np.maximum(0,yA-.05-y)*SLOPE.get(name,.30)          # 袖子和身體的分界線：越往下越外側
    arm=np.zeros(n); armsgn=np.sign(Q[:,0]); head=np.zeros(n); leg=np.zeros(n)
    hairy=(Q[:,2]<back)|((np.abs(Q[:,0])>.30)&(Q[:,2]<back+.05)&(Q[:,1]<yA-.09))
    for k,v in C.items():
        q=Q[v]; lo,hi=q[:,1].min(),q[:,1].max(); mx=np.abs(q[:,0]).mean(); m=q.mean(0); size=max(np.ptp(q[:,0]),np.ptp(q[:,1]))
        whole=len(v)<220 and size<.30
        if hi<max(yH+.03,.165) and hi<.24: leg[v]=1; continue                       # 鞋、襪、褲管
        if lo>yN-.10 and (q[:,1]>yN).mean()>.45 or (whole and m[1]>yN-.015 and lo>yA-.12 and abs(m[0])<.30): head[v]=1; continue
        if whole and name in HEADBITS and m[1]>yA-.22 and lo>.38 and abs(m[0])<.09 and m[2]>.08 and hi>yN-.03: head[v]=1; continue   # 鬍子
        if whole and lo>.24 and hi<yA+.09 and mx>edge(m[1])+.035 and abs(m[0])>.1: arm[v]=1; continue    # 手、手鐲
        if whole and len(v)<150 and abs(m[0])<xs+.05 and hi<yN+.05: continue     # 腰帶、玉佩、佛珠跟著身體
        o=np.abs(q[:,0])-edge(q[:,1]); am=sm(-.012,.045,o)*(q[:,1]<yA+.048)*sm(.235,.265,q[:,1])*(~hairy[v]); h=sm(yN-.014,yN+.030,q[:,1]); h=np.where(hairy[v],1,h)
        arm[v]=am; head[v]=np.where(am>.02,0,h) if hi>yN else 0
        l=sm(yH,yH-.055,q[:,1])*(np.abs(q[:,0])<.2); leg[v]=l if name in HIP else 0
    # 抹平，接縫才不會折
    A=[np.array(list(a),int) for a in adj]
    def smooth(f,it,lock):
        for _ in range(it): f=np.array([f[i] if lock[i] or not len(A[i]) else .5*f[i]+.5*f[A[i]].mean() for i in range(n)])
        return f
    arm=smooth(arm,4,(arm>=1)|(arm<=0)&(np.abs(Q[:,0])<xs*.8)); head=smooth(head,3,(head>=1)&(Q[:,1]>yN+.05)|hairy)

    w=np.zeros((n,len(BONES))); xe={s:xs+.52*(ends[s]-xs) for s in(-1,1)}
    for i in range(n):
        s=armsgn[i] or 1; a=arm[i]; h=head[i]*(1-a); l=leg[i]*(1-a)*(1-h); rest=1-a-h-l
        f=a*sm(xe[s]-.045,xe[s]+.045,Q[i,0]*s); w[i,4 if s>0 else 6]=a-f; w[i,5 if s>0 else 7]=f; w[i,3]=h; w[i,8 if Q[i,0]>0 else 9]=l
        c=sm(yH+.03,yA-.10,Q[i,1]); w[i,2]=rest*c; w[i,1]=rest*(1-c)
    w/=w.sum(1,keepdims=True); piv=np.array([[0,0,0],[0,yH+.06,0],[0,(yH+yA)/2,0],[0,yN-.01,0],[xs,yA,0],[xe[1],yA,0],[-xs,yA,0],[-xe[-1],yA,0],[.062,yH+.02,0],[-.062,yH+.02,0]])
    piv=np.vstack([piv,[ends[1]-xe[1],yA,yN]]); return P,w[W],piv,dict(arm=int((arm>0).sum()),leg=int((leg>0).sum()),head=int((head>.5).sum()),n=n,yA=round(float(yA),3),end=round(float(ends[1]),3))
def write(name,P,N,U,F,w,piv,atlas):
    H=HGT[name]; P=P*H; piv=piv*H; ex=piv[-1]; piv=piv[:-1]; J=np.argsort(-w,1)[:,:4]; V=np.take_along_axis(w,J,1); V/=V.sum(1,keepdims=True); V8=np.round(V*255).astype(int); V8[:,0]+=255-V8.sum(1); J[V8==0]=0
    bins=[];views=[];accs=[]
    def add(a,ct,ty,tgt=None,mm=False,norm=False):
        b=a.tobytes(); o=sum(map(len,bins)); bins.append(b+b'\0'*(-len(b)%4)); v=dict(buffer=0,byteOffset=o,byteLength=len(b)); 
        if tgt: v['target']=tgt
        views.append(v); c=dict(bufferView=len(views)-1,componentType=ct,count=len(a),type=ty)
        if mm: c['min']=[float(x) for x in a.min(0)]; c['max']=[float(x) for x in a.max(0)]
        if norm: c['normalized']=True
        accs.append(c); return len(accs)-1
    at=dict(POSITION=add(P.astype('<f4'),5126,'VEC3',34962,True),NORMAL=add(np.concatenate([np.round(N*127),np.zeros((len(N),1))],1).astype('i1'),5120,'VEC3',34962,False,True),TEXCOORD_0=add(np.round(np.clip(U,0,1)*65535).astype('<u2'),5123,'VEC2',34962,False,True),JOINTS_0=add(J.astype('u1'),5121,'VEC4',34962),WEIGHTS_0=add(V8.astype('u1'),5121,'VEC4',34962,False,True))
    views[1]['byteStride']=4; ix=add(F.reshape(-1).astype('<u2'),5123,'SCALAR',34963); ib=np.tile(np.eye(4),(len(BONES),1,1)); ib[:,3,:3]=-piv; im=add(ib.reshape(-1,16).astype('<f4'),5126,'MAT4')
    nodes=[dict(name=name,mesh=0,skin=0)]
    for i,(b,p) in enumerate(BONES): nodes.append(dict(name=b,translation=[float(x) for x in (piv[i]-(piv[p] if p>=0 else 0))],**({'children':[k+1 for k,(_,q) in enumerate(BONES) if q==i]} if any(q==i for _,q in BONES) else {})))
    j=dict(asset=dict(version='2.0',generator='mazu folk rig'),scene=0,scenes=[dict(nodes=[0,1])],nodes=nodes,meshes=[dict(name=name,primitives=[dict(attributes=at,indices=ix,material=0)])],materials=[dict(name='folk'+str(atlas),pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.72))],skins=[dict(joints=list(range(1,len(BONES)+1)),inverseBindMatrices=im,skeleton=1)],accessors=accs,bufferViews=views,buffers=[dict(byteLength=sum(map(len,bins)))],extras=dict(atlas=atlas,h=H,hand=round(float(ex[0]),4),arm=round(float(ex[1]),4),neck=round(float(ex[2]),4)))
    js=json.dumps(j,separators=(',',':')).encode(); js+=b' '*(-len(js)%4); bn=b''.join(bins); open(f'{OUT}/{name}.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(bn))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(bn),b'BIN\0')+bn); return 28+len(js)+len(bn)
os.makedirs(OUT,exist_ok=True)
for g,names in CAST.items():
    P,N,U,F,img=load(f'{SRC}/g{g}.glb'); Image.open(io.BytesIO(img)).convert('RGB').save(f'{OUT}/folk{g}.webp',quality=90,method=6)
    x=P[F][:,:,0]; lo,hi=x.min(1),x.max(1); o=np.argsort(lo); cuts=[]; e=lo[o[0]]
    for i in o:
        if lo[i]>e+1e-4: cuts.append((e+lo[i])/2)
        e=max(e,hi[i])
    B=[-9]+cuts+[9]; assert len(B)-1==len(names),(g,cuts)
    for k,nm in enumerate(names):
        c=x.mean(1); f=F[(c>B[k])&(c<B[k+1])]; u,inv=np.unique(f,return_inverse=True); p2,w,piv,info=rig(nm,P[u],N[u],U[u],inv.reshape(-1,3)); sz=write(nm,p2,N[u],U[u],inv.reshape(-1,3),w,piv,g); print(nm,sz//1024,'KB',info)
