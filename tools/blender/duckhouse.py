"""趕鴨子上架的鴨寮（主委 12/29 00:46「趕鴨子木棚太簡陋了」）。水邊的茅草小屋：木樁、木板平台、下水的斜板、九隻鴨子坐的稻草架、欄杆、竹編牆、茅草頂、燈籠、匾。
   跑法：python duckhouse.py 輸出.glb 字型資料夾（裡面 a.ttf 有「鴨」、b.ttf 有「寮」，取自 fontsource-yuji-boku）（要 bpy、numpy、pillow）。單位公尺，原點在平台中心、遊戲裡放在 y=-.3；+Z 是正面（船來的方向）。
   架子最上面 y=.74，九個位置 x=-1.86+.465*i、z=.2，跟 lake.js 的 duckGame 一起改。"""
import sys,math,os,io
import numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import bpy
from mathutils import Vector
from mathutils.bvhtree import BVHTree
OUT,FONT=sys.argv[1:3]; rng=np.random.default_rng(7); pi=math.pi; A=lambda *v:np.array(v,float)
# ---------------------------------------------------------------- 貼圖：一張 1024，手畫的木紋、稻草、竹編
S=1024; im=Image.new('RGB',(S,S),'#7a5a38'); d=ImageDraw.Draw(im)
def mixc(a,b,t): return tuple(int(x+(y-x)*t) for x,y in zip(a,b))
def strokes(box,n,cols,L,w,vert=False,wob=2.,al=1):
    x0,y0,x1,y1=box; lay=Image.new('RGB',(x1-x0,y1-y0)); lay.paste(im.crop(box)); q=ImageDraw.Draw(lay,'RGBA')
    for _ in range(n):
        l=rng.uniform(*L); x=rng.uniform(-l*.3,(y1-y0) if vert else (x1-x0)); y=rng.uniform(0,(x1-x0) if vert else (y1-y0)); ph=rng.uniform(0,6); a=rng.uniform(.3,1)*wob; c=cols[rng.integers(len(cols))]+(int(255*rng.uniform(.25,.8)*al),)
        P=[(x+l*t,y+a*math.sin(ph+t*rng.uniform(1.5,4))) for t in np.linspace(0,1,9)]; P=[(b,a_) for a_,b in P] if vert else P; q.line(P,fill=c,width=int(rng.integers(w[0],w[1]+1)))
    im.paste(lay,(x0,y0))
WOOD=[(142,104,66),(128,92,58),(152,116,78),(118,86,56),(136,108,80),(148,104,60),(108,80,54),(124,100,76)]
for k,c in enumerate(WOOD):
    y=k*64; d.rectangle((0,y,S,y+63),fill=c); dk=mixc(c,(40,24,14),.55); lt=mixc(c,(226,196,150),.38); strokes((0,y,S,y+64),150,[dk,mixc(c,dk,.4),lt],(120,620),(1,2),wob=3)
    d=ImageDraw.Draw(im)
    for _ in range(3):
        kx,ky=rng.uniform(60,960),y+rng.uniform(16,48)
        for r in (15,11,7,3): d.ellipse((kx-r*1.9,ky-r*.75,kx+r*1.9,ky+r*.75),outline=mixc(c,(40,24,14),.35+.03*(15-r)),width=2)
    for yy in (0,1,2,61,62,63): d.line((0,y+yy,S,y+yy),fill=mixc(c,(38,24,16),.78 if yy in(0,1,62,63) else .4))
d.rectangle((0,512,S,767),fill=(150,120,72)); strokes((0,512,S,768),5200,[(88,64,34),(118,88,46),(178,146,90),(206,176,114),(140,112,66),(100,82,52)],(50,190),(1,3),True,2.2); d=ImageDraw.Draw(im)
# 竹竿（左半）、竹編（右半）
for k in range(2):
    y=768+k*32; c=[(150,142,82),(128,116,66)][k]
    for j in range(32): d.line((0,y+j,511,y+j),fill=mixc(mixc(c,(52,44,22),.7),mixc(c,(230,220,160),.35),math.sin(pi*(j+.5)/32)**.8))
    for x in range(20+k*30,512,86): d.line((x,y,x,y+31),fill=(62,50,26),width=3); d.line((x+4,y+3,x+4,y+28),fill=mixc(c,(240,230,180),.5),width=2)
