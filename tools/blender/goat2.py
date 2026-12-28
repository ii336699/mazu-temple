"""擺渡的山羊（主委 12/28 20:46「那隻羊請用blender重做」）。
   先用距離場雕身體、頭、一束一束往下垂的長毛（高模），再減面，把毛流烘成貼圖和法線。
   跑法：python goat2.py 輸出.glb（要 bpy、numpy、scikit-image、pillow）。原點在腳底，臉朝 glTF 的 +Z；節點 body、head（頭會自己動，軸在脖子）。"""
import sys,math,os
import numpy as np
from skimage.measure import marching_cubes
import bpy
from mathutils import Vector
OUT=sys.argv[1]; TMP='/tmp/goat'; H=float(os.environ.get('RES','.0030')); rng=np.random.default_rng(11)
pi=math.pi; A=lambda *v:np.array(v,float)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
class Field:
    def __init__(s,lo,hi):
        s.lo=A(*lo); s.n=np.ceil((A(*hi)-s.lo)/H).astype(int)+1; s.D=np.full(s.n,.2,np.float32); s.T=np.full(s.n,-1.,np.float32); s.S=np.zeros(s.n,np.float32); s.J=np.zeros(s.n,np.float32)
    def box(s,lo,hi):
        a=np.clip(np.floor((lo-s.lo)/H).astype(int),0,s.n-1); b=np.clip(np.ceil((hi-s.lo)/H).astype(int)+1,1,s.n)
        g=np.meshgrid(*[s.lo[i]+H*np.arange(a[i],b[i]) for i in range(3)],indexing='ij'); return tuple(slice(a[i],b[i]) for i in range(3)),np.stack(g,-1)
    def add(s,sl,d,k,t=None,st=None,j=0):
        o=s.D[sl]
        if t is not None:
            m=d<o; s.T[sl]=np.where(m,t,s.T[sl]); s.S[sl]=np.where(m,st,s.S[sl]); s.J[sl]=np.where(m,j,s.J[sl])
        s.D[sl]=smin(o,d,k) if k>0 else np.minimum(o,d)
    def ell(s,c,r,k=.03,rot=0):
        c,r=A(*c),A(*r); m=r.max()+.05; sl,P=s.box(c-m,c+m); q=P-c
        if rot: y,z=q[...,1].copy(),q[...,2].copy(); q[...,1]=y*math.cos(rot)+z*math.sin(rot); q[...,2]=-y*math.sin(rot)+z*math.cos(rot)
        k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-6; s.add(sl,(k0*(k0-1)/k1).astype(np.float32),k)
    def cap(s,pts,k=.02):
        for (a,ra),(b,rb) in zip(pts,pts[1:]):
            a,b=A(*a),A(*b); m=max(ra,rb)+.05; sl,P=s.box(np.minimum(a,b)-m,np.maximum(a,b)+m); ab=b-a; t=np.clip(((P-a)@ab)/(ab@ab),0,1); s.add(sl,(np.linalg.norm(P-a-t[...,None]*ab,axis=-1)-(ra+(rb-ra)*t)).astype(np.float32),k)
    def cut(s,c,r,k=.01):
        c,r=A(*c),A(*r); m=r.max()+.03; sl,P=s.box(c-m,c+m); q=P-c; k0=np.linalg.norm(q/r,axis=-1); k1=np.linalg.norm(q/(r*r),axis=-1)+1e-6; d=-(k0*(k0-1)/k1); s.D[sl]=-smin(-s.D[sl],-d.astype(np.float32),k)
    def val(s,p):
        i=np.clip(np.round((p-s.lo)/H).astype(int),1,s.n-2); return s.D[tuple(i)]
    def grad(s,p):
        i=np.clip(np.round((p-s.lo)/H).astype(int),3,s.n-4); g=A(*[s.D[tuple(i+np.eye(3,dtype=int)[a]*2)]-s.D[tuple(i-np.eye(3,dtype=int)[a]*2)] for a in range(3)]); return g/(np.linalg.norm(g)+1e-9)
    def hit(s,o,d,far=.4):
        t=0
        for _ in range(200):
            v=s.val(o+d*t)
            if v>0: return o+d*t
            t+=max(H*.7,-v*.8)
            if t>far: return None
        return None
    def lock(s,p,flow,L,R,curl=.0,flat=.55,lift=.35,k=.003,raw=0):
        """一束毛：p 從皮膚長出來，順著 flow 往外、往下垂，尾巴尖尖的"""
        n=s.grad0(p); f=flow-n*(flow@n)*(1-raw); f/=np.linalg.norm(f)+1e-9; n=A(0,-1.,0) if raw else n; side=np.cross(n,f); side/=np.linalg.norm(side)+1e-9; P0_=p+A(0,0,.012) if raw else p; P0=P0_-n*R*(0 if raw else .55); P1=p+f*L*.5+n*R*lift*1.4+side*curl*L*.25; P2=p+f*L*.92+n*R*lift*.2+side*curl*L*.6+A(0,0,-.10*L)
        N=13; ts=np.linspace(0,1,N); C=np.stack([(1-t)**2*P0+2*t*(1-t)*P1+t*t*P2 for t in ts]); rad=R*np.sin(pi*np.clip(ts*.74+.26,0,1))**1.05*np.where(ts>.97,.25,1)+.0012
        m=R*1.6; sl,G=s.box(C.min(0)-m,C.max(0)+m); best=np.full(G.shape[:3],9.); T=np.zeros(G.shape[:3]); X=np.zeros(G.shape[:3])
        for i in range(N-1):
            a,b=C[i],C[i+1]; ab=b-a; u=np.clip(((G-a)@ab)/(ab@ab),0,1); q=G-a-u[...,None]*ab; w=q@side; h=np.sqrt(np.maximum(0,(q*q).sum(-1)-w*w))/flat; r=rad[i]+(rad[i+1]-rad[i])*u; e=np.sqrt(w*w+h*h); d=(e-r)*.75; m_=d<best; best=np.where(m_,d,best); T=np.where(m_,ts[i]+(ts[i+1]-ts[i])*u,T); X=np.where(m_,w/np.maximum(r,.002),X)
        j=rng.random(); st=.6*np.cos(X*8.5+j*6+T*2.0)+.4*np.cos(X*19+j*9-T*3.0); best=best+.0016*st*np.clip(R/.02,.4,1.1)*np.clip(1.2-T,0,1); s.add(sl,best.astype(np.float32),k,T.astype(np.float32),st.astype(np.float32),j)
    def freeze(s): s.D0=s.D.copy()
    def grad0(s,p):
        i=np.clip(np.round((p-s.lo)/H).astype(int),3,s.n-4); E=np.eye(3,dtype=int); g=A(*[s.D0[tuple(i+E[a]*2)]-s.D0[tuple(i-E[a]*2)] for a in range(3)]); return g/(np.linalg.norm(g)+1e-9)
    def mesh(s):
        v,f,_,_=marching_cubes(s.D,0,spacing=(H,H,H)); i=np.clip(np.round(v/H).astype(int),0,s.n-1); i=tuple(i.T); return v+s.lo,f[:,::-1],s.T[i],s.S[i],s.J[i]
