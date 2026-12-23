import bpy,math,random,sys
from math import sin,cos,pi,exp,hypot,atan2,sqrt
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
D=bpy.data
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
