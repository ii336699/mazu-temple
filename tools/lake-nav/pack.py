"""把 bake 出來的格子包成 public/three-maps/lakenav.js"""
import json,sys,os
here=os.path.dirname(os.path.abspath(__file__)); r=json.load(open(sys.argv[1])); t=open(here+'/head.js',encoding='utf8').read()
t=t.replace("window.LakeNav=(()=>{","window.LakeNav=(()=>{const SIG=%d,RLE='%s',RLN='%s';"%(r['sig'],r['rle'],r['rleN']),1)
open(here+'/../../public/three-maps/lakenav.js','w',encoding='utf8').write(t); print(len(t),'bytes')