C=lambda h:A(*[int(h[i:i+2],16)/255 for i in(1,3,5)])
def new(name,v,f,col):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(x) for x in v],[],[tuple(int(k) for k in x) for x in f]); me.update(); a=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=np.ones((len(v),4)); c[:,:3]=np.where(col<=.04045,col/12.92,((col+.055)/1.055)**2.4); a.data.foreach_set('color',c.ravel()); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); return o
bpy.ops.wm.read_factory_settings(use_empty=True)
mix=lambda a,b,t:a*(1-np.asarray(t)[...,None])+b*np.asarray(t)[...,None]
ss=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
def fur(v,T,S,J,base,tip,root):
    c=mix(root[None],base[None],ss(.0,.38,T)); c=mix(c,tip[None],ss(.45,1,T)*.9); c=c*(1+.045*S)[:,None]*(1+.07*(J-.5))[:,None]; return np.clip(c,0,1)
# ---------------- 身體 ----------------
B=Field((-.26,-.36,-.01),(.26,.38,.68))
B.ell((0,-.115,.355),(.118,.135,.135)); B.ell((0,.03,.35),(.128,.17,.132)); B.ell((0,.165,.365),(.118,.115,.125)); B.cap([((0,-.165,.40),.098),((0,-.225,.49),.080),((0,-.250,.57),.074)],.03)
legs=[]
for sx in(-1,1):
    B.cap([((sx*.070,-.135,.30),.058),((sx*.076,-.145,.175),.036),((sx*.076,-.140,.115),.029),((sx*.076,-.147,.050),.0265)],.018)
    B.cap([((sx*.078,.175,.32),.074),((sx*.086,.135,.215),.050),((sx*.082,.205,.130),.030),((sx*.081,.192,.050),.0265)],.018)
    legs+= [(sx*.076,-.153),(sx*.081,.186)]
