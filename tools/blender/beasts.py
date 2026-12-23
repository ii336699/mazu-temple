exec(open('/tmp/bl/chars.py').read().split("if __name__=='__main__':")[0])
def fin(m,d): [mat(n,c) for n,c in d.items()]
def dragonfish():
    reset(); fin(0,dict(gold='#f0a63a',red='#d8472c',pale='#ffe7b0',dark='#8d2318',white='#ffffff',eye='#1c1210',horn='#f6e3b4',fin='#f4663a'))
    # body along +Y back, head at -Y ; radius profile
    L=16.0; NS=8
    def R(t): return (.35+1.75*sin(pi*min(1,(t*.86+.12)))**.8)*(1-.55*t**2.2)
    parts=[]
    for s in range(NS):
        t0,t1=s/NS,(s+1)/NS; ov=.03
        def f(u,v,t0=t0,t1=t1):
            t=t0-ov+(t1-t0+2*ov)*v; t=max(0,min(1,t)); a=2*pi*u; r=R(t); rows=t*46; k=1+.035*max(0,sin(a*13+(int(rows)%2)*pi))*(1-(rows%1))
            return Vector((cos(a)*r*.80*k,-L/2+t*L,sin(a)*r*1.0*k))
        o=grid('seg%d'%s,f,64,22,'gold',True)
        ca=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); g_,rd,pl,dk=[lin(x) for x in('#f3b04a','#d8472c','#fff0c8','#9b2a1a')]
        for i,v in enumerate(o.data.vertices):
            t=(v.co.y+L/2)/L; r=R(max(0,min(1,t))); zz=v.co.z/max(.2,r); rows=t*46; a=atan2(v.co.z,v.co.x/.8); sk_=(1-(rows%1))*max(0,sin(a*13+(int(rows)%2)*pi)); k=clampf((zz+.25)*1.1); c=[pl[j]*(1-k)+(g_[j]*(.35+.65*sk_)+rd[j]*(.65-.65*sk_))*k for j in range(3)]; ca.data[i].color=c+[1]
        parts.append(o)
    H=[]
    def new(f):
        b=set(x.name for x in sc.objects); f(); return [x for x in sc.objects if x.name not in b]
    y0=-L/2
    def headparts():
        ell('hd',(0,y0-.1,.05),(1.12,1.75,1.18),'gold',seg=40); ell('snout',(0,y0-1.45,-.12),(.80,1.0,.62),'gold',seg=32); ell('jaw',(0,y0-1.15,-.62),(.70,1.05,.34),'pale',seg=28)
        tube('lip',[(-.74,y0-1.3,-.36),(-.5,y0-2.2,-.34),(0,y0-2.46,-.32),(.5,y0-2.2,-.34),(.74,y0-1.3,-.36)],lambda t:.07,'dark',26,8)
        for s in(-1,1):
            ell('eye',(s*.78,y0-.95,.42),(.24,.30,.32),'white',seg=24); ell('pup',(s*.92,y0-1.10,.42),(.13,.17,.21),'eye',seg=18); ell('hl',(s*1.0,y0-1.2,.52),(.05,.05,.07),'white',seg=10); ell('br',(s*.74,y0-.92,.76),(.30,.42,.13),'red',(0,s*.3,0),20); ell('nos',(s*.3,y0-2.28,.12),(.10,.10,.10),'red',seg=12)
            tube('wh',[(s*.55,y0-2.1,-.1),(s*1.7,y0-2.7,.25),(s*2.6,y0-1.6,.0),(s*2.9,y0+.3,.5),(s*2.4,y0+2.0,.3)],lambda t:.10*(1-t)+.02,'pale',34,8)
            tube('horn',[(s*.42,y0-.1,.95),(s*.72,y0+.55,1.75),(s*.80,y0+1.5,2.35)],lambda t:.20*(1-t*.8),'horn',16,10); tube('horn2',[(s*.70,y0+.5,1.65),(s*1.15,y0+.65,2.05),(s*1.35,y0+1.0,2.5)],lambda t:.11*(1-t*.8),'horn',10,8)
            for i in range(4): tube('mane',[(s*(.75+.1*i),y0+.35+.1*i,.7-.42*i),(s*(1.25+.12*i),y0+1.2+.1*i,.85-.5*i),(s*(1.35+.1*i),y0+2.3,.75-.55*i)],lambda t:.30*sin(pi*(.12+.88*t))**.8,'fin',14,8,.35,up=(1,0,.3))
        for i in range(3): tube('beard',[((i-1)*.25,y0-1.7,-.85),((i-1)*.35,y0-1.6,-1.5),((i-1)*.3,y0-1.1,-1.95)],lambda t:.09*(1-t)+.015,'pale',12,8)
    H=new(headparts)
    fins={i:[] for i in range(NS)}
    def finp(P,Q,n,m,wav=.12):
        def f(u,v):
            a=cat(P,u); b=cat(Q,u); q=a+(b-a)*v; q.x+=wav*sin(u*n*pi)*v; return q
        o=grid('fin',f,40,8,m); md=o.modifiers.new('s','SOLIDIFY'); md.thickness=.07; md.offset=0; return o
    for s in range(NS-1):
        ya=-L/2+s*L/NS+.4; yb=ya+L/NS*.98; ra=R((ya+L/2)/L); rb=R((yb+L/2)/L); h=1.15*(1-.09*s) if s>0 else .7; fins[s].append(finp([(0,ya,ra*.92),(0,(ya+yb)/2,(ra+rb)/2*.94),(0,yb,rb*.92)],[(0,ya+.5,ra+h*.75),(0,(ya+yb)/2+.6,(ra+rb)/2+h),(0,yb+.55,rb+h*.75)],7,'fin'))
    for s in(-1,1):
        fins[1].append(finp([(s*1.2,-5.4,-.5),(s*1.2,-4.9,-.6),(s*1.15,-4.3,-.7)],[(s*3.3,-4.2,-1.3),(s*3.6,-2.9,-1.7),(s*2.8,-1.9,-1.8)],6,'fin',.0)); fins[4].append(finp([(s*.8,.9,-.7),(s*.8,1.3,-.8),(s*.75,1.7,-.8)],[(s*1.9,1.8,-1.9),(s*2.0,2.6,-2.1),(s*1.5,3.1,-2.0)],5,'fin',0))
    ye=L/2-.4
    for sg in(1,-1): fins[NS-1].append(finp([(0,ye-.2,.12*sg),(0,ye+.1,.25*sg),(0,ye+.1,.45*sg)],[(0,ye+3.0,.5*sg),(0,ye+3.6,2.1*sg),(0,ye+2.1,3.6*sg)],7,'fin',.35))
    tl=[]
    for s in range(NS):
        o=join([parts[s]]+[f for f in fins[s]]+(H if s==0 else []),'seg%d'%s); 
        tl.append(o)
    return tl,[(-L/2+s*L/NS) for s in range(NS)]
