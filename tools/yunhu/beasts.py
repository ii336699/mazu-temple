#!/usr/bin/env python3
"""清明上河圖裡的牛、小牛、驢、豬（主委 12/27 00:03「精緻化一下清明上河圖裡的模組，尤其是動物」）。
整隻捏成一體：肋骨、肚子、髖骨、肩膀、關節、蹄子都是一塊一塊的肉融在一起，不是球和竹竿拼的。
用法：python3 beasts.py <輸出資料夹> [ox calf ass pig]   （需要 bpy、scikit-image、numpy）
輸出 beasts.bin：開頭 4 個位元組是說明的長度，接著 JSON 說明，再來是每一隻的點、面、墨線。
每個點 20 個位元組：位置 int16×4、法線 int8×4、顏色 uint8×4、會動的地方 uint8×4（頭、尾巴、耳朵、下巴）。
座標：y 向上、z 是頭的方向、腳底在 y＝0，單位公尺。"""
import sys,json,struct,numpy as np
from skimage.measure import marching_cubes
rng=np.random.default_rng(12)
a3=lambda *v:np.array(v,np.float32)
def smin(a,b,k):
    h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
def smax(a,b,k):return -smin(-a,-b,k)
def rot(p,c,rx=0,ry=0,rz=0):
    """繞著 c 轉：把點轉回零件自己的座標"""
    q=p-c
    for a,i,j in ((rx,1,2),(ry,2,0),(rz,0,1)):
        if a:
            s,co=np.sin(-a),np.cos(-a);u,v=q[:,i]*co-q[:,j]*s,q[:,i]*s+q[:,j]*co;q=q.copy();q[:,i]=u;q[:,j]=v
    return q
def E(p,c,r,**k):
    """橢圓的肉塊"""
    q=rot(p,a3(*c),**k);r=a3(*r);a=np.sqrt(((q/r)**2).sum(1));b=np.sqrt(((q/(r*r))**2).sum(1))+1e-9;return a*(a-1)/b
def C(p,a,b,ra,rb,fx=1):
    """兩頭粗細不同的一段（骨頭、脖子）；fx＜1 左右壓扁"""
    a,b=a3(*a),a3(*b);q=p.copy();q[:,0]=a[0]+(q[:,0]-a[0])/fx;d=b-a;t=np.clip(((q-a)@d)/(d@d),0,1);r=ra+(rb-ra)*t
    return (np.sqrt(((q-a-t[:,None]*d)**2).sum(1))-r)*(fx if fx<1 else 1)
def chain(p,P,k=.02,fx=1):
    f=None
    for a,b in zip(P,P[1:]):
        g=C(p,a[:3],b[:3],a[3],b[3],fx);f=g if f is None else smin(f,g,k)
    return f
def union(L,k):
    f=L[0]
    for g in L[1:]:f=smin(f,g,k)
    return f
def mir(p):
    q=p.copy();q[:,0]=np.abs(q[:,0]);return q
def hoof(p,x,z,w,h,split,turn=0):
    """蹄：上面窄、著地那圈寬，底是平的；牛和豬中間有一道縫"""
    q=rot(p,a3(x,0,z),ry=turn);y=np.clip(q[:,1]/h,0,1);s=1-.30*y
    d=np.sqrt((q[:,0]/(w*s))**2+((q[:,2]-.004+.010*y)/(w*1.28*s))**2)-1;f=smax(d*w*.8,np.abs(q[:,1]-h/2)-h/2,.012)
    if split:f=smax(f,.0045-np.abs(q[:,0])+np.maximum(0,-(q[:,2]+w*.1))*.6,.008)
    return f
def leg(p,P,k=.03,fx=1):return chain(p,P,k,fx)
def unit(v):return v/(np.linalg.norm(v,axis=-1,keepdims=True)+1e-9)
def grid(P,R,K):
    F=[]
    for j in range(R-1):
        for i in range(K):a,b=j*K+i,j*K+(i+1)%K;F+=[(a,b,a+K),(b,b+K,a+K)]
    return np.array(F)
def leaf(A,W,N,w,cup,th,R=10,K=12):
    """一片耳朵：A(t) 中線、W(t) 寬的方向、N(t) 開口方向、w 半寬、cup 捲多少、th 厚度；回傳 點、面、是不是內側、沿長度"""
    t=np.linspace(0,1,R);ph=np.arange(K)/K*2*np.pi;V=[];I=[];TT=[]
    for q in t:
        a,wd,n=a3(*A(q)),a3(*W(q)),a3(*N(q));c=np.cos(ph);c=np.sign(c)*np.abs(c)**.8;V.append(a+wd*(w(q)*c)[:,None]+n*((-cup(q)*(1-c*c))+th*np.sin(ph)*(1-.55*q))[:,None]);I.append(np.sin(ph)>.2);TT.append(np.full(K,q))
    return np.concatenate(V).astype(float),grid(None,R,K),np.concatenate(I),np.concatenate(TT)
def rope(P,r,K=5,closed=False,flat=1,up=None):
    """一條繩子或皮帶"""
    P=np.asarray(P,float);n=len(P);T=unit(np.roll(P,-1,0)-np.roll(P,1,0)) if closed else unit(np.gradient(P,axis=0));U=unit(up if up is not None else np.cross(T,np.tile(a3(.31,.9,.29),(n,1))));B=unit(np.cross(T,U));U=np.cross(B,T);rr=np.broadcast_to(np.asarray(r,float),(n,))
    V=np.concatenate([P[i]+rr[i]*(np.cos(q)*U[i]*flat+np.sin(q)*B[i]) for i in range(n) for q in [np.arange(K)[:,None]/K*2*np.pi]]);F=grid(None,n,K)
    if closed:F=np.vstack([F]+[[(a+(n-1)*K,(a+1)%K+(n-1)*K,a),((a+1)%K+(n-1)*K,(a+1)%K,a)] for a in range(K)])
    return V,F
def curve(P,m):
    P=np.array(P,float);t=np.linspace(0,len(P)-1,m);i=np.minimum(t.astype(int),len(P)-2);fr=(t-i)[:,None];Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3];return .5*(2*b+(c-a)*fr+(2*a-5*b+4*c-d)*fr**2+(3*b-a-3*c+d)*fr**3)
def facen(V,F):
    n=np.zeros_like(V);e=V[F];k=np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0])
    for j in range(3):np.add.at(n,F[:,j],k)
    return unit(n)
sm=lambda a,b,x:(lambda q:q*q*(3-2*q))(np.clip((x-a)/(b-a),0,1))
mix=lambda a,b,t:a+(b-a)*np.asarray(t)[...,None]
def hx(h):return a3((h>>16&255)/255,(h>>8&255)/255,(h&255)/255)