B.freeze(); down=A(0,0,-1.); back=A(0,1.,0)
def ray(o,d): return B.hit(A(*o),A(*d)/np.linalg.norm(d))
jit=lambda a:(rng.random()-.5)*2*a
# 大腿、上臂的毛（最底層）
for sx in(-1,1):
    for cy,cz,r0,L0,n in((-.137,.255,0,.085,8),(.155,.265,0,.10,10),(-.140,.215,0,.075,8),(.150,.215,0,.080,8)):
        for i in range(n):
            a=2*pi*i/n+jit(.15); p=ray((sx*.078,cy,cz+jit(.01)),(math.cos(a),math.sin(a),0))
            if p is not None: B.lock(p,down+back*.12,L0*(1+jit(.15)),.019,jit(.5),k=.003)
# 身體兩側：從下往上一排一排，上面蓋下面
for row,(th,L,R) in enumerate(((122,.120,.021),(108,.150,.022),(92,.165,.022),(76,.165,.022),(60,.155,.022),(44,.140,.022),(29,.120,.021),(14,.100,.020))):
    for sx in(-1,1):
        for i in range(16):
            y=-.190+.0285*(i+(row%2)*.5)+jit(.007); a=math.radians(th+jit(4)); p=ray((0,y,.365),(sx*math.sin(a),0,math.cos(a)))
            if p is not None: B.lock(p,down+back*(.42+.15*jit(1))+A(sx*.25,0,0)*(th<40),L*(1+jit(.26)),R*(1+jit(.22)),jit(.8))
# 屁股、胸前的長毛
for z0,L,R in((.29,.14,.021),(.335,.155,.022),(.38,.15,.022),(.42,.13,.021),(.46,.10,.020)):
    for i in range(10):
        a=-1.0+2.0*i/9+jit(.07); p=ray((0,.12,z0),(math.sin(a),math.cos(a),.05))
        if p is not None: B.lock(p,down+back*.12,L*(1+jit(.25)),R*(1+jit(.2)),jit(.8))
for z0,L,R in((.265,.13,.020),(.305,.155,.021),(.345,.165,.022),(.385,.165,.022),(.425,.155,.022),(.465,.135,.021),(.51,.11,.019)):
    for i in range(11):
        a=-1.3+2.6*i/10+jit(.07); p=ray((0,-.13-.22*max(0,z0-.42),z0),(math.sin(a),-math.cos(a),.0))
        if p is not None: B.lock(p,down+back*(-.10),L*(1+jit(.25)),R*(1+jit(.2)),jit(.8))
for z0 in(.46,.505,.55):
    for i in range(8):
        a=-1.5+3.0*i/7+jit(.05); p=ray((0,-.235,z0),(math.sin(a),math.cos(a),.1))
        if p is not None: B.lock(p,down+back*.55,.085*(1+jit(.12)),.021,jit(.5))
# 背脊、翹起來的短尾巴
for i in range(13):
    p=ray((jit(.008),-.17+i*.033,.40),(0,0,1))
    if p is not None: B.lock(p,back+A(jit(.5),0,.05),.075,.020,jit(.6),lift=.7)
B.cap([((0,.255,.42),.030),((0,.300,.465),.026),((0,.318,.500),.018)],.02); B.freeze()
for i in range(16):
    a=2*pi*i/8+(.4 if i>7 else 0); p=ray((0,.285+.014*(i>7),.447+.02*(i>7)),(math.cos(a),math.sin(a)*.6,-.3*math.sin(a)))
    if p is not None: B.lock(p,A(math.cos(a)*.3,.35,.9),.062,.0150,jit(.7),lift=.6)