def clampf(x): return max(0,min(1,x))
def finish(objs,piv,path,scale,target,gloss=.3,chain=False):
    for o in objs:
        for m in list(o.modifiers):
            bpy.context.view_layer.objects.active=o; bpy.ops.object.modifier_apply(modifier=m.name)
    M=D.materials.new('m'); M.use_nodes=True; b=M.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=gloss; a=M.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Bake'; M.node_tree.links.new(a.outputs[0],b.inputs['Base Color'])
    tot=0
    for o in objs:
        me=o.data; cs=[tuple(mats[m.name].node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value) for m in me.materials]; src=me.color_attributes.get('Col'); col=[None]*len(me.vertices)
        for p in me.polygons:
            for v in p.vertices:
                nm=me.materials[p.material_index].name; col[v]=tuple(src.data[v].color) if (src and nm in('gold','wool') and sum(src.data[v].color[:3])>0.001 and o.get('vc',1)) else cs[p.material_index]
        a2=me.color_attributes.new('Bake','FLOAT_COLOR','POINT'); a2.data.foreach_set('color',[x for c in col for x in (c or (1,1,1,1))])
        if src: me.color_attributes.remove(me.color_attributes['Col'])
        me.materials.clear(); me.materials.append(M); n=sum(len(p.vertices)-2 for p in me.polygons)
        if n>target: bpy.context.view_layer.objects.active=o; m=o.modifiers.new('d','DECIMATE'); m.ratio=target/n; bpy.ops.object.modifier_apply(modifier='d')
        for p in me.polygons: p.use_smooth=True
        tot+=sum(len(p.vertices)-2 for p in o.data.polygons)
    prev=None
    for o,pv in zip(objs,piv):
        pv=Vector(pv)
        for v in o.data.vertices: v.co=(v.co-pv)*scale
        o.location=pv*scale
    if chain:
        for i in range(len(objs)-1,0,-1): objs[i].parent=objs[i-1]; objs[i].location=(Vector(piv[i])-Vector(piv[i-1]))*scale
    bpy.ops.export_scene.gltf(filepath=path,export_format='GLB',export_yup=True); print('OK',path,tot)