# ───────────────────────── 牛 ─────────────────────────
class Ox:
    name='ox';vox=.0098;box=((-.44,.44),(-.01,1.66),(-1.0,1.48));near=6000;far=1000
    calf=False;neck=(0,1.02,.52);tail=(0,1.09,-.78);ear=(.125,1.19,.955);eye=(.1165,1.142,1.085);er=.0245
    feet=[(.150,.45,0),(-.155,.36,1),(.145,-.55,2),(-.15,-.67,3)] # 四隻腳一前一後站，不是一張桌子
    def trunk(s,p):
        m=mir(p)
        f=union([E(p,(0,.875,.20),(.262,.325,.46)),E(p,(0,.80,-.14),(.300,.292,.47)),E(p,(0,.945,-.50),(.222,.245,.30)),E(p,(0,.76,.52),(.165,.235,.20)),C(p,(0,1.135,.30),(0,1.13,-.52),.055,.05)],.13)
        f=smin(f,E(p,(0,1.13,.36),(.085,.115,.23)),.12)                       # 肩峰
        f=smin(f,E(m,(.175,1.055,-.37),(.052,.050,.075)),.10)                 # 腰角（牛最明顯的骨頭）
        f=smin(f,E(m,(.085,1.005,-.755),(.04,.045,.045)),.08)                 # 坐骨
        f=smax(f,-E(m,(.275,1.02,-.20),(.045,.075,.13)),.09)                  # 腰窩凹下去
        f=smin(f,E(m,(.165,.92,.38),(.092,.265,.155),rx=.22),.07)             # 肩胛
        f=smin(f,E(m,(.135,.84,-.53),(.115,.265,.200),rx=-.18),.07)           # 大腿
        return f
    def body(s,p):
        f=s.trunk(p)
        n=union([C(p,(0,1.00,.46),(0,1.115,.90),.215,.128,.74),C(p,(0,.90,.50),(0,1.03,.90),.18,.105,.70)],.08);f=smin(f,n,.13)
        if not s.calf:                                                           # 喉嚨下面那片垂皮，一褶一褶
            w=.010*np.sin(p[:,2]*46+p[:,1]*14);q=p.copy();q[:,0]+=w;f=smin(f,E(q,(0,.80,.72),(.030,.20,.19),rx=.35),.06)
        for x,z,i in s.feet:
            sg=1 if x>0 else -1;ax=abs(x);lift=0
            if i<2:L=[(x*1.12,.74,.40,.098),(x*1.08,.60,.385,.080),(x*1.02,.385,.41+(z-.40)*.55,.053),(x,.355,.415+(z-.40)*.62,.056),(x,.30,.40+(z-.40)*.75,.040),(x,.150,z-.012,.034),(x,.108,z-.012,.043),(x,.070,z+.012,.036)]
            else:L=[(x*1.08,.72,-.46,.112),(x*1.10,.62,-.47+(z+.60)*.2,.088),(x*1.02,.455,-.665+(z+.60)*.55,.050),(x,.425,-.695+(z+.60)*.62,.052),(x,.35,-.68+(z+.60)*.8,.041),(x,.150,z-.03,.035),(x,.108,z-.028,.044),(x,.070,z-.004,.037)]
            f=smin(f,leg(p,L,.035),.075)
            if i>1:f=smin(f,C(p,(x,.485,-.735+(z+.60)*.55),(x,.40,-.715+(z+.60)*.62),.022,.020),.04)
            f=smin(f,E(p,(x,.105,z-.052),(.018,.020,.016)),.02)                 # 後面兩顆小懸蹄
            f=smin(f,hoof(p,x,z+.020,.056,.075,True,.08*sg),.016)
        return f
    def head(s,p):
        m=mir(p)
        f=union([E(p,(0,1.170,.955),(.118,.105,.125)),C(p,(0,1.150,1.02),(0,1.005,1.255),.098,.066,.98),C(p,(0,1.07,1.00),(0,.945,1.215),.080,.047,.95),E(m,(.055,1.075,1.015),(.052,.085,.088)),E(p,(0,.985,1.295),(.082,.056,.062))],.055)
        f=smin(f,E(m,(.040,1.000,1.318),(.036,.030,.034)),.03)                # 鼻頭
        f=smin(f,E(p,(0,.935,1.255),(.052,.030,.055)),.025)                   # 下唇
        f=smin(f,E(m,(.092,1.178,1.060),(.032,.020,.046),ry=.25),.035)        # 眉骨
        f=smin(f,E(p,(0,1.262-.030*s.calf,.935),(.085,.030,.045)),.05)                    # 兩角中間隆起
        f=smax(f,-E(m,(.1235,1.140,1.088),(.016,.019,.030),ry=.3),.014)       # 眼窩
        f=smax(f,-E(m,(.043,1.004,1.350),(.0125,.011,.016),ry=.5,rz=-.5),.010) # 鼻孔

        return f
    def earshape(s,sd):
        c=s.ear;L=.205;d=unit(a3(sd*.985,-.10,-.17));n=unit(a3(sd*.12,-.12,.98));w=unit(np.cross(n,d))
        return leaf(lambda t:a3(sd*(c[0]-.02),c[1],c[2])+d*L*t-a3(0,1,0)*.030*t*t,lambda t:w,lambda t:n,lambda t:.012+.050*np.sin(np.pi*min(1,t**.72*.97+.03))**.8*(1-.18*t),lambda t:.030*np.sin(np.pi*min(1,t*.9+.12)),.0075)
    EARC=(0x8a5c36,0xc79c7a,0x5f3f28)
    def hornshape(s,sd,m,K):
        P=curve([(.062,1.236,.925),(.118,1.276,.918),(.178,1.318,.930),(.222,1.388,.952),(.232,1.468,.985),(.220,1.530,1.020)],m);P[:,0]*=sd;t=np.linspace(0,1,m);r=.0385*(1-t)**.62*(1+.018*np.sin(t*60)*(t<.55))+.0022;return rope(P,r,K)+(t,)
    def tails(s,p):
        f=chain(p,[(0,1.085,-.765,.030),(0,1.035,-.832,.028),(.004,.90,-.862,.021),(.012,.70,-.862,.016),(.018,.52,-.850,.014)],.02);g=np.maximum(0,1-np.abs(p[:,1]-.40)/.17);return smin(f,chain(p,[(.018,.54,-.850,.015),(.020,.45,-.848,.034),(.022,.37,-.845,.030),(.026,.275,-.840,.004)],.03)+.004*np.sin(np.arctan2(p[:,0]-.02,p[:,2]+.846)*7)*g,.02)
    def parts(s,p):
        H=smin(s.body(p),s.head(p),.075);L=[H,s.tails(p)]
        return L
    def color(s,p,n,part,ao):
        y,z,x=p[:,1],p[:,2],np.abs(p[:,0]);c=np.tile(hx(0x9a6a3e),(len(p),1))
        c=mix(c,hx(0x7d5230),sm(.95,1.18,y)*.75*(z<.85));c=mix(c,hx(0xc09a68),sm(.78,.52,y)*(x<.20)*sm(-.6,-.2,z)*sm(.75,.4,z)*.8) # 背深肚淺
        c=mix(c,hx(0x5f3f28),sm(.60,.28,y)*.70);c=mix(c,hx(0xb58c5c),sm(.9,.62,y)*(z>.5)*(z<1)*.4)
        hd=sm(.86,1.0,z)*sm(.86,.95,y);c=mix(c,hx(0x8a5c36),hd*.55);c=mix(c,hx(0xcdb089),sm(1.17,1.24,z)*.92*(y<1.12));mz=np.sqrt((x/.075)**2+((y-1.003)/.034)**2+((z-1.335)/.045)**2);c=mix(c,hx(0x5b4238),sm(1.25,.75,mz))
        er=np.sqrt(((x-s.eye[0])/.034)**2+((y-s.eye[1])/.028)**2+((z-s.eye[2])/.044)**2);c=mix(c,hx(0x3a271c),sm(1.25,.72,er)*.85)
        c=mix(c,hx(0x33271f),sm(.088,.066,y));c=mix(c,hx(0x4a3324),(part==1)*sm(.56,.46,y))
        if s.calf:c=mix(c,hx(0xb07a48),np.full(len(p),.35))
        return c*(.52+.48*ao)[:,None]
    def weights(s,p,part):
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];d=(z-s.neck[2])*.93+(y-s.neck[1])*.36;h=sm(.02,.42,d)*(part!=1)*sm(.42,.60,y);t=(part==1)*np.clip((s.tail[1]-y)/.80,0,1)
        e=np.zeros(len(p));j=(part==0)*sm(1.02,1.16,z)*sm(.012,-.010,y-(.958+.10*(1.30-z)));return np.stack([h,t,e,j],1)
    def strokes(s):
        """墨線：骨頭和皮褶的地方，順著身體畫。頭兩個數字是大概位置，會自己貼到皮上"""
        L=[];M=lambda P:[L.append((P,1)),L.append(([(-x,y,z) for x,y,z in P],1))]
        L.append(0x6b4728)
        M([(.24,1.10,.22),(.27,.95,.20),(.25,.78,.24),(.20,.68,.32)]);M([(.20,1.09,-.36),(.26,.95,-.33),(.25,.78,-.34),(.22,.68,-.36)]) # 肩胛後緣、大腿前緣
        for i in range(3):M([(.27,.96-.03*i,.07-.10*i),(.29,.86,.05-.105*i),(.27,.77+.03*i,.065-.105*i)])
        for i in range(3):M([(.13,1.08-.05*i,.58+.05*i),(.14,1.01-.05*i,.61+.045*i),(.11,.93-.04*i,.645+.035*i)])
        if not s.calf:
            for i in range(3):M([(.03,.94-.03*i,.66+.06*i),(.03,.82-.02*i,.72+.05*i),(.02,.70,.70+.04*i)])
        L.append(0x2b1e16);ex,ey,ez=s.eye;M([(ex-.004,ey-.001,ez+.038),(ex+.006,ey+.018,ez+.010),(ex+.006,ey+.017,ez-.012),(ex,ey+.004,ez-.034)]);M([(ex-.004,ey-.004,ez+.036),(ex+.004,ey-.021,ez+.004),(ex,ey-.004,ez-.032)]);M([(ex-.004,ey+.022,ez+.036),(ex+.004,ey+.036,ez+.004),(ex,ey+.026,ez-.028)])
        M([(.012,.948,1.345),(.045,.957,1.325),(.068,.965,1.28),(.075,.975,1.22),(.075,.988,1.17)]);M([(.028,.997,1.36),(.047,1.016,1.352),(.060,1.004,1.335)])
        L.append(0x5a3a24)
        for i in range(9):a=i/8*2-1;L.append(([(.035*a,1.275,.955),(.05*a,1.235,1.02),(.055*a+.012*a,1.19-.02*abs(a),1.075)],1)) # 額頭的旋毛
        for x,z,i in s.feet:L.append(([(x,.085,z+.080),(x,.045,z+.092),(x,.006,z+.096)],1))
        for i in range(7):a=i/7*6.28;L.append(([(.02+.03*np.cos(a),.47,-.848+.03*np.sin(a)),(.022+.032*np.cos(a+.2),.38,-.845+.032*np.sin(a+.2)),(.026+.006*np.cos(a),.28,-.84+.006*np.sin(a))],1))
        return L
    def straps(s):
        """鼻環和牛繩：穿過鼻子，從臉頰拉到角後面綁起來"""
        if s.calf:return [((0,1.115,.86),(0,.55,.84),.17,.0085,0x7a2f22,'ring')]
        return [((0,1.035,1.19),(0,-.42,.90),.10,.0065,0xb08d57,'ring'),([(.088,1.045,1.175),(.108,1.09,1.09),(.118,1.14,1.00),(.112,1.21,.905),(.05,1.245,.865),(0,1.252,.855)],None,0,.0065,0xb08d57,'line'),([(.020,.985,1.352),(.030,.965,1.362),(.028,.940,1.352),(0,.928,1.345)],None,0,.0055,0x4a3a2c,'free')]