for j in range(8):
    for i in range(32):
        x,y=512+i*16,768+j*16; h=(i+j)%2; c=[(154,128,78),(126,100,58)][h]; c=mixc(c,(80,60,34),rng.uniform(0,.35)); d.rectangle((x,y,x+15,y+15),fill=c); d.line((x,y,x+15,y) if h else (x,y,x,y+15),fill=(70,50,26),width=2)
        for q in (5,10): d.line((x,y+q,x+15,y+q) if h else (x+q,y,x+q,y+15),fill=mixc(c,(60,42,22),.35))
# 繩子、燈籠紙、荷葉、匾
d.rectangle((0,832,127,895),fill=(150,118,70)); [d.line((x,832,x+24,895),fill=(84,60,32),width=3) for x in range(-24,128,11)]
for x in range(128,256):
    t=abs((x-128)%16-8)/8; d.line((x,832,x,895),fill=mixc((232,178,96),(188,104,48),t**2*.75))
d.rectangle((256,832,383,895),fill=(78,112,66)); [d.line((320,864,320+90*math.cos(a),864+60*math.sin(a)),fill=(128,152,92),width=2) for a in np.linspace(0,2*pi,17)]; d.rectangle((384,832,511,895),fill=(150,60,42)); strokes((384,832,512,896),60,[(110,38,28),(176,84,60)],(30,90),(1,2)); d=ImageDraw.Draw(im)
d.rectangle((0,896,511,1023),fill=(62,40,26)); strokes((0,896,512,1024),240,[(40,25,16),(84,56,36),(104,74,48)],(80,380),(1,2)); d=ImageDraw.Draw(im); d.rectangle((9,905,502,1014),outline=(168,124,62),width=4)
[d.text((150+212*k,958),c,font=ImageFont.truetype(FONT+'/'+n,116),fill=(255,236,176),stroke_width=2,stroke_fill=(255,226,150),anchor='mm') for k,(c,n) in enumerate((('鴨','a.ttf'),('寮','b.ttf')))]
d.rectangle((512,896,1023,1023),fill=(164,134,80)); strokes((512,896,1024,1024),1500,[(96,72,38),(206,178,118),(188,156,96),(122,94,52),(226,200,140)],(26,80),(1,3),False,9); d=ImageDraw.Draw(im)
im=im.filter(ImageFilter.UnsharpMask(1.2,60,2)); im.save('/tmp/dh/atlas.png')
def reg(x0,y0,x1,y1): return (x0/S,1-y1/S,x1/S,1-y0/S)
R_WOOD=[reg(0,k*64+1,S,k*64+63) for k in range(8)]; R_THATCH=reg(0,514,S,766); R_BAM=[reg(0,769,512,799),reg(0,801,512,831)]; R_WEAVE=reg(514,770,1022,894); R_ROPE=reg(2,834,126,894); R_LAMP=reg(130,834,254,894); R_LEAF=reg(258,834,382,894); R_RED=reg(386,834,510,894); R_SIGN=reg(0,896,512,1024); R_STRAW=reg(516,900,1020,1020)
# ---------------------------------------------------------------- 幾何
V,F,UV,G=[],[],[],[]
def add(vs,fs,uv,glow=0):
    n=len(V); V.extend(tuple(v) for v in vs); F.extend(tuple(n+i for i in f) for f in fs); UV.extend(uv); G.extend([glow]*len(vs))
def rot(ax=0,ay=0,az=0):
    c,s=math.cos,math.sin; X=np.array([[1,0,0],[0,c(ax),-s(ax)],[0,s(ax),c(ax)]]); Y=np.array([[c(ay),0,s(ay)],[0,1,0],[-s(ay),0,c(ay)]]); Z=np.array([[c(az),-s(az),0],[s(az),c(az),0],[0,0,1]]); return Y@X@Z
def quad(p,r,long_u=True,su=(0,1),sv=(0,1)):
    u=[r[0]+(r[2]-r[0])*t for t in su]; v=[r[1]+(r[3]-r[1])*t for t in sv]; q=[(u[0],v[0]),(u[1],v[0]),(u[1],v[1]),(u[0],v[1])]; add(p,[(0,1,2,3)],q if long_u else [q[1],q[2],q[3],q[0]])
