# 沉船模型量甲板：分出桅杆和帆、算甲板高度、標出哪裡站得上去（結果貼進 public/three-maps/des/sunscarab.js）
# 把 x/Sunscarab.glb 放在旁邊再跑
import json,struct,numpy as np,sys
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]; D={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32,5120:np.int8,5122:np.int16}; C={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); c=C[a['type']]; dt=np.dtype(D[a['componentType']]); st=v.get('byteStride')
        if st and st!=dt.itemsize*c: return np.stack([np.frombuffer(B,dt,c,o+k*st) for k in range(a['count'])])
        return np.frombuffer(B,dt,a['count']*c,o).reshape(-1,c)
    p=j['meshes'][0]['primitives'][0]; return j,B,{k:acc(v) for k,v in p['attributes'].items()},acc(p['indices']).reshape(-1,3).astype(np.int64)
def comps(P,I):
    _,w=np.unique(np.round(P,3),axis=0,return_inverse=True); w=w.ravel(); n=w.max()+1; par=np.arange(n)
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for t in w[I]:
        a,b,c=f(t[0]),f(t[1]),f(t[2]); par[b]=a; par[f(c)]=a
    r=np.array([f(x) for x in range(n)]); return r[w[I[:,0]]]

def rigmask(f):
    j,B,A,I=load(f); P=A['POSITION']; c=comps(P,I); m=np.zeros(len(I),bool); info=[]
    for k in np.unique(c):
        s=c==k; q=P[I[s].ravel()]; a,b=q.min(0),q.max(0); x0,y0,z0=a; x1,y1,z1=b; cx,cy,cz=(a+b)/2; d=b-a
        r=False
        if y1>12.45 and x0<12: r=True                                  # 主桅、主帆、長繩、旗
        elif x0>-5.6 and x1<7.0 and y0>7.2 and cy>7.6 and cx<5.4: r=True   # 主帆的邊飾、破片
        elif 0.2<cx<1.7 and 0<cz<3.7 and cy>6.2 and d[0]<1.6 and d[2]<1.6: r=True # 主桅箍
        elif x0>-11.4 and x1<-3.4 and cy>8.2 and y0>7.0: r=True             # 前帆
        elif x0<-8 and x1<-5 and y1>11.5: r=True                           # 前桅和它的繩子
        elif x0>1.7 and x1<6.4 and z0>5.3 and y0>5.2 and d[1]<1.2 and s.sum()<30: r=True # 左舷繩梯的橫繩
        if x0>5.4 and x1<12.6 and y0>10.5 and y1<13 and z0>1.5 and z1<3.2: r=False        # 船艙屋脊
        if x0>4.8 and y1<8 and z1<-3: r=False                               # 欄杆頭
        m|=s&r
        info.append((int(k),int(s.sum()),a.round(1).tolist(),b.round(1).tolist(),bool(r)))
    return m,info,(P,I)

m,info,(P,I)=rigmask('x/Sunscarab.glb'); T=P[I]; n=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); L=np.linalg.norm(n,axis=1)+1e-9; ny=n[:,1]/L
def hits(x,z,ids):
    a,b,c=T[ids,0],T[ids,1],T[ids,2]; d=(b[:,2]-c[:,2])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,2]-c[:,2]); ok=np.abs(d)>1e-9
    with np.errstate(all='ignore'): u=((b[:,2]-c[:,2])*(x-c[:,0])+(c[:,0]-b[:,0])*(z-c[:,2]))/d; v=((c[:,2]-a[:,2])*(x-c[:,0])+(a[:,0]-c[:,0])*(z-c[:,2]))/d
    k=ok&(u>=-1e-6)&(v>=-1e-6)&(u+v<=1+1e-6); y=u*a[:,1]+v*b[:,1]+(1-u-v)*c[:,1]; return [(float(y[i]),float(ny[ids[i]]),bool(m[ids[i]])) for i in np.where(k)[0]]

c=comps(P,I); sandk=[k for k,n_,a,b,r in info if n_==55 and not r]; print('沙堆',sandk); issand=np.isin(c,sandk); lo=T.min(1); hi=T.max(1)
def H(x,z,extra=None):
    ids=np.where((lo[:,0]<=x)&(hi[:,0]>=x)&(lo[:,2]<=z)&(hi[:,2]>=z)&~m)[0]; r=[]
    for i in ids:
        h=hits(x,z,np.array([i]))
        if h: r.append((h[0][0],h[0][1],bool(issand[i])))
    return sorted(r,reverse=True)
S=[]
for x in np.arange(-9,5.4,.25):
    for z in np.arange(-3.6,4.8,.25):
        h=[q for q in H(x,z) if not q[2]]
        for q in h:
            if abs(q[1])>.75 and 3.4<q[0]<6.6: S.append((x,z,q[0]))
S=np.array(S); F=lambda x,z:np.stack([np.ones_like(x),x,z,x*x,z*z,x*z],1)
keep=np.ones(len(S),bool); w=None
for it in range(25):
    A=F(S[keep,0],S[keep,1]); w,*_=np.linalg.lstsq(A,S[keep,2],rcond=None); r=S[:,2]-F(S[:,0],S[:,1])@w; keep=np.abs(r)<max(.08,.7*.8**it)
print('係數',w.round(5).tolist(),'誤差',np.abs(r[keep]).mean(),keep.sum(),len(S))
D=lambda x,z:float((F(np.array([x]),np.array([z]))@w)[0])
X0,Z0,NX,NZ,ST=-10,-4.5,32,20,.5; mask=[]
for j in range(NZ):
    row=''
    for i in range(NX):
        x,z=X0+(i+.5)*ST,Z0+(j+.5)*ST; dk=D(x,z); deck=0; obs=0; top=0
        for a in(-.2,0,.2):
            for b in(-.2,0,.2):
                h=H(x+a,z+b); 
                if any(abs(q[0]-dk)<.22 for q in h): deck+=1
                if any((not q[2]) and dk+.32<q[0]<dk+1.7 for q in h): obs+=1
                if any(q[2] and q[0]>dk for q in h): top+=1
        # 薄的欄杆柱用三角形外框再查一次
        row+='#' if obs>=2 else ('s' if top>4 and deck<5 else '.') if deck>=4 or top>4 else ' '
    mask.append(row)
for j,r in enumerate(mask): print(f'{Z0+(j+.5)*ST:5.2f}',r)
json.dump(dict(w=w.tolist(),mask=mask,X0=X0,Z0=Z0),open('deck.json','w'))
