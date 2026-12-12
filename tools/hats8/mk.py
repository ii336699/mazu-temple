# 12/12 20:07: the chair's 黑虎將軍 (black tiger general) tripo glb -> public/hats8.glb, one node (hb_btiger).
# The mesh is light already (~11k triangles): kept as it is, the picture re-saved as 1024 JPEG.
# extras: glint = where flashes may pop [x,y,z,kind] (kind 0 = red gem / cape, 1 = gold); tgt = the middle of the black tiger's
# front, where the flying ingots go.
# usage: python3 mk.py BLACK_TIGER.glb OUT.glb
import sys,json,struct,io,os,numpy as np
from PIL import Image
CT={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}; NC={"SCALAR":1,"VEC2":2,"VEC3":3,"VEC4":4}
src,out=sys.argv[1:3]
b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
def acc(i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); dt=np.dtype(CT[a['componentType']]); c=NC[a['type']]
    st=v.get('byteStride',0) or dt.itemsize*c; return np.ndarray((a['count'],c),dt,B,o,(st,dt.itemsize)).copy()
p=j['meshes'][0]['primitives'][0]; at=p['attributes']
P=acc(at['POSITION']).astype(np.float32); N=acc(at['NORMAL']).astype(np.float32); U=acc(at['TEXCOORD_0']).astype(np.float32); I=acc(p['indices']).reshape(-1)
iv=j['bufferViews'][j['images'][0]['bufferView']]; im=Image.open(io.BytesIO(B[iv.get('byteOffset',0):iv.get('byteOffset',0)+iv['byteLength']])).convert('RGB')
P[:,0]-=(P[:,0].min()+P[:,0].max())/2; P[:,2]-=(P[:,2].min()+P[:,2].max())/2; P[:,1]-=P[:,1].min()
N=N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9)
A=np.asarray(im).astype(np.float32)/255; h_,w_=A.shape[:2]; px=A[np.clip((U[:,1]*h_).astype(int),0,h_-1),np.clip((U[:,0]*w_).astype(int),0,w_-1)]
r,g,bb=px[:,0],px[:,1],px[:,2]; H=P[:,1].max()
gold=(g/np.maximum(r,1e-3)>.6)&(r>.6)&(r-bb>.3)
red=(r>.55)&(g<.3)&(bb<.3)&(N[:,2]>-.2)
dark=(np.maximum(np.maximum(r,g),bb)<.28)
rng=np.random.default_rng(7)
def pick(m,k): i=np.where(m)[0]; return rng.choice(i,min(k,len(i)),replace=False) if len(i) else i
gi=pick(gold,70); ri=pick(red,40)
glint=[[*np.round(P[i]+N[i]*.02,3).tolist(),0] for i in ri]+[[*np.round(P[i]+N[i]*.02,3).tolist(),1] for i in gi]
D=P[dark&(N[:,2]>.3)]; tgt=np.round([float(np.median(D[:,0])),float(np.median(D[:,1])),float(np.percentile(D[:,2],80))],3).tolist() if len(D) else [0,.5*H,.1]
print("glint red",len(ri),"gold",len(gi),"of",int(red.sum()),int(gold.sum()),"tiger front",tgt,"height",round(float(H),3))
bin=b""; views=[]
def put(q):
    global bin
    while len(bin)%4: bin+=b"\0"
    views.append({"buffer":0,"byteOffset":len(bin),"byteLength":len(q)}); bin+=q; return len(views)-1
from PIL import ImageFilter
# (12/12 20:21 主委「為什麼黑虎將軍那頂貼圖看起來是糊的」: the tripo picture itself is soft — 1024 dots for the whole hat cut into hundreds of
# small pieces. It is sharpened a little and saved with less JPEG loss; it cannot get detail it does not have.)
o=io.BytesIO(); im.resize((1024,1024),Image.LANCZOS).filter(ImageFilter.UnsharpMask(radius=1.6,percent=90,threshold=2)).save(o,"JPEG",quality=95)
imgs=[{"bufferView":put(o.getvalue()),"mimeType":"image/jpeg"}]; texs=[{"source":0}]
mats=[{"pbrMetallicRoughness":{"baseColorTexture":{"index":0},"metallicFactor":0,"roughnessFactor":.6},"doubleSided":True}]
idx=I.astype(np.uint16) if len(P)<65536 else I.astype(np.uint32)
accs=[{"bufferView":put(P.tobytes()),"componentType":5126,"count":len(P),"type":"VEC3","min":P.min(0).tolist(),"max":P.max(0).tolist()},
      {"bufferView":put(N.tobytes()),"componentType":5126,"count":len(P),"type":"VEC3"},
      {"bufferView":put(U.tobytes()),"componentType":5126,"count":len(P),"type":"VEC2"},
      {"bufferView":put(idx.tobytes()),"componentType":5123 if idx.dtype==np.uint16 else 5125,"count":len(I),"type":"SCALAR"}]
meshes=[{"primitives":[{"attributes":{"POSITION":0,"NORMAL":1,"TEXCOORD_0":2},"indices":3,"material":0}]}]
nodes=[{"name":"hb_btiger","mesh":0,"extras":{"glint":glint,"tgt":tgt}}]
while len(bin)%4: bin+=b"\0"
gj={"asset":{"version":"2.0"},"scene":0,"scenes":[{"nodes":[0]}],"nodes":nodes,"meshes":meshes,"materials":mats,"textures":texs,"images":imgs,"accessors":accs,"bufferViews":views,"buffers":[{"byteLength":len(bin)}]}
js=json.dumps(gj).encode(); js+=b" "*((4-len(js)%4)%4)
open(out,"wb").write(struct.pack("<III",0x46546C67,2,28+len(js)+len(bin))+struct.pack("<II",len(js),0x4E4F534A)+js+struct.pack("<II",len(bin),0x004E4942)+bin)
print(len(P),"verts",len(I)//3,"tris","size",(P.max(0)-P.min(0)).round(3).tolist(),"bytes",os.path.getsize(out))
