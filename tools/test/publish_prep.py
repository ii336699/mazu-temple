# Builds the whole test page (claude.ai artifact) folder in one go.
#   MZ_WORK=<folder> python3 tools/test/publish_prep.py
# Writes <folder>/test/ : index.html + every file the page needs, kept under the artifact's 511-file limit, and
# <folder>/test-files.txt : the list of paths (relative to <folder>/test) to put in the artifact's `files`.
# Why the packs: the artifact host does not serve .glb or .m4a and holds at most 511 files, so
#   - every public/*.glb becomes NAME-model.js (window.GLB_NAME = base64), as make_model_js.py does;
#   - room/f/*.glb (furniture) become one room/f/pack-<kind>.wasm per kind (4-byte length + JSON index + the glbs);
#   - busk/*.m4a are copied as .mp4 and the page's ".m4a" become ".mp4";
#   - fish icons go into fish-pack.js (window.FISH_PACK, keyed "<id>" / "<id>-d");
#   - nm/ pictures are already inside the page (build_test.py puts NM_PACK in it), so the files are left out;
#   - a set of picture folders go into img-pack.js (window.IMG_PACK, keyed by path). The page asks IMG_PACK first through MZIMG(),
#     and on the test page only, Image().src is also routed through IMG_PACK (loaded first, in <head>), so pictures loaded
#     by three.js or by new Image() are found there too. Pictures written straight into HTML (<img src=…>) are NOT routed, so
#     only folders loaded from script are packed.
import os, sys, glob, json, base64, shutil, struct, subprocess, re
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.normpath(os.path.join(here, "../.."))
pub = os.path.join(root, "public"); W = os.environ.get("MZ_WORK", os.path.expanduser("~/mz-work")); T = os.path.join(W, "test")
shutil.rmtree(T, ignore_errors=True); os.makedirs(T); os.makedirs(os.path.join(W, "hook"), exist_ok=True)
subprocess.run([sys.executable, os.path.join(here, "build_test.py")], check=True, env=dict(os.environ, MZ_WORK=W))
PACK_DIRS = ["ktx", "flw", "garden", "congee", "face", "catcoat", "doors", "dig", "cook", "bugs", "photo", "isl", "igloo"]  # (paperph/ads stay plain files: the newspaper shows them with <img src>, which the route can't catch)
PACK_FILES = ["herbs/table.webp", "signs/congee-h.webp", "view/telescope-winter.webp", "xmassong.mp3", "room/f/thumb-xmas.webp", "hat4-icons.webp", "acc/jtgfu.webp", "hat5-icons.webp", "hat6-icons.webp", "hat7-icons.webp"]
def b64(p, mime): return f"data:{mime};base64," + base64.b64encode(open(p, "rb").read()).decode()
mime = lambda p: {"webp": "image/webp", "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg", "mp3": "audio/mpeg", "basis": "application/octet-stream"}.get(p.rsplit(".", 1)[-1].lower())
img = {}
KTXD = os.environ.get("MZ_KTX") or os.path.join(os.environ.get("MZ_WORK", ""), "ktx1024")  # (the chip-ready pictures: the test page's 256 MB cap takes the 1024-dot copy made by tools/ktx/mk.py BASISU <MZ_WORK>/ktx1024 1024)
for d in PACK_DIRS:
    base = KTXD if d == "ktx" and os.path.isdir(KTXD) else os.path.join(pub, d)
    for p in sorted(glob.glob(os.path.join(base, "**", "*"), recursive=True)):
        if os.path.isfile(p) and mime(p): img[os.path.join(d, os.path.relpath(p, base)) if d == "ktx" else os.path.relpath(p, pub)] = b64(p, mime(p))
for f in PACK_FILES: img[f] = b64(os.path.join(pub, f), mime(f))
open(os.path.join(T, "img-pack.js"), "w").write("window.IMG_PACK=" + json.dumps(img) + ";")
fish = {os.path.basename(p)[:-5]: b64(p, "image/webp") for p in sorted(glob.glob(os.path.join(pub, "fish", "*.webp")))}
open(os.path.join(T, "fish-pack.js"), "w").write("window.FISH_PACK=" + json.dumps(fish) + ";")
skip_dirs = set(PACK_DIRS) | {"fish", "nm"}
for p in sorted(glob.glob(os.path.join(pub, "**", "*"), recursive=True)):
    if not os.path.isfile(p): continue
    r = os.path.relpath(p, pub)
    if r == "index.html" or r.endswith(".glb") or r.split("/")[0] in skip_dirs or r in PACK_FILES or r == "room/f/catalog.json": continue
    dst = os.path.join(T, r[:-4] + ".mp4" if r.endswith(".m4a") else r); os.makedirs(os.path.dirname(dst), exist_ok=True)
    # (12/12 21:30: the test page has a 256 MiB cap and was at 257.7 — its music (mp3 over 1 MB) is re-encoded at 80 kbps, cached in <MZ_WORK>/mp3cache; the real site keeps the originals)
    if r.endswith(".mp3") and os.path.getsize(p) > 1 << 20:
        cd = os.path.join(os.path.dirname(T), "mp3cache"); os.makedirs(cd, exist_ok=True); cp = os.path.join(cd, r.replace("/", "__"))
        if not os.path.exists(cp) or os.path.getmtime(cp) < os.path.getmtime(p):
            import subprocess; subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", p, "-codec:a", "libmp3lame", "-b:a", "80k", cp], check=True)
        shutil.copy(cp if os.path.getsize(cp) < os.path.getsize(p) else p, dst)
    else: shutil.copy(p, dst)
