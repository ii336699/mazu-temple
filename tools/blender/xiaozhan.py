import bpy,math,random,sys
from math import sin,cos,pi,exp,hypot,atan2,sqrt
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
Q='--hq' in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; D=bpy.data
def lin(h): 
    h=h.lstrip('#'); v=[int(h[i:i+2],16)/255 for i in(0,2,4)]; return tuple((c/12.92 if c<=.04045 else((c+.055)/1.055)**2.4) for c in v)+(1,)
mats={}
def mat(n,c,r=.6,sss=0,coat=0,vc=False,sheen=0):
    m=D.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=lin(c); b.inputs['Roughness'].default_value=r
    b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.5,.2,.1); b.inputs['Subsurface Scale'].default_value=.35
    b.inputs['Coat Weight'].default_value=coat; b.inputs['Sheen Weight'].default_value=sheen
    if vc:
        a=m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; m.node_tree.links.new(a.outputs[0],b.inputs['Base Color'])
    mats[n]=m; return m
mat('skin','#f6d3b6',.55,.25,vc=True); mat('skin2','#f4cdb0',.55,.25); mat('hair','#2b211f',.42); mat('robe','#5fa195',.8,sheen=.3); mat('inner','#f3ead6',.8); mat('trim','#f1e4c4',.75); mat('sash','#c8553f',.7,sheen=.3); mat('eye','#2a1a16',.12,coat=1); mat('white','#ffffff',.3); mat('mouth','#a8483f',.5); mat('brow','#3a2b26',.7); mat('shoe','#33363a',.7); mat('pants','#e9dfc9',.8); mat('cel','#a9cdbd',.12,coat=1); mat('tea','#a5651c',.05,coat=1); mat('gold','#d9a94a',.3); mat('dark','#45786f',.8)
def obj(n,me,m,sm=True):
    o=D.objects.new(n,me); sc.collection.objects.link(o); me.materials.clear(); me.materials.append(mats[m])
    for p in me.polygons: p.use_smooth=sm
    return o
def grid(n,f,U,V,m,cu=False,capv=False):
    vs=[f(i/U,j/V) for j in range(V+1) for i in range(U if cu else U+1)]; w=U if cu else U+1; fs=[]
    for j in range(V):
        for i in range(U): a=j*w+i; b=j*w+(i+1)%w; fs.append((a,b,b+w,a+w))
    if capv: fs.append(tuple(range(w))[::-1]); fs.append(tuple(V*w+i for i in range(w)))
    me=D.meshes.new(n); me.from_pydata(vs,[],fs); me.update(); return obj(n,me,m)
def ell(n,c,r,m,rot=(0,0,0),seg=40):
    R=Matrix.Rotation(rot[2],3,'Z')@Matrix.Rotation(rot[1],3,'Y')@Matrix.Rotation(rot[0],3,'X'); C=Vector(c)
    return grid(n,lambda u,v:C+R@Vector((r[0]*sin(pi*(v*.998+.001))*cos(2*pi*u),r[1]*sin(pi*(v*.998+.001))*sin(2*pi*u),-r[2]*cos(pi*(v*.998+.001)))),seg,seg//2,m,True,True)
def cat(P,t):
    n=len(P)-1; t=min(max(t,0),1)*n; i=min(int(t),n-1); f=t-i; p=[Vector(P[max(0,min(n,k))]) for k in(i-1,i,i+1,i+2)]
    return .5*((2*p[1])+(-p[0]+p[2])*f+(2*p[0]-5*p[1]+4*p[2]-p[3])*f*f+(-p[0]+3*p[1]-3*p[2]+p[3])*f**3)
def tube(n,P,rad,m,V=40,U=20,flat=1,up=None,cap=True):
    # rad(t); flat = thickness ratio along the 'up' normal (function of point or vector)
    fr=[]
    for j in range(V+1):
        t=j/V; c=cat(P,t); d=(cat(P,min(1,t+.01))-cat(P,max(0,t-.01))).normalized(); q=up(c) if callable(up) else Vector(up or (0,-1,0)); s=d.cross(q); s=s.normalized() if s.length>1e-4 else Vector((1,0,0)); q=s.cross(d).normalized(); fr.append((c,s,q,rad(t)))
    def f(u,v):
        c,s,q,r=fr[round(v*V)]; return c+s*(r*cos(2*pi*u))+q*(r*flat*sin(2*pi*u))
    return grid(n,f,U,V,m,True,cap)
def join(os,n):
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in os]; bpy.context.view_layer.objects.active=os[0]; bpy.ops.object.join(); os[0].name=n; return os[0]
def remesh(o,v,it=6,fac=.5):
    a=o.modifiers.new('r','REMESH'); a.mode='VOXEL'; a.voxel_size=v; a.use_smooth_shade=True; b=o.modifiers.new('s','SMOOTH'); b.iterations=it; b.factor=fac; bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    for k in('r','s'): bpy.ops.object.modifier_apply(modifier=k)
    for p in o.data.polygons: p.use_smooth=True
    return o
