from lib import *
from scipy.spatial import cKDTree
d=D(); S=json.load(open('simp.json')); own=json.load(open('own.json')); vis=np.fromfile('vis.out',np.uint8)
NX,NY,NZ=1026,219,1526; G=np.memmap('vox.bin',np.uint8,mode='r').reshape(NZ,NY,NX); O=np.array([-136,-16,-306.]); VS=.3
def vox(p):
  q=np.floor((p-O)/VS).astype(int); 
  if q[1]>=NY or (q[[0,2]]<0).any() or q[0]>=NX or q[2]>=NZ: return 2
  return 0 if q[1]<0 else G[q[2],q[1],q[0]]
def los(a,b,stop=.55):
  v=b-a; L=np.linalg.norm(v); n=int((L-stop)/.15)
  if n<1: return vox(a)==2
  P=a+v*(np.arange(n)[:,None]*.15/L); q=np.floor((P-O)/VS).astype(int); ok=(q[:,1]<NY)&(q[:,0]>=0)&(q[:,0]<NX)&(q[:,2]>=0)&(q[:,2]<NZ); q=q[ok]
  if (q[:,1]<0).any(): return False
  return bool((G[q[:,2],q[:,1],q[:,0]]==2).all())
seeds=np.fromfile('seeds.bin',np.float32).reshape(-1,3); T=cKDTree(seeds); rng=np.random.default_rng(5)
pos0={}; o=0
for mi,g,n in own: pos0[mi]=(o,n); o+=n
cand=np.memmap('cand.bin',np.float32,mode='r').reshape(-1,3,3); out={}
F=np.tan(np.radians(34.6/2))
for s in S:
  if s['t0']<300: continue
  mi=s['ms'][0]; a,n=pos0[mi]; v=vis[a:a+n]>0; tr=np.array(cand[a:a+n])[v]
  if not len(tr): continue
  cen=tr.mean(1); mn=tr.reshape(-1,3).min(0); mx=tr.reshape(-1,3).max(0); c=(mn+mx)/2; r=np.linalg.norm(mx-mn)/2
  area=np.linalg.norm(np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]),axis=1); pk=rng.choice(len(tr),24,p=(area+1e-9)/(area+1e-9).sum()); pts=cen[pk]
  Vw=[]
  Dm=max(1.5,min(r*1.12/F,70))
  for el in (12,35,70):
    for az in range(0,360,30 if el<60 else 90):
      e,z=np.radians(el),np.radians(az); p=c+Dm*np.array([np.cos(e)*np.sin(z),np.sin(e),np.cos(e)*np.cos(z)])
      if p[1]>50 or vox(p)!=2: continue
      k=sum(los(p,q) for q in pts)
      if k>=2: Vw.append((k,az,el,p,c))
  Vw.sort(key=lambda x:-x[0]); ch=[]
  for w in Vw:
    if all(min(abs(w[1]-u[1]),360-abs(w[1]-u[1]))>=50 or abs(w[2]-u[2])>=30 for u in ch): ch.append(w)
    if len(ch)>=4: break
  L=[[*map(float,np.round(w[3],2)),*map(float,np.round(w[4],2)),w[0]/24] for w in ch]
  # from where a player can stand, looking at a bit of it
  cl=[]; pk=rng.choice(len(tr),40,p=(area+1e-9)/(area+1e-9).sum())
  for q in cen[pk]:
    for rad in (3.0,5.5,9,16):
      ids=T.query_ball_point(q,rad); 
      if not ids: continue
      ids=rng.choice(ids,min(6,len(ids)),replace=False); ok=[seeds[i] for i in ids if los(seeds[i].astype(float),q) and np.linalg.norm(seeds[i]-q)>1.2]
      if ok:
        p=ok[0]
        if all(np.linalg.norm(p-u[0])>1.5 or np.linalg.norm(q-u[1])>1.5 for u in cl): cl.append((p,q))
        break
    if len(cl)>=3: break
  L+=[[*map(float,np.round(p,2)),*map(float,np.round(q,2)),-1] for p,q in cl]
  out[s['g']]={'V':L,'c':[float(x) for x in c],'r':float(r)}
json.dump(out,open('views.json','w')); import collections; print(len(out),collections.Counter(len(v['V']) for v in out.values()))
