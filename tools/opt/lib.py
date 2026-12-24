import json,numpy as np,re
P='/home/claude/work/opt/'
class D:
  def __init__(s,pre='e_'):
    s.M=json.load(open(P+pre+'meta.json')); s.G=s.M['geos']; s.ms=s.M['meshes']; s.f={}; s.pre=pre
  def raw(s,i):
    if i not in s.f: s.f[i]=np.memmap(P+s.pre+f'geo{i}.bin',dtype=np.uint8,mode='r')
    return s.f[i]
  def attr(s,g,k):
    g=s.G[g]
    if k not in g['a']: return None
    off,n=g['a'][k]; dt=np.uint32 if k=='index' else np.float32
    a=np.frombuffer(s.raw(g['f'])[off:off+4*n].tobytes(),dtype=dt)
    return a if k=='index' else a.reshape(-1,2 if k=='uv' else 3)
  def idx(s,g):
    i=s.attr(g,'index'); return (np.arange(s.G[g]['n'],dtype=np.uint32) if i is None else i).reshape(-1,3)
def mat(m): return np.array(m['mw'],dtype=np.float64).reshape(4,4).T
def imats(m): return [np.array(m['im'][i*16:i*16+16],dtype=np.float64).reshape(4,4).T for i in range(m['inst'])]
def xf(M,p): return (p@M[:3,:3].T+M[:3,3])
def isstatue(m): return 'tripo' in m['mt']['n'] or '巨神像' in m['p'] or '/Scene/mesh_0' in m['p']
def seethru(m): return bool(m['mt']['tr'] or m['mt']['at'] or m['mt']['op']<1 or 'Shader' in m['mt']['t'])