def box(c,size,R=None,tile=None,jit=.0):
    """木頭：貼圖的長邊跟著最長的那一邊走，每一塊都從木紋的不同地方開始"""
    c=A(*c); h=A(*size)/2; R=np.eye(3) if R is None else R; L=int(np.argmax(size)); K=np.array([[x,y,z] for x in(-1,1) for y in(-1,1) for z in(-1,1)],float); K=K*h*(1+rng.uniform(-jit,jit,(8,3))); P=(R@K.T).T+c
    for a in range(3):
        for s in (0,1):
            b,e=[i for i in range(3) if i!=a]
            if e==L: b,e=e,b
            def id_(vb,ve): t=[0,0,0]; t[a]=s; t[b]=vb; t[e]=ve; return t[0]*4+t[1]*2+t[2]
            I=[id_(0,0),id_(1,0),id_(1,1),id_(0,1)]; p=[P[i] for i in I]; n=np.cross(p[1]-p[0],p[2]-p[0]); o=R[:,a]*(1 if s else -1)
            if n@o<0: p=[p[0],p[3],p[2],p[1]]; fl=True
            else: fl=False
            r=tile or R_WOOD[rng.integers(8)]; l=min(1.,2*h[b]/2.6); u0=rng.uniform(0,1-l); q=[(u0,0),(u0+l,0),(u0+l,1),(u0,1)]
            if fl: q=[q[0],q[3],q[2],q[1]]
            add(p,[(0,1,2,3)],[(r[0]+(r[2]-r[0])*u,r[1]+(r[3]-r[1])*v) for u,v in q])
def tube(pts,rad,seg=8,tile=None,cap=True,rep=1.,glow=0):
    P=[A(*p) for p in pts]; n=len(P); rad=[rad]*n if np.isscalar(rad) else rad; t0=P[1]-P[0]; t0/=np.linalg.norm(t0); a=np.cross(t0,[0,0,1.] if abs(t0[2])<.9 else [1.,0,0]); a/=np.linalg.norm(a); r=tile or R_WOOD[rng.integers(8)]; vs,uv,fs=[],[],[]; D=0
    for i,p in enumerate(P):
        t=P[min(n-1,i+1)]-P[max(0,i-1)]; t/=np.linalg.norm(t); a=a-t*(a@t); a/=np.linalg.norm(a); b=np.cross(t,a); D+=0 if i==0 else np.linalg.norm(p-P[i-1])
        for k in range(seg+1): w=2*pi*k/seg; vs.append(p+(a*math.cos(w)+b*math.sin(w))*rad[i]); u=(D/2.6*rep)%1.0001; uv.append((r[0]+(r[2]-r[0])*u,r[1]+(r[3]-r[1])*(k/seg if tile is None or tile in R_BAM else k/seg)))
    m=seg+1; fs=[(i*m+k,i*m+k+1,(i+1)*m+k+1,(i+1)*m+k) for i in range(n-1) for k in range(seg)]; add(vs,fs,uv,glow)
    if cap:
        for i,s in((0,-1),(n-1,1)):
            c=[P[i]]+[vs[i*m+k] for k in range(seg)]; cu=[(r[0]+.02,(r[1]+r[3])/2)]+[(r[0]+.02+.01*math.cos(2*pi*k/seg),(r[1]+r[3])/2+(r[3]-r[1])*.4*math.sin(2*pi*k/seg)) for k in range(seg)]; add(c,[(0,1+k,1+(k+1)%seg) if s>0 else (0,1+(k+1)%seg,1+k) for k in range(seg)],cu)
def log(a,b,r,seg=9,bend=.02,tile=None):
    a,b=A(*a),A(*b); N=5; j=rng.uniform(-bend,bend,3); tube([a+(b-a)*t+j*math.sin(pi*t) for t in np.linspace(0,1,N)],[r*(1.06-.14*t+rng.uniform(-.03,.03)) for t in np.linspace(0,1,N)],seg,tile)
def wrap(c,axis,r,n=4,th=.012):
    """繩子綁一圈一圈"""
    c,ax=A(*c),A(*axis)/np.linalg.norm(axis); a=np.cross(ax,[0,0,1.] if abs(ax[2])<.9 else [1.,0,0]); a/=np.linalg.norm(a); b=np.cross(ax,a); tube([c+ax*(-n*th+2*n*th*t)+(a*math.cos(2*pi*n*t)+b*math.sin(2*pi*n*t))*(r+th*.6) for t in np.linspace(0,1,n*9+1)],th,5,R_ROPE,False,8)
DECK=.52; TOP=.74
# 水裡的木樁
for x in (-2.55,-1.25,0,1.25,2.55):
    for z in (-1.85,-.45,.98): log((x+rng.uniform(-.04,.04),-1.5,z),(x,DECK-.05,z),.085,8,.03)
