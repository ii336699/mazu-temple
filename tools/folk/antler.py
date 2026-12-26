# 從主遊戲的 caps61.glb 取出「櫻枝鹿角」一個模型，貼圖只留用到的那一塊
import struct,json,io,numpy as np
from PIL import Image
b=open('/tmp/antl/caps61.glb','rb').read()
n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bin_=b[20+n+8:]
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];o=v.get('byteOffset',0)+a.get('byteOffset',0)
    c={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']];dt={5126:np.float32,5123:np.uint16,5125:np.uint32}[a['componentType']]
    st=v.get('byteStride')
    if st and st!=c*np.dtype(dt).itemsize:
        return np.stack([np.frombuffer(bin_,dt,c,o+k*st) for k in range(a['count'])])
    return np.frombuffer(bin_,dt,c*a['count'],o).reshape(-1,c)
p=j['meshes'][0]['primitives'][0];A=p['attributes']
P,N,U,I=acc(A['POSITION']).copy(),acc(A['NORMAL']).copy(),acc(A['TEXCOORD_0']).copy(),acc(p['indices']).ravel().astype(np.uint32)
v=j['bufferViews'][j['images'][0]['bufferView']];im=Image.open(io.BytesIO(bin_[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')
print(im.size,P.shape,I.size//3,P.min(0),P.max(0),U.min(0),U.max(0))
W,H=im.size;x0,y0=np.floor(U.min(0)*[W,H]-2).astype(int).clip(0);x1,y1=np.ceil(U.max(0)*[W,H]+2).astype(int);x1=min(x1,W);y1=min(y1,H)
cr=im.crop((x0,y0,x1,y1));print(cr.size)
U=(U*[W,H]-[x0,y0])/[x1-x0,y1-y0]
s=min(1,512/max(cr.size));cr=cr.resize((max(1,round(cr.size[0]*s)),max(1,round(cr.size[1]*s))),Image.LANCZOS)
q=io.BytesIO();cr.save(q,'JPEG',quality=88);tex=q.getvalue()
idx=I.astype(np.uint16) if len(P)<65536 else I
parts=[P.astype(np.float32).tobytes(),N.astype(np.float32).tobytes(),U.astype(np.float32).tobytes(),idx.tobytes(),tex]
bv=[];buf=b''
for k,x in enumerate(parts):
    bv.append({'buffer':0,'byteOffset':len(buf),'byteLength':len(x),**({'target':34962} if k<3 else {'target':34963} if k==3 else {})});buf+=x+b'\0'*(-len(x)%4)
g={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'name':'antler','mesh':0}],'meshes':[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]}],
'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':.03,'roughnessFactor':.6}}],'textures':[{'source':0,'sampler':0}],'samplers':[{'magFilter':9729,'minFilter':9987}],'images':[{'mimeType':'image/jpeg','bufferView':4}],
'accessors':[{'bufferView':0,'componentType':5126,'count':len(P),'type':'VEC3','min':P.min(0).tolist(),'max':P.max(0).tolist()},{'bufferView':1,'componentType':5126,'count':len(P),'type':'VEC3'},{'bufferView':2,'componentType':5126,'count':len(P),'type':'VEC2'},{'bufferView':3,'componentType':5123 if len(P)<65536 else 5125,'count':len(I),'type':'SCALAR'}],'bufferViews':bv,'buffers':[{'byteLength':len(buf)}]}
J=json.dumps(g,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
o=struct.pack('<4sII',b'glTF',2,12+8+len(J)+8+len(buf))+struct.pack('<I4s',len(J),b'JSON')+J+struct.pack('<I4s',len(buf),b'BIN\0')+buf
import sys;open(sys.argv[1],'wb').write(o);print(len(o))
