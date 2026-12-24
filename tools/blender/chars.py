import sys
exec(open('/tmp/bl/lib_head.py').read().split("mat('skin'")[0].replace("mats={}","mats={}\nsc=None"))
src=open('/tmp/bl/lib_head.py').read(); exec("def obj("+src.split("def obj(",1)[1])
sys.path.insert(0,'/tmp/bl'); import bmesh
def reset():
    global sc,mats
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; mats.clear(); globals()['sc']=sc
def flower(c,r,col,core,n=5,ax=(0,-1,.2),cup=.35,layers=1):
    A=Vector(ax).normalized(); R=A.to_track_quat('Z','Y').to_matrix(); c=Vector(c); o=[]
    for l in range(layers):
        for i in range(n):
            a=2*pi*(i+.5*l)/n; q=r*(1-.25*l)
            def f(u,v,a=a,q=q,l=l):
                w=q*.42*sin(pi*min(1,v*.92+.05))**.7*(2*u-1); d=q*v; z=q*(cup+.25*l)*v*v+.06*q*(2*u-1)**2
                return c+R@Vector((cos(a)*d-sin(a)*w,sin(a)*d+cos(a)*w,z))
            p=grid('pet',f,8,10,col); m=p.modifiers.new('s','SOLIDIFY'); m.thickness=r*.05; o.append(p)
    o.append(ell('core',c+A*r*.12,(r*.2,r*.2,r*.2),core,seg=16)); return o
