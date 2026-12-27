# 新頭型：把主委的 Tianhou-Head-V2-Lite 換成遊戲的大小和臉的貼圖座標，另外做一份給「別人」用的簡單版
import bpy,struct,json,numpy as np,sys
SRC='/mnt/user-data/uploads/77a6f6c4-Tianhou-Head-V2-Lite.glb'
b=open(SRC,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
def A(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c={'VEC3':3,'VEC2':2,'VEC4':4,'SCALAR':1}[a['type']];t={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]
    return np.frombuffer(b,t,a['count']*c,o+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,c)
p=j['meshes'][0]['primitives'][0];P=A(p['attributes']['POSITION']).astype(float);C=A(p['attributes']['COLOR_0'])[:,:3];I=A(p['indices']).reshape(-1,3).astype(int)
_,first,inv=np.unique(np.round(P*1e5).astype(int),axis=0,return_index=True,return_inverse=True);inv=inv.ravel();P=P[first];C=C[first];I=inv[I]
W=2*np.abs(P[P[:,1]>(P[:,1].max()+P[:,1].min())/2+np.ptp(P[:,1])*.1,0]).max();k=(.538/W+.533/np.ptp(P[:,1]))/2;P*=k
def norm(P,I):
    f=np.cross(P[I[:,1]]-P[I[:,0]],P[I[:,2]]-P[I[:,0]]);N=np.zeros_like(P)
    for a in range(3):np.add.at(N,I[:,a],f)
    return N/np.linalg.norm(N,axis=1,keepdims=True)
N=norm(P,I)
up=P[:,1]>.533*.05;zf,zb=P[up,2].max(),P[up,2].min();print('scale',k,'hair F',W*k/.538,np.ptp(P[:,1])/.533,(zf-zb)/(.2496*2),(zf+zb)/2,'ear',P[:,0].max())
# 簡單版
bpy.ops.wm.read_factory_settings(use_empty=True);me=bpy.data.meshes.new('h');me.from_pydata(P.tolist(),[],I.tolist());ob=bpy.data.objects.new('h',me);bpy.context.scene.collection.objects.link(ob);m=ob.modifiers.new('d','DECIMATE');m.ratio=.27;vg=ob.vertex_groups.new(name='v')
for i,q in enumerate(P):vg.add([i],.0 if (q[0]**2+(q[1]+.1)**2<.05**2 and q[2]>.2) else 1.,'REPLACE')
m.vertex_group='v';m.vertex_group_factor=2.;m.use_symmetry=True;m.symmetry_axis='X'
ev=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();ev.calc_loop_triangles();PL=np.array([v.co[:] for v in ev.vertices]);IL=np.array([t.vertices[:] for t in ev.loop_triangles])
d=((PL[:,None]-P[None])**2).sum(2);q=np.argsort(d,1)[:,:3];w=1/(np.take_along_axis(d,q,1)+1e-9);w/=w.sum(1,keepdims=True);NL=(N[q]*w[...,None]).sum(1);NL/=np.linalg.norm(NL,axis=1,keepdims=True);CL=(C[q]*w[...,None]).sum(1).round().astype(np.uint8)
def pack(P,N,C,I):
    # 臉：從正前方平投（303 格一單位，眼睛那一排在 y -.075）；後半邊的面固定用膚色
    U=np.c_[(128+P[:,0]*303)/512,1-(140-(P[:,1]+.075)*303)/256].clip(.004,.996);back=~(P[I][:,:,2]>0).all(1);I=I.copy();ids,ix=np.unique(I[back],return_inverse=True);I[back]=ix.reshape(-1,3)+len(P)
    P=np.r_[P,P[ids]];N=np.r_[N,N[ids]];C=np.r_[C,C[ids]];U=np.r_[U,np.tile([.75,.5],(len(ids),1))];use,ix=np.unique(I,return_inverse=True);return P[use],N[use],C[use],U[use],ix.reshape(-1,3)
blob=b'';bv=[];ac=[];ms=[]
def add(a,t,ty,ct,norm=False,mm=False):
    global blob
    d=a.astype(t).tobytes();bv.append({"buffer":0,"byteOffset":len(blob),"byteLength":len(d)});blob+=d+b'\0'*(-len(d)%4);x={"bufferView":len(bv)-1,"componentType":ct,"count":len(a),"type":ty}
    if norm:x["normalized"]=True
    if mm:x["min"]=np.float32(a.min(0)).tolist();x["max"]=np.float32(a.max(0)).tolist()
    ac.append(x);return len(ac)-1
for nm,g in(('hi',pack(P,N,C,I)),('lo',pack(PL,NL,CL,IL))):
    Q,NN,CC,UU,II=g;print(nm,len(Q),len(II));ms.append({"name":nm,"primitives":[{"attributes":{"POSITION":add(Q,'<f4','VEC3',5126,mm=True),"NORMAL":add(NN,'<f4','VEC3',5126),"TEXCOORD_0":add(UU,'<f4','VEC2',5126),"COLOR_0":add(np.c_[CC,np.full(len(CC),255)],'u1','VEC4',5121,True)},"indices":add(II.reshape(-1),'<u2','SCALAR',5123)}]})
J=json.dumps({"asset":{"version":"2.0","generator":"Tianhou-Head-V2-Lite"},"scene":0,"scenes":[{"nodes":[0,1]}],"nodes":[{"mesh":0,"name":"hi"},{"mesh":1,"name":"lo"}],"meshes":ms,"buffers":[{"byteLength":len(blob)}],"bufferViews":bv,"accessors":ac},separators=(',',':')).encode();J+=b' '*(-len(J)%4)
open('/tmp/ho/public/head-v2.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(J)+len(blob))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(blob),b'BIN\0')+blob)