v,f,T,S,J=B.mesh(); print('body',len(v))
cream,tip,root=C('#f8f0e1'),C('#fffcf4'),C('#d3bf9f'); skin=T<0; col=fur(v,T,S,J,cream,tip,root); lz=v[:,2]; lc=mix(C('#efe2cd')[None],C('#8a6f58')[None],1-ss(.045,.17,lz)); lc=mix(lc,C('#6a5142')[None],1-ss(.03,.07,lz)); col=np.where((skin)[:,None],np.where((lz<.24)[:,None],lc,root[None]*1.04),col)
body_hi=new('body_hi',v,f,col)
# ---------------- 頭 ----------------
PV=A(0,-.235,.555)
K=Field((-.20,-.57,.36),(.20,-.08,.86))
K.ell((0,-.300,.672),(.122,.128,.114),.03); K.ell((0,-.262,.610),(.080,.085,.085),.04); K.ell((0,-.392,.626),(.070,.092,.062),.035); K.ell((0,-.466,.612),(.047,.050,.043),.028); K.ell((0,-.400,.583),(.052,.072,.034),.022)
for sx in(-1,1): K.ell((sx*.070,-.352,.622),(.056,.060,.052),.03); K.ell((sx*.060,-.372,.724),(.052,.034,.022),.022); K.ell((sx*.022,-.497,.622),(.019,.020,.017),.012)
for sx in(-1,1): K.cut((sx*.092,-.398,.682),(.040,.034,.042),.012); [K.cut((sx*(.013+.017*u),-.517+.010*u,.6185+.016*u),(.0050,.010,.0040),.003) for u in(0,.33,.66,1)]
# 嘴巴：一條往上翹的線
for i in range(25):
    u=-1+2*i/24; K.cut((u*.054,-.506+.058*u*u,.587+.020*u*u),(.0060,.013,.0032),.003)
K.cut((0,-.517,.600),(.0028,.010,.014),.003)
K.freeze()
def rk(o,d): return K.hit(A(*o),A(*d)/np.linalg.norm(d))
for ring,(z0,L,R) in enumerate(((.600,.085,.021),(.645,.085,.021),(.690,.080,.020),(.735,.070,.019))):
    for i in range(10):
        a=-1.45+2.9*i/9+jit(.05); p=rk((0,-.285,z0),(math.sin(a),math.cos(a),.05))
        if p is not None: K.lock(p,down+back*.35,L*(1+jit(.12)),R,jit(.5))
for sx in(-1,1):
    for i,(y,z,L) in enumerate(((-.318,.600,.080),(-.345,.592,.070),(-.300,.640,.080),(-.325,.632,.070),(-.300,.690,.070))):
        p=rk((0,y,z),(sx,-.15,0)); 
        if p is not None: K.lock(p,down+back*.45,L,.0175,sx*.3)
# 鬍子
for i,(x,y,L,R) in enumerate(((-.034,-.400,.095,.013),(.034,-.400,.095,.013),(-.020,-.420,.140,.0155),(.020,-.420,.140,.0155),(0,-.395,.165,.018),(-.008,-.440,.150,.0145),(.009,-.436,.135,.0135))):
    p=rk((x,y,.60),(0,0,-1))
    if p is not None: K.lock(p,down+back*.10+A(-x*4,0,0),L,R,jit(.5),lift=.5,flat=.8,raw=1)
# 額頭一撮瀏海，往兩邊撥
for i in range(9):
    a=-1.2+2.4*i/8; p=rk((0,-.300,.70),(math.sin(a)*.62,-.18-.12*math.cos(a),.95))
    if p is not None: K.lock(p,A(math.sin(a)*1.05,-.75,-.45),.105-.022*abs(a),.0165,a*.45,lift=.7)
for i in range(7):
    a=-1.1+2.2*i/6; p=rk((0,-.270,.70),(math.sin(a)*.5,.15,1))
    if p is not None: K.lock(p,A(math.sin(a)*.9,-.45,.35),.055,.0150,a*.4,lift=1.0)
v,f,T,S,J=K.mesh(); print('head',len(v))
col=fur(v,T,S,J,cream,tip,root); face=mix(C('#f6ecdc')[None],C('#e9d3b6')[None],ss(-.40,-.47,v[:,1])); 
def spot(c,r,q,a,cc):
    d=np.linalg.norm((v-A(*c))/A(*r),axis=1); return mix(cc,q[None],a*(1-ss(.35,1,d)))
face=spot((0,-.515,.614),(.034,.024,.024),C('#c98478'),.95,face)
for sx in(-1,1): face=spot((sx*.098,-.385,.625),(.038,.045,.028),C('#eb9a8c'),.62,face); face=spot((sx*.092,-.398,.682),(.052,.05,.054),C('#a98468'),.50,face); face=[face:=spot((sx*(.013+.017*u),-.512+.010*u,.6185+.016*u),(.0075,.018,.0062),C('#4a2a26'),1,face) for u in(0,.33,.66,1)][-1]
d=np.full(len(v),9.)
for i in range(49):
    u=-1+2*i/48; d=np.minimum(d,np.linalg.norm((v-A(u*.054,-.506+.058*u*u,.587+.020*u*u))*A(1,.55,1),axis=1))