RIDE = {"sleepbag": "tent", "ghprops": "ghostpet", "xmas": "mazu", "husky": "mazu", "sled": "mazu", "fish3": "fish", "hats4": "hats3", "reindeer": "mazu", "santaw": "mazu", "isltrees": "mazu", "islship": "mazu", "isltemple": "mazu", "hats5": "hats3", "hats6": "hats3", "hats7": "hats3", "hats8": "hats3"}  # (models that ride inside another's -model.js: the test page is at its 511-file limit; the page loads the host first)
for p in sorted(glob.glob(os.path.join(pub, "*.glb"))):
    n = os.path.basename(p)[:-4]
    if n in RIDE: continue
    if n.endswith("-lite") and os.path.exists(os.path.join(pub, n[:-5] + ".glb")) and open(p, "rb").read() == open(os.path.join(pub, n[:-5] + ".glb"), "rb").read(): continue  # (identical to the full model: the page loads that one — LITE_SAME)
    js = f'window.GLB_{n.upper().replace("-", "_")}="{base64.b64encode(open(p, "rb").read()).decode()}";'
    for k, host in RIDE.items():
        if (host == n or host + "-lite" == n) and os.path.exists(os.path.join(pub, k + ".glb")): js += f'window.GLB_{k.upper()}="{base64.b64encode(open(os.path.join(pub, k + ".glb"), "rb").read()).decode()}";'
    open(os.path.join(T, n + "-model.js"), "w").write(js)
fd = os.path.join(pub, "room", "f")
if os.path.isdir(fd):
    kinds = sorted({re.sub(r"\d+$", "", os.path.basename(p)[:-4]) for p in glob.glob(os.path.join(fd, "*.glb"))})
    for k in kinds:
        idx, data = {}, b""
        for p in sorted(glob.glob(os.path.join(fd, k + "[0-9]*.glb"))):
            b = open(p, "rb").read(); idx[os.path.basename(p)[:-4]] = [len(data), len(b)]; data += b
        h = json.dumps(idx).encode(); open(os.path.join(T, "room", "f", "pack-" + k + ".wasm"), "wb").write(struct.pack("<I", len(h)) + h + data)
# the page: .m4a → .mp4, furniture from the packs, and the packs loaded in <head> (img-pack first, before anything asks for a picture)
ip = os.path.join(T, "index.html"); s = open(ip, encoding="utf-8").read()
s = s.replace(".m4a", ".mp4").replace("if(window.MZ_FPACK){", "if(1){")
route = ("<script>(function(){var d=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');Object.defineProperty(HTMLImageElement.prototype,'src',"
         "{get:function(){return d.get.call(this);},set:function(v){var k=String(v).replace(/^\\.\\//,'');d.set.call(this,(window.IMG_PACK&&window.IMG_PACK[k])||v);},configurable:true});})();</script>")
import hashlib
IPV = hashlib.sha256(open(os.path.join(T, "img-pack.js"), "rb").read()).hexdigest()[:10]  # (12/13 主委「後面幾個頭飾的道具圖亂掉了」: a phone kept the old picture pack beside a new page — its address now changes with its contents)
s = s.replace("</head>", f'<script src="img-pack.js?v={IPV}"></script>' + route + '<script src="fish-pack.js" async></script></head>', 1)
open(ip, "w", encoding="utf-8").write(s)
files = sorted(os.path.relpath(p, T) for p in glob.glob(os.path.join(T, "**", "*"), recursive=True) if os.path.isfile(p) and os.path.relpath(p, T) != "index.html")
open(os.path.join(W, "test-files.txt"), "w").write("\n".join(files) + "\n")
tot = sum(os.path.getsize(os.path.join(T, f)) for f in files)
print(f"{len(files)} files besides index.html, {tot/1e6:.1f} MB; img-pack {os.path.getsize(os.path.join(T,'img-pack.js'))/1e6:.1f} MB")
