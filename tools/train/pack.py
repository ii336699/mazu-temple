"""主委的火車「枕木號 07」（12/25 23:16）→ 手機跑得動的檔案。形狀、顏色、動畫都不改，只有：
貼圖拿出來共用（八個階段共一張、行駛版一張），法線／貼圖座標／頂點色改用比較省的格式。
用法：python3 tools/train/pack.py <Steam-Repair 解壓縮的資料夾> <Steam-Run 解壓縮的資料夾>"""
import json,struct,sys,os,io
import numpy as np
from PIL import Image
CT={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32}; NC={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}
out=os.path.dirname(os.path.abspath(__file__))+'/../../public/three-maps/models/train/'
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; return json.loads(b[20:20+n]),b[20+n+8:]
def arr(j,bin_,i):
    a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t=CT[a['componentType']]; c=NC[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); st=v.get('byteStride')
    if st and st!=c*t().nbytes: return np.stack([np.frombuffer(bin_,t,c,o+k*st) for k in range(a['count'])])
    return np.frombuffer(bin_,t,c*a['count'],o).reshape(a['count'],c)
def tex(j,bin_,k,name,q,fix=None):
    v=j['bufferViews'][j['images'][k]['bufferView']]; o=v.get('byteOffset',0); im=Image.open(io.BytesIO(bin_[o:o+v['byteLength']])); im=im.convert('RGB'); im=fix(im) if fix else im; im.save(out+name,'WEBP',quality=q,method=6); return im
def pack(f,name):
    j,b=load(f); new=[]; blob=bytearray(); views=[]; mode={}
    for m in j['meshes']:
        for p in m['primitives']:
            for k,i in p['attributes'].items(): mode[i]=k
            if 'indices' in p: mode[p['indices']]='IDX'
    for i,a in enumerate(j['accessors']):
        x=arr(j,b,i); k=mode.get(i,''); d={'count':a['count'],'type':a['type']}; norm=a.get('normalized',False); nmax=np.iinfo(x.dtype).max if x.dtype!=np.float32 else 1; f32=x.astype(np.float64)/(nmax if norm else 1)
        if k=='NORMAL': y=np.zeros((len(x),4),np.int8); y[:,:3]=np.round(np.clip(f32,-1,1)*127); d.update(componentType=5120,normalized=True); stride=4
        elif k.startswith('TEXCOORD') and f32.min()>=0 and f32.max()<=1: y=np.round(f32*65535).astype(np.uint16); d.update(componentType=5123,normalized=True); stride=4
        elif k.startswith('COLOR') and f32.max()<=1.0001: y=np.full((len(x),4),255,np.uint8); y[:,:x.shape[1]]=np.round(np.clip(f32,0,1)*255); d.update(componentType=5121,normalized=True,type='VEC4'); stride=4
        elif k.startswith('WEIGHTS'): y=np.round(f32*255).astype(np.uint8); d.update(componentType=5121,normalized=True); stride=4; assert (y.sum(1)==255).all()
        elif k.startswith('JOINTS'): y=x.astype(np.uint8); d.update(componentType=5121); stride=4
        else:
            y=x; d['componentType']=a['componentType']; stride=None
            if norm: d['normalized']=True
            if k=='IDX' and x.max()<65536: y=x.astype(np.uint16); d['componentType']=5123
        if k=='POSITION' or 'min' in a: d['min']=[float(v) for v in x.min(0)]; d['max']=[float(v) for v in x.max(0)]
        while len(blob)%4: blob.append(0)
        v={'buffer':0,'byteOffset':len(blob),'byteLength':y.nbytes}
        if stride and k!='IDX': v['byteStride']=stride
        if k and k!='IDX': v['target']=34962
        if k=='IDX': v['target']=34963
        views.append(v); d['bufferView']=len(views)-1; new.append(d); blob+=y.tobytes()
    # 逆綁定矩陣等照舊
    j['accessors']=new; j['bufferViews']=views; j.pop('images',None); j.pop('textures',None); j.pop('samplers',None)
    for m in j['materials']: m['pbrMetallicRoughness'].pop('baseColorTexture',None); m['pbrMetallicRoughness'].pop('metallicRoughnessTexture',None)
    j['extensionsUsed']=['KHR_mesh_quantization']; j['extensionsRequired']=['KHR_mesh_quantization']
    while len(blob)%4: blob.append(0)
    j['buffers']=[{'byteLength':len(blob)}]; s=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode(); s+=b' '*(-len(s)%4)
    open(out+name,'wb').write(struct.pack('<III',0x46546C67,2,12+8+len(s)+8+len(blob))+struct.pack('<II',len(s),0x4E4F534A)+s+struct.pack('<II',len(blob),0x004E4942)+blob); print(name,os.path.getsize(f),'→',os.path.getsize(out+name))
def plate(im):
    """車頭前面的牌子：枕木號 → 赤砂號（主委 12/26 00:37）。只蓋掉前兩個字，號、翅膀、金框照原圖"""
    import cv2; from PIL import ImageDraw,ImageFont
    a=np.asarray(im).copy(); x0,x1,y0,y1=150,292,674,744; r=a[y0:y1,x0:x1].astype(int); m=((r[...,0]>95)&(r[...,0]>r[...,2])).astype(np.uint8)*255
    col=tuple(int(v) for v in np.median(r[(r[...,0]>240)],0)); m=cv2.dilate(m,np.ones((5,5),np.uint8)); a[y0:y1,x0:x1]=cv2.inpaint(a[y0:y1,x0:x1].copy(),m,5,cv2.INPAINT_TELEA)
    # 蓋掉的地方補回旁邊一樣的細紋
    n=a[y0:y1,364:374].astype(int); n=n-n.mean(1,keepdims=True); k=np.tile(n,(1,15,1))[:,:x1-x0]; a[y0:y1,x0:x1]=np.where(m[...,None]>0,np.clip(a[y0:y1,x0:x1]+k,0,255),a[y0:y1,x0:x1]).astype(np.uint8)
    S=4; L=Image.new('L',(im.width*S//2,128*S),0); d=ImageDraw.Draw(L); f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',59*S,index=3)
    for c,cx in (('赤',182.5),('砂',256)): d.text((cx*S,(705.2-640)*S),c,fill=255,font=f,anchor='mm')
    L=L.resize((im.width//2,128),Image.LANCZOS); o=Image.fromarray(a); o.paste(Image.new('RGB',L.size,col),(0,640),L); return o
rep,run=sys.argv[1:3]
for i in range(1,5): pack(f'{rep}/Models/Engine{i}.glb',f'e{i}.glb'); pack(f'{rep}/Models/Coach{i}.glb',f'c{i}.glb')
pack(run+'/Sleeper07.glb','run.glb')
def rough(j,b,name):
    v=j['bufferViews'][j['images'][1]['bufferView']]; o=v.get('byteOffset',0); Image.open(io.BytesIO(b[o:o+v['byteLength']])).convert('RGB').save(out+name,'WEBP',lossless=True)
j,b=load(rep+'/Models/Engine1.glb'); tex(j,b,0,'skin_fix.webp',88); rough(j,b,'mr_fix.webp')
j,b=load(run+'/Sleeper07.glb'); tex(j,b,0,'skin_run.webp',90,plate); rough(j,b,'mr_run.webp')