for z in (-1.85,-.45,.98): box((0,DECK-.13,z),(5.5,.13,.12),rot(0,0,rng.uniform(-.004,.004)))
# 平台：一片一片往前後鋪，每片長短、高低都差一點點
x=-2.78
while x<2.72:
    w=rng.uniform(.24,.32); w=min(w,2.80-x); z0,z1=-2.08+rng.uniform(-.05,.06),1.16+rng.uniform(-.05,.07); box((x+w/2,DECK-.035+rng.uniform(-.008,.008),(z0+z1)/2),(w-.022,.07,z1-z0),rot(0,rng.uniform(-.006,.006),rng.uniform(-.012,.012))); x+=w
# 斜板：從水裡走上來，上面一條一條的橫木，鴨子才不會滑
rz0,rz1,ry0,ry1=1.12,3.05,DECK,-.02; an=math.atan2(ry0-ry1,rz1-rz0); Ln=math.hypot(rz1-rz0,ry0-ry1)
for k in range(5): box((-.60+k*.30,(ry0+ry1)/2-.02,(rz0+rz1)/2),(.28,.055,Ln+rng.uniform(-.05,.08)),rot(an,0,rng.uniform(-.01,.01)))
for k in range(8): t=(k+.6)/8; box((rng.uniform(-.02,.02),ry0+(ry1-ry0)*t+.03,rz0+(rz1-rz0)*t),(1.40+rng.uniform(-.05,.05),.045,.06),rot(an,rng.uniform(-.03,.03),0))
for s in(-1,1): log((s*.80,-1.3,2.15),(s*.80,.66,2.15),.05,7); log((s*.80,.62,2.16),(s*.80,1.02,1.10),.032,7,.01); wrap((s*.80,.60,2.15),(0,1,0),.05,3)
# 稻草架：九隻鴨子一隻一格。長長的木槽，裡面鋪稻草，下面三個架腳
zc=.20; W=4.42
box((0,TOP-.12,zc),(W,.05,.66)); 
for s in(-1,1): box((0,TOP-.045,zc+s*.335),(W+.06,.13,.045),rot(0,0,rng.uniform(-.003,.003)))
for i in range(10): xx=-1.86-.2325+i*.465; box((xx,TOP-.02,zc),(.035,.15 if 0<i<9 else .22,.70))
for x in(-1.95,-.65,.65,1.95):
    for s in(-1,1): box((x,(DECK+TOP-.14)/2,zc+s*.24),(.075,TOP-.14-DECK+.02,.075),rot(s*-.10,0,0))
def straw(c,rx,rz,n,h=.05,L=(.10,.24)):
    for _ in range(n):
        a=rng.uniform(0,2*pi); r=math.sqrt(rng.uniform(0,1)); p=A(c[0]+rx*r*math.cos(a),c[1]+h*(1-r*r)*rng.uniform(.2,1),c[2]+rz*r*math.sin(a)); l=rng.uniform(*L); y=rng.uniform(0,2*pi); q=A(math.cos(y),rng.uniform(-.25,.35),math.sin(y))*l/2; sd=A(-math.sin(y),0,math.cos(y))*rng.uniform(.006,.011); u=rng.uniform(0,.8); v=rng.uniform(0,.8); r_=R_STRAW; uu=[(r_[0]+(r_[2]-r_[0])*(u+a_),r_[1]+(r_[3]-r_[1])*(v+b_)) for a_,b_ in((0,0),(.2,0),(.2,.06),(0,.06))]; add([p-q-sd,p+q-sd,p+q+sd,p-q+sd],[(0,1,2,3),(3,2,1,0)],uu)
def bed(c,rx,rz,h):
    N,M=14,4; vs=[A(c[0],c[1]+h,c[2])]; uv=[((R_STRAW[0]+R_STRAW[2])/2,(R_STRAW[1]+R_STRAW[3])/2)]
    for j in range(1,M+1):
        for k in range(N): a=2*pi*k/N; r=j/M; vs.append(A(c[0]+rx*r*math.cos(a),c[1]+h*(1-r**2.2)+rng.uniform(-.008,.008),c[2]+rz*r*math.sin(a))); uv.append((R_STRAW[0]+(R_STRAW[2]-R_STRAW[0])*(.5+.45*r*math.cos(a)),R_STRAW[1]+(R_STRAW[3]-R_STRAW[1])*(.5+.45*r*math.sin(a))))
    fs=[(0,1+(k+1)%N,1+k) for k in range(N)]+[(1+(j-1)*N+k,1+(j-1)*N+(k+1)%N,1+j*N+(k+1)%N,1+j*N+k) for j in range(1,M) for k in range(N)]; add(vs,fs,uv)