face=mix(face,C('#5b342c')[None],1-ss(.0030,.0062,d)); face=face*(1+.025*np.sin(v[:,0]*900+v[:,2]*500+np.sin(v[:,1]*300)*2))[:,None]
col=np.where((T<0)[:,None],np.clip(face,0,1),col); head_hi=new('head_hi',v,f,col)
# ---------------- 硬的東西：角、耳朵、眼睛、蹄、項圈、鈴鐺、船票 ----------------
def cat(P,t):
    P=np.array(P,float); n=len(P)-1; x=min(max(t,0),1)*n; i=min(int(x),n-1); u=x-i; p=lambda k:P[min(max(k,0),n)]; a,b,c,e=p(i-1),p(i),p(i+1),p(i+2); return .5*(2*b+(c-a)*u+(2*a-5*b+4*c-e)*u*u+(3*b-a-3*c+e)*u**3)
def tube(name,P,rad,colf,seg=90,ring=20,flat=1,up=(1,0,0)):
    V=[];F=[];Cc=[]
    for i in range(seg+1):
        t=i/seg; p=cat(P,t); d=cat(P,min(1,t+.01))-cat(P,max(0,t-.01)); d/=np.linalg.norm(d); s=np.cross(d,A(*up)); s/=np.linalg.norm(s); w=np.cross(s,d)
        for j in range(ring):
            a=2*pi*j/ring; r=rad(t,a); V.append(p+s*math.cos(a)*r+w*math.sin(a)*r*flat); Cc.append(colf(t,a))
    for i in range(seg):
        for j in range(ring): a,b=i*ring+j,i*ring+(j+1)%ring; F.append((a,b,b+ring)); F.append((a,b+ring,a+ring))
    n=len(V)
    for e,o in((0,0),(1,seg*ring)):
        V.append(cat(P,e)); Cc.append(colf(e,0)); [F.append((n+e,o+(j+1)%ring,o+j) if e==0 else (n+e,o+j,o+(j+1)%ring)) for j in range(ring)]
    return new(name,V,F,np.array(Cc))
def ball(name,c,r,colf,seg=36,ring=24,lim=(0,1),R=None):
    V=[];F=[];Cc=[]
    for i in range(ring+1):
        ph=pi*(lim[0]+(lim[1]-lim[0])*i/ring)
        for j in range(seg):
            a=2*pi*j/seg; q=A(math.sin(ph)*math.cos(a),math.sin(ph)*math.sin(a),math.cos(ph)); V.append(A(*c)+(R@(q*A(*r)) if R is not None else q*A(*r))); Cc.append(colf(q))
    for i in range(ring):
        for j in range(seg): a,b=i*seg+j,i*seg+(j+1)%seg; F.append((a,a+seg,b+seg)); F.append((a,b+seg,b))
    return new(name,V,F,np.array(Cc))
def basis(f,up=(0,0,1)):  # 球的「北極」朝 f
    f=A(*f); f/=np.linalg.norm(f); x=np.cross(A(*up),f); x/=np.linalg.norm(x); y=np.cross(f,x); return np.stack([x,y,f],1)
