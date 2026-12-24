from lib import *
import subprocess,sys,time
d=D(); occ=[]; oside=[]; cand=[]; side=[]; own=[]
bad=re.compile('水|光束|霧|倒影|垂藤|canopy|brush|fern|needles|bough|樹冠|flower|grass|草|花叢|小花|龍柱|金爐|葉|beam|glow')
# pieces the game itself changes after the map is built: hide with their final shape; the ones it takes away and the unseen tap areas hide nothing
late={int(k):v for k,v in json.load(open('late.json')).items()}; gone=set(json.load(open('gone.json'))); dl=D('')
for mi,m in enumerate(d.ms):
  g=d.G[m['g']]; t=d.idx(m['g']); p=d.attr(m['g'],'position').astype(np.float64)
  if len(t)==0: continue
  mats=[mat(m)@x for x in imats(m)] if m['inst'] and m['im'] else ([] if m['inst'] else [mat(m)])
  tap=('香爐・' in m['p'].split('/')[-1] and g['n']==88) or ('甘露池' in m['p'].split('/')[-1] and g['n']==76)
  if m['g'] in late: p0,t0=p,t; p=dl.attr(late[m['g']],'position').astype(np.float64); t=dl.idx(late[m['g']])
  if not seethru(m) and not bad.search(m['p'].split('/')[-1]) and not tap and m['g'] not in gone:
    for M in mats:
      if len(mats)*len(t)>400000: break
      w=xf(M,p).astype(np.float32)[t].reshape(-1,9); w=w.reshape(-1,3,3)[:,[0,2,1]].reshape(-1,9) if np.linalg.det(mat(m)[:3,:3])<0 else w; occ.append(w); oside.append(np.full(len(w),m['mt']['s'],np.uint8))
  if m['g'] in late: p,t=p0,t0
  if m['inst'] or m['sk'] or isstatue(m) or 'Shader' in m['mt']['t'] or len(t)<60 or m['grp']>1 or m['dr'] or m['mt']['tr']: continue
  M=mats[0]; w=xf(M,p).astype(np.float32)[t].reshape(-1,9)
  if np.linalg.det(M[:3,:3])<0: w=w.reshape(-1,3,3)[:,[0,2,1]].reshape(-1,9)
  cand.append(w); side.append(np.full(len(t),m['mt']['s'],np.uint8)); own.append((mi,m['g'],len(t)))
occ=np.concatenate(occ); cand=np.concatenate(cand); side=np.concatenate(side)
np.concatenate(oside).tofile('oside.bin'); occ.tofile('occ.bin'); cand.tofile('cand.bin'); side.tofile('side.bin'); json.dump(own,open('own.json','w'))
H=np.fromfile('H.bin',dtype=np.float32).reshape(2,910,610); W=H[1]>0; j,i=np.nonzero(W); g=H[0][j,i]; x=-135+(i+.5)*.5; z=-305+(j+.5)*.5
S=[np.stack([x,g+1.5,z],1),np.stack([x,g+1.1,z],1)]
xx,zz=np.meshgrid(np.arange(37.5,60.5,.5),np.arange(-39.5,-15.5,.5)); S.append(np.stack([xx.ravel(),np.full(xx.size,7.4),zz.ravel()],1))
np.concatenate(S).astype(np.float32).tofile('seeds.bin'); print(len(occ),len(cand),len(own),np.bincount(side))