class Calf(Ox):
    """小牛：把牛縮小，腿比較長、肚子小、頭大、沒有角"""
    name='calf';calf=True;near=4200;far=800;vox=.0098
    feet=[(.135,.40,0),(-.14,.44,1),(.13,-.64,2),(-.135,-.56,3)]
    def trunk(s,p):
        m=mir(p);f=union([E(p,(0,.90,.18),(.205,.25,.42)),E(p,(0,.875,-.16),(.215,.215,.44)),E(p,(0,.95,-.48),(.180,.205,.28)),E(p,(0,.82,.48),(.135,.19,.18)),C(p,(0,1.085,.30),(0,1.085,-.50),.05,.045)],.12)
        f=smin(f,E(m,(.14,1.03,-.38),(.045,.045,.07)),.10);f=smin(f,E(m,(.135,.92,.36),(.075,.22,.13),rx=.22),.07);return smin(f,E(m,(.11,.86,-.51),(.095,.23,.17),rx=-.18),.07)
    def head(s,p):
        c=a3(0,1.16,.95);q=c+(p-c)/1.10;q[:,2]=c[2]+(q[:,2]-c[2])*1.10;return Ox.head(s,q)*1.05
    ear=(.13,1.20,.955);eye=(.1285,1.140,1.085);er=.030