def bvh(o): return BVHTree.FromPolygons([v.co[:] for v in o.data.vertices],[p.vertices[:] for p in o.data.polygons])
g=lambda x,s: exp(-(x/s)**2)
# ---------- head
HC=Vector((0,0,7.55)); HR=2.35
def headp(u,v):
    a=2*pi*u; b=pi*(v*.998+.001); x,y,z=sin(b)*cos(a),sin(b)*sin(a),-cos(b)
    w=1.03+.075*g(z+.30,.42)-.05*max(0,z)**2; X=x*w; Y=y*(.93+.03*g(z+.3,.5)); Z=z*(.95 if z>0 else .88)
    if y<0: Y+=.035*g(z-.12,.2)*g(x,.7); Y-=.045*g(x,.10)*g(z+.17,.085); Y-=.03*(g(x-.5,.22)+g(x+.5,.22))*g(z+.3,.22); Y-=.02*g(x,.2)*g(z+.72,.16)
    return HC+Vector((X,Y,Z))*HR
head=grid('head',headp,128,96,'skin',True,True); B=bvh(head)
def face(x,z,off=0):
    h=B.ray_cast(Vector((x,-9,z)),Vector((0,1,0))); return h[0]+h[1]*off,h[1]
ca=head.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); base=lin('#f6d3b6'); bl=lin('#ee9482')
for i,v in enumerate(head.data.vertices):
    p=v.co-HC; k=0
    if p.y<0: k=.75*max(g(hypot(p.x-1.38,(p.z+.80)*1.25),.52),g(hypot(p.x+1.38,(p.z+.80)*1.25),.52)); k=max(k,.35*g(hypot(p.x,p.z+.40),.2))
    ca.data[i].color=[base[j]*(1-k)+bl[j]*k for j in range(3)]+[1]
def patch(n,x,z,rx,rz,m,off,dome,rot=0,seg=36,shape=None):
    def f(u,v):
        a=2*pi*u; r=max(v,.001); ex,ez=r*rx*cos(a),r*rz*sin(a)
        if shape: ex,ez=shape(ex,ez,rx,rz)
        X=x+ex*cos(rot)-ez*sin(rot); Z=z+ex*sin(rot)+ez*cos(rot); p,nn=face(X,Z); return p+nn*(off+dome*(1-r*r) if r<.999 else off-.03)
    return grid(n,f,seg,12,m,True)