for i in range(9): c=(-1.86+i*.465,TOP-.075,zc); bed(c,.215,.30,.095); straw((c[0],c[1]+.06,c[2]),.22,.33,26,.06)
# 四根柱子、樑、斜撐
PX,PZ=2.32,(-1.72,.92); EV=2.62
for x in(-PX,PX):
    for z in PZ: log((x,DECK-.3,z),(x,EV+.10,z),.092,10,.02); wrap((x,EV-.12,z),(0,1,0),.088,4); box((x,DECK+.05,z),(.30,.10,.30),rot(0,rng.uniform(-.1,.1),0))
for z in PZ: log((-PX-.42,EV,z),(PX+.42,EV,z),.080,9,.015)
for x in(-PX,PX): log((x,EV+.12,PZ[0]-.40),(x,EV+.12,PZ[1]+.40),.070,9,.012)
for x in(-PX,PX):
    s=-1 if x>0 else 1
    for z in PZ: log((x,EV-.62,z),(x+s*.56,EV-.03,z),.042,7,.01)
    log((x,EV-.60,PZ[0]),(x,EV+.08,PZ[0]+.55),.04,7,.01); log((x,EV-.60,PZ[1]),(x,EV+.08,PZ[1]-.55),.04,7,.01)
# 屋頂：茅草一層壓一層。屋脊在中間，兩邊往外飄，角落微微翹起來
ZM=(PZ[0]+PZ[1])/2; RY,HX,HZ=3.98,3.02,2.02
def roof(x,t,s):
    """t＝0 屋脊～1 屋簷；s＝前後"""
    e=abs(x)/HX; return A(x*(1+.05*t),RY-(RY-2.66)*(t*.62+.38*t**.62)+.10*e**3+.20*(e**4)*t**2-.02*(1-e),ZM+s*HZ*t)
N=16
for s in(-1,1):
    vs,uv=[],[]
    for lay in(0,1):
        for j in range(7):
            for i in range(N+1): x=-HX+2*HX*i/N; p=roof(x*.985,j/6*.985,s); p[1]-=.02+.09*lay; vs.append(p); uv.append((R_THATCH[0]+(R_THATCH[2]-R_THATCH[0])*(i/N),R_THATCH[1]+(R_THATCH[3]-R_THATCH[1])*(1-j/6)))
    m=N+1; o=7*m; fs=[]
    for j in range(6):
        for i in range(N): q=(j*m+i,(j+1)*m+i,(j+1)*m+i+1,j*m+i+1); fs+= [q if s>0 else q[::-1],tuple(o+k for k in(q[::-1] if s>0 else q))]
    for i in range(N): q=(6*m+i,o+6*m+i,o+6*m+i+1,6*m+i+1); fs.append(q if s>0 else q[::-1])
    for j in range(6):
        for i,f_ in((0,1),(N,-1)): q=(j*m+i,o+j*m+i,o+(j+1)*m+i,(j+1)*m+i); fs.append(q if f_*s>0 else q[::-1])
    add(vs,fs,uv)
    # 椽子（竹竿），從下面看得到
    for i in range(11): x=-HX*.93+HX*1.86*i/10; tube([roof(x,t,s)-A(0,.15,0) for t in(.02,.35,.7,1.03)],.034,7,R_BAM[i%2])
    # 一束一束的茅草
    rows=8
    for j in range(rows,0,-1):
        t1=j/rows; cnt=44; ln=1.75/rows
        for i in range(cnt):
            x=-HX*1.01+2.02*HX*(i+.5+rng.uniform(-.35,.35))/cnt; tb=t1+rng.uniform(-.012,.03)+(.05 if j==rows else 0); ta=max(0,tb-ln*rng.uniform(.85,1.15)); w=2.02*HX/cnt*rng.uniform(.75,1.05); lift=.030+.030*rng.random(); u=rng.uniform(0,.95); du=.045; dx=rng.uniform(-.05,.05); P=[]; U=[]
            for k,(t,ww,up) in enumerate(((ta,.8,.012),((ta+tb)/2,1.,lift),(tb,.92,lift*1.25))):
                p=roof(np.clip(x+dx*k/2,-HX*1.02,HX*1.02),min(t,1.08),s); p[1]+=up
                for q in(-1,1): P.append(p+A(q*w/2*ww,0,0)); U.append((R_THATCH[0]+(R_THATCH[2]-R_THATCH[0])*(u+(q+1)/2*du),R_THATCH[3]-(R_THATCH[3]-R_THATCH[1])*(k/2*.9+.05)))
            pe=roof(np.clip(x+dx,-HX*1.02,HX*1.02),min(tb,1.08),s); dn=roof(np.clip(x+dx,-HX*1.02,HX*1.02),min(tb,1.08)+.02,s)-pe; dn=dn/np.linalg.norm(dn)
            for q,l in((-.36,rng.uniform(.05,.13)),(.0,rng.uniform(.08,.17)),(.36,rng.uniform(.05,.13))): P.append(pe+A(q*w,lift*1.1,0)+dn*l); U.append((R_THATCH[0]+(R_THATCH[2]-R_THATCH[0])*(u+(.5+q)*du),R_THATCH[1]+.004))
            fs=[(0,2,3,1),(2,4,5,3),(4,6,7),(4,7,5),(5,7,8)]; fs=fs if s<0 else [f_[::-1] for f_ in fs]; add(P,fs+([f_[::-1] for f_ in fs[2:]]),U)