# ───────────────────────── 驢 ─────────────────────────
class Ass:
    name='ass';vox=.0079;box=((-.34,.34),(-.01,1.66),(-.76,1.10));near=5400;far=1000
    neck=(0,.93,.36);tail=(0,.945,-.575);ear=(.043,1.318,.668);eye=(.0775,1.213,.792);er=.0195
    feet=[(.103,.335,0),(-.106,.275,1),(.100,-.385,2),(-.103,-.47,3)]
    def body(s,p):
        m=mir(p)
        f=union([E(p,(0,.805,.14),(.192,.236,.34)),E(p,(0,.762,-.10),(.212,.208,.34)),E(p,(0,.845,-.35),(.168,.185,.235)),E(p,(0,.75,.36),(.125,.17,.15)),C(p,(0,.985,.20),(0,.975,-.40),.042,.04)],.10)
        f=smin(f,E(p,(0,.985,.27),(.055,.072,.17)),.09);f=smin(f,E(m,(.118,.945,-.27),(.036,.034,.05)),.08);f=smax(f,-E(m,(.200,.90,-.15),(.03,.05,.085)),.06)
        f=smin(f,E(m,(.115,.82,.27),(.068,.20,.11),rx=.25),.055);f=smin(f,E(m,(.098,.775,-.375),(.085,.205,.155),rx=-.16),.055)
        n=union([C(p,(0,.90,.34),(0,1.215,.645),.150,.082,.68),C(p,(0,.83,.36),(0,1.13,.665),.125,.070,.66)],.06);f=smin(f,n,.10)
        t=np.clip((p[:,1]-1.00)/.33,0,1);b=np.abs(p[:,0])/.022                 # 一撮一撮站著的短鬃毛
        mz=.255+.355*t-.075*np.sin(np.pi*t);h=(.062*np.sin(np.pi*np.clip(t*.92+.06,0,1))**.6)+.006*np.sin(p[:,1]*150+p[:,2]*60);d=np.abs((p[:,2]-mz)*.66-(p[:,1]-1.00-.33*t)*.75)-h
        f=smin(f,np.maximum(np.maximum(d,np.abs(p[:,0])-.0145),np.maximum(.985-p[:,1],p[:,1]-1.35)),.016)
        for x,z,i in s.feet:
            sg=1 if x>0 else -1
            if i<2:L=[(x*1.13,.67,.275,.068),(x*1.08,.555,.270,.055),(x*1.02,.365,.29+(z-.30)*.55,.036),(x,.335,.292+(z-.30)*.62,.040),(x,.29,.283+(z-.30)*.7,.028),(x,.145,z-.014,.0235),(x,.108,z-.014,.031),(x,.070,z+.010,.025)]
            else:L=[(x*1.08,.67,-.32,.082),(x*1.10,.575,-.335+(z+.42)*.2,.062),(x*1.02,.420,-.478+(z+.42)*.55,.034),(x,.390,-.500+(z+.42)*.62,.037),(x,.33,-.490+(z+.42)*.8,.029),(x,.145,z-.026,.0245),(x,.108,z-.025,.032),(x,.070,z-.002,.026)]
            f=smin(f,leg(p,L,.028),.055)
            if i>1:f=smin(f,C(p,(x,.445,-.530+(z+.42)*.55),(x,.37,-.515+(z+.42)*.62),.0155,.014),.03)
            f=smin(f,hoof(p,x,z+.016,.0365,.066,False),.012)
        return f
    def head(s,p):
        m=mir(p)
        f=union([E(p,(0,1.245,.700),(.080,.082,.095)),C(p,(0,1.222,.755),(0,1.055,.945),.070,.046,.98),C(p,(0,1.150,.735),(0,1.000,.915),.064,.034,.92),E(m,(.036,1.165,.742),(.036,.070,.072)),E(p,(0,1.030,.965),(.055,.045,.050))],.04)
        f=smin(f,E(m,(.027,1.040,.985),(.026,.026,.028)),.02);f=smin(f,E(p,(0,.990,.938),(.036,.022,.040)),.02);f=smin(f,E(p,(0,1.318,.702),(.020,.026,.052),rx=.45),.012);f=smin(f,E(m,(.063,1.238,.775),(.021,.014,.034),ry=.2),.025)
        f=smax(f,-E(m,(.0825,1.212,.795),(.012,.0145,.023),ry=.3),.011);f=smax(f,-E(m,(.030,1.046,1.010),(.0085,.0135,.012),ry=.5),.008)
        return f
    def earshape(s,sd):
        """長耳朵：像一片捲起來的葉子，開口朝前外側，一隻稍微歪一點"""
        c=s.ear;L=.285;k=.20 if sd>0 else .36;d=unit(a3(sd*k,.96,-.12 if sd>0 else .10));n=unit(a3(sd*.42,.05,.90));n=unit(n-d*(n@d));w=unit(np.cross(n,d))
        return leaf(lambda t:a3(sd*c[0],c[1]-.018,c[2])+d*L*t+a3(-sd*.03,0,0)*t*t,lambda t:w,lambda t:n,lambda t:.0025+.016*(1-t**5)+.025*max(0,np.sin(np.pi*min(1,t**.70*.96+.04)))**.9*(1-.25*t),lambda t:.030*(1-.55*t),.0065,R=12)
    EARC=(0x857a6c,0xcdb99e,0x3a3029)
    def tails(s,p):
        f=chain(p,[(0,.940,-.555,.022),(0,.900,-.605,.019),(.003,.76,-.632,.0135),(.008,.56,-.628,.0105)],.02);a=np.arctan2(p[:,0]-.01,p[:,2]+.622);return smin(f,chain(p,[(.008,.60,-.628,.012),(.010,.50,-.624,.025),(.012,.40,-.620,.024),(.016,.285,-.612,.003)],.02)+.003*np.sin(a*6+p[:,1]*20)*(p[:,1]<.56),.02)
    def parts(s,p):return [smin(s.body(p),s.head(p),.055),s.tails(p)]
    def color(s,p,n,part,ao):
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];N=len(p);c=np.tile(hx(0x948471),(N,1));c=mix(c,hx(0x7b6c5c),sm(.80,1.0,y)*(z<.45)*.7);pale=hx(0xd9cdb6)
        c=mix(c,pale,sm(.70,.58,y)*(x<.16)*sm(-.42,-.2,z)*sm(.40,.2,z)*.9)     # 白肚子
        c=mix(c,hx(0x5a4e43),sm(.62,.30,y)*.45);c=mix(c,pale,sm(.24,.14,y)*0)
        for k in (.44,.40,.52,.30):c=mix(c,hx(0x4c4137),sm(.014,.004,np.abs(y-k))*.35*(np.abs(z)>.2)) # 腿上淡淡的橫紋
        mu=sm(.905,.955,z-.35*(y-1.02));c=mix(c,pale,mu*(z>.84));nos=np.sqrt((x/.05)**2+((y-1.028)/.030)**2+((z-1.012)/.030)**2);c=mix(c,hx(0x564a42),sm(1.3,.7,nos)*.85)
        er=np.sqrt(((x-s.eye[0])/.030)**2+((y-s.eye[1])/.026)**2+((z-s.eye[2])/.040)**2);c=mix(c,pale,sm(1.55,1.1,er)*.5);c=mix(c,hx(0x2d231d),sm(1.05,.68,er)*.9)
        c=mix(c,hx(0x3b3029),(part==0)*sm(1.35,1.0,np.sqrt((x/.024)**2+((y-1.318)/.032)**2+((z-.702)/.058)**2))*.85)
        mane=(part==0)*(x<.018)*(y>1.0)*(y<1.36)*(z<.70)*((p[:,2]-(.255+.355*np.clip((y-1)/.33,0,1)))<.02);c=mix(c,hx(0x3b3029),mane*.85)
        c=mix(c,hx(0x2e2722),sm(.082,.060,y));c=mix(c,hx(0x40352c),(part==1)*sm(.62,.52,y));return c*(.52+.48*ao)[:,None]
    def weights(s,p,part):
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];d=(z-s.neck[2])*.72+(y-s.neck[1])*.70;h=sm(.02,.36,d)*(part==0)*sm(.62,.74,y)*(z>.2);t=(part==1)*np.clip((s.tail[1]-y)/.65,0,1);e=np.zeros(len(p));j=(part==0)*sm(.80,.90,z)*sm(.010,-.008,y-(1.004+.2475*(.955-z)))*(y<1.07);return np.stack([h,t,e,j],1)
    def strokes(s):
        L=[];M=lambda P:[L.append((P,1)),L.append(([(-x,y,z) for x,y,z in P],1))]
        L.append(0x5b5046);M([(.17,.95,.16),(.19,.83,.15),(.18,.70,.18),(.15,.62,.22)]);M([(.14,.95,-.25),(.19,.83,-.23),(.18,.70,-.24),(.16,.60,-.27)])
        for i in range(3):M([(.19,.87-.02*i,.055-.07*i),(.20,.79,.04-.072*i),(.19,.71+.02*i,.05-.07*i)])
        L.append(0x2b211b)
        for i in range(26):
            t=i/25;y,z=1.00+.33*t,.255+.355*t-.075*np.sin(np.pi*t);sd=1 if i%2 else -1;L.append(([(sd*.016,y-.02,z+.02),(sd*.0155,y+.025,z-.022+.004*(i%3)),(sd*.010,y+.052+.006*(i%3),z-.050)],1))
        ex,ey,ez=s.eye;M([(ex-.003,ey-.002,ez+.028),(ex+.005,ey+.014,ez+.008),(ex+.005,ey+.013,ez-.010),(ex,ey+.002,ez-.027)]);M([(ex-.003,ey-.003,ez+.027),(ex+.003,ey-.016,ez+.002),(ex,ey-.003,ez-.025)]);M([(ex-.003,ey+.019,ez+.025),(ex+.003,ey+.028,ez+.002),(ex,ey+.020,ez-.022)])
        M([(.010,.992,.995),(.030,1.000,.980),(.046,1.015,.945),(.050,1.030,.900)]);M([(.020,1.034,1.012),(.031,1.062,1.004),(.042,1.046,.990)]);M([(.030,1.20,.80),(.045,1.13,.865),(.040,1.075,.925)]);M([(.075,1.19,.72),(.076,1.13,.70),(.062,1.09,.735)])
        for sd in (1,-1):
            for i in range(6):a=i/6*6.28;L.append(([(.01+.024*np.cos(a),.52,-.624+.024*np.sin(a)),(.012+.024*np.cos(a+.2),.42,-.620+.024*np.sin(a+.2)),(.016+.004*np.cos(a),.30,-.613+.004*np.sin(a))],1)) if sd>0 else None
        return L

    def straps(s):
        """籠頭：鼻帶、臉帶、繞過耳朵後面的頂帶、喉帶，下巴一截韁繩"""
        r,c=.0062,0x6a2e22
        return [((0,1.105,.870),(0,-.62,.78),.075,r,c,'ring'),([(.062,1.105,.862),(.076,1.160,.790),(.080,1.215,.722),(.070,1.275,.660),(.030,1.322,.625),(0,1.330,.620)],None,0,r,c,'line'),([(.079,1.205,.728),(.072,1.140,.690),(.045,1.080,.680),(0,1.060,.690)],None,0,r*.85,c,'line')]
