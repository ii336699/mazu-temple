# 把幾個分支的 public/three-maps/index.html 合成一份：每個檔案都留著、版本號取最大的、一個檔案一行
# 用法：python3 tools/three/merge-index.py public/three-maps/index.html lake-next origin/audio-fix origin/desert-test
import re,subprocess,sys
R=subprocess.run(['git','rev-parse','--show-toplevel'],capture_output=True,text=True).stdout.strip()
g=lambda b:subprocess.run(['git','-C',R,'show',b+':public/three-maps/index.html'],capture_output=True,text=True).stdout
F0={k:g(k) for k in sys.argv[2:]}
CUT='<link rel="stylesheet" href="scrolls.css'   # 從這裡以後才是程式清單
A={k:s[s.index(CUT):] for k,s in F0.items()}
tag=re.compile(r'<script src="([^"?]+)(?:\?v=(\d+))?"></script>|<link rel="stylesheet" href="([^"?]+)(?:\?v=(\d+))?">')
order=[];ver={};
for k,s in A.items():
    prev=None
    for m in tag.finditer(s):
        f=m.group(1) or m.group(3); v=int(m.group(2) or m.group(4) or 0); 
        if f not in ver:
            i=order.index(prev)+1 if prev in order else len(order); order.insert(i,f)
        ver[f]=max(v,ver.get(f,0)); prev=f
def line(f): 
    q='?v=%d'%ver[f] if ver[f] else ''
    return '<link rel="stylesheet" href="%s%s">'%(f,q) if f.endswith('.css') else '<script src="%s%s"></script>'%(f,q)
full=F0[sys.argv[2]]; first=full.index(CUT); last=[m.end() for m in tag.finditer(full)][-1]; base=full
grp=lambda f:'des' if f.startswith('des/') else 'bad' if f.startswith('bad/') else 'lake' if re.match(r'lake|water\.js|folk\.js|portrait|brush',f) else 'base'
print(len(order),'個檔'); print([ (f,grp(f)) for f in order if grp(f)=='base'])
open(sys.argv[1],'w').write(base[:first]+'\n'.join(line(f) for f in order)+base[last:])