for s in(-1,1):
    ex,ez=s*.88,7.42
    patch('eye',ex,ez,.30,.43,'eye',.02,.07)
    patch('hl',ex-.10,ez+.17,.105,.13,'white',.085,.02,seg=20); patch('hl2',ex+.11,ez-.19,.05,.06,'white',.08,.015,seg=16)
    P=[face(ex+s*dx,ez+dz,.05)[0] for dx,dz in[(-.30,.27),(-.13,.43),(.08,.46),(.28,.34),(.40,.24)]]
    tube('lash',P,lambda t:.028+.045*sin(pi*min(1,t*.85+.12)),'brow',28,10,.8)
    P=[face(ex+s*dx,ez+.70+dz,.04)[0] for dx,dz in[(-.30,-.02),(-.05,.09),(.30,.02)]]
    tube('brow',P,lambda t:.03+.045*sin(pi*(.1+.8*t)),'brow',24,10,.6)
    e=[ell('ear',(s*2.42,.12,7.25),(.24,.40,.52),'skin2',(0,s*.12,0),32),ell('ear2',(s*2.36,.06,6.92),(.2,.28,.25),'skin2',(0,0,0),24)]; remesh(join(e,'ear'),.05,8)
    tube('earin',[(s*2.63,.0,7.5),(s*2.665,-.13,7.38),(s*2.655,-.15,7.15),(s*2.60,-.05,7.02)],lambda t:.035,'mouth',16,8) if 0 else None
# open little smile
def msh(ex,ez,rx,rz): return ex,(ez*.28 if ez>0 else ez)+.10*(ex/rx)**2
patch('mouth',0,6.60,.27,.27,'mouth',.012,.004,shape=msh)
P=[face(dx,6.60+dz,.02)[0] for dx,dz in[(-.33,.14),(-.2,.075),(0,.045),(.2,.075),(.33,.14)]]; tube('lip',P,lambda t:.018+.014*sin(pi*t),'brow',24,8)
# ---------- hair
def shell(u,v):
    a=2*pi*u; b=v*1.0; f=(1+cos(a+pi/2))/2 # 1 at front(-y)
    lim=pi*(.70-.43*f**1.35) ; b=.001+b*lim; x,y,z=sin(b)*cos(a),sin(b)*sin(a),cos(b); part=abs(x); k=1.075+.012*sin(a*17+3*b)*min(1,b*2)-.03*g(x,.035)*(z>.1)
    return HC+Vector((x*1.045*k,(y*.95+.03)*k,z*.965*k))*HR
hs=[grid('hair',shell,160,70,'hair',True)]
hs[0].modifiers.new('so','SOLIDIFY').thickness=.22; bpy.context.view_layer.objects.active=hs[0]; bpy.ops.object.modifier_apply(modifier='so')
def on(x,z,off):
    p,n=face(x,z); return p+n*off
random.seed(4)
for x0,x1,z1,r in[(-.25,-.15,8.40,.40),(.22,.42,8.36,.44),(-.75,-.80,8.30,.46),(.85,1.05,8.28,.46),(-1.25,-1.42,8.0,.44),(1.4,1.62,7.95,.40),(-1.7,-1.92,7.75,.36),(.02,.10,8.46,.34)]:
    top=HC+Vector((x0*.55,-1.35,2.02)); P=[top,on(x0*.85,9.05,.26),on((x0+x1)/2,8.66,.27),on(x1,z1-.06,.17)]
    hs.append(tube('b',P,lambda t,r=r:r*(.75+.35*sin(pi*min(1,t*1.1)))*(1-t**4)**.8+.02,'hair',34,18,.42,up=lambda c:(c-HC)))
for s in(-1,1):
    P=[(s*2.0,-.75,8.6),(s*2.36,-.85,7.8),(s*2.34,-.95,6.9),(s*2.12,-1.10,6.1)]; hs.append(tube('lock',P,lambda t:.27*(1-t**2.4)+.02,'hair',34,16,.55,up=lambda c:(c-HC)))