# 屋脊：一捆稻草，用繩子綁住，再用交叉的竹竿壓著
ridge=[roof(x,0,1)+A(0,.075,0) for x in np.linspace(-HX*1.05,HX*1.05,13)]; tube(ridge,[.15 if 0<i<12 else .11 for i in range(13)],10,R_THATCH,True,1.4)
for x in np.linspace(-2.5,2.5,6):
    c=roof(x,0,1)+A(0,.075,0); wrap(c,(1,0,0),.150,3,.013)
    for s in(-1,1): p=roof(x,.24,s)+A(0,.075,0); q=c+A(0,.30,0)+(c-p)*A(0,0,.30); tube([p,c+A(s*.03,.17,0),q],.026,6,R_BAM[0])
for s in(-1,1):
    for t in(.40,.80): tube([roof(x,t,s)+A(0,.085,0) for x in np.linspace(-HX*.985,HX*.985,9)],.021,6,R_BAM[1])
# 後面的竹編牆、兩邊的欄杆
def panel(p0,p1,y0,y1,rep):
    p0,p1=A(*p0),A(*p1); r=R_WEAVE; n=max(1,int(round(np.linalg.norm(p1-p0)/rep)))
    for i in range(n):
        a,b=p0+(p1-p0)*i/n,p0+(p1-p0)*(i+1)/n; q=[A(a[0],y0,a[2]),A(b[0],y0,b[2]),A(b[0],y1,b[2]),A(a[0],y1,a[2])]; quad(q,r); quad([v-A(.012 if abs((p1-p0)[2])>.1 else 0,0,.012) for v in q[::-1]],r)
bz=PZ[0]; panel((-PX,0,bz),(PX,0,bz),DECK+.10,1.62,1.16)
for y in(DECK+.09,1.64): log((-PX,y,bz),(PX,y,bz),.036,7,.006,R_BAM[0])
for x in np.linspace(-PX,PX,7)[1:-1]: log((x,DECK,bz+.03),(x,1.66,bz+.03),.030,7,.006,R_BAM[1])
for s in(-1,1):
    x=s*PX
    for y,r in((1.18,.044),(DECK+.16,.030)): log((x,y,PZ[0]),(x,y,PZ[1]),r,7,.008)
    for k in range(4):
        z0=PZ[0]+(PZ[1]-PZ[0])*k/4; z1=PZ[0]+(PZ[1]-PZ[0])*(k+1)/4; k and log((x,DECK,z0),(x,1.18,z0),.032,7,.006); log((x,DECK+.18,z0),(x,1.15,z1),.018,6,.004); log((x,1.15,z0),(x,DECK+.18,z1),.018,6,.004)
# 前面兩根繫船的矮樁
for s in(-1,1):
    x=s*2.42; log((x,-1.2,1.36),(x,1.02,1.36),.078,9,.02); wrap((x,.80,1.36),(0,1,0),.078,5,.016)
tube([(2.42,.80,1.44),(2.30,.42,1.62),(1.95,.22,1.72),(1.50,.36,1.52),(1.32,.52,1.20)],.017,6,R_ROPE,False,6)
# 匾
def slab(c,w,h,dep,R,tile):
    c=A(*c); box(c,(w,h,dep),R); q=[c+R@A(a*w/2*.985,b*h/2*.97,dep/2+.004) for a,b in((-1,-1),(1,-1),(1,1),(-1,1))]; quad(q,tile)