HD=[];BD=[]
for sx in(-1,1):
    ridge=lambda t:abs(math.sin(t*pi*13))**.55
    HD.append(tube('horn',[(sx*.040,-.292,.752),(sx*.056,-.282,.820),(sx*.088,-.215,.890),(sx*.122,-.120,.893),(sx*.150,-.045,.835),(sx*.163,-.030,.772)],lambda t,a:(.0335*(1-t)**.72+.0025)*(1+.13*(ridge(t)-.5)*(1-ss(.72,.95,t))+.05*math.cos(a)),lambda t,a:np.clip((C('#7d6a58')*(1-t)+C('#46382f')*t)*(.72+.42*ridge(t)*(t<.85)+.3*(t>=.85)),0,1),130,22,1.18))
    # 耳朵：往兩邊、微微垂下來的葉子形，裡面粉紅
    V=[];F=[];Cc=[];n,m=22,12
    for i in range(n+1):
        t=i/n; c=cat([(sx*.098,-.285,.705),(sx*.150,-.292,.712),(sx*.200,-.300,.690),(sx*.236,-.305,.650)],t); w=.037*math.sin(pi*min(1,(.16+.84*t)))**.72*(1 if t<.98 else .3)+.001
        for side in(0,1):
            for j in range(m+1):
                u=-1+2*j/m; q=c+A(0,.10,1.)/1.005*w*u*(1)+A(0,-1,.1)*(-.014*(1-u*u)*math.sin(pi*(.15+.8*t))-(.006*(1-u**4)*(1-t*.5) if side else 0)); V.append(q); Cc.append(C('#e9a596')*(1-.22*(1-abs(u))) if side==0 and abs(u)<.80 else C('#f4eadb')*(1-.10*t))
    W=2*(m+1)
    for i in range(n):
        for side in(0,1):
            for j in range(m):
                a=i*W+side*(m+1)+j; q=(a,a+1,a+W+1,a+W); q=q if (side==0)==(sx>0) else q[::-1]; F.append(q)
        for j,jj in((0,0),(m,m)): a=i*W+j; b=a+m+1; q=(a,b,b+W,a+W); F.append(q)
    HD.append(new('ear',V,F,np.clip(np.array(Cc),0,1)))
    # 眼睛：琥珀色，橫的瞳孔（山羊就是這樣），兩顆亮點；眼皮蓋一半，很跩
    ec=A(sx*.0835,-.386,.682); fd=A(sx*.60,-.80,.04); Rm=basis(fd)
    def iris(q,sx=sx):
        x,y,z=q
        if z<.30: return C('#fffaf2')
        r=math.hypot(x*1.0,y*1.0)
        if math.hypot((x-(-.20))/.145,(y-.26)/.155)<1 or math.hypot((x-.22)/.075,(y+.22)/.08)<1: return C('#ffffff')
        if abs(y)/.150<1 and (abs(x)/.43)**4+(abs(y)/.150)**4<1: return C('#1c110d')
        if r<.70: k=(r/.70); return C('#f0a93a')*(1-k**3)+C('#8a4614')*k**3 if y<.25 else (C('#c9772a')*(1-k**3)+C('#6b3210')*k**3)
        return C('#2a1712') if r<.80 else C('#fffaf2')
    HD.append(ball('eye',ec,(.0385,.0405,.0345),iris,72,60,(0,.62),Rm))
    # 上眼皮＋睫毛
    V=[];F=[];Cc=[];n,m=26,12
    for i in range(n+1):
        a=math.radians(-104+208*i/n)
        for j in range(m+1):
            t=j/m; el=math.radians(100-78*t+13*abs(a)**1.5*t); q=A(math.sin(a)*math.cos(el)*1.0,math.sin(el),math.cos(a)*math.cos(el)); th=1.075+.05*ss(.80,1,t); V.append(ec+Rm@(q*A(.0385,.0405,.0385)*th)); Cc.append(C('#efdcc4')*(1-.10*t) if t<.88 else C('#4a2d24'))
    for i in range(n):
        for j in range(m): a=i*(m+1)+j; F.append((a,a+1,a+m+2,a+m+1))
    HD.append(new('lid',V,F,np.array(Cc)))
# 蹄：分成兩半
for x,y in legs:
    for s in(-1,1):
        V=[];F=[];Cc=[];n,m=12,18
        for i in range(n+1):
            t=i/n; w=.0165+.0075*(1-t)**1.2; 
            for j in range(m):
                a=2*pi*j/m; px=math.cos(a)*w*.92; px=max(px*s,-.0085)*s; V.append(A(x+s*.0105+px,y+math.sin(a)*w*1.55-.008*(1-t),.001+.040*t)); Cc.append(C('#3b2f2a')*(.80+.5*t))
        for i in range(n):
            for j in range(m): a,b=i*m+j,i*m+(j+1)%m; F.append((a,b,b+m,a+m))
        V.append(A(x+s*.0105,y-.008,.001)); Cc.append(C('#2a211d')); [F.append((n*m+m,(j+1)%m,j)) for j in range(m)]
        BD.append(new('hoof',V,F,np.clip(np.array(Cc),0,1)))