hair=remesh(join(hs,'hair'),.035 if Q else .055,7,.5)
for s in(-1,1):
    c=Vector((s*1.62,.25,10.05)); ax=Vector((s*.55,.05,.83)).normalized(); R=ax.to_track_quat('Z','Y').to_matrix()
    def bun(u,v,c=c,R=R,s=s):
        a=2*pi*u;b=pi*(v*.998+.001); k=1+.028*sin(a*2*s+b*6); return c+R@Vector((sin(b)*cos(a)*.86*k,sin(b)*sin(a)*.86*k,-cos(b)*.74*k))
    grid('bun',bun,96,64,'hair',True,True)
    q=c-ax*.50
    grid('tie',lambda u,v:q+R@Vector((cos(2*pi*u)*(.80+.15*cos(2*pi*v)),sin(2*pi*u)*(.80+.15*cos(2*pi*v)),.13*sin(2*pi*v))),64,14,'sash',True)
    f=q+Vector((s*.10,-.93,-.02))
    ell('knot',f,(.17,.13,.16),'sash')
    for k,(dx,dz) in enumerate([(.62,-.25),(.45,-.75)]):
        P=[f,f+Vector((s*dx*.5,-.12,dz*.25)),f+Vector((s*dx*.95,-.05,dz)),f+Vector((s*(dx+.12),.04,dz*1.35-.1))]; tube('rib',P,lambda t:.07+.11*t,'sash',24,12,.22,up=(0,-1,.2))
# ---------- body
prof=[(0.62,2.42),(1.1,2.30),(2.0,1.98),(3.0,1.66),(3.55,1.50),(4.2,1.52),(4.8,1.42),(5.25,1.12),(5.6,.72)]
def rad(z):
    for (a,b),(c,d) in zip(prof,prof[1:]):
        if z<=c: t=(z-a)/(c-a); t=t*t*(3-2*t)*.5+t*.5; return b+(d-b)*t
    return prof[-1][1]
def bodyp(u,z,off=0):
    a=2*pi*u; w=max(0,(3.4-z)/2.8)**1.3; f=.055*sin(a*7+.6)+.04*sin(a*11+2)+.03*sin(a*4+1); r=rad(z)*(1+w*f)+off; return Vector((r*cos(a),r*sin(a)*.86,z+.10*w*sin(a*7+.6)*(z<1)))
body=grid('robe',lambda u,v:bodyp(u,.62+v*4.98),200,90,'robe',True); m=body.modifiers.new('so','SOLIDIFY'); m.thickness=.10; m.offset=-1
BB=bvh(body)
def bs(x,z,off=0):
    h=BB.ray_cast(Vector((x,-9,z)),Vector((0,1,0))); return h[0]+h[1]*off
grid('hem',lambda u,v:bodyp(u,.60+.17*(1-cos(2*pi*v))/1.0,.045*sin(2*pi*v)+.03),200,12,'trim',True)
grid('hem2',lambda u,v:bodyp(u,1.10+.05*(1-cos(2*pi*v)),.03*sin(2*pi*v)+.012),200,8,'dark',True)
# inner V + crossed collar
def ribbon(n,pts,w,m,off=.05,th=.35,V=50): 
    P=[bs(x,z,off) for x,z in pts]; return tube(n,P,lambda t:w,m,V,16,th,up=lambda c:Vector((c.x*.6,-1,.15)))
