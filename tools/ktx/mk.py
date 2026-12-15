# 12/12 主委「先把KTX2做上去」: the town's big picture files (shop rooms and windows, signs, murals, lamps, rugs, garden…) also as
# chip-ready Basis Universal files (ETC1S, with all their smaller copies, flipped for three.js's flipY) in public/ktx/<same path>.basis.
# The game loads these in place of the webp/jpg where the phone's chip can take them (index.html TEXK); the originals stay for the rest.
# Needs the basisu encoder (basis_universal, built with cmake). usage: python3 tools/ktx/mk.py BASISU
import sys,os,glob,subprocess,tempfile,json,math
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
B=sys.argv[1]; R=os.path.join(os.path.dirname(__file__),"..","..","public"); R=os.path.abspath(R)
OUT=sys.argv[2] if len(sys.argv)>2 else os.path.join(R,"ktx"); MAXP=int(sys.argv[3]) if len(sys.argv)>3 else 2048  # (the test page has a 256 MB cap: it gets a copy made at most 1024 dots: python3 mk.py BASISU OUTDIR 1024)
PATS=["shop/*.webp","signs/*.webp","shopimg/*.webp","mural.jpg","lamps.webp","inn-art.webp","zen-scroll.webp","door-god-*.webp","doors/*.webp","room/rug*.webp","garden/*.webp","tex1.jpg"]
files=sorted({f for p in PATS for f in glob.glob(os.path.join(R,p))}); DIM={}
def one(f):
    rel=os.path.relpath(f,R); out=os.path.join(OUT,os.path.splitext(rel)[0]+".basis"); os.makedirs(os.path.dirname(out),exist_ok=True)
    if os.path.exists(out) and os.path.getmtime(out)>os.path.getmtime(f) and os.path.getmtime(out)>os.path.getmtime(__file__): DIM[rel]=list(Image.open(f).size); return rel,os.path.getsize(out),"kept"
    with tempfile.TemporaryDirectory() as d:
        im=Image.open(f); im=im.convert("RGBA" if ("A" in im.mode or im.mode=="P") else "RGB")
        if im.mode=="RGBA" and im.getchannel("A").getextrema()[0]==255: im=im.convert("RGB")   # (no real see-through: no alpha slice)
        W,H=im.size; P2=lambda x:max(4,min(MAXP,2**round(math.log2(x)))); im=im.resize((P2(W),P2(H)),Image.LANCZOS)  # (computer chips (BC7/DXT) need every copy's sides in multiples of 4: powers of two; the game keeps the real proportions from the list)
        p=os.path.join(d,"a.png"); im.save(p); DIM[rel]=[W,H]
        r=subprocess.run([B,"-basis","-etc1s","-q","200","-mipmap","-y_flip","-file",p,"-output_path",d],capture_output=True,text=True)
        if r.returncode: return rel,0,"FAIL "+r.stdout[-300:]
        os.replace(os.path.join(d,"a.basis"),out)
    return rel,os.path.getsize(out),"new"
with ThreadPoolExecutor(2) as ex: res=list(ex.map(one,files))
tot=0
for rel,n,st in res:
    tot+=n
    if not st in ("new","kept"): print(rel,st)

L={r[0]:DIM[r[0]] for r in sorted(res) if r[1]}
ix=os.path.join(R,"index.html"); h=open(ix,encoding="utf8").read(); import re
if OUT!=os.path.join(R,"ktx"): print(len(res),"files",round(tot/1e6,1),"MB (copy, list not written)"); sys.exit(0)
J=json.dumps(L,ensure_ascii=False,separators=(",",":"))
h2=re.sub(r"/\*TEXK_LIST\*/[\[{].*?[\]}]/\*TEXK_END\*/",lambda m:"/*TEXK_LIST*/"+J+"/*TEXK_END*/",h,count=1,flags=re.S)
assert h2!=h or json.dumps(L) in h, "TEXK_LIST marker not found"
open(ix,"w",encoding="utf8").write(h2)
print(len(res),"files",round(tot/1e6,1),"MB of .basis; list written into index.html")