# 紅繩、銅鈴
def ringP(t): a=2*pi*t; return A(math.sin(a)*.111,-.232+math.cos(a)*-.103-.012*math.cos(a),.492-.028*math.cos(a)*1.0-.012*(math.cos(a)>0)*math.cos(a))
P=[ringP(t) for t in np.linspace(0,1,41)]
BD.append(tube('rope',P,lambda t,a:.0105*(1+.16*math.cos(2*a+t*2*pi*26)),lambda t,a:C('#c23a2a')*(.80+.28*math.cos(2*a+t*2*pi*26)),260,14,1,(0,0,1)))
bc=A(0,-.362,.428); prof=[(0,.044),(.010,.043),(.020,.038),(.0265,.026),(.030,.008),(.0335,-.008),(.0335,-.013),(.030,-.018),(.022,-.030),(.010,-.036),(0,-.037)]
V=[];F=[];Cc=[];m=32
for r,z in prof:
    for j in range(m):
        a=2*pi*j/m; V.append(bc+A(math.cos(a)*r,math.sin(a)*r,z)); sl=abs(math.cos(a))*r<.0045 and z<-.012; Cc.append(C('#3a2410') if sl else C('#e0ab45')*(.78 if abs(z+.010)<.004 else 1))
for i in range(len(prof)-1):
    for j in range(m): a,b=i*m+j,i*m+(j+1)%m; F.append((a,a+m,b+m,b))
BD.append(new('bell',V,F,np.array(Cc)))
# 船票：咬在嘴邊，貼圖自己一張
V=[];F=[];UV=[];n,m=16,8
for i in range(n+1):
    for j in range(m+1):
        u,w=i/n,j/m; p=A(.018,-.500,.594)+A(.150*u,.0-.016*math.sin(u*2.6)+.030*u*u,-.012*u)+A(.012*w,-.018*w-.012*math.sin(w*pi*.8),-.082*w); V.append(p); UV.append((u,1-w))
for i in range(n):
    for j in range(m): a=i*(m+1)+j; F.append((a,a+1,a+m+2,a+m+1))
tk=new('ticket',V,F,np.ones((len(V),3)))
uvl=tk.data.uv_layers.new(name='UVMap'); [uvl.data.__getitem__(li).__setattr__('uv',UV[tk.data.loops[li].vertex_index]) for li in range(len(tk.data.loops))]
from PIL import Image,ImageDraw,ImageFont
im=Image.new('RGB',(256,140),'#f4e4b8'); d_=ImageDraw.Draw(im); d_.rectangle((8,8,247,131),outline='#a5482e',width=4); d_.rectangle((15,15,240,124),outline='#c98a58',width=2)
import glob; fp=[p for p in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'NotoSerifCJK' in p or 'NotoSansCJK' in p or 'wqy' in p.lower()]; ft=lambda s:ImageFont.truetype(sorted(fp,key=lambda p:('Serif' not in p,'Bold' not in p))[0],s) if fp else ImageFont.load_default()
d_.text((34,30),'船票',font=ft(62),fill='#6b2a1c'); d_.ellipse((172,62,226,116),outline='#c0341f',width=4); d_.text((183,72),'羊',font=ft(32),fill='#c0341f'); d_.text((178,24),'一位',font=ft(24),fill='#7a4a2a')
[d_.ellipse((-9,y,9,y+14),fill='#d8c08c') for y in range(6,140,24)]; im.save(TMP+'/ticket.png')
# ---------------- 減面、展開、烘焙 ----------------
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=int(os.environ.get('SMP','24')); sc.cycles.device='CPU'; sc.render.threads_mode='AUTO'
w=bpy.data.worlds.new('w'); sc.world=w; w.light_settings.distance=.09
def sel(*o):
    bpy.ops.object.select_all(action='DESELECT'); [x.select_set(True) for x in o]; bpy.context.view_layer.objects.active=o[0]
