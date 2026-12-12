# 12/12 20:07: the chair's 黑虎將軍 (black tiger general) tripo glb -> public/hats8.glb, one node (hb_btiger).
# The mesh is light already (~11k triangles): kept as it is, the picture re-saved as 1024 JPEG.
# extras: glint = where flashes may pop [x,y,z,kind] (kind 0 = red gem / cape, 1 = gold); tgt = the middle of the black tiger's
# front, where the flying ingots go.
# 12/12 21:24: + the chair's golden_butterfly_crown (hb_bfly): its front faced −z, turned round; tassels hang below the band.
# 12/12 23:18: + the chair's robot head (hb_mech, full cover); the loose block under its chin is dropped.
# usage: python3 mk.py BLACK_TIGER.glb BUTTERFLY_CROWN.glb ROBOT_HEAD.glb CUTE_CHARACTERS.glb OUT.glb
import sys,json,struct,io,os,numpy as np
from PIL import Image
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}; NC={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}
bin=b""; views=[]; accs=[]; meshes=[]; nodes=[]; mats=[]; texs=[]; imgs=[]
def put(q):
    global bin
    while len(bin)%4: bin+=b"\0"
    views.append({"buffer":0,"byteOffset":len(bin),"byteLength":len(q)}); bin+=q; return len(views)-1
