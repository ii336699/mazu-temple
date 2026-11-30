import sys; sys.path.insert(0,'/tmp/glbv'); from rend import *
j,b=load('rd.glb'); pr=j['meshes'][0]['primitives'][0]; A=pr['attributes']
P=acc(j,b,A['POSITION']); N=acc(j,b,A['NORMAL']); UV=acc(j,b,A['TEXCOORD_0']); I=acc(j,b,pr['indices']).astype(np.uint32).reshape(-1)
mt=j['materials'][pr['material']]; ti=mt['pbrMetallicRoughness']['baseColorTexture']['index']; im=j['images'][j['textures'][ti]['source']]; v=j['bufferViews'][im['bufferView']]
img=b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]; mime=im.get('mimeType','image/jpeg')
def ss(e0,e1,x): t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
low=P[:,1]<.12
legs={}
for nm,sx,sz in [('FL',-1,1),('FR',1,1),('BL',-1,-1),('BR',1,-1)]:
  m=low&(np.sign(P[:,0]+1e-9)==sx)&(np.sign(P[:,2])==sz); c=P[m].mean(0); legs[nm]=(c[0],c[2]); print(nm,np.round(c,3))
HIP=.21
W=np.zeros((len(P),8)); # 0 root 1 body 2 head 3 tail 4 FL 5 FR 6 BL 7 BR
for k,(nm) in enumerate(['FL','FR','BL','BR']):
  cx,cz=legs[nm]; d=np.hypot(P[:,0]-cx,P[:,2]-cz)
  W[:,4+k]=ss(HIP,.13,P[:,1])*ss(.15,.10,d)*(np.sign(P[:,2])==np.sign(cz))
wh=ss(.42,.46,P[:,1])*ss(-.14,-.08,P[:,2]); W[:,2]=wh  # (12/1 主委「頭部不用有果凍感」: the whole head and antlers move as one piece; the bend is only a thin band at the neck)
wt=ss(-.30,-.37,P[:,2])*ss(.24,.30,P[:,1]); W[:,3]=wt
legsum=W[:,4:].sum(1); s=legsum+wh+wt; over=s>1; W[over]/=s[over,None]
W[:,1]=np.clip(1-W[:,2:].sum(1),0,1)
# keep the top 4
idx=np.argsort(-W,1)[:,:4]; ww=np.take_along_axis(W,idx,1); ww/=ww.sum(1,keepdims=True)
J=[('root',(0,0,0),None),('body',(0,.3,0),0),('head',(0,.44,.10),1),('tail',(0,.33,-.31),1)]+[(n,(legs[n][0],HIP,legs[n][1]),1) for n in ['FL','FR','BL','BR']]
buf=b''; bvs=[]; accs=[]
def pad(x): return x+b'\0'*((-len(x))%4)
def addbv(d,t=None):
  global buf; o=len(buf); buf+=pad(d); bv={'buffer':0,'byteOffset':o,'byteLength':len(d)}; 
  if t: bv['target']=t
  bvs.append(bv); return len(bvs)-1
def addacc(arr,ct,typ,t=None,mm=False):
  a={'bufferView':addbv(arr.tobytes(),t),'componentType':ct,'count':len(arr),'type':typ}
  if mm: a['min']=arr.min(0).tolist(); a['max']=arr.max(0).tolist()
  accs.append(a); return len(accs)-1
ap=addacc(P.astype(np.float32),5126,'VEC3',34962,True); an=addacc(N.astype(np.float32),5126,'VEC3',34962); au=addacc(UV.astype(np.float32),5126,'VEC2',34962)
aj=addacc(idx.astype(np.uint16),5123,'VEC4',34962); aw=addacc(ww.astype(np.float32),5126,'VEC4',34962); ai=addacc(I.astype(np.uint32),5125,'SCALAR',34963)
ibm=[]; nodes=[{'name':'deer','mesh':0,'skin':0}]
wpos=[np.array(p) for _,p,_ in J]
for k,(n,p,par) in enumerate(J):
  lp=np.array(p)-(wpos[par] if par is not None else 0)
  nodes.append({'name':n,'translation':lp.tolist(),'children':[]})
  M=np.eye(4); M[:3,3]=-np.array(p); ibm.append(M.T.reshape(-1))
for k,(n,p,par) in enumerate(J):
  if par is not None: nodes[1+par]['children'].append(1+k)
for nd in nodes:
  if nd.get('children')==[]: del nd['children']
aibm=addacc(np.array(ibm,np.float32),5126,'MAT4')
ib=addbv(img)
G={'asset':{'version':'2.0','generator':'mazu deer rig'},'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':nodes,
 'meshes':[{'name':'deer','primitives':[{'attributes':{'POSITION':ap,'NORMAL':an,'TEXCOORD_0':au,'JOINTS_0':aj,'WEIGHTS_0':aw},'indices':ai,'material':0}]}],
 'skins':[{'joints':list(range(1,1+len(J))),'inverseBindMatrices':aibm,'skeleton':1}],
 'accessors':accs,'bufferViews':bvs,'buffers':[{'byteLength':len(buf)}],'images':[{'bufferView':ib,'mimeType':mime}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987}],
 'materials':[{'name':'deer','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.85}}]}
js=json.dumps(G,separators=(',',':')).encode(); js+=b' '*((-len(js))%4)
open('reindeer.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+buf)
np.save('W.npy',W); print('ok',len(buf), mime)