def goat():
    reset(); fin(0,dict(wool='#f4eee2',skin='#e9d6bd',horn='#8f7a5a',eye='#2a1a16',white='#ffffff',hoof='#4a3f38',pink='#eb9c92',beard='#fffaf0',paper='#f6e7bd',red='#c8553f',bell='#d9a94a'))
    random.seed(3); w=[ell('b',(0,.6,5.0),(2.0,3.0,2.0),'wool',seg=32)]
    for i in range(70):
        a=random.random()*2*pi; b=math.acos(2*random.random()-1); p=Vector((sin(b)*cos(a)*2.0,.6+cos(b)*3.0,5.0+sin(b)*sin(a)*2.0)); r=.62+random.random()*.25; w.append(ell('c',p,(r,r,r),'wool',seg=12))
    body=remesh(join(w,'body'),.13,5)
    B=[body]
    def new(f):
        b=set(x.name for x in sc.objects); f(); return [x for x in sc.objects if x.name not in b]
    def legs():
        for sx in(-1,1):
            for y in(-1.1,2.3): tube('l',[(sx*1.0,y,3.9),(sx*1.02,y+.05,2.1),(sx*1.0,y,.55)],lambda t:.46-.12*t,'skin',14,14); tube('h',[(sx*1.0,y,.6),(sx*1.0,y-.08,.02)],lambda t:.36+.08*t,'hoof',6,14)
        ell('t',(0,3.7,6.2),(.45,.75,.5),'wool',(-.6,0,0),18); tube('col',[(-.95,-1.75,6.4),(-.55,-2.35,5.75),(0,-2.55,5.55),(.55,-2.35,5.75),(.95,-1.75,6.4)],lambda t:.14,'red',26,8); ell('bl',(0,-2.75,5.2),(.30,.30,.34),'bell',seg=18)
    body=join(B+new(legs),'body')
    def head():
        ell('h',(0,-2.75,8.0),(1.15,1.45,1.25),'skin',(.35,0,0),36); ell('mz',(0,-4.0,7.45),(.78,.95,.68),'skin',(.2,0,0),28); ell('tuft',(0,-2.2,9.15),(.75,.7,.5),'wool',seg=20); [ell('tf',((i-1)*.5,-2.75,9.1),(.42,.4,.4),'wool',seg=14) for i in range(3)]
        for s in(-1,1):
            ell('e',(s*.82,-3.35,8.25),(.20,.28,.33),'eye',seg=20); ell('hl',(s*.95,-3.52,8.38),(.06,.07,.09),'white',seg=10); tube('ear',[(s*1.0,-2.3,8.5),(s*1.8,-2.2,8.45),(s*2.45,-2.3,8.0)],lambda t:.36*sin(pi*(.2+.75*t)),'skin',14,10,.45,up=(0,-1,.4)); tube('hn',[(s*.5,-2.2,9.1),(s*.75,-1.6,10.2),(s*.95,-.6,10.6),(s*1.1,.15,10.1)],lambda t:.32*(1-t*.85),'horn',24,12); ell('n',(s*.28,-4.85,7.6),(.10,.07,.08),'pink',seg=10); ell('ck',(s*.95,-3.5,7.55),(.12,.3,.22),'pink',seg=12)
        tube('m',[(-.45,-4.70,7.10),(-.2,-4.86,7.0),(0,-4.88,7.06),(.2,-4.86,7.0),(.45,-4.70,7.10)],lambda t:.035,'eye',18,6); tube('bd',[(0,-4.2,6.85),(0,-4.3,6.1),(0,-4.05,5.5)],lambda t:.30*(1-t)+.03,'beard',14,10)
        grid('tk',lambda u,v:Vector(((u-.5)*1.7-.1,-5.0-.25*sin(u*3),7.05-v*.85+.1*u)),8,4,'paper'); grid('tk2',lambda u,v:Vector(((u-.5)*.55-.1,-5.28-.02*sin(u*3),6.92-v*.4)),4,2,'red')
    H=new(head); hd=join(H,'head')
    return [body,hd],[(0,0,0),(0,-1.6,7.0)]
o,p=dragonfish(); finish(o,[(0,y,0) for y in p],'/tmp/bl/out/dragonfish.glb',.17,4200,.28,True)
o,p=goat(); finish(o,p,'/tmp/bl/out/goat.glb',.085,9000,.8)