hm=bpy.data.materials.new('hi'); hm.use_nodes=True; nt=hm.node_tree; nt.nodes.clear(); vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Col'; em=nt.nodes.new('ShaderNodeEmission'); ou=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(vc.outputs[0],em.inputs[0]); nt.links.new(em.outputs[0],ou.inputs[0])
def low(hi,name,tris,extra,size):
    for h in [hi]+extra:
        if h.name.split('.')[0] in('body_hi','head_hi','horn','rope','ear','bell','hoof'): sel(h); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
    sel(hi); bpy.ops.object.duplicate(); lo=bpy.context.object; lo.name=name; m=lo.modifiers.new('d','DECIMATE'); m.ratio=tris/max(1,len(lo.data.polygons)); bpy.ops.object.modifier_apply(modifier='d')
    # 硬的零件：高低模用同一份
    parts=[]
    for e in extra: sel(e); bpy.ops.object.duplicate(); q=bpy.context.object; parts.append(q)
    hiall=[hi]+extra
    for q in parts:
        nf=len(q.data.polygons); lim={'horn':760,'eye':420,'lid':200,'ear':230,'rope':620,'hoof':84,'bell':240}[q.name.split('.')[0]]; tri=sum(len(p.vertices)-2 for p in q.data.polygons)
        if tri>lim: sel(q); m=q.modifiers.new('d','DECIMATE'); m.ratio=lim/tri; bpy.ops.object.modifier_apply(modifier='d')
    sel(lo,*parts); bpy.ops.object.join(); lo=bpy.context.object; lo.name=name
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62),island_margin=.0035); bpy.ops.object.mode_set(mode='OBJECT')
    for h in hiall: h.data.materials.clear(); h.data.materials.append(hm)
    mt=bpy.data.materials.new(name); mt.use_nodes=True; n=mt.node_tree; lo.data.materials.clear(); lo.data.materials.append(mt); imgs={}
    def bake(kind,**k):
        i=bpy.data.images.new(name+kind,size,size,alpha=False,float_buffer=False); i.colorspace_settings.name='Non-Color' if kind!='EMIT' else 'sRGB'; t=n.nodes.new('ShaderNodeTexImage'); t.image=i; n.nodes.active=t; sel(*hiall); lo.select_set(True); bpy.context.view_layer.objects.active=lo
        bpy.ops.object.bake(type=kind,use_selected_to_active=True,cage_extrusion=.012,max_ray_distance=.04,margin=6,**k); a=np.empty(size*size*4,np.float32); i.pixels.foreach_get(a); imgs[kind]=(a.reshape(size,size,4)[::-1,:,:3]); n.nodes.remove(t)
    bake('EMIT'); bake('NORMAL'); bake('AO'); e,o_,nm=imgs['EMIT'],imgs['AO'],imgs['NORMAL']; nm=np.where((nm[...,2:]<.35),np.array([.5,.5,1.])[None,None],nm)
    ao=np.clip(o_[...,:1],0,1); ao=np.maximum(ao,.22); shade=.64+.36*ao**.9; bad=(e.max(-1,keepdims=True)<.02); e=np.where(bad,np.array([.80,.71,.60])[None,None],e); tint=np.array([1,.955,.90])[None,None]; c=e*(shade*(1-(1-ao)*.30*(1-tint)/.10*.0)); c=e*shade*(1-(1-ao)*(1-tint)*1.4)
    Image.fromarray((np.clip(c,0,1)*255).astype(np.uint8)).save(f'{TMP}/{name}_c.png'); Image.fromarray((np.clip(nm,0,1)*255).astype(np.uint8)).save(f'{TMP}/{name}_n.png')
    b=n.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.78; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(f'{TMP}/{name}_c.png'); n.links.new(t.outputs[0],b.inputs['Base Color']); t2=n.nodes.new('ShaderNodeTexImage'); t2.image=bpy.data.images.load(f'{TMP}/{name}_n.png'); t2.image.colorspace_settings.name='Non-Color'; k=n.nodes.new('ShaderNodeNormalMap'); k.inputs[0].default_value=.8; n.links.new(t2.outputs[0],k.inputs[1]); n.links.new(k.outputs[0],b.inputs['Normal'])
    for h in hiall: bpy.data.objects.remove(h)
    [lo.data.color_attributes.remove(a) for a in list(lo.data.color_attributes)]; print(name,sum(len(p.vertices)-2 for p in lo.data.polygons)); return lo
SZ=int(os.environ.get('SIZE','1024')); body=low(body_hi,'body',5600,BD,SZ); head=low(head_hi,'head',3900,HD,SZ)
mt=bpy.data.materials.new('ticket'); mt.use_nodes=True; n=mt.node_tree; t=n.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(TMP+'/ticket.png'); n.links.new(t.outputs[0],n.nodes['Principled BSDF'].inputs['Base Color']); n.nodes['Principled BSDF'].inputs['Roughness'].default_value=.9; mt.use_backface_culling=False
[tk.data.color_attributes.remove(a) for a in list(tk.data.color_attributes)]; tk.data.materials.append(mt); sel(head,tk); bpy.ops.object.join(); head=bpy.context.object; head.name='head'
for x in head.data.vertices: x.co-=Vector(PV)
head.location=PV; head.scale=(1.12,)*3; sel(head); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
sel(body,head); bpy.ops.wm.save_as_mainfile(filepath=TMP+'/goat.blend'); bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',use_selection=True,export_yup=True,export_image_format='WEBP',export_image_quality=82,export_tangents=False); print('OK',os.path.getsize(OUT))