grid('innerV',lambda u,v:bs((u-.5)*1.5*(v+.02),4.35+v*1.0,.02),24,20,'inner')
ribbon('colR',[(-.86,5.32),(-.52,4.95),(0,4.45),(.55,3.98),(.95,3.72)],.17,'inner',.04); ribbon('colR2',[(-.98,5.16),(-.66,4.78),(-.1,4.26),(.4,3.86),(.6,3.72)],.17,'trim',.05) if 0 else None
ribbon('colL',[(.86,5.32),(.52,4.95),(0,4.45),(-.55,3.98),(-.95,3.72)],.19,'trim',.09)
tube('neck',[(-.86,-.62,5.32),(-.95,.1,5.5),(-.55,.72,5.62),(0,.86,5.66),(.55,.72,5.62),(.95,.1,5.5),(.86,-.62,5.32)],lambda t:.2,'trim',60,16,.6,up=(0,0,1))
ribbon('open',[(-.55,3.3),(-.62,2.5),(-.70,1.7),(-.78,.95)],.10,'trim',.03,.3)
grid('sash',lambda u,v:bodyp(u,3.52+.24*sin(2*pi*v),.06+.07*cos(2*pi*v)),160,16,'sash',True)
k=bs(.55,3.5,.2)
ell('sk',k,(.2,.14,.2),'sash')
for dx,dz,L in[(.10,-1.15,1),(.42,-.95,1)]: tube('st',[k,bs(.55+dx*.5,3.5+dz*.45,.16),bs(.55+dx,3.5+dz,.13)],lambda t:.09+.10*t,'sash',24,12,.25,up=(0,-1,.1))
for s in(-1,1): tube('bow',[k,k+Vector((s*.34,-.08,.20)),k+Vector((s*.52,-.04,.02)),k+Vector((s*.32,-.06,-.12)),k],lambda t:.085,'sash',30,12,.55,up=(0,-1,0))
# ---------- arms / sleeves / hands
CUP=Vector((0,-2.42,4.02))
for s in(-1,1):
    S=Vector((s*1.02,-.05,5.02)); E=Vector((s*1.92,-.80,4.10)); W=Vector((s*1.02,-2.0,3.86)); P=[S,(S+E)/2+Vector((s*.22,.02,.14)),E,W]
    V=60; fr=[]
    for j in range(V+1):
        t=j/V;c=cat(P,t);d=(cat(P,min(1,t+.02))-cat(P,max(0,t-.02))).normalized(); dn=Vector((0,0,-1)); dn=(dn-d*dn.dot(d)).normalized(); sd=d.cross(dn); fr.append((c,sd,dn,t))
    def sl(u,v,inn=0):
        c,sd,dn,t=fr[round(v*V)]; a=2*pi*u; r=.50+.22*t-inn; dr=(max(0,cos(a))**1.0)*(.62*t**2.2); fo=.035*sin(a*5+t*9)*t; return c+sd*(r*(.95+fo)*sin(a))+dn*((r+fo)*cos(a)+dr)
    o=grid('sleeve',sl,72,V,'robe',True); mm=o.modifiers.new('so','SOLIDIFY'); mm.thickness=.09; mm.offset=-1
    sm=o.modifiers.new('sm','SMOOTH'); sm.iterations=14; sm.factor=.5
    ell('sh',S+Vector((-s*.02,.0,-.10)),(.50,.54,.50),'robe')
    c,sd,dn,t=fr[V]; d=sd.cross(dn)*-1
    ax=(cat(P,1)-cat(P,.97)).normalized()
    grid('cuff',lambda u,v:sl(u,1)+(sl(u,1)-c).normalized()*(.06*cos(2*pi*v)-.03)+ax*(.13*sin(2*pi*v)-.09),72,14,'trim',True)
    tube('arm',[E+(W-E)*.35,W,W+ax*.35],lambda t:.30-.04*t,'skin2',20,20)
    hc=CUP+Vector((s*.66,.20,-.04)); parts=[ell('p',hc+Vector((s*.10,.12,0)),(.27,.36,.34),'skin2',(0,0,s*.35),28)]
    for i in range(4): z=.20-.135*i; parts.append(tube('f',[hc+Vector((s*.10,-.02,z)),hc+Vector((s*.0,-.33,z-.02)),hc+Vector((-s*.24,-.42+.02*i,z-.05))],lambda t:.092-.012*t,'skin2',14,12))
    parts.append(tube('th',[hc+Vector((s*.1,.1,.2)),hc+Vector((-s*.02,-.02,.38)),hc+Vector((-s*.13,-.12,.46))],lambda t:.10-.015*t,'skin2',14,12)); parts.append(tube('w',[W+ax*.2,hc+Vector((s*.12,.2,0))],lambda t:.25,'skin2',10,16))
    remesh(join(parts,'hand'),.03,6)
