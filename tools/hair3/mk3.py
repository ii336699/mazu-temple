# 主委 12/20: three Tripo sheets of 6 textured hairs each (3 across × 2 rows) → public/hair3-K.glb (nodes h0…h5, row by row),
# each hair moved into head units (head = sphere r .26 at the head group's origin; the hollow is found like tools/hair/mk.py, with a box guess as fallback).
# Keeps the picture and its UVs (the hairs keep their own colours). usage: python3 mk3.py SHEET.glb OUT.glb
import sys,json,struct,numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
src,out=sys.argv[1:3]; HEAD=.26*1.045
b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
def acc(i):
    a=j["accessors"][i]; bv=j["bufferViews"][a["bufferView"]]; o=bv.get("byteOffset",0)+a.get("byteOffset",0)
    dt={5126:np.float32,5125:np.uint32,5123:np.uint16}[a["componentType"]]; c={"SCALAR":1,"VEC2":2,"VEC3":3}[a["type"]]
    r=np.frombuffer(B,dtype=dt,count=a["count"]*c,offset=o); return r.reshape(-1,c) if c>1 else r
pr=j["meshes"][0]["primitives"][0]; P=acc(pr["attributes"]["POSITION"]).astype(np.float64); UV=acc(pr["attributes"]["TEXCOORD_0"]).astype(np.float32)
NRM=acc(pr["attributes"]["NORMAL"]).astype(np.float64) if "NORMAL" in pr["attributes"] else None
I=acc(pr["indices"]).reshape(-1,3).astype(np.int64)
key=np.round(P,5); _,inv=np.unique(key,axis=0,return_inverse=True); inv=inv.reshape(-1); J=inv[I]; nn=inv.max()+1
k,lab=connected_components(coo_matrix((np.ones(len(J)*2),(np.r_[J[:,0],J[:,1]],np.r_[J[:,1],J[:,2]])),shape=(nn,nn)),directed=False)
vl=lab[inv]; tl=lab[J[:,0]]
ymid=(P[:,1].min()+P[:,1].max())/2; xs=P[:,0].min(),P[:,0].max(); cw=(xs[1]-xs[0])/3
cell=np.zeros(k,int)
for c in range(k):
    q=P[vl==c]; cx,cy=(q.min(0)+q.max(0))/2,None; cy=(q[:,1].min()+q[:,1].max())/2
    col=min(2,int((cx[0]-xs[0])//cw)); row=0 if cy>ymid else 1; cell[c]=row*3+col
tc=cell[tl]
if NRM is None:
    NRM=np.zeros_like(P); f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]])
    for q in range(3): np.add.at(NRM,I[:,q],f)
nu=NRM/(np.linalg.norm(NRM,axis=1,keepdims=True)+1e-12)
def sphere(q):
    A=np.c_[2*q,np.ones(len(q))]; s=np.linalg.lstsq(A,(q**2).sum(1),rcond=None)[0]; c=s[:3]; return c,np.sqrt(max(1e-9,s[3]+c@c))
bin=b""; views=[]; accs=[]; meshes=[]; nodes=[]
def put(q,st=0):
    global bin
    while len(bin)%4: bin+=b"\0"
    views.append({"buffer":0,"byteOffset":len(bin),"byteLength":len(q),**({"byteStride":st} if st else {})}); bin+=q; return len(views)-1
for h in range(6):
    T=I[tc==h]; used=np.unique(T); rm=-np.ones(len(P),np.int64); rm[used]=np.arange(len(used)); p=P[used]; nr=nu[used]; T2=rm[T]
    a,bb=p.min(0),p.max(0); w=bb[0]-a[0]; c0=np.array([(a[0]+bb[0])/2,bb[1]-w*.45,(a[2]+bb[2])/2]); r=w*.4; g0=(c0.copy(),r)
    try:
        for it in range(4):
            d=p-c0; dist=np.linalg.norm(d,axis=1); inner=((nr*d).sum(1)<-.35*dist)&(dist<r*1.25)&(dist>r*.6)
            if it>0: inner&=np.abs(dist-r)<r*.12
            if inner.sum()<30: raise ValueError
            c0,r=sphere(p[inner])
        if not (w*.36<r<w*.52) or abs(c0[0]-g0[0][0])>w*.15: raise ValueError
        how="hollow"
    except ValueError:
        c0,r=g0; how="box"
    q=((p-c0)/r*HEAD).astype(np.float32)
    print(src.split('/')[-1][:12],'h%d'%h,'tris',len(T2),'fit',how,'r/w %.2f'%(r/w),'y %.2f..%.2f'%(q[:,1].min(),q[:,1].max()))
    ai=len(accs)
    accs+=[{"bufferView":put(q.tobytes()),"componentType":5126,"count":len(q),"type":"VEC3","min":q.min(0).tolist(),"max":q.max(0).tolist()},
           {"bufferView":put(nr.astype(np.float32).tobytes()),"componentType":5126,"count":len(q),"type":"VEC3"},
           {"bufferView":put(UV[used].tobytes()),"componentType":5126,"count":len(q),"type":"VEC2"},
           {"bufferView":put(T2.astype(np.uint16 if len(q)<65536 else np.uint32).reshape(-1).tobytes()),"componentType":5123 if len(q)<65536 else 5125,"count":int(T2.size),"type":"SCALAR"}]
    meshes.append({"name":"h%d"%h,"primitives":[{"attributes":{"POSITION":ai,"NORMAL":ai+1,"TEXCOORD_0":ai+2},"indices":ai+3,"material":0}]})
    nodes.append({"name":"h%d"%h,"mesh":h})
im=j["images"][0]; ibv=j["bufferViews"][im["bufferView"]]; o=ibv.get("byteOffset",0); iv=put(B[o:o+ibv["byteLength"]])
while len(bin)%4: bin+=b"\0"
G={"asset":{"version":"2.0","generator":"mk3.py"},"scene":0,"scenes":[{"nodes":list(range(6))}],"nodes":nodes,"meshes":meshes,"accessors":accs,"bufferViews":views,
   "buffers":[{"byteLength":len(bin)}],"images":[{"bufferView":iv,"mimeType":im["mimeType"]}],"textures":[{"source":0,"sampler":0}],"samplers":[{"magFilter":9729,"minFilter":9987}],
   "materials":[{"name":"hair3","pbrMetallicRoughness":{"baseColorTexture":{"index":0},"metallicFactor":0,"roughnessFactor":.8},"doubleSided":True}]}
js=json.dumps(G,separators=(',',':')).encode(); js+=b" "*((4-len(js)%4)%4)
o=struct.pack('<III',0x46546C67,2,12+8+len(js)+8+len(bin))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(bin),0x004E4942)+bin
open(out,'wb').write(o)
