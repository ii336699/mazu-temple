# 12/10: the chair's decorative headbands (one tripo glb, 4.9 M triangles, eight in one mesh, 2 rows of 4) -> public/hats6.glb
# (主委「蛋糕要跟黃金要精緻 其他可以稍微降低沒關係」: the cake and the gold one keep a finer grid)  (adapted from tools/hats4/mk.py)
# Each hat is cut out by its place in the grid, then thinned in numpy like tools/fish/mk2.py: vertices merged on a grid (GRID cells
# across the hat) only within the same UV island, positions shared across islands so the seams stay closed. Picture: base colour only.
# usage: python3 mk.py SRC_DIR(with P.npy I.npy U.npy N.npy tex1.png) OUT.glb
import sys,os,json,struct,io,numpy as np
from PIL import Image
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
d,out=sys.argv[1:3]; GRID=int(os.environ.get('GRID','70')); TEX=int(os.environ.get('TEX','1024'))
P=np.load(d+'/P.npy').astype(np.float64); I=np.load(d+'/I.npy').astype(np.int64); U=np.load(d+'/U.npy').astype(np.float64); N=np.load(d+'/N.npy').astype(np.float64)
tex=Image.open(d+'/tex1.png').convert('RGB')
NAMES=['hb_gold','hb_cake','hb_fair','hb_moon','hb_peacock','hb_butterfly','hb_shell','hb_candy']; FINE={'hb_gold':int(os.environ.get('FINE','150')),'hb_cake':int(os.environ.get('FINE','150'))}
C=P[I].mean(1); mn,mx=P.min(0),P.max(0); midy=(mn[1]+mx[1])/2
col=np.clip(np.floor((C[:,0]-mn[0])/(mx[0]-mn[0])*4),0,3).astype(int); row=np.where(C[:,1]>midy,0,1); cell=row*4+col
# (12/1 主委「雪人毛帽有一邊破一個洞」「拐杖糖帽也有破洞」「聖誕花圈也破洞」「禮物盒帽旁邊有一塊沒清乾淨」): the grid cut by face centre
# sliced the edge of some hats into the next cell; now each connected piece (positions welded) goes whole to the cell most of it is in
_,pid=np.unique(np.round(P/1e-5).astype(np.int64),axis=0,return_inverse=True); pid=pid.reshape(-1); J=pid[I]; npid=pid.max()+1
_,plab=connected_components(coo_matrix((np.ones(2*len(J)),(np.concatenate([J[:,0],J[:,1]]),np.concatenate([J[:,1],J[:,2]]))),shape=(npid,npid)),directed=False)
fl=plab[J[:,0]]; maj=np.array([np.bincount(cell[fl==c],minlength=8).argmax() for c in range(plab.max()+1)]); cell=maj[fl]
ki,isl=connected_components(coo_matrix((np.ones(2*len(I)),(np.concatenate([I[:,0],I[:,1]]),np.concatenate([I[:,1],I[:,2]]))),shape=(len(P),len(P))),directed=False)
bin=b""; views=[]; accs=[]; meshes=[]; nodes=[]; info={}
def put(q,st=0):
    global bin
    while len(bin)%4: bin+=b"\0"
    views.append({"buffer":0,"byteOffset":len(bin),"byteLength":len(q),**({"byteStride":st} if st else {})}); bin+=q; return len(views)-1
