# Splits the chair's Christmas packs (Tripo, one mesh each) into one node per thing, quantized (KHR_mesh_quantization), one material per
# pack, base of each thing at y 0, centred in x/z, front facing +z. Writes public/xmas.glb.  usage: python3 build_xmas.py SRC_DIR OUT
import json,struct,io,sys,numpy as np
from PIL import Image
SRC,OUT=sys.argv[1],sys.argv[2]
PACKS=[("ee3d9c64",1,1,["bigtree"]),("10268831",1,1,["igloo"]),
 ("21be314f",4,2,["cottage","toysleigh","train","drum","rockhorse","teddy","spintop","soldier"]),
 ("38954b57",4,2,["santa","reindeer","snowman","elf","nutcracker","polarbear","penguin","angel"]),
 ("5998c6bf",4,2,["minitree","giftsack","candycane","giftbox","snowglobe","stocking","gingerman","wreath"]),
 ("cb433f65",4,2,["bell","star","lights","bauble","holly","mistletoe","poinsettia","candle"]),
 ("cbf8de24",4,2,["snowhill","miniigloo","pond","snowpine","lantern","skates","mitten","cocoa"])]
def load(f):
  b=open(f,'rb').read(); l=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+l]); return j,b[20+l+8:]
def acc(j,B,i):
  a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0)
  dt={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]; n={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
  return np.frombuffer(B,dt,a['count']*n,o).reshape(-1,n) if n>1 else np.frombuffer(B,dt,a['count'],o)
buf=bytearray(); bvs=[]; accs=[]; meshes=[]; nodes=[]; mats=[]; imgs=[]; texs=[]
def addbv(d,t=None):
  while len(buf)%4: buf.append(0)
  o=len(buf); buf.extend(d); bv={'buffer':0,'byteOffset':o,'byteLength':len(d)}
  if t: bv['target']=t
  bvs.append(bv); return len(bvs)-1
def addacc(arr,ct,typ,norm=False,mm=None,t=34962):
  a={'bufferView':addbv(arr.tobytes(),t),'componentType':ct,'count':len(arr),'type':typ}
  if norm: a['normalized']=True
  if mm: a['min'],a['max']=mm
  accs.append(a); return len(accs)-1
report=[]
for pk,nc,nr,names in PACKS:
  j,B=load(f"{SRC}/{pk}.glb"); pr=j['meshes'][0]['primitives'][0]; A=pr['attributes']
  P=acc(j,B,A['POSITION']).astype(np.float64); N=acc(j,B,A['NORMAL']).astype(np.float64); UV=acc(j,B,A['TEXCOORD_0']).astype(np.float64); I=acc(j,B,pr['indices']).astype(np.int64).reshape(-1,3)
  im=j['images'][0]; v=j['bufferViews'][im['bufferView']]; tex=Image.open(io.BytesIO(B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')
  jb=io.BytesIO(); tex.save(jb,'JPEG',quality=88,optimize=True); imgs.append({'bufferView':addbv(jb.getvalue()),'mimeType':'image/jpeg'}); texs.append({'source':len(imgs)-1,'sampler':0})
  mats.append({'name':pk,'pbrMetallicRoughness':{'baseColorTexture':{'index':len(texs)-1},'metallicFactor':0,'roughnessFactor':.8}}); mi=len(mats)-1
  # components (shared positions)
  par=np.arange(len(P))
  def f(x):
    r=x
    while par[r]!=r: r=par[r]
    while par[x]!=r: par[x],x=r,par[x]
    return r
  key={}
  for i,p in enumerate(map(tuple,np.round(P,5))):
    if p in key: par[f(i)]=f(key[p])
    else: key[p]=i
  for t in I:
    a=f(t[0]); par[f(t[1])]=a; par[f(t[2])]=a
  root=np.array([f(i) for i in range(len(P))])
  mn=P.min(0); mx=P.max(0)
  cx=[mn[0]+(i+.5)*(mx[0]-mn[0])/nc for i in range(nc)]; cy=[mx[1]-(k+.5)*(mx[1]-mn[1])/nr for k in range(nr)]
  lab=np.zeros(len(P),int)
  for r in np.unique(root):
    m=root==r; c=P[m].mean(0); ci=int(np.argmin([abs(c[0]-x) for x in cx])); ri=int(np.argmin([abs(c[1]-y) for y in cy])); lab[m]=ri*nc+ci
  tl=lab[I[:,0]]
  for k,nm in enumerate(names):
    vm=np.where(lab==k)[0]
    if len(vm)==0: report.append((nm,'EMPTY')); continue
    rm=-np.ones(len(P),int); rm[vm]=np.arange(len(vm)); ti=rm[I[tl==k]]
    p=P[vm]; lo=p.min(0); hi=p.max(0); p=p-np.array([(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2])
    mid=(p.min(0)+p.max(0))/2; s=float((p.max(0)-p.min(0)).max()/2)*1.0001
    q=np.round((p-mid)/s*32767).astype(np.int16); q4=np.zeros((len(q),4),np.int16); q4[:,:3]=q
    n=N[vm]; n=n/np.maximum(1e-9,np.linalg.norm(n,axis=1,keepdims=True)); n4=np.zeros((len(n),4),np.int8); n4[:,:3]=np.round(n*127).astype(np.int8)
    uv=np.clip(UV[vm],0,1); u2=np.round(uv*65535).astype(np.uint16)
    pf=p.astype(np.float32); ap=addacc(pf,5126,'VEC3',False,(pf.min(0).tolist(),pf.max(0).tolist()))  # (float positions: three r128's Box3 reads raw attribute values, so quantized positions would size things wrong)
    d=n4.tobytes(); bvi=addbv(d,34962); bvs[bvi]['byteStride']=4; accs.append({'bufferView':bvi,'componentType':5120,'normalized':True,'count':len(n4),'type':'VEC3'}); an=len(accs)-1
    au=addacc(u2,5123,'VEC2',True)
    idx=ti.reshape(-1).astype(np.uint16 if len(vm)<65536 else np.uint32); ai=addacc(idx,5123 if idx.dtype==np.uint16 else 5125,'SCALAR',False,None,34963)
    meshes.append({'name':nm,'primitives':[{'attributes':{'POSITION':ap,'NORMAL':an,'TEXCOORD_0':au},'indices':ai,'material':mi}]})
    nodes.append({'name':nm,'mesh':len(meshes)-1})
    report.append((nm,len(vm),len(ti),[round(x,3) for x in (hi-lo)]))
J={'asset':{'version':'2.0','generator':'mazu xmas'},'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization'],'scene':0,'scenes':[{'nodes':list(range(len(nodes)))}],'nodes':nodes,'meshes':meshes,'materials':mats,'textures':texs,'images':imgs,'samplers':[{'magFilter':9729,'minFilter':9987}],'accessors':accs,'bufferViews':bvs,'buffers':[{'byteLength':len(buf)}]}
js=json.dumps(J,separators=(',',':')).encode(); js+=b' '*((-len(js))%4)
while len(buf)%4: buf.append(0)
open(OUT,'wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+bytes(buf))
for r in report: print(*r)
print('bytes',28+len(js)+len(buf))
