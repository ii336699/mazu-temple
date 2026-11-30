import sys; sys.path.insert(0,'/tmp/glbv'); from rend import *
exec(open('rig.py').read().split("def ss")[0].replace("rd.glb","deer.glb"))
def ss(e0,e1,x): t=np.clip((x-e0)/(e1-e0),0,1); return t*t*(3-2*t)
w=ss(-.12,-.165,P[:,2])*ss(.40,.46,P[:,1])*ss(.06,0.0,P[:,0])*np.where((P[:,1]>.6)&(P[:,2]>-.2),0,1)*ss(.17,.21,np.hypot(np.hypot(P[:,0]-0.0,P[:,1]-.6),P[:,2]-0.0))
idx=np.zeros((len(P),4),int); ww=np.zeros((len(P),4)); idx[:,0]=1; idx[:,1]=2; ww[:,0]=1-w; ww[:,1]=w
J=[('root',(0,0,0),None),('body',(0,0,0),0),('arm',(-.08,.45,-.14),1)]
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
ibm=[]; nodes=[{'name':'santa','mesh':0,'skin':0}]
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
G={'asset':{'version':'2.0','generator':'mazu santa rig'},'scene':0,'scenes':[{'nodes':[0,1]}],'nodes':nodes,
 'meshes':[{'name':'santa','primitives':[{'attributes':{'POSITION':ap,'NORMAL':an,'TEXCOORD_0':au,'JOINTS_0':aj,'WEIGHTS_0':aw},'indices':ai,'material':0}]}],
 'skins':[{'joints':list(range(1,1+len(J))),'inverseBindMatrices':aibm,'skeleton':1}],
 'accessors':accs,'bufferViews':bvs,'buffers':[{'byteLength':len(buf)}],'images':[{'bufferView':ib,'mimeType':mime}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987}],
 'materials':[{'name':'santa','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.85}}]}
js=json.dumps(G,separators=(',',':')).encode(); js+=b' '*((-len(js))%4)
open('santa.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(js)+len(buf))+struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(buf),0x004E4942)+buf)
print('ok',len(buf), mime)