from PIL import ImageFilter
def one(name,src,turn):
    b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); dt=np.dtype(CT[a['componentType']]); c=NC[a['type']]
        st=v.get('byteStride',0) or dt.itemsize*c; return np.ndarray((a['count'],c),dt,B,o,(st,dt.itemsize)).copy()
    p=j['meshes'][0]['primitives'][0]; at=p['attributes']
    P=acc(at['POSITION']).astype(np.float32); N=acc(at['NORMAL']).astype(np.float32); U=acc(at['TEXCOORD_0']).astype(np.float32); I=acc(p['indices']).reshape(-1)
    iv=j['bufferViews'][j['images'][0]['bufferView']]; im=Image.open(io.BytesIO(B[iv.get('byteOffset',0):iv.get('byteOffset',0)+iv['byteLength']])).convert('RGB')
    if name=="hb_mech":  # (12/12 23:18 主委「頭前面有一小塊方塊 根本體沒有連接的 請把他刪除」: the loose flat block under the chin, y<.07 at the front)
        kt=~((P[I.reshape(-1,3)][:,:,1].max(1)<.07)&(P[I.reshape(-1,3)][:,:,2].min(1)>.15)); print("dropped tris",int((~kt).sum())); I=I.reshape(-1,3)[kt].reshape(-1)
        used=np.unique(I); remap=np.full(len(P),-1); remap[used]=np.arange(len(used)); P,N,U,I=P[used],N[used],U[used],remap[I]
    if turn: P[:,0]*=-1; P[:,2]*=-1; N[:,0]*=-1; N[:,2]*=-1   # (half a turn round the vertical: same winding)
    P[:,0]-=(P[:,0].min()+P[:,0].max())/2; P[:,2]-=(P[:,2].min()+P[:,2].max())/2; P[:,1]-=P[:,1].min()
    N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
    A=np.asarray(im).astype(np.float32)/255; h_,w_=A.shape[:2]; px=A[np.clip((U[:,1]*h_).astype(int),0,h_-1),np.clip((U[:,0]*w_).astype(int),0,w_-1)]
    r,g,bb=px[:,0],px[:,1],px[:,2]; H=P[:,1].max()
    gold=(g/np.maximum(r,1e-3)>.6)&(r>.6)&(r-bb>.3); red=(r>.55)&(g<.3)&(bb<.3)&(N[:,2]>-.2); dark=(np.maximum(np.maximum(r,g),bb)<.28)
    rng=np.random.default_rng(7)
    def pick(m,k): i=np.where(m)[0]; return rng.choice(i,min(k,len(i)),replace=False) if len(i) else i
    ex={}
    if name=="hb_btiger":
        gi=pick(gold,70); ri=pick(red,40)
        D=P[dark&(N[:,2]>.3)]; ex["tgt"]=np.round([float(np.median(D[:,0])),float(np.median(D[:,1])),float(np.percentile(D[:,2],80))],3).tolist() if len(D) else [0,.5*H,.1]
    elif name=="hb_mech":  # the two yellow eyes on the front: where their halos go
        ye=(r>.75)&(g/np.maximum(r,1e-3)>.78)&(bb<.35)&(N[:,2]>.2)&(P[:,2]>.1); gi=pick(ye,0); ri=gi
        ex["eyes"]=[np.round(P[ye&(P[:,0]*sd>0)].mean(0),3).tolist() for sd in (-1,1)]; ex["ey"]=[round(float(P[ye][:,1].min()),3),round(float(P[ye][:,1].max()),3)]
    else:  # (21:55 主委「前後相反了」: kept as it came) the gold above the band, the red stones; the two butterflies (wings out at the sides, upper front)
        gi=pick(gold&(P[:,1]>.55*H),70); ri=pick(red,30)
        bf=(np.abs(P[:,0])>.26)&(P[:,1]>.6*H)&(P[:,1]<.88*H)&(P[:,2]>-.1)
        fc=(np.abs(P[:,0])<.04)&(P[:,1]>.68)&(P[:,1]<.8)&(P[:,2]>0)  # (22:08 主委「我只要前面蝴蝶那一塊 由內而外 呼吸光 紅光」: the big butterfly on the front — its middle)
        ex["spots"]=[[0.0,.74,round(float(P[fc][:,2].max())+.03,3)]]
        from scipy.cluster.vq import kmeans2
        Q=P[red&(P[:,1]>.45*H)]; cen,lab=kmeans2(Q.astype(np.float64),12,seed=3,minit="++"); gems=[]
        for c in range(len(cen)):
            k_=lab==c
            if k_.sum()<4: continue
            gems.append([*np.round(Q[k_].mean(0),3).tolist(),round(min(.12,float(np.ptp(Q[k_],0).max())),3)])
        ex["gems"]=gems
    ex["glint"]=[[*np.round(P[i]+N[i]*.02,3).tolist(),0] for i in ri]+[[*np.round(P[i]+N[i]*.02,3).tolist(),1] for i in gi]
    print(name,"glint red",len(ri),"gold",len(gi),{k:v for k,v in ex.items() if k!="glint"},"height",round(float(H),3))
    o=io.BytesIO(); im.resize((1024,1024),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6,percent=90,threshold=2)).save(o,"JPEG",quality=95)
    imgs.append({"bufferView":put(o.getvalue()),"mimeType":"image/jpeg"}); texs.append({"source":len(imgs)-1})
    mats.append({"pbrMetallicRoughness":{"baseColorTexture":{"index":len(texs)-1},"metallicFactor":0,"roughnessFactor":.6},"doubleSided":True})
    ai=len(accs); idx=I.astype(np.uint16) if len(P)<65536 else I.astype(np.uint32)
    accs.extend([{"bufferView":put(P.tobytes()),"componentType":5126,"count":len(P),"type":"VEC3","min":P.min(0).tolist(),"max":P.max(0).tolist()},
      {"bufferView":put(N.tobytes()),"componentType":5126,"count":len(P),"type":"VEC3"},
      {"bufferView":put(U.tobytes()),"componentType":5126,"count":len(P),"type":"VEC2"},
      {"bufferView":put(idx.tobytes()),"componentType":5123 if idx.dtype==np.uint16 else 5125,"count":len(I),"type":"SCALAR"}])
    meshes.append({"primitives":[{"attributes":{"POSITION":ai,"NORMAL":ai+1,"TEXCOORD_0":ai+2},"indices":ai+3,"material":len(mats)-1}]}); nodes.append({"name":name,"mesh":len(meshes)-1,"extras":ex})
    print(name,len(P),"verts",len(I)//3,"tris","size",(P.max(0)-P.min(0)).round(3).tolist())
def lumi(src):  # (12/13 03:24 主委's cute_character glb: six little figures in two rows — the two poops are left out; the slime, durian, bun and
    # piglet become 露咪's 變身 shapes lm_slime, lm_durian, lm_bun, lm_pig, each its own node, all sharing one picture)
    b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); dt=np.dtype(CT[a['componentType']]); c=NC[a['type']]
        st=v.get('byteStride',0) or dt.itemsize*c; return np.ndarray((a['count'],c),dt,B,o,(st,dt.itemsize)).copy()
    p=j['meshes'][0]['primitives'][0]; at=p['attributes']
    P=acc(at['POSITION']).astype(np.float32); N=acc(at['NORMAL']).astype(np.float32); U=acc(at['TEXCOORD_0']).astype(np.float32); I=acc(p['indices']).reshape(-1,3)
    iv=j['bufferViews'][j['images'][0]['bufferView']]; im=Image.open(io.BytesIO(B[iv.get('byteOffset',0):iv.get('byteOffset',0)+iv['byteLength']])).convert('RGB')
    o=io.BytesIO(); im.resize((1024,1024),Image.LANCZOS).save(o,"JPEG",quality=90); imgs.append({"bufferView":put(o.getvalue()),"mimeType":"image/jpeg"}); texs.append({"source":len(imgs)-1})
    mats.append({"pbrMetallicRoughness":{"baseColorTexture":{"index":len(texs)-1},"metallicFactor":0,"roughnessFactor":.55},"doubleSided":True}); mi=len(mats)-1
    C=P[I].mean(1); top=C[:,1]>.32
    for name,sel in [("lm_slime",top&(C[:,0]>.17)),("lm_durian",~top&(C[:,0]<-.17)),("lm_bun",~top&(np.abs(C[:,0])<=.17)),("lm_pig",~top&(C[:,0]>.17))]:
        T=I[sel]; used=np.unique(T); rm=np.full(len(P),-1); rm[used]=np.arange(len(used)); Q=P[used].copy(); Q[:,0]-=(Q[:,0].min()+Q[:,0].max())/2; Q[:,2]-=(Q[:,2].min()+Q[:,2].max())/2; Q[:,1]-=Q[:,1].min()
        Nn=N[used]; Nn=Nn/(np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9); idx=rm[T].reshape(-1).astype(np.uint16); ai=len(accs)
        accs.extend([{"bufferView":put(Q.astype(np.float32).tobytes()),"componentType":5126,"count":len(Q),"type":"VEC3","min":Q.min(0).tolist(),"max":Q.max(0).tolist()},
          {"bufferView":put(Nn.astype(np.float32).tobytes()),"componentType":5126,"count":len(Q),"type":"VEC3"},
          {"bufferView":put(U[used].astype(np.float32).tobytes()),"componentType":5126,"count":len(Q),"type":"VEC2"},
          {"bufferView":put(idx.tobytes()),"componentType":5123,"count":len(idx),"type":"SCALAR"}])
        meshes.append({"primitives":[{"attributes":{"POSITION":ai,"NORMAL":ai+1,"TEXCOORD_0":ai+2},"indices":ai+3,"material":mi}]}); nodes.append({"name":name,"mesh":len(meshes)-1})
        print(name,len(Q),"verts",len(T),"tris","size",(Q.max(0)-Q.min(0)).round(3).tolist())
tiger,bfly,mech,lm,out=sys.argv[1:6]
one("hb_btiger",tiger,False); one("hb_bfly",bfly,False); one("hb_mech",mech,False); lumi(lm)
while len(bin)%4: bin+=b"\0"
gj={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":list(range(len(nodes)))}],"nodes":nodes,"meshes":meshes,"materials":mats,"textures":texs,"images":imgs,"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":len(bin)}]}
js=json.dumps(gj).encode(); js+=b" "*((4-len(js)%4)%4)
open(out,"wb").write(struct.pack("<III",0x46546C67,2,28+len(js)+len(bin))+struct.pack("<II",len(js),0x4E4F534A)+js+struct.pack("<II",len(bin),0x004E4942)+bin)
print("bytes",os.path.getsize(out))