t2=tex.resize((TEX,TEX),Image.LANCZOS); o=io.BytesIO(); t2.save(o,"JPEG",quality=86); img=put(o.getvalue())
for ci,name in enumerate(NAMES):
    T=I[cell==ci]; used=np.unique(T); p=P[used]; a,bb=p.min(0),p.max(0); cs=(bb-a).max()/FINE.get(name,GRID)
    cel=np.floor((p-a)/cs).astype(np.int64)
    kk=np.stack([cel[:,0],cel[:,1],cel[:,2],isl[used]],1); _,cl=np.unique(kk,axis=0,return_inverse=True); cl=cl.reshape(-1); nc=cl.max()+1
    w=np.bincount(cl,minlength=nc).astype(np.float64); avg=lambda A:np.stack([np.bincount(cl,A[:,i],nc) for i in range(A.shape[1])],1)/w[:,None]
    _,pc=np.unique(cel,axis=0,return_inverse=True); pc=pc.reshape(-1); npc=pc.max()+1; wp=np.bincount(pc,minlength=npc).astype(np.float64)
    pav=lambda A:np.stack([np.bincount(pc,A[:,i],npc) for i in range(A.shape[1])],1)/wp[:,None]
    PP=pav(p); NN=pav(N[used]); first=np.zeros(nc,np.int64); first[cl]=pc
    np_=PP[first]; nN=NN[first]; nN/=np.linalg.norm(nN,axis=1,keepdims=True)+1e-9; nu=avg(U[used])
    rm=-np.ones(len(P),np.int64); rm[used]=cl; T2=rm[T]; ok=(T2[:,0]!=T2[:,1])&(T2[:,1]!=T2[:,2])&(T2[:,0]!=T2[:,2]); T2=np.unique(T2[ok],axis=0)
    p2=np_.copy(); p2[:,0]-=(a[0]+bb[0])/2; p2[:,2]-=(a[2]+bb[2])/2; p2[:,1]-=a[1]
    H=bb[1]-a[1]; Wd=bb[0]-a[0]; low=p2[:,1]<.18*H; rw=float(np.ptp(p2[low,0])) if low.any() else float(Wd)
    info[name]=dict(W=round(float(Wd),3),H=round(float(H),3),D=round(float(bb[2]-a[2]),3),rimW=round(rw,3),tris=int(len(T2)),orig=int(len(T)))
    nv=len(p2); ai=len(accs); n8=np.zeros((nv,4),np.int8); n8[:,:3]=np.round(nN*127).astype(np.int8)
    accs+=[{"bufferView":put(p2.astype(np.float32).tobytes()),"componentType":5126,"count":nv,"type":"VEC3","min":p2.min(0).tolist(),"max":p2.max(0).tolist()},
       {"bufferView":put(n8.tobytes(),4),"componentType":5120,"normalized":True,"count":nv,"type":"VEC3"},
       {"bufferView":put(np.round(np.clip(nu,0,1)*65535).astype(np.uint16).tobytes()),"componentType":5123,"normalized":True,"count":nv,"type":"VEC2"},
       {"bufferView":put((T2.astype(np.uint16) if nv<65536 else T2.astype(np.uint32)).tobytes()),"componentType":5123 if nv<65536 else 5125,"count":len(T2)*3,"type":"SCALAR"}]
    meshes.append({"primitives":[{"attributes":{"POSITION":ai,"NORMAL":ai+1,"TEXCOORD_0":ai+2},"indices":ai+3,"material":0}]}); nodes.append({"name":name,"mesh":len(meshes)-1})
    print(name,info[name],flush=True)
while len(bin)%4: bin+=b"\0"
gj={"asset":{"version":"2.0"},"extensionsUsed":["KHR_mesh_quantization"],"extensionsRequired":["KHR_mesh_quantization"],"scene":0,"scenes":[{"nodes":list(range(len(nodes)))}],"nodes":nodes,"meshes":meshes,"materials":[{"pbrMetallicRoughness":{"baseColorTexture":{"index":0},"metallicFactor":0,"roughnessFactor":.7}}],"textures":[{"source":0}],"images":[{"bufferView":img,"mimeType":"image/jpeg"}],"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":len(bin)}]}
js=json.dumps(gj).encode(); js+=b" "*((4-len(js)%4)%4)
open(out,"wb").write(struct.pack("<III",0x46546C67,2,28+len(js)+len(bin))+struct.pack("<II",len(js),0x4E4F534A)+js+struct.pack("<II",len(bin),0x004E4942)+bin)
json.dump(info,open(os.path.join(os.path.dirname(out) or '.','hats6-info.json'),'w')); print('bytes',os.path.getsize(out))