# ───────────────────────── 豬 ─────────────────────────
class Pig:
    name='pig';vox=.0066;box=((-.27,.27),(-.01,.68),(-.62,.80));near=4200;far=800
    neck=(0,.40,.22);tail=(0,.455,-.455);ear=(.072,.505,.335);eye=(.0835,.412,.500);er=.0120
    feet=[(.098,.245,0),(-.100,.185,1),(.096,-.31,2),(-.098,-.37,3)]
    def body(s,p):
        m=mir(p)
        f=union([E(p,(0,.365,.12),(.170,.180,.24)),E(p,(0,.300,-.07),(.198,.176,.27)),E(p,(0,.385,-.265),(.160,.172,.18)),E(p,(0,.40,.225),(.150,.168,.15)),E(p,(0,.205,-.08),(.135,.082,.23))],.075)
        f=smin(f,E(m,(.10,.335,.215),(.062,.135,.085)),.05);f=smin(f,E(m,(.092,.325,-.285),(.078,.150,.125)),.05)
        f=smin(f,np.maximum(np.maximum(np.abs(p[:,0])-.010,f-.011),np.maximum(np.abs(p[:,2]-.02)-.30,.40-p[:,1])),.016) # 背上的硬鬃，順著背走
        for x,z,i in s.feet:
            if i<2:L=[(x*1.06,.27,.205,.062),(x*1.03,.205,.210+(z-.21)*.3,.047),(x,.135,.212+(z-.21)*.7,.033),(x,.075,z-.008,.0265),(x,.045,z,.026)]
            else:L=[(x*1.08,.28,-.26,.076),(x*1.06,.215,-.29+(z+.34)*.3,.054),(x,.150,-.352+(z+.34)*.7,.031),(x,.128,-.360+(z+.34)*.8,.030),(x,.075,z-.012,.0265),(x,.045,z-.002,.026)]
            f=smin(f,leg(p,L,.025),.04);f=smin(f,hoof(p,x,z+.010,.0295,.044,True),.010);f=smin(f,E(p,(x,.062,z-.030),(.012,.013,.011)),.012)
        return f
    def head(s,p):
        m=mir(p);f=union([E(p,(0,.425,.375),(.125,.130,.13)),C(p,(0,.405,.445),(0,.325,.625),.098,.054,1),E(m,(.055,.330,.425),(.062,.062,.09)),C(p,(0,.325,.45),(0,.278,.600),.062,.034,1)],.05)
        k=np.exp(-((p[:,2]-.545)/.055)**2)*(p[:,1]>.33);f=f+.0042*np.sin((p[:,2]*.80-p[:,1]*.62)*200)*k   # 鼻梁上的皺褶
        q=rot(p,a3(0,.312,.672),rx=.24);disc=smax(np.sqrt((q[:,0]/1.12)**2+q[:,1]**2)-.0465,np.abs(q[:,2])-.013,.012);f=smin(f,C(p,(0,.330,.61),(0,.314,.664),.050,.041),.02);f=smin(f,disc,.010)
        f=smax(f,-E(rot(m,a3(0,.312,.672),rx=.24),(.0165,.002,.018),(.0085,.0125,.012)),.006);f=smin(f,E(m,(.070,.437,.485),(.026,.014,.030)),.02)
        f=smax(f,-E(m,(.0885,.411,.503),(.010,.010,.017),ry=.25),.008)
        return f
    def earshape(s,sd):
        """大耳朵往前蓋下來，快蓋到眼睛"""
        c=s.ear;L=.215;d0=unit(a3(sd*.62,.10,.60));up=a3(sd*.50,.80,.10)
        A=lambda t:a3(sd*c[0],c[1],c[2])+d0*L*t+a3(sd*.012,-.175,.030)*max(0,t)**1.7
        def T(t):e=.02;return unit(A(t+e)-A(t-e))
        def N(t):q=T(t);n=-(up-q*(up@q));return unit(n)
        return leaf(A,lambda t:unit(np.cross(N(t),T(t))),N,lambda t:.004+.030*(1-t**6)+.056*max(0,np.sin(np.pi*min(1,t**.8*.90+.10)))**.8*(1-.30*t),lambda t:.018*np.sin(np.pi*min(1,t*.8+.15)),.0075,R=12)
    EARC=(0x4a3e35,0x8b705e,0x3a302a)
    def straps(s):return []
    def tails(s,p):
        P=[(0,.445,-.440,.016),(0,.452,-.475,.013)]+[(.026*np.sin(a),.445-.0075*a+.006,-.492-.006*a-.022*np.cos(a)*.6,.0105-.0006*a) for a in np.linspace(.2,8.2,14)];return chain(p,P,.006)
    def parts(s,p):return [smin(s.body(p),s.head(p),.07),s.tails(p)]
    def color(s,p,n,part,ao):
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];c=np.tile(hx(0x55493f),(len(p),1));c=mix(c,hx(0x3f352e),sm(.40,.54,y)*.8);c=mix(c,hx(0x8a7464),sm(.27,.16,y)*(x<.13)*(np.abs(z)<.32)*.75)
        q=rot(p,a3(0,.312,.672),rx=.24);sn=sm(-.012,.004,q[:,2])*(np.abs(q[:,1])<.055)*(z>.6);c=mix(c,hx(0xb58976),sn);nos=np.sqrt(((np.abs(q[:,0])-.0165)/.010)**2+((q[:,1]-.002)/.0145)**2);c=mix(c,hx(0x3a2620),sn*sm(1.25,.8,nos))
        c=mix(c,hx(0x73604f),np.exp(-((z-.545)/.05)**2)*(y>.33)*(.5+.5*np.sin((z*.80-y*.62)*200))*.55)
        er=np.sqrt(((x-s.eye[0])/.017)**2+((y-s.eye[1])/.014)**2+((z-s.eye[2])/.022)**2);c=mix(c,hx(0x7d6757),sm(1.9,1.3,er)*.7);c=mix(c,hx(0x221a16),sm(1.1,.75,er))
        c=mix(c,hx(0x2b231f),sm(.050,.036,y));return c*(.52+.48*ao)[:,None]
    def weights(s,p,part):
        x,y,z=np.abs(p[:,0]),p[:,1],p[:,2];h=sm(.20,.42,z+(y-.36)*.25)*(part==0)*sm(.10,.24,y);t=(part==1)*np.clip((-.455-z)/.075,0,1)
        e=np.zeros(len(p))
        j=(part==0)*sm(.48,.56,z)*sm(.008,-.006,y-(.292+.10*(.62-z)+.02*np.sin((z-.5)*20)))*(y<.33)*(z<.655);return np.stack([h,t,e,j],1)
    def strokes(s):
        L=[];M=lambda P:[L.append((P,1)),L.append(([(-x,y,z) for x,y,z in P],1))]
        L.append(0x241c18)
        for i in range(40):
            t=i/39;z=-.27+.58*t;y=.545;sd=1 if i%2 else -1;L.append(([(sd*.006,y,z+.012),(sd*.007,y,z-.004),(sd*.006,y,z-.022)],.022+.005*(i%3)))
        rn=np.random.default_rng(5)
        for i in range(46):
            z=rn.uniform(-.38,.30);y=rn.uniform(.24,.50);L.append(([(.3*(1 if i%2 else -1),y,z),(.3*(1 if i%2 else -1),y-.012,z-.028)],1)) # 稀稀的毛
        L.append(0x17110e);ex,ey,ez=s.eye;M([(ex-.002,ey-.001,ez+.018),(ex+.003,ey+.009,ez+.004),(ex,ey+.002,ez-.018)]);M([(ex-.002,ey-.002,ez+.017),(ex+.002,ey-.009,ez),(ex,ey-.001,ez-.016)]);M([(ex-.003,ey+.015,ez+.018),(ex+.003,ey+.020,ez),(ex,ey+.014,ez-.018)])
        L.append(0x1c1512);M([(.012,.288,.655),(.040,.292,.62),(.058,.302,.57),(.066,.300,.51)]);
        for k in range(4):M([(.012,.445-.012*k,.505+.022*k),(.040,.430-.012*k,.510+.022*k),(.062,.405-.012*k,.518+.020*k)])
        return L