def build(S):
    reset(); g_=S.get
    skin=g_('skin','#f6d3b6'); sk2=g_('skin2','#f0c8a8')
    for n,c in dict(skin=skin,skin2=sk2,hair=g_('hair','#2b211f'),robe=S['robe'],inner=g_('inner','#f3ead6'),trim=g_('trim','#f1e4c4'),sash=g_('sash','#c8553f'),eye='#2a1a16',white='#ffffff',mouth='#a8483f',brow=g_('browc',g_('hair','#3a2b26')),lash='#3a2b26',shoe=g_('shoe','#33363a'),pants='#e9dfc9',dark=g_('dark','#45786f'),beard=g_('beardc','#f4f0e6'),hat=g_('hatc','#c9a565'),hat2=g_('hat2','#a07c42'),prop=g_('propc','#a9cdbd'),prop2=g_('prop2','#a5651c'),wood='#8a5a36',acc=g_('accc','#ff9fb5'),acc2='#f2c84b',leaf='#5b8f4e',black='#26262a',tie=g_('tie',g_('sash','#c8553f'))).items(): mat(n,c,vc=(n=='skin'))
    N={'body':[],'arms':[],'head':[],'eyes':[],'mouth':[]}; done=set()
    def tag(k):
        for o in sc.objects:
            if o.type=='MESH' and o.name not in done: N[k].append(o); done.add(o.name)
    g=lambda x,s: exp(-(x/s)**2); HC=Vector((0,0,7.55)); HR=2.35; old=g_('old')
    def headp(u,v):
        a=2*pi*u;b=pi*(v*.998+.001);x,y,z=sin(b)*cos(a),sin(b)*sin(a),-cos(b); w=1.03+.075*g(z+.30,.42)-.05*max(0,z)**2; X=x*w;Y=y*(.93+.03*g(z+.3,.5));Z=z*(.95 if z>0 else .88)
        if y<0: Y+=.035*g(z-.12,.2)*g(x,.7);Y-=(.075 if old else .045)*g(x,.12 if old else .10)*g(z+.17,.10 if old else .085);Y-=.03*(g(x-.5,.22)+g(x+.5,.22))*g(z+.3,.22);Y-=.02*g(x,.2)*g(z+.72,.16)
        return HC+Vector((X,Y,Z))*HR
    head=grid('head',headp,72,54,'skin',True,True); B=bvh(head)
    def face(x,z,off=0):
        h=B.ray_cast(Vector((x,-9,z)),Vector((0,1,0)))
        if h[0] is None: h=(HC+Vector((x,-.5,z-7.55)),Vector((0,-1,0)))
        return h[0]+h[1]*off,h[1]
    ca=head.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); base=lin(skin); bl=lin(g_('blush','#ee9482')); bk=g_('cheek',.7)
    for i,v in enumerate(head.data.vertices):
        p=v.co-HC;k=0
        if p.y<0: k=bk*max(g(hypot(p.x-1.38,(p.z+.80)*1.25),.52),g(hypot(p.x+1.38,(p.z+.80)*1.25),.52)); k=max(k,.35*g(hypot(p.x,p.z+.40),.2))
        ca.data[i].color=[base[j]*(1-k)+bl[j]*k for j in range(3)]+[1]
    def patch(n,x,z,rx,rz,m,off,dome,seg=24,shape=None):
        def f(u,v):
            a=2*pi*u;r=max(v,.001);ex,ez=r*rx*cos(a),r*rz*sin(a)
            if shape: ex,ez=shape(ex,ez,rx,rz)
            p,nn=face(x+ex,z+ez); return p+nn*(off+dome*(1-r*r) if r<.999 else off-.03)
        return grid(n,f,seg,6,m,True)
    for s in(-1,1):
        e=[ell('ear',(s*2.42,.12,7.25),(.24,.40,.52),'skin2',(0,s*.12,0),20),ell('ear2',(s*2.36,.06,6.92),(.2,.28,.25+(.12 if old else 0)),'skin2',(0,0,0),16)]; remesh(join(e,'ear'),.07,6)
        P=[face(s*.88+s*dx,8.12+g_('browz',0)+dz,.04)[0] for dx,dz in g_('browp',[(-.30,-.02),(-.05,.09),(.30,.02)])]; bw=g_('brow',1); tube('brow',P,lambda t:(.03+.045*sin(pi*(.1+.8*t)))*bw,'brow',16,8,.6)
    # hair --------------------------------------------------
    st=S['style']; hs=[]
    def on(x,z,off): p,n=face(x,z); return p+n*off
    if st!='bald':
        back=g_('back',.70)
        def shell(u,v):
            a=2*pi*u;f=(1+cos(a+pi/2))/2; lim=pi*(back-(back-.27)*f**1.35); b=.001+v*lim;x,y,z=sin(b)*cos(a),sin(b)*sin(a),cos(b);k=1.075+.012*sin(a*17+3*b)*min(1,b*2)-.03*g(x,.035)*(z>.1)
            return HC+Vector((x*1.045*k,(y*.95+.03)*k,z*.965*k))*HR
        h=grid('hair',shell,120,54,'hair',True); m=h.modifiers.new('so','SOLIDIFY'); m.thickness=.22; bpy.context.view_layer.objects.active=h; bpy.ops.object.modifier_apply(modifier='so'); hs.append(h)
        if st in('buns','fairy'): fr=[(-.25,-.15,8.40,.40),(.22,.42,8.36,.44),(-.75,-.80,8.30,.46),(.85,1.05,8.28,.46),(-1.25,-1.42,8.0,.44),(1.4,1.62,7.95,.40),(-1.7,-1.92,7.75,.36),(.02,.10,8.46,.34)]
        elif st=='part': fr=[(-.2,-1.2,8.55,.46),(.2,1.2,8.55,.46),(-.7,-1.65,8.2,.46),(.7,1.65,8.2,.46),(-1.2,-1.95,7.8,.42),(1.2,1.95,7.8,.42)]
        else: fr=[]
        for x0,x1,z1,r in fr:
            top=HC+Vector((x0*.55,-1.35,2.02)); P=[top,on(x0*.85,9.05,.26),on((x0+x1)/2,(9.05+z1)/2-.02,.27),on(x1,z1-.06,.17)]; hs.append(tube('b',P,lambda t,r=r:r*(.75+.35*sin(pi*min(1,t*1.1)))*(1-t**4)**.8+.02,'hair',24,14,.42,up=lambda c:(c-HC)))
        if st in('buns','fairy','part'):
            for s in(-1,1): hs.append(tube('lock',[(s*2.0,-.75,8.6),(s*2.36,-.85,7.8),(s*2.34,-.95,6.9),(s*2.12,-1.10,6.1 if st!='fairy' else 5.4)],lambda t:.27*(1-t**2.4)+.02,'hair',24,12,.55,up=lambda c:(c-HC)))
        if st=='fairy':
            for i in range(7): a=(i-3)*.27; hs.append(tube('bk',[(sin(a)*2.1,1.35*cos(a)+.45,8.2),(sin(a)*2.35,1.75*cos(a)+.45,6.3),(sin(a)*2.0,1.65*cos(a)+.35,4.4),(sin(a)*1.55,1.75*cos(a)+.2,2.6+.25*abs(i-3))],lambda t:.62*(1-t**3)+.03,'hair',24,12,.5,up=lambda c:Vector((c.x,c.y,0))))
        remesh(join(hs,'hair'),.055,6,.5)
        def bun(c,r,ax,tie=True,ribbons=True):
            c=Vector(c); ax=Vector(ax).normalized(); R=ax.to_track_quat('Z','Y').to_matrix(); s=1 if c.x>0 else -1
            grid('bun',lambda u,v:c+R@Vector((sin(pi*(v*.998+.001))*cos(2*pi*u)*r*(1+.028*sin(4*pi*s*u+6*pi*v)),sin(pi*(v*.998+.001))*sin(2*pi*u)*r*(1+.028*sin(4*pi*s*u+6*pi*v)),-cos(pi*(v*.998+.001))*r*.86)),40,26,'hair',True,True)
            if tie:
                q=c-ax*r*.58; grid('tie',lambda u,v:q+R@Vector((cos(2*pi*u)*r*(.93+.17*cos(2*pi*v)),sin(2*pi*u)*r*(.93+.17*cos(2*pi*v)),r*.15*sin(2*pi*v))),36,8,'tie',True)
                if ribbons and abs(c.x)>.1:
                    f=q+Vector((s*.10,-r*1.08,-.02)); ell('knot',f,(.17,.13,.16),'tie',seg=14)
                    for dx,dz in[(.62,-.25),(.45,-.75)]: tube('rib',[f,f+Vector((s*dx*.5,-.12,dz*.25)),f+Vector((s*dx*.95,-.05,dz)),f+Vector((s*(dx+.12),.04,dz*1.35-.1))],lambda t:.07+.11*t,'tie',12,8,.22,up=(0,-1,.2))
        if st=='buns': k=g_('bun',.86); [bun((s*1.62,.25,10.05),k,(s*.55,.05,.83)) for s in(-1,1)]
        if st in('top','part'): bun((0,.35,10.35),.72,(0,.12,1))
        if st=='low': bun((0,2.35,8.7),.95,(0,.9,.35))
        if st=='fairy': bun((.0,.55,10.25),.82,(0,.2,1)); bun((-.85,.65,9.95),.5,(-.4,.2,1),False); bun((.85,.65,9.95),.5,(.4,.2,1),False)
    acc=g_('acc')
    if acc=='plum':
        for p,r in[((1.75,-1.2,9.25),.62),((2.2,-.6,8.65),.46),((1.2,-1.35,9.65),.38)]: flower(p,r,'acc','acc2',5,(p[0]*.5,-1,.5),.3)
    if acc=='orchid':
        for p,r in[((1.7,-1.25,9.2),.72),((2.15,-.7,8.6),.5)]: flower(p,r,'acc','acc2',5,(p[0]*.5,-1,.4),.12); flower(p,r*.5,'white','acc2',3,(p[0]*.5,-1,.4),.5)
    if acc=='daisy':
        for i in range(9): a=(i-4)*.33; flower((sin(a)*2.32,-cos(a)*1.75-.1,9.05+.28*cos(a)),.42,'acc','acc2',9,(sin(a),-cos(a),.45),.12)
    if acc=='bamboo':
        for i,(a,L) in enumerate([(-.9,1.25),(-.35,1.5),(.25,1.35),(.8,1.05)]):
            c=Vector((.1,.3,10.75)); d=Vector((sin(a),-.25,cos(a))); tube('leaf',[c,c+d*L*.5+Vector((0,-.05,.1)),c+d*L],lambda t:.24*sin(pi*(.06+.94*t))**.8+.01,'leaf',16,8,.14,up=(0,-1,.2))
        tube('stem',[(0,.35,10.3),(0,.35,10.9)],lambda t:.13,'leaf',4,10)
    hat=g_('hat')
    if hat=='straw':
        grid('hat',lambda u,v:Vector((cos(2*pi*u)*(.05+3.75*v),sin(2*pi*u)*(.05+3.55*v),11.35-2.75*v**.86+.035*sin(v*46)+(.0 if v<.97 else -.05))),64,40,'hat',True); grid('hatin',lambda u,v:Vector((cos(2*pi*u)*(.05+3.72*v),sin(2*pi*u)*(.05+3.52*v),11.18-2.68*v**.86)),40,10,'hat2',True)
        grid('brim',lambda u,v:Vector((cos(2*pi*u)*(3.78+.07*cos(2*pi*v)),sin(2*pi*u)*(3.58+.07*cos(2*pi*v)),8.60+.07*sin(2*pi*v))),64,8,'hat2',True)
        for s in(-1,1): tube('cord',[(s*2.55,-.2,8.95),(s*2.45,-.75,7.0),(s*1.3,-1.6,5.75),(0,-1.75,5.6)],lambda t:.045,'sash',18,6)
    if hat=='scholar':
        grid('cap',lambda u,v:Vector((cos(2*pi*u)*(2.42-.42*v+.05*sin(v*pi)),sin(2*pi*u)*(2.28-.40*v)+.12,8.75+2.05*v-.25*cos(2*pi*u+pi/2)*(1-v))),48,14,'black',True,False); grid('captop',lambda u,v:Vector((cos(2*pi*u)*2.0*v,sin(2*pi*u)*1.88*v+.12,10.8+.22*(1-v*v))),40,8,'black',True)
        tube('fold',[(-1.6,-1.72,9.5),(0,-2.3,9.9),(1.6,-1.72,9.5)],lambda t:.2,'black',20,8,.5,up=(0,-1,.2))
        for s in(-1,1): tube('wing',[(s*1.2,1.9,9.3),(s*1.9,2.4,8.6),(s*2.1,2.6,7.4)],lambda t:.30,'black',16,8,.15,up=(0,1,0))
    if g_('beard'):
        bs_=[]; L=g_('beard'); mk=lambda P,r:bs_.append(tube('bd',P,lambda t:r*(1-t**2.2)+.02,'beard',22,10,.55,up=(0,-1,.1)))
        if L!='mustache':
            for i in range(7): x=(i-3)*.30; mk([on(x*1.3,6.35-.05*abs(i-3) if abs(i-3)<3 else 6.5,.06),Vector((x*1.15,-2.15,5.55)),Vector((x*.8,-2.25,5.55-.35*L)),Vector((x*.35,-2.05,5.5-L+.12*abs(i-3)))],.27)
        for s in(-1,1): mk([on(s*.08,6.86,.09),on(s*.42,6.80,.16),on(s*.82,6.55,.18),on(s*1.02,6.18,.15)],.155)
        remesh(join(bs_,'beard'),.05,4,.45)
    tag('head')
    em=g_('eyes','open')
    for s in(-1,1):
        ex,ez=s*.88,7.42
        if em=='open':
            patch('eye',ex,ez,.30,.43,'eye',.02,.07); patch('hl',ex-.10,ez+.17,.105,.13,'white',.085,.02,14); patch('hl2',ex+.11,ez-.19,.05,.06,'white',.08,.015,10)
            tube('lash',[face(ex+s*dx,ez+dz,.05)[0] for dx,dz in[(-.30,.27),(-.13,.43),(.08,.46),(.28,.34),(.40,.24)]],lambda t:.028+(.062 if g_('lady') else .045)*sin(pi*min(1,t*.85+.12)),'lash',16,8,.8)
            if g_('lady'): tube('lash2',[face(ex+s*dx,ez+dz,.05)[0] for dx,dz in[(.30,.32),(.44,.36),(.54,.46)]],lambda t:.045*(1-t)+.01,'lash',8,6)
        elif em=='smile': tube('lash',[face(ex+dx,ez+dz,.05)[0] for dx,dz in[(-.40,-.12),(-.22,.12),(0,.20),(.22,.12),(.40,-.12)]],lambda t:.035+.04*sin(pi*t),'lash',18,8,.8)
        else: tube('lash',[face(ex+dx,ez+dz,.05)[0] for dx,dz in[(-.40,.06),(-.2,-.08),(0,-.12),(.2,-.08),(.40,.06)]],lambda t:.035+.035*sin(pi*t),'lash',18,8,.8)
        if em=='sleepy': pass
    tag('eyes')
    if g_('mouthm','open')=='open':
        patch('mouth',0,6.60,.27,.27,'mouth',.012,.004,20,lambda ex,ez,rx,rz:(ex,(ez*.28 if ez>0 else ez)+.10*(ex/rx)**2)); tube('lip',[face(dx,6.60+dz,.02)[0] for dx,dz in[(-.33,.14),(-.2,.075),(0,.045),(.2,.075),(.33,.14)]],lambda t:.018+.014*sin(pi*t),'lash',16,8)
    else: tube('lip',[face(dx,6.60+dz,.03)[0] for dx,dz in[(-.30,.10),(-.17,.0),(0,-.035),(.17,.0),(.30,.10)]],lambda t:.022+.022*sin(pi*t),'mouth' if g_('lady') else 'lash',16,8)
    tag('mouth')
    # body --------------------------------------------------
    fat=g_('fat',1); prof=[(0.62,2.42*fat),(1.1,2.30*fat),(2.0,1.98*fat),(3.0,1.66*fat),(3.55,1.50*fat),(4.2,1.52*(.5+.5*fat)),(4.8,1.42),(5.25,1.12),(5.6,.72)]
    def rad(z):
        for (a,b),(c,d) in zip(prof,prof[1:]):
            if z<=c: t=(z-a)/(c-a); t=t*t*(3-2*t)*.5+t*.5; return b+(d-b)*t
        return prof[-1][1]
    def bodyp(u,z,off=0):
        a=2*pi*u;w=max(0,(3.4-z)/2.8)**1.3;f=.055*sin(a*7+.6)+.04*sin(a*11+2)+.03*sin(a*4+1);r=rad(z)*(1+w*f)+off;return Vector((r*cos(a),r*sin(a)*.86,z+.10*w*sin(a*7+.6)*(z<1)))
    body=grid('robe',lambda u,v:bodyp(u,.62+v*4.98),110,44,'robe',True); m=body.modifiers.new('so','SOLIDIFY'); m.thickness=.10; m.offset=-1; BB=bvh(body)
    def bs(x,z,off=0):
        h=BB.ray_cast(Vector((x,-9,z)),Vector((0,1,0))); return h[0]+h[1]*off
    grid('hem',lambda u,v:bodyp(u,.60+.17*(1-cos(2*pi*v)),.045*sin(2*pi*v)+.03),110,8,'trim',True); grid('hem2',lambda u,v:bodyp(u,1.10+.05*(1-cos(2*pi*v)),.03*sin(2*pi*v)+.012),110,6,'dark',True)
    def ribbon(n,pts,w,m,off=.05,th=.35,V=28): return tube(n,[bs(x,z,off) for x,z in pts],lambda t:w,m,V,10,th,up=lambda c:Vector((c.x*.6,-1,.15)))
    grid('innerV',lambda u,v:bs((u-.5)*1.5*(v+.02),4.35+v*1.0,.02),14,12,'inner'); ribbon('colR',[(-.86,5.32),(-.52,4.95),(0,4.45),(.55,3.98),(.95,3.72)],.17,'inner',.04); ribbon('colL',[(.86,5.32),(.52,4.95),(0,4.45),(-.55,3.98),(-.95,3.72)],.19,'trim',.09)
    tube('neck',[(-.86,-.62,5.32),(-.95,.1,5.5),(-.55,.72,5.62),(0,.86,5.66),(.55,.72,5.62),(.95,.1,5.5),(.86,-.62,5.32)],lambda t:.2,'trim',36,10,.6,up=(0,0,1)); ribbon('open',[(-.55*fat,3.3),(-.62*fat,2.5),(-.70*fat,1.7),(-.78*fat,.95)],.10,'trim',.03,.3)
    if g_('kasaya'):
        ribbon('kas',[(1.05,5.05),(.55,4.5),(-.2,3.8),(-1.0,3.1),(-1.45,2.5)],.42,'sash',.10,.18); tube('kasb',[(1.05,-.9,5.05),(1.15,.2,5.45),(.6,1.1,4.6),(-.6,1.45,3.6),(-1.35,1.2,2.8)],lambda t:.42,'sash',26,10,.18,up=lambda c:Vector((c.x,c.y,.3)))
    grid('sash',lambda u,v:bodyp(u,3.52+.24*sin(2*pi*v),.06+.07*cos(2*pi*v)),90,10,'sash',True)
    k=bs(.55,3.5,.2); ell('sk',k,(.2,.14,.2),'sash',seg=14)
    for dx,dz in[(.10,-1.15),(.42,-.95)]: tube('st',[k,bs(.55+dx*.5,3.5+dz*.45,.16),bs(.55+dx,3.5+dz,.13)],lambda t:.09+.10*t,'sash',12,8,.25,up=(0,-1,.1))
    if g_('gourd'):
        for z,r in[(2.75,.36),(3.2,.25)]: ell('gd',bs(-.95,z,.3)+Vector((0,-.05,0)),(r,r*.9,r),'hat',seg=20)
    if g_('beads'):
        for i in range(26):
            a=2*pi*i/26; x=.98*sin(a); z=4.55+.95*cos(a); y=(bs(x*.9,min(z,5.2),.14).y if z<5.2 else -.55); ell('bd',(x,y,z),(.13,.13,.13),'wood',seg=10)
    for s in(-1,1):
        if g_('fly'):
            A=(s*.62,0,1.5); K=(s*.66,-.55,.55) if s>0 else (s*.66,.75,1.0); Fz=(s*.66,-.62,-.55) if s>0 else (s*.66,1.95,.75); tube('leg',[A,K,Fz],lambda t:.44-.12*t,'pants',10,14); q=Vector(Fz); dd=Vector((0,-.30,-1)) if s>0 else Vector((0,.75,-.65)); tube('shoe',[q,q+dd*.42,q+dd*.95],lambda t:.36*(1-.55*t),'shoe',12,14,.75,up=(0,-1,0)); continue
        tube('leg',[(s*.72,0,1.4),(s*.74,0,.45)],lambda t:.46,'pants',4,16)
        grid('shoe',lambda u,v,s=s:Vector((s*.76+.50*sin(pi*(v*.99+.005))*cos(2*pi*u),-.32+.82*sin(pi*(v*.99+.005))*sin(2*pi*u),.12+max(-.02,.44*-cos(pi*(v*.99+.005))*(1+.12*sin(2*pi*u))))),24,14,'shoe',True,True); grid('sole',lambda u,v,s=s:Vector((s*.76+(.52+.03*cos(2*pi*v))*cos(2*pi*u),-.32+(.84+.03*cos(2*pi*v))*sin(2*pi*u),.08+.08*sin(2*pi*v))),24,6,'white',True)
    tag('body')
    # arms --------------------------------------------------
    CUP=Vector(g_('hold',(0,-2.42,4.02))); gap=g_('gap',.66); dz=CUP.z-4.02
    for s in(-1,1):
        H_=CUP+Vector((s*gap,.2,-.04+ (g_('stag',0)*s))); fly=g_('fly'); H_=Vector((s*2.95,.55,5.0+(.75 if s>0 else -.35))) if fly else H_; W=H_+Vector((s*.36,.22,-.12)); A0=Vector((s*1.02,-.05,5.02)); E=Vector((s*(1.92+.1*max(0,dz)),-.80-.1*dz,4.10+dz*.35))
        if fly: W=H_+Vector((-s*.35,-.05,-.05)); E=Vector((s*1.95,.10,4.95+(.35 if s>0 else -.12)))
        P=[A0,(A0+E)/2+Vector((s*.22,.02,.14)),E,W]; V=34; fr=[]
        for j in range(V+1):
            t=j/V;c=cat(P,t);d=(cat(P,min(1,t+.02))-cat(P,max(0,t-.02))).normalized();dn=Vector((0,(.9 if fly else .15 if dz>.8 else 0),-1));dn=(dn-d*dn.dot(d)).normalized();fr.append((c,d.cross(dn),dn,t))
        def sl(u,v):
            c,sd,dn,t=fr[round(v*V)];a=2*pi*u;r=.50+.22*t;dr=max(0,cos(a))*(g_('wide',.62)*t**2.2);fo=.035*sin(a*5+t*9)*t;return c+sd*(r*(.95+fo)*sin(a))+dn*((r+fo)*cos(a)+dr)
        o=grid('sleeve',sl,40,V,'robe',True); mm=o.modifiers.new('so','SOLIDIFY'); mm.thickness=.09; mm.offset=-1; sm=o.modifiers.new('sm','SMOOTH'); sm.iterations=6; ell('sh',A0+Vector((-s*.02,0,-.10)),(.50,.54,.50),'robe',seg=20)
        c=fr[V][0]; ax=(cat(P,1)-cat(P,.97)).normalized(); grid('cuff',lambda u,v:sl(u,1)+(sl(u,1)-c).normalized()*(.06*cos(2*pi*v)-.03)+ax*(.13*sin(2*pi*v)-.09),40,8,'trim',True)
        tube('arm',[E+(W-E)*.35,W,W+ax*.35],lambda t:.30-.04*t,'skin2',8,12); hc=H_; parts=[ell('p',hc+Vector((s*.10,.12,0)),(.27,.36,.34),'skin2',(0,0,s*.35),20)]
        if fly: parts=[ell('p',hc,(.34,.17,.30),'skin2',(0,s*.2,0),20)]+[tube('f',[hc+Vector((s*.2,-.02,.14-.11*i)),hc+Vector((s*.45,-.05,.20-.12*i)),hc+Vector((s*.66,-.02,.24-.13*i))],lambda t:.09-.02*t,'skin2',8,8) for i in range(4)]
        for i in range(0 if fly else 4): z=.20-.135*i; parts.append(tube('f',[hc+Vector((s*.10,-.02,z)),hc+Vector((0,-.33,z-.02)),hc+Vector((-s*.24,-.42+.02*i,z-.05))],lambda t:.092-.012*t,'skin2',10,10))
        if not fly: parts.append(tube('th',[hc+Vector((s*.1,.1,.2)),hc+Vector((-s*.02,-.02,.38)),hc+Vector((-s*.13,-.12,.46))],lambda t:.10-.015*t,'skin2',10,10))
        parts.append(tube('w',[W+ax*.2,hc+Vector((s*.12,.2,0))],lambda t:.25,'skin2',6,12)); remesh(join(parts,'hand'),.045,5)
    pr=g_('prop'); C=CUP
    lathe=lambda n,c,pf,m,U=32,V=24:grid(n,lambda u,v:Vector(c)+Vector((lambda q:(q.x*cos(2*pi*u),q.x*sin(2*pi*u),q.z))(cat([(a,0,b) for a,b in pf],v))),U,V,m,True)
    stick=lambda a,b,r,m,r2=None:tube('stk',[a,b],lambda t:r+((r2 or r)-r)*t,m,6,12)
    if pr=='cup': lathe('cup',C,[(0,-.42),(.30,-.42),(.32,-.36),(.27,-.30),(.42,-.16),(.60,.10),(.70,.36),(.73,.42),(.69,.43),(.62,.30),(.5,.08),(0,.05)],'prop',40,36); grid('tea',lambda u,v:C+Vector((.675*v*cos(2*pi*u),.675*v*sin(2*pi*u),.385)),32,3,'prop2',True)
    if pr=='bowl': lathe('cup',C,[(0,-.40),(.36,-.40),(.55,-.2),(.72,.1),(.74,.36),(.68,.36),(.62,.1),(0,-.1)],'wood')
    if pr=='pot':
        lathe('pot',C,[(0,-.5),(.42,-.5),(.72,-.2),(.76,.08),(.55,.38),(.34,.44),(.30,.52),(.12,.58),(.10,.68),(.14,.76),(0,.82)],'prop',36,40); tube('sp',[C+Vector((-.55,-.3,-.1)),C+Vector((-.95,-.52,.1)),C+Vector((-1.12,-.62,.42))],lambda t:.17-.08*t,'prop',14,12); tube('hd',[C+Vector((-.42,0,.42)),C+Vector((-.3,0,1.05)),C+Vector((.3,0,1.05)),C+Vector((.42,0,.42))],lambda t:.06,'wood',20,8)
    if pr=='brush': a=C+Vector((-gap+.25,-.34,-.75)); b=C+Vector((-gap+.05,-.30,1.75)); stick(a,b,.10,'wood',.085); tube('tip',[a,a+(a-b)*.10,a+(a-b)*.26],lambda t:.15*(1-t)+.01,'black',10,12); tube('fer',[a,a+(b-a)*.06],lambda t:.13,'acc2',3,12)
    if pr=='scroll':
        tube('scr',[C+Vector((-1.0,-.38,.02)),C+Vector((1.0,-.38,.02))],lambda t:.27,'inner',6,20); [stick(C+Vector((s*1.0,-.38,.02)),C+Vector((s*1.28,-.38,.02)),.13,'wood') for s in(-1,1)]; tube('scb',[C+Vector((-.12,-.38,.02)),C+Vector((.12,-.38,.02))],lambda t:.29,'sash',3,20)
    if pr=='flute': stick(C+Vector((-1.9,-.42,-.1)),C+Vector((1.9,-.42,.3)),.12,'prop'); [ell('hole',C+Vector((x,-.54,.1+.105*x)),(.05,.03,.05),'black',seg=8) for x in(-1.2,-.85,-.5,.5,.85,1.2)]; tube('tas',[C+Vector((1.8,-.42,.25)),C+Vector((1.85,-.45,-.5))],lambda t:.05+.09*t,'sash',8,8)
    if pr=='oar': stick(C+Vector((0,-.42,-3.6)),C+Vector((0,-.36,6.6)),.12,'wood'); tube('bld',[C+Vector((0,-.36,5.6)),C+Vector((0,-.36,7.0)),C+Vector((0,-.36,8.3))],lambda t:.14+.34*sin(pi*min(1,t*.75+.12)),'wood',18,12,.22,up=(0,-1,0))
    if pr=='rod':
        P=[C+Vector((.5,-.2,-.9)),C+Vector((0,-.42,.3)),C+Vector((-1.4,-1.6,4.2)),C+Vector((-2.4,-3.2,6.4))]; tube('rod',P,lambda t:.10*(1-t)+.02,'prop',26,8); tube('ln',[P[3],P[3]+Vector((-.1,-.5,-3.2)),P[3]+Vector((0,-.4,-6.0))],lambda t:.018,'white',10,5); ell('fl',P[3]+Vector((0,-.4,-6.0)),(.14,.14,.22),'sash',seg=12)
    if pr=='incense': [stick(C+Vector((x*.4,-.35,-.6)),C+Vector((x,-.42,1.9)),.045,'wood') for x in(-.14,0,.14)]; [ell('em',C+Vector((x,-.42,1.92)),(.07,.07,.09),'sash',seg=8) for x in(-.14,0,.14)]
    if pr=='staff':
        stick(C+Vector((0,-.40,-3.9)),C+Vector((0,-.38,6.2)),.12,'wood'); q=C+Vector((0,-.38,6.9)); grid('ring',lambda u,v:q+Vector((cos(2*pi*u)*(.7+.09*cos(2*pi*v)),.09*sin(2*pi*v),sin(2*pi*u)*(.7+.09*cos(2*pi*v)))),36,8,'acc2',True)
        for s in(-1,1): grid('ri',lambda u,v,s=s:q+Vector((s*.62+cos(2*pi*u)*(.26+.04*cos(2*pi*v)),.04*sin(2*pi*v),-.35+sin(2*pi*u)*(.26+.04*cos(2*pi*v)))),20,6,'acc2',True)
    if pr=='branch':
        P=[C+Vector((.1,-.35,-.9)),C+Vector((-.05,-.45,.6)),C+Vector((-.45,-.6,2.2)),C+Vector((-.3,-.7,3.4))]; tube('br',P,lambda t:.10*(1-t)+.03,'wood',18,8); tube('br2',[P[1],C+Vector((.5,-.7,1.5)),C+Vector((.85,-.8,2.2))],lambda t:.06*(1-t)+.02,'wood',10,8)
        for p,r in[((-.35,-.75,1.7),.36),((.75,-.95,1.95),.34),((-.55,-.8,2.6),.33),((-.25,-.85,3.35),.36),((.35,-.8,1.2),.26)]: flower(C+Vector(p),r,'acc','acc2',5,(p[0],-1,.4),.3)
    if pr=='fan':
        q=C+Vector((0,-.45,1.1)); grid('fan',lambda u,v:q+Vector((cos(2*pi*u)*1.05*v,-.03*(1-v*v),sin(2*pi*u)*1.05*v)),36,6,'inner',True); grid('fanb',lambda u,v:q+Vector((cos(2*pi*u)*1.05*v,.05,sin(2*pi*u)*1.05*v)),36,3,'inner',True); grid('fanr',lambda u,v:q+Vector((cos(2*pi*u)*(1.07+.06*cos(2*pi*v)),.06*sin(2*pi*v),sin(2*pi*u)*(1.07+.06*cos(2*pi*v)))),40,8,'robe',True); stick(C+Vector((0,-.42,-.8)),q+Vector((0,0,-1)),.08,'wood'); flower(q+Vector((.1,-.08,.1)),.5,'acc','acc2',5,(0,-1,.05),.06)
    if pr=='bouquet':
        for i in range(7): a=i*2.4; r=.16*i**.6; p=C+Vector((cos(a)*r*1.6,-.4+sin(a)*r*.6,.95+.16*(6-i)*.6)); flower(p,.40,'acc','acc2',10,(cos(a)*r*1.5,-.9,.7),.12); stick(C+Vector((0,-.32,-.6)),p,.035,'leaf')
    tag('arms')
    if g_('laugh'): pass
    for o in list(sc.objects):
        bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
        for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
        b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()
    return N
