# 12/12 02:02: the chair's 虎爺元寶髮箍 (tiger_headband) and 黃金皇冠 (golden_crown) tripo glbs -> public/hats7.glb, one node each
# (hb_tiger, hb_crown). The meshes are light already (~11k / ~10k triangles): kept as they are, pictures re-saved as 1024 JPEG.
# 12/12 02:13: + the chair's cute_duckling (hb_duck).
# usage: python3 mk.py TIGER.glb CROWN.glb DUCK.glb OUT.glb
import sys,json,struct,io,numpy as np
from PIL import Image
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}; NC={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}
def rd(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); dt=np.dtype(CT[a['componentType']]); c=NC[a['type']]
        st=v.get('byteStride',0) or dt.itemsize*c; arr=np.ndarray((a['count'],c),dt,B,o,(st,dt.itemsize)).copy(); return arr
    p=j['meshes'][0]['primitives'][0]; at=p['attributes']
    P=acc(at['POSITION']); N=acc(at['NORMAL']) if 'NORMAL' in at else None; U=acc(at['TEXCOORD_0']); I=acc(p['indices']).reshape(-1)
    iv=j['bufferViews'][j['images'][0]['bufferView']]; im=Image.open(io.BytesIO(B[iv.get('byteOffset',0):iv.get('byteOffset',0)+iv['byteLength']])).convert('RGB')
    return P,N,U,I,im
tiger,crown,duck,out=sys.argv[1:5]
bin=b""; views=[]; accs=[]; meshes=[]; nodes=[]; mats=[]; texs=[]; imgs=[]
def put(q):
    global bin
    while len(bin)%4: bin+=b"\0"
    views.append({"buffer":0,"byteOffset":len(bin),"byteLength":len(q)}); bin+=q; return len(views)-1
for name,f in [("hb_tiger",tiger),("hb_crown",crown),("hb_duck",duck)]:
    P,N,U,I,im=rd(f); P=P.astype(np.float32); P[:,0]-=(P[:,0].min()+P[:,0].max())/2; P[:,2]-=(P[:,2].min()+P[:,2].max())/2; P[:,1]-=P[:,1].min()
    if N is None:
        N=np.zeros_like(P); T=I.reshape(-1,3); fn=np.cross(P[T[:,1]]-P[T[:,0]],P[T[:,2]]-P[T[:,0]]); [np.add.at(N,T[:,k],fn) for k in range(3)]
    N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
    # glint points for the sparkles (stored in the node's extras → userData.glint): tiger — the gold ingots and rims on the front;
    # crown — the gems (pale, bluish, not the cream pearls). A little out along the surface so the sparkle sits on top of it.
    A=np.asarray(im).astype(np.float32)/255; h_,w_=A.shape[:2]; px=A[np.clip((U[:,1]*h_).astype(int),0,h_-1),np.clip((U[:,0]*w_).astype(int),0,w_-1)]
    r,g,bb=px[:,0],px[:,1],px[:,2]; H=P[:,1].max()
    if name=="hb_tiger": m=(g/np.maximum(r,1e-3)>.62)&(r>.6)&(r-bb>.35)&(N[:,2]>.15)&(P[:,1]>.2*H)&(P[:,1]<.58*H)
    elif name=="hb_duck": m=(bb>.6)&(bb-r>.18)&(g/np.maximum(bb,1e-3)>.72)&(P[:,1]<.6*H)
    else: m=(np.minimum(np.minimum(r,g),bb)>.62)&(bb>=r-.01)&(np.maximum(np.maximum(r,g),bb)-np.minimum(np.minimum(r,g),bb)<.22)&(N[:,2]>-.2)
    idx_=np.where(m)[0]; rng=np.random.default_rng(7); idx_=rng.choice(idx_,min(80,len(idx_)),replace=False) if len(idx_) else idx_
    glint=np.round(P[idx_]+N[idx_]*.02,3).tolist(); print(name,"glint points",len(glint),"of",int(m.sum()))
    gems=[]
    if name=="hb_crown":  # (12/12 02:48 主委「各個珠寶閃耀七彩光芒」: where each gem is — its middle, a little out from the surface, and how big)
        from scipy.cluster.vq import kmeans2
        gm=(np.minimum(np.minimum(r,g),bb)>.62)&(bb>=r-.01)&(np.maximum(np.maximum(r,g),bb)-np.minimum(np.minimum(r,g),bb)<.22); Q=P[gm]; QN=N[gm]
        cen,lab=kmeans2(Q.astype(np.float64),14,seed=3,minit="++")
        for c in range(len(cen)):
            k_=lab==c
            if k_.sum()<6: continue
            nn=QN[k_].mean(0); nn/=np.linalg.norm(nn)+1e-9; sz=float(np.ptp(Q[k_],0).max())
            gems.append([*np.round(Q[k_].mean(0)+nn*.04,3).tolist(),round(sz,3)])
        print(name,"gems",len(gems),gems)
    o=io.BytesIO(); im.resize((1024,1024),Image.LANCZOS).save(o,"JPEG",quality=88); imgs.append({"bufferView":put(o.getvalue()),"mimeType":"image/jpeg"}); texs.append({"source":len(imgs)-1})
    mats.append({"pbrMetallicRoughness":{"baseColorTexture":{"index":len(texs)-1},"metallicFactor":0,"roughnessFactor":.6},"doubleSided":True})
    ai=len(accs); idx=I.astype(np.uint16) if len(P)<65536 else I.astype(np.uint32)
    accs+=[{"bufferView":put(P.tobytes()),"componentType":5126,"count":len(P),"type":"VEC3","min":P.min(0).tolist(),"max":P.max(0).tolist()},
           {"bufferView":put(N.astype(np.float32).tobytes()),"componentType":5126,"count":len(P),"type":"VEC3"},
           {"bufferView":put(U.astype(np.float32).tobytes()),"componentType":5126,"count":len(P),"type":"VEC2"},
           {"bufferView":put(idx.tobytes()),"componentType":5123 if idx.dtype==np.uint16 else 5125,"count":len(I),"type":"SCALAR"}]
    meshes.append({"primitives":[{"attributes":{"POSITION":ai,"NORMAL":ai+1,"TEXCOORD_0":ai+2},"indices":ai+3,"material":len(mats)-1}]}); nodes.append({"name":name,"mesh":len(meshes)-1,"extras":{"glint":glint,"gems":gems}})
    print(name,len(P),"verts",len(I)//3,"tris","size",(P.max(0)-P.min(0)).round(3).tolist())
while len(bin)%4: bin+=b"\0"
gj={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":list(range(len(nodes)))}],"nodes":nodes,"meshes":meshes,"materials":mats,"textures":texs,"images":imgs,"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":len(bin)}]}
js=json.dumps(gj).encode(); js+=b" "*((4-len(js)%4)%4)
open(out,"wb").write(struct.pack("<III",0x46546C67,2,28+len(js)+len(bin))+struct.pack("<II",len(js),0x4E4F534A)+js+struct.pack("<II",len(bin),0x004E4942)+bin)
import os; print("bytes",os.path.getsize(out))
