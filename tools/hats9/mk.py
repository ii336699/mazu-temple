# 12/16 11:24: the chair's Spirit-Kit — 錦繡雙鳳冠 (Crown.glb: Crown + PearlNet, one picture) -> public/hats9.glb, node hb_phoenix with the
# pearl net as a child node (hb_phoenix_net). Already centred (x, z), standing on y 0, 1 tall, front +z: kept as it is. The picture
# (2048 PNG, 1.7 MB) re-saved as 1024 JPEG. The bird (Spirit.glb: skinned, animated, unlit) is copied as it is to public/spirit.glb.
# usage: python3 mk.py CROWN.glb OUT.glb
import sys,json,struct,io
from PIL import Image
src,out=sys.argv[1:3]
b=open(src,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
bin=b""; views=[]
def put(q):
    global bin
    while len(bin)%4: bin+=b"\0"
    views.append({"buffer":0,"byteOffset":len(bin),"byteLength":len(q)}); bin+=q; return len(views)-1
remap={}
for i,v in enumerate(j['bufferViews']):
    q=B[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]
    if any(im.get('bufferView')==i for im in j['images']):
        im=Image.open(io.BytesIO(q)).convert('RGB'); print("picture",im.size); o=io.BytesIO(); im.resize((1024,1024),Image.LANCZOS).save(o,"JPEG",quality=88); q=o.getvalue()
    nv=put(q); views[nv].update({k:v[k] for k in ('byteStride','target') if k in v}); remap[i]=nv
for a in j['accessors']: a['bufferView']=remap[a['bufferView']]
for im in j['images']: im['bufferView']=remap[im['bufferView']]; im['mimeType']="image/jpeg"; im.pop('name',None)
for m in j['materials']: m.pop('name',None)
j['nodes']=[{"name":"hb_phoenix","mesh":0,"children":[1]},{"name":"hb_phoenix_net","mesh":1}]
j['scenes']=[{"nodes":[0]}]; j['scene']=0
while len(bin)%4: bin+=b"\0"
j['bufferViews']=views; j['buffers']=[{"byteLength":len(bin)}]
js=json.dumps(j).encode(); js+=b" "*((4-len(js)%4)%4)
open(out,"wb").write(struct.pack("<III",0x46546C67,2,28+len(js)+len(bin))+struct.pack("<II",len(js),0x4E4F534A)+js+struct.pack("<II",len(bin),0x004E4942)+bin)
print("wrote",out,28+len(js)+len(bin),"bytes")