R_={'hair':.05,'beard':.10,'skin2':.22}
def pack(N,path):
    for k,L in N.items():
        for o in L:
            n=o.data.materials[0].name; r=R_.get(n,1) if n!='skin2' else (.22 if len(o.data.polygons)>900 else 1)
            if n=='hair' and len(o.data.polygons)<3000: r=.6
            if r<1:
                bpy.context.view_layer.objects.active=o; m=o.modifiers.new('d','DECIMATE'); m.ratio=r; bpy.ops.object.modifier_apply(modifier='d')
            c=lin('#ffffff'); bc=mats[n].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value[:]
            a=o.data.color_attributes.get('Col')
            if a is None:
                a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',list(bc)*len(o.data.vertices))
    M=D.materials.new('matte'); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.72; a=M.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; M.node_tree.links.new(a.outputs[0],b.inputs['Base Color'])
    G=M.copy(); G.name='gloss'; G.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.22
    piv={'body':(0,0,0),'arms':(0,-.1,5.0),'head':(0,0,5.45),'eyes':(0,-2.0,7.42),'mouth':(0,-2.0,6.66)}; ob={}; tot=0
    for k,L in N.items():
        for o in L:
            n=o.data.materials[0].name; gl=n in('eye','white','hair','prop','prop2') ; o.data.materials.clear(); o.data.materials.append(G if gl else M)
        L=[o for o in L if o.name in sc.objects]
        if not L: continue
        o=join(L,k); o.name=k; p=Vector(piv[k]); 
        for v in o.data.vertices: v.co=(v.co-p)*.1
        T_={'body':7000,'arms':6500,'head':10500}.get(k); n_=sum(len(p.vertices)-2 for p in o.data.polygons)
        if T_ and n_>T_:
            bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); m=o.modifiers.new('d','DECIMATE'); m.ratio=T_/n_; bpy.ops.object.modifier_apply(modifier='d')
        for p in o.data.polygons: p.use_smooth=True
        o.data.update(); ob[k]=o; tot+=sum(len(p.vertices)-2 for p in o.data.polygons)
    for k,o in ob.items(): o.location=Vector(piv[k])*.1
    for k in('eyes','mouth'):
        if k in ob: ob[k].parent=ob['head']; ob[k].location=(Vector(piv[k])-Vector(piv['head']))*.1
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True,export_apply=False); return tot
W='#f1e4c4'
CAST=dict(
 xia=dict(robe='#e4eef0',dark='#7fa9b8',trim='#5f97a8',sash='#c8553f',inner='#fff8ea',style='top',hair='#241d1c',tie='#c8553f',fly=1,wide=1.15,mouthm='smile',brow=1.3,cheek=.5),
 xiaozhan=dict(robe='#5fa195',style='buns',prop='cup'),
 yeye=dict(robe='#8d95a3',dark='#5d6472',trim='#ece6d6',sash='#5d6472',style='top',hair='#f1ede4',tie='#8a5a36',browc='#ffffff',brow=1.9,browp=[(-.34,.02),(-.02,.10),(.40,-.10)],eyes='smile',mouthm='smile',beard=2.3,old=1,prop='brush',gap=.42,skin='#f3cdac',cheek=.55),
 moxiansheng=dict(robe='#4a5066',dark='#2f3344',trim='#d8c89c',sash='#8d6b3a',style='top',hat='scholar',hair='#232326',beard=1.0,beardc='#2a2a2e',prop='scroll',gap=.85,brow=1.2,cheek=.4,mouthm='smile'),
 mei=dict(robe='#e58ca0',dark='#b8566f',trim='#fff1ef',sash='#b8566f',style='fairy',hair='#4a2630',acc='plum',accc='#ff7f9f',lady=1,prop='branch',hold=(.75,-2.3,4.0),gap=.40,mouthm='smile',cheek=.8),
 lan=dict(robe='#9490d6',dark='#6660ad',trim='#f0f0ff',sash='#6660ad',style='fairy',hair='#2f2c4c',acc='orchid',accc='#c9b8ff',lady=1,prop='fan',gap=.40,cheek=.8,browz=.14,brow=1.1),
 ju=dict(robe='#eab94a',dark='#c07f24',trim='#fff6da',sash='#c07f24',style='fairy',hair='#5a3a1c',acc='daisy',accc='#fffdf4',lady=1,prop='bouquet',gap=.44,hold=(0,-2.5,4.45),mouthm='smile',cheek=1,browp=[(-.28,.16),(-.02,.09),(.32,-.08)]),
 zhu=dict(robe='#69a862',dark='#3f7a45',trim='#e8f3d3',sash='#3f7a45',style='fairy',hair='#24382a',acc='bamboo',lady=1,hold=(0,-2.62,5.72),gap=.42,wide=.8,eyes='smile',cheek=1,browp=[(-.30,.10),(-.05,.12),(.30,-.02)]),
 heshang=dict(robe='#c68a4a',dark='#8a5628',trim='#e8c98d',sash='#a8432f',style='bald',kasaya=1,beads=1,fat=1.12,hold=(0,-2.35,4.35),gap=.24,brow=1.5,browc='#4a3626',cheek=.6),
 xingjiao=dict(robe='#8a8474',dark='#5f5a4e',trim='#d3c8a8',sash='#6b5238',style='bald',hat='straw',prop='staff',hold=(-1.0,-2.15,4.1),gap=.30,stag=.30,browc='#4a3626',brow=1.3,eyes='calm',mouthm='smile',cheek=.35,beads=1),
 popo=dict(robe='#8a6479',dark='#5e4054',trim='#efe0cf',sash='#c79a4b',style='low',hair='#dedad2',browc='#cfc9be',eyes='smile',mouthm='open',old=1,prop='pot',propc='#a5563c',gap=.80,fat=1.06,skin='#f3cdac'),
 dizi=dict(robe='#6f93b8',dark='#48688c',trim='#eef3f7',sash='#48688c',style='part',hair='#23242b',prop='flute',propc='#6fa85c',hold=(0,-2.5,4.6),gap=.95,mouthm='smile',cheek=.4),
 chuanjia=dict(robe='#96794f',dark='#65502f',trim='#dccca6',sash='#3f6d78',style='top',hat='straw',prop='oar',hold=(-1.0,-2.15,4.1),gap=.30,stag=.32,skin='#dba77c',skin2='#d29c70',blush='#c9694a',brow=1.6,wide=.25),
 xiangke=dict(robe='#b56a58',dark='#7e4236',trim='#f3e0c4',sash='#e0b45a',style='top',prop='incense',gap=.24,cheek=.7),
 yuweng=dict(robe='#5b7a86',dark='#39535d',trim='#d6c8a2',sash='#8a5a36',style='top',hair='#e4dfd4',browc='#f4f0e6',brow=1.7,eyes='calm',mouthm='smile',beard=1.5,old=1,hat='straw',prop='rod',propc='#8fae5a',hold=(-.7,-2.25,4.0),gap=.30,stag=.25,gourd=1,skin='#e0ad84',skin2='#d8a277',wide=.3),
)
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if a in CAST] or list(CAST)
    import time
    for n in names:
        t=time.time(); N=build(CAST[n]); k=pack(N,f'/tmp/bl/out/{n}.glb'); print('OK',n,k,round(time.time()-t,1),flush=True)
