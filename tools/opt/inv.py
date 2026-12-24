import json,collections
M=json.load(open('meta.json')); G=M['geos']; ms=M['meshes']
def tri(m):
  g=G[m['g']]; t=(g['ix'] or g['n'])/3; return t*(m['inst'] or 1)
tot=sum(map(tri,ms)); print('total',int(tot),'meshes',len(ms))
C=collections.defaultdict(lambda:[0,0,0,0])
for m in ms:
  k='AV' if m['av'] else '/'.join(m['p'].split('/')[:4])[:80] or '-'
  if not m['gw'] and not m['av']: k='[ours] '+k
  c=C[k]; c[0]+=tri(m); c[1]+=1; c[2]+= 1 if not m['fc'] else 0; c[3]+= tri(m) if m['vis'] else 0
for k,v in sorted(C.items(),key=lambda x:-x[1][0])[:70]: print(int(v[0]),'vis',int(v[3]),'n',v[1],'nocull',v[2],k)
print('by type:'); 
D=collections.Counter()
for m in ms:
  if m['av']: D['avatar']+=tri(m); continue
  D[('inst' if m['inst'] else 'skin' if m['sk'] else 'mesh')+('/tex' if m['mt']['map'] else '')+('/shader' if 'Shader' in m['mt']['t'] else '')+('/alpha' if m['mt']['at'] or m['mt']['tr'] else '')+('/shared' if G[m['g']]['u']>1 else '')]+=tri(m)
for k,v in D.most_common(): print(int(v),k)