def build(S,out):
    import bpy
    (x0,x1),(y0,y1),(z0,z1)=S.box;h=S.vox;X,Y,Z=[np.arange(a-2*h,b+2*h,h,dtype=np.float32) for a,b in S.box];shape=(len(X),len(Y),len(Z))
    P=np.stack(np.meshgrid(X,Y,Z,indexing='ij'),-1).reshape(-1,3).astype(np.float32);D=None
    for i in range(0,len(P),400000):
        r=S.parts(P[i:i+400000])
        if D is None:D=[np.empty(len(P),np.float32) for _ in r]
        for d,q in zip(D,r):d[i:i+400000]=q
    meshes=[]
    for k,d in enumerate(D):
        v,f,_,_=marching_cubes(d.reshape(shape),0,spacing=(h,)*3);v=v+a3(X[0],Y[0],Z[0]);meshes.append((k,v.astype(np.float64),f[:,::-1].copy()))
    fields=lambda p,k:np.concatenate([S.parts(p[i:i+300000].astype(np.float32))[k] for i in range(0,len(p),300000)])
    def grad(p,k,e=.0025):
        g=np.stack([fields(p+a3(*(e if j==i else 0 for j in range(3))),k)-fields(p-a3(*(e if j==i else 0 for j in range(3))),k) for i in range(3)],1);return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
    def shrink(v,f,k,want):
        """減面：頭、耳朵、腳、蹄留得細，肚子和背省一點"""
        for o in list(bpy.data.objects):bpy.data.objects.remove(o)
        m=bpy.data.meshes.new('m');m.from_pydata(v.tolist(),[],f.tolist());o=bpy.data.objects.new('m',m);bpy.context.scene.collection.objects.link(o);bpy.context.view_layer.objects.active=o
        w=S.weights(v.astype(np.float32),np.full(len(v),k));W=np.clip(.20+.70*w[:,0]+.4*(v[:,1]<.12*S.box[1][1]/1.6),0,1)
        ex=a3(*S.eye);W=np.clip(W+np.exp(-((np.abs(v[:,0])-ex[0])**2+(v[:,1]-ex[1])**2+(v[:,2]-ex[2])**2)/(2*(S.er*2.2)**2)),0,1);g=o.vertex_groups.new(name='w')
        for q in range(0,33):
            ids=np.where(np.round(W*32)==q)[0]
            if len(ids):g.add(ids.tolist(),float(1-q/32)*.97+.03,'REPLACE')
        d=o.modifiers.new('d','DECIMATE');d.ratio=min(1,want/len(f));d.vertex_group='w';d.vertex_group_factor=1.6;d.use_collapse_triangulate=True
        e=o.evaluated_get(bpy.context.evaluated_depsgraph_get());me=e.to_mesh();me.calc_loop_triangles();V=np.array([q.co[:] for q in me.vertices]);F=np.array([t.vertices[:] for t in me.loop_triangles],np.int64);e.to_mesh_clear();return V,F
    levels=[];EL=[]
    for want in (S.near,S.far):
        tot=sum(len(f) for _,_,f in meshes);VV,NN,CC,WW,FF,base=[],[],[],[],[],0
        for k,v,f in meshes:
            share=max(.05 if want==S.near else .07,len(f)/tot) if k else 1-sum(max(.05 if want==S.near else .07,len(g)/tot) for j,_,g in meshes if j)
            V,F=shrink(v,f,k,want*share)
            for _ in range(2):V=V-grad(V,k)*np.clip(fields(V,k),-.01,.01)[:,None]        # 減面以後再貼回真正的皮上
            n=grad(V,k);p32=V.astype(np.float32);ao=np.ones(len(V))
            for d,w in ((.03,.30),(.08,.35),(.17,.35)):
                dd=np.min(np.stack([np.concatenate([S.parts((V+n*d)[i:i+200000].astype(np.float32))[j] for i in range(0,len(V),200000)]) for j in range(len(meshes))]),0);ao-=w*np.clip(1-dd/d,0,1)
            ao=np.clip(ao,0,1)*(.80+.20*np.clip(V[:,1]/(.35*S.box[1][1]),0,1));part=np.full(len(V),k)
            c=np.clip(S.color(p32,n,part,ao),0,1);w=np.clip(S.weights(p32,part),0,1);VV.append(V);NN.append(n);CC.append(c);WW.append(w);FF.append(F+base);base+=len(V)
        def add(V,F,Co,W):
            nonlocal base
            e=facen(V,F);VV.append(V);NN.append(e);CC.append(Co);WW.append(W);FF.append(F+base);base+=len(V)
        near=want==S.near;hw=lambda q:np.clip(S.weights(q.astype(np.float32),np.zeros(len(q))),0,1)
        for sd in (1,-1):                                                          # 耳朵
            V,F,inn,t=S.earshape(sd);
            if not near:q=[j*12+i for j in (0,len(V)//24-1,len(V)//12-3,len(V)//12-1) for i in (0,3,6,9)];V,inn,t=V[q],inn[q],t[q];F=grid(None,4,4)
            o,i,tip=map(hx,S.EARC);c=np.where(inn[:,None],i,o);c=mix(c,tip,sm(.72,.98,t)*.8);c=c*(.72+.28*sm(0,.35,t))[:,None];w=np.tile(hw(a3(0,S.ear[1]-.06,S.ear[2])[None]),(len(V),1));w[:,2]=t**1.3;w[:,3]=0;add(V,F,c,w);EL.append((sd,w[0]))
        if hasattr(S,'hornshape') and not S.calf:
            for sd in (1,-1):
                V,F,t=S.hornshape(sd,16 if near else 6,9 if near else 5);t=np.repeat(t,len(V)//len(t));c=mix(np.tile(hx(0xb39d78),(len(V),1)),hx(0x3b2e25),sm(.45,.95,t));c=c*(.80+.20*np.sin(t*75)*(t<.55))[:,None];w=np.tile(hw(a3(0,S.ear[1],S.ear[2])[None]),(len(V),1));w[:,2:]=0;add(V,F,c,w)
        for P,ax,R,r,cl,kind in S.straps():                                         # 籠頭、鼻繩
            if kind=='ring':
                c0,ax=a3(*P),unit(a3(*ax));e1=a3(1,0,0);e2=np.cross(ax,e1);m=26 if near else 9;q=np.arange(m)/m*2*np.pi;Q=[c0+R*(np.cos(q)[:,None]*e1+np.sin(q)[:,None]*e2)]
            else:q=curve(P,16 if near else 6);Q=[q,q*a3(-1,1,1)]
            for q in Q:
                up=None
                if kind!='free':
                    for _ in range(7):q=q-grad(q,0)*np.clip(fields(q,0),-.04,.04)[:,None]
                    up=grad(q,0);q=q+up*r*.55
                V,F=rope(q,r*(1 if near else 1.25),5 if near else 3,kind=='ring',1 if cl==0xb08d57 else .55,up);w=np.repeat(hw(q),len(V)//len(q),0);w[:,2:]=0;c=np.tile(hx(cl),(len(V),1))*(.8+.2*np.repeat(np.arange(len(q))%2,len(V)//len(q)))[:,None];add(V,F,c,w)
        if 1:                                                       # 眼珠：深色圓球加一點亮光
            for sd in (1,-1):
                for (dx,dy,dz,r,cl,nu,nv) in ((-.006 if S.er>.015 else -.003,0,0,1,0x1b1310,9 if want==S.near else 5,6 if want==S.near else 3),(.010*S.er/.02,.0075*S.er/.02,.007*S.er/.02,.26,0xf3e6cd,5,3)):
                    if want!=S.near and r<1:continue
                    R=S.er*r;c0=a3((S.eye[0]+dx)*sd,S.eye[1]+dy,S.eye[2]+dz);u,v=np.meshgrid(np.arange(nu),np.arange(nv+1),indexing='xy');u=u.ravel()/nu*2*np.pi;v=v.ravel()/nv*np.pi;n=np.stack([np.cos(u)*np.sin(v),np.cos(v),np.sin(u)*np.sin(v)],1)
                    F=[];
                    for j in range(nv):
                        for i in range(nu):a,b=j*nu+i,j*nu+(i+1)%nu;F+=[(a,a+nu,b),(b,a+nu,b+nu)]
                    F=np.array([t for t in F]);V=c0+n*R;p32=np.tile(a3(S.eye[0]*sd,S.eye[1],S.eye[2]),(len(V),1));w=S.weights(p32.astype(np.float32),np.zeros(len(V)));VV.append(V);NN.append(n);CC.append(np.tile(hx(cl),(len(V),1)));WW.append(w);FF.append(F+base);base+=len(V)
        V,N,Co,W,F=[np.concatenate(q) for q in (VV,NN,CC,WW,FF)];e=V[F];keep=np.linalg.norm(np.cross(e[:,1]-e[:,0],e[:,2]-e[:,0]),axis=1)>1e-9;levels.append((V,N,Co,W,F[keep]));print(S.name,'面',int(keep.sum()),'點',len(V),flush=True)
    # 墨線：先畫個大概，再吸到皮上，浮起來 2 公釐
    LP=[];ck=hx(0x2b1e16)
    for P in S.strokes():
        if isinstance(P,int):ck=hx(P);continue
        P,up=P;up=0 if up==1 else up
        P=np.array(P,float);t=np.linspace(0,len(P)-1,max(6,int(np.linalg.norm(np.diff(P,axis=0),axis=1).sum()/.025)));i=np.minimum(t.astype(int),len(P)-2);fr=(t-i)[:,None];Q0=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);a,b,c,d=Q0[i],Q0[i+1],Q0[i+2],Q0[i+3];Q=.5*(2*b+(c-a)*fr+(2*a-5*b+4*c-d)*fr**2+(3*b-a-3*c+d)*fr**3)
        al=np.stack([fields(Q,k) for k in range(len(meshes))]);k=int(np.argmin(np.abs(al).mean(1)))
        for _ in range(6):Q=Q-grad(Q,k)*np.clip(fields(Q,k),-.03,.03)[:,None]
        ok=np.abs(fields(Q,k))<.004;Q=Q+grad(Q,k)*(.0016+up*np.linspace(0,1,len(Q))[:,None]**.8);W=np.clip(S.weights(Q.astype(np.float32),np.full(len(Q),k)),0,1)
        for i in range(len(Q)-1):
            if ok[i]&ok[i+1]&(np.linalg.norm(Q[i]-Q[i+1])<.08):LP.append((Q[i],W[i],ck));LP.append((Q[i+1],W[i+1],ck))
    for sd,w in EL[:2]:                                                             # 耳朵邊緣描一圈
        V,F,inn,t=S.earshape(sd);V=V.reshape(-1,12,3)
        for i in (0,6):
            q=V[:,i];q=q+unit(q-V.mean(1))*.0012
            for j in range(1,len(q)-1):
                for e in (j,j+1):v=w.copy();v[2]=(e/(len(q)-1))**1.3;LP.append((q[e],v,hx(S.EARC[2])))
    lp=np.array([q[0] for q in LP]);lw=np.array([q[1] for q in LP]);lc=np.array([q[2] for q in LP]);print(S.name,'墨線',len(lp)//2)
    return dict(levels=levels,lines=(lp,lw,lc),S=S)
def pack(L,out):
    SC=1/16384;blob=bytearray();head={}
    def put(b):
        while len(blob)%4:blob.append(0)
        o=len(blob);blob.extend(b);return o
    def verts(V,N,Co,W):
        a=np.zeros(len(V),np.dtype([('p','<i2',4),('n','i1',4),('c','u1',4),('w','u1',4)]));a['p'][:,:3]=np.round(V/SC);a['n'][:,:3]=np.round(np.clip(N,-1,1)*127);a['c'][:,:3]=np.round(np.clip(Co,0,1)*255);a['w']=np.round(np.clip(W,0,1)*255);return a.tobytes()
    for r in L:
        S=r['S'];d=dict(neck=S.neck,tail=S.tail,ear=S.ear,lod=[])
        for V,N,Co,W,F in r['levels']:d['lod'].append(dict(v=put(verts(V,N,Co,W)),nv=len(V),i=put(F.astype('<u2').tobytes()),ni=int(F.size)))
        p,w,co=r['lines'];d['line']=dict(v=put(verts(p,np.zeros_like(p),co,w)),nv=len(p));head[S.name]=d
    j=json.dumps(dict(scale=SC,kinds=head),separators=(',',':')).encode();j+=b' '*(-len(j)%4);open(out,'wb').write(struct.pack('<I',len(j))+j+bytes(blob));print(out,round((len(j)+len(blob))/1024),'KB')
if __name__=='__main__':
    K=dict(ox=Ox,calf=Calf,ass=Ass,pig=Pig);names=sys.argv[2:] or list(K);import pickle,os
    for n in names:pickle.dump({k:v for k,v in build(K[n](),None).items() if k!='S'},open(f'/tmp/_beast_{n}.pkl','wb'))
    L=[]
    for n in K:
        if os.path.exists(f'/tmp/_beast_{n}.pkl'):q=pickle.load(open(f'/tmp/_beast_{n}.pkl','rb'));q['S']=K[n]();L.append(q)
    pack(L,sys.argv[1]+'/beasts.bin')