Rs=rot(.12,0,0); slab((0,EV-.42,PZ[1]+.20),1.36,.36,.05,Rs,R_SIGN)
for s in(-1,1): tube([(s*.54,EV-.22,PZ[1]+.21),(s*.54,EV+.05,PZ[1]+.04)],.012,5,R_ROPE,False,6)
# 燈籠
LAMPS=[]
def lantern(x,z,y):
    tube([(x,EV+.02,z),(x,y+.16,z)],.008,5,R_ROPE,False,6); pr=[(.055,.17),(.10,.145),(.150,.07),(.158,0),(.150,-.07),(.10,-.145),(.055,-.17)]; m=13; r=R_LAMP; vs,uv=[],[]
    for j,(rr,yy) in enumerate(pr):
        for k in range(m): a=2*pi*k/(m-1); vs.append((x+rr*math.cos(a),y+yy,z+rr*math.sin(a))); uv.append((r[0]+(r[2]-r[0])*k/(m-1),r[1]+(r[3]-r[1])*j/6))
    add(vs,[(j*m+k,j*m+k+1,(j+1)*m+k+1,(j+1)*m+k) for j in range(6) for k in range(m-1)],uv,1)
    for yy in(.18,-.18): tube([(x,y+yy-.014,z),(x,y+yy+.014,z)],.064,9)
    for k in range(7): a=2*pi*k/7; tube([(x+.02*math.cos(a),y-.19,z+.02*math.sin(a)),(x+.028*math.cos(a),y-.36,z+.028*math.sin(a))],[.009,.013],4,R_RED,False)
lantern(-1.62,PZ[1]+.10,EV-.42); lantern(1.62,PZ[1]+.10,EV-.42)
# 後面的東西：草窩和蛋、木桶、竹簍、瓢
for c,e in(((-1.55,DECK,-1.10),3),((-.70,DECK,-1.22),2)):
    n=22
    for k in range(3): tube([(c[0]+(.27+.025*k)*math.cos(a),c[1]+.045+.05*k,c[2]+(.25+.025*k)*math.sin(a)) for a in np.linspace(0,2*pi,n)],.042,6,R_STRAW,False,1)
    bed((c[0],c[1]+.02,c[2]),.28,.26,.05); straw((c[0],c[1]+.10,c[2]),.34,.32,46,.06)
    for q in range(e): a=q*2.1+.4; p=A(c[0]+.085*math.cos(a),c[1]+.115,c[2]+.085*math.sin(a)); tube([p+A(0,y,0) for y in(-.055,-.045,-.02,.012,.04,.06,.066)],[.012,.034,.046,.045,.032,.014,.003],9,(R_LAMP[0]+.006,R_LAMP[3]-.012,R_LAMP[0]+.010,R_LAMP[3]-.004),False)
def tub(c,r,h,n=14):
    for k in range(n):
        a=2*pi*k/n; box((c[0]+r*math.cos(a),c[1]+h/2,c[2]+r*math.sin(a)),(.022,h*rng.uniform(.97,1.03),2*pi*r/n*.98),rot(0,-a,0))
    for y in(.25,.78): tube([(c[0]+(r+.016)*math.cos(a),c[1]+h*y,c[2]+(r+.016)*math.sin(a)) for a in np.linspace(0,2*pi,21)],.011,5,R_BAM[1],False)
    vs=[(c[0]+r*math.cos(2*pi*k/16),c[1]+h*.72,c[2]+r*math.sin(2*pi*k/16)) for k in range(16)]; add(vs,[tuple(range(15,-1,-1))],[((R_LEAF[0]+.01+.002*(k%2)),R_LEAF[1]+.01) for k in range(16)])
tub((1.55,DECK,-1.08),.24,.36); tub((.95,DECK,-1.25),.15,.24,11)
prof=[(.0,.17),(.06,.20),(.18,.21),(.30,.185),(.40,.13),(.44,.145)]; m=17; vs,uv=[],[]
for j,(y,r) in enumerate(prof):
    for k in range(m): a=2*pi*k/(m-1); vs.append((2.02+r*math.cos(a),DECK+y,-.55+r*math.sin(a))); uv.append((R_WEAVE[0]+(R_WEAVE[2]-R_WEAVE[0])*k/(m-1),R_WEAVE[1]+(R_WEAVE[3]-R_WEAVE[1])*j/5))
