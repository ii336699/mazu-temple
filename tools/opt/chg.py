import json,numpy as np,collections
from lib import *
e=D('e_'); l=D('')
def first(d):
  F={}
  for m in d.ms:
    if not m['gw']: continue
    g=d.G[m['g']]; F.setdefault((m['p'],g['n'],g['ix']),[]).append(m['g'])
  return F
a,b=first(e),first(l); S={o['g']:o for o in json.load(open('simp.json'))}; ch=[]; nm=0
seen=set()
for k,L in a.items():
  M=b.get(k); 
  if not M or len(M)!=len(L): nm+=len(L); continue
  for g,h in zip(L,M):
    if g in seen or not e.G[g]['n']: continue
    seen.add(g); p,q=e.attr(g,'position'),l.attr(h,'position'); i,j=e.idx(g),l.idx(h); dp=-1 if p.shape!=q.shape else int((np.abs(p-q).max(1)>1e-3).sum()); di=int((i!=j).any(1).sum()) if i.shape==j.shape else -1
    if dp or di: ch.append((g,dp,di,len(i),k[0][-52:],h))
print(len(seen),'nomatch',nm,'changed',len(ch)); 
for c in ch: print(c, c[0] in S)
json.dump({c[0]:c[5] for c in ch},open('late.json','w')); json.dump([g for k,L in a.items() if not b.get(k) or len(b[k])!=len(L) for g in L],open('gone.json','w'))
