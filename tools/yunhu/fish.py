#!/usr/bin/env python3
"""雲湖 20 種魚（主委 12/26 02:55 的 Yunhu20-Fish.zip）→ 手機讀得快的檔案。形狀、貼圖內容不改，只有：
轉成頭朝 -X、背朝 +Y（兩隻魟／鰩原檔背朝 +Z）、同一張貼圖的魚共用一張、貼圖存成 WebP、法線和貼圖座標用省的格式。
用法：python3 tools/yunhu/fish.py <解壓縮的資料夾>"""
import json,struct,sys,os,io,hashlib
import numpy as np
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
src=sys.argv[1];out=os.path.dirname(os.path.abspath(__file__))+'/../../public/three-maps/models/fish/';os.makedirs(out,exist_ok=True)
meta=json.load(open(src+'/yunhu.json'))['fish'];tex={};tab={}
def arr(j,B,i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];c=NC[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride') or c*t().nbytes
    x=np.stack([np.frombuffer(B,t,a['count'],0) if False else np.ndarray((a['count'],),t,B,o+k*t().nbytes,(st,)) for k in range(c)],1)
    return x.astype(np.float64)/(np.iinfo(t).max if a.get('normalized') else 1) if t!=np.float32 and i is not None and a['type']!='SCALAR' else x.copy()
for m in meta:
    n=m['number'];b=open(f"{src}/{m['model']}",'rb').read();k=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+k]);B=b[28+k:]
    p=j['meshes'][0]['primitives'][0];P=arr(j,B,p['attributes']['POSITION']).astype(np.float64);N=arr(j,B,p['attributes']['NORMAL']).astype(np.float64);U=arr(j,B,p['attributes']['TEXCOORD_0']).astype(np.float64);I=arr(j,B,p['indices']).ravel()
    M=np.eye(4)
    nd=j['nodes'][0]
    if 'matrix' in nd: M=np.array(nd['matrix']).reshape(4,4).T
    else:
        x,y,z,w=nd.get('rotation',[0,0,0,1]);R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M[:3,:3]=R*np.array(nd.get('scale',[1,1,1]));M[:3,3]=nd.get('translation',[0,0,0])
    if m['topView']: # 主委的載入器：rotation.set(-90°,90°,0,'YXZ')
        Y=np.array([[0,0,1],[0,1,0],[-1,0,0]]);X=np.array([[1,0,0],[0,0,1],[0,-1,0]]);T=np.eye(4);T[:3,:3]=Y@X;M=T@M
    P=P@M[:3,:3].T+M[:3,3];N=N@np.linalg.inv(M[:3,:3]);N/=np.maximum(1e-9,np.linalg.norm(N,axis=1,keepdims=True))
    lo,hi=P.min(0),P.max(0);P=(P-(lo+hi)/2)/(hi-lo)[0];s=P.max(0)-P.min(0)
    v=j['bufferViews'][j['images'][0]['bufferView']];o=v.get('byteOffset',0);raw=B[o:o+v['byteLength']];h=hashlib.md5(raw).hexdigest()
    if h not in tex:
        tex[h]=f't{len(tex)+1:02d}.webp';im=Image.open(io.BytesIO(raw)).convert('RGB');
        if max(im.size)>1024: im=im.resize((1024,1024),Image.LANCZOS)
        im.save(out+tex[h],'WEBP',quality=84,method=6)
    blob=bytearray();views=[];acc=[]
    def put(x,ct,ty,norm=False,stride=None,target=34962,mm=False):
        while len(blob)%4: blob.append(0)
        q={'buffer':0,'byteOffset':len(blob),'byteLength':x.nbytes,'target':target}
        if stride:q['byteStride']=stride
        views.append(q);a={'bufferView':len(views)-1,'componentType':ct,'count':len(x),'type':ty}
        if norm:a['normalized']=True
        if mm:a['min']=[float(t) for t in x.min(0)];a['max']=[float(t) for t in x.max(0)]
        acc.append(a);blob.extend(x.tobytes());return len(acc)-1
    n8=np.zeros((len(N),4),np.int8);n8[:,:3]=np.round(np.clip(N,-1,1)*127)
    pr={'attributes':{'POSITION':put(P.astype(np.float32),5126,'VEC3',mm=True),'NORMAL':put(n8,5120,'VEC3',True,4)},'material':0}
    pr['attributes']['TEXCOORD_0']=put(np.round(U*65535).astype(np.uint16),5123,'VEC2',True,4) if U.min()>=0 and U.max()<=1 else put(U.astype(np.float32),5126,'VEC2')
    ix=I.astype(np.uint16 if len(P)<65536 else np.uint32);pr['indices']=put(ix,5123 if ix.dtype==np.uint16 else 5125,'SCALAR',target=34963)
    while len(blob)%4: blob.append(0)
    J={'asset':{'version':'2.0'},'scene':0,'scenes':[{'nodes':[0]}],'nodes':[{'mesh':0,'name':f'fish{n:02d}'}],'meshes':[{'primitives':[pr]}],'materials':[{'doubleSided':True,'pbrMetallicRoughness':{'metallicFactor':0,'roughnessFactor':.3}}],'accessors':acc,'bufferViews':views,'buffers':[{'byteLength':len(blob)}],'extensionsUsed':['KHR_mesh_quantization'],'extensionsRequired':['KHR_mesh_quantization']}
    S=json.dumps(J,separators=(',',':')).encode();S+=b' '*(-len(S)%4)
    open(out+f'{n:02d}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(S)+len(blob))+struct.pack('<II',len(S),0x4E4F534A)+S+struct.pack('<II',len(blob),0x004E4942)+blob)
    tab[n]=tex[h];print(n,len(I)//3,'面',os.path.getsize(out+f'{n:02d}.glb')//1024,'KB',tex[h],np.round(s,2))
print(json.dumps([tab[i] for i in range(1,21)]))