fs=[((j+1)*m+k,(j+1)*m+k+1,j*m+k+1,j*m+k) for j in range(5) for k in range(m-1)]; add(vs,fs+[f_[::-1] for f_ in fs],uv)
straw((0,DECK+.01,.75),2.1,.30,60,.015); straw((0,DECK+.01,-.6),2.0,.7,90,.015)
# ---------------------------------------------------------------- 遮蔽的陰影（AO）烤在頂點顏色裡
V=np.array(V); bv=BVHTree.FromPolygons([tuple(v) for v in V],F); Nn=np.zeros_like(V)
for f_ in F: a,b,c=V[f_[0]],V[f_[1]],V[f_[2]]; n=np.cross(b-a,c-a); Nn[list(f_)]+=n
Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9; M=20; g=(1+5**.5)/2; H_=[(math.sqrt(1-(1-(i+.5)/M)**2)*math.cos(2*pi*i/g),math.sqrt(1-(1-(i+.5)/M)**2)*math.sin(2*pi*i/g),1-(i+.5)/M) for i in range(M)]; ao=np.ones(len(V))
cen=np.zeros_like(V); cnt=np.zeros(len(V))
for f_ in F: c=V[list(f_)].mean(0); cen[list(f_)]+=c; cnt[list(f_)]+=1
cen/=cnt[:,None]+1e-9
for i,(p,n) in enumerate(zip(V,Nn)):
    if G[i]: continue
    t=np.cross(n,[0,1.,0] if abs(n[1])<.9 else [1.,0,0]); t/=np.linalg.norm(t); b=np.cross(n,t); o=Vector(p+(cen[i]-p)*.10+n*.012); hit=0
    for h in H_:
        r=bv.ray_cast(o,Vector(t*h[0]+b*h[1]+n*h[2]),1.6)
        if r[0] is not None: hit+=1-.6*(r[3]/1.6)
    ao[i]=1-(.55 if p[1]>2.5 else .78)*(hit/M)
ao=np.clip(ao,.22,1)**1.05; ao*=np.where(V[:,1]<.34,np.clip(.55+.45*(V[:,1]+.2)/.54,.42,1),1)  # 泡到水的地方深一點
# ---------------------------------------------------------------- 輸出
bpy.ops.wm.read_factory_settings(use_empty=True); img=bpy.data.images.load('/tmp/dh/atlas.png'); mt=bpy.data.materials.new('鴨寮'); mt.use_nodes=True; nt=mt.node_tree; B=nt.nodes['Principled BSDF']; tx=nt.nodes.new('ShaderNodeTexImage'); tx.image=img; vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='Col'; mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs[0].default_value=1; nt.links.new(tx.outputs[0],mx.inputs[6]); nt.links.new(vc.outputs[0],mx.inputs[7]); nt.links.new(mx.outputs[2],B.inputs['Base Color']); B.inputs['Roughness'].default_value=.92; B.inputs['Metallic'].default_value=0
def out(name,pick):
    ids=[k for k,f_ in enumerate(F) if bool(G[f_[0]])==pick]; use=sorted({i for k in ids for i in F[k]}); mp={i:j for j,i in enumerate(use)}; me=bpy.data.meshes.new(name); me.from_pydata([(V[i][0],-V[i][2],V[i][1]) for i in use],[],[[mp[i] for i in F[k]] for k in ids]); me.update(); uv=me.uv_layers.new(name='UVMap'); li=np.zeros(len(me.loops),int); me.loops.foreach_get('vertex_index',li); uv.data.foreach_set('uv',np.array([UV[use[i]] for i in li]).ravel()); ca=me.color_attributes.new('Col','FLOAT_COLOR','POINT'); c=np.ones((len(use),4)); c[:,:3]=ao[use][:,None]*np.array([1,.985,.96]); ca.data.foreach_set('color',c.ravel()); me.materials.append(mt); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    import bmesh; bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0) if False else None; bm.to_mesh(me); bm.free(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); print(name,'三角形',sum(len(p.vertices)-2 for p in me.polygons),'點',len(use))
out('house',False); out('lamp',True)
bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=88,export_yup=True,export_vertex_color='ACTIVE' if 'export_vertex_color' in bpy.ops.export_scene.gltf.get_rna_type().properties else None) if 'export_vertex_color' in bpy.ops.export_scene.gltf.get_rna_type().properties else bpy.ops.export_scene.gltf(filepath=OUT,export_format='GLB',export_image_format='JPEG',export_jpeg_quality=88,export_yup=True)