# cup 盞
cp=[(0,-.42),(.30,-.42),(.32,-.36),(.27,-.30),(.42,-.16),(.60,.10),(.70,.36),(.73,.42),(.69,.43),(.62,.30),(.5,.08),(0,.05)]
grid('cup',lambda u,v:CUP+Vector((lambda q:(q[0]*cos(2*pi*u),q[0]*sin(2*pi*u),q[1]))(cat([(a,0,b) for a,b in cp],v).xz)),72,66,'cel',True)
grid('tea',lambda u,v:CUP+Vector((.675*v*cos(2*pi*u),.675*v*sin(2*pi*u),.385+.02*(1-v*v))),48,8,'tea',True)
# legs, shoes
for s in(-1,1):
    tube('leg',[(s*.72,0,1.4),(s*.74,0,.45)],lambda t:.46,'pants',8,28)
    o=grid('shoe',lambda u,v,s=s:Vector((s*.76+.50*sin(pi*(v*.99+.005))*cos(2*pi*u),-.32+.82*sin(pi*(v*.99+.005))*sin(2*pi*u),.12+max(-.02,.44*-cos(pi*(v*.99+.005))*(1+.12*sin(2*pi*u))))),48,30,'shoe',True,True)
    grid('sole',lambda u,v,s=s:Vector((s*.76+(.52+.03*cos(2*pi*v))*cos(2*pi*u),-.32+(.84+.03*cos(2*pi*v))*sin(2*pi*u),.08+.08*sin(2*pi*v))),48,8,'white',True)
for o in list(sc.objects):
    if o.type=='MESH':
        import bmesh; b=bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b,faces=b.faces); b.to_mesh(o.data); b.free()
print('tris',sum(len(p.vertices)-2 for o in sc.objects if o.type=='MESH' for p in o.data.polygons))
bpy.ops.wm.save_as_mainfile(filepath='/tmp/bl/zhan.blend')
# ---------- light + camera
def area(l,t,e,sz,c): 
    d=D.lights.new('a','AREA'); d.energy=e; d.size=sz; d.color=c; o=D.objects.new('a',d); sc.collection.objects.link(o); o.location=l; o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
area((-9,-13,15),(0,0,5),2600,6,(1,.93,.84)); area((11,-10,7),(0,0,5),750,9,(.82,.92,1)); area((5,11,13),(0,0,7),2600,5,(1,.95,.86))
me=D.meshes.new('fl'); 
fl=grid('floor',lambda u,v:Vector(((u-.5)*90,(-30+v*60) if v<.75 else 15,0 if v<.75 else (v-.75)*160)),4,40,'inner'); mat('bg','#cfd9d2',.95); fl.data.materials[0]=mats['bg']
w=D.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.75,.83,.85,1); w.node_tree.nodes['Background'].inputs[1].default_value=.45
cam=D.objects.new('c',D.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; cam.data.lens=70
sc.render.engine='CYCLES'; sc.cycles.samples=96 if Q else 24; sc.cycles.use_denoising=True; sc.render.threads_mode='AUTO'; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=.15
def shot(l,t,out,W=560,H=720,lens=70):
    cam.location=l; cam.data.lens=lens; cam.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); sc.render.resolution_x=W; sc.render.resolution_y=H; sc.render.filepath=out; bpy.ops.render.render(write_still=True)
k=1.5 if Q else 1
shot((-7,-25,8.6),(0,0,5.35),'/tmp/bl/a.png',int(560*k),int(720*k))
if Q: shot((3.0,-13,8.2),(0,-.3,7.35),'/tmp/bl/b.png',840,1080,70)
fl.hide_render=True; w.node_tree.nodes['Background'].inputs[1].default_value=.8
shot((13,21,9),(0,0,5.35),'/tmp/bl/c.png',int(560*k),int(720*k))
