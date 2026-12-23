import bpy,sys,glob,math
from mathutils import Vector
names=sys.argv[1].split(','); out=sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
for i,n in enumerate(names):
    b=set(sc.objects); bpy.ops.import_scene.gltf(filepath=f'/tmp/bl/out/{n}.glb'); 
    for o in set(sc.objects)-b:
        if o.parent is None: o.location.x+=(i%8)*.78; o.location.y+=(i//8)*1.6; o.location.z+=(i//8)*.55
def area(l,t,e,sz,c):
    d=bpy.data.lights.new('a','AREA');d.energy=e;d.size=sz;d.color=c;o=bpy.data.objects.new('a',d);sc.collection.objects.link(o);o.location=l;o.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler()
cx=(min(len(names),8)-1)*.39; area((cx-2.5,-5,4),(cx,0,.5),260,2.5,(1,.94,.86)); area((cx+4,-3,2),(cx,0,.5),90,3,(.85,.93,1)); area((cx,4,4),(cx,0,.6),200,3,(1,.96,.9))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.70,.68,1);w.node_tree.nodes['Background'].inputs[1].default_value=.7
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c'));sc.collection.objects.link(cam);sc.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=min(len(names),8)*.79+.1;rows=(len(names)+7)//8
t=Vector((cx,0,.62+(rows-1)*.68));cam.location=t+Vector((-1.6,-9,1.0));cam.rotation_euler=(t-cam.location).to_track_quat('-Z','Y').to_euler();sc.render.engine='CYCLES';sc.cycles.samples=20;sc.cycles.use_denoising=True;sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=.3
RX=700 if len(names)<3 else 1500;sc.render.resolution_x=RX;sc.render.resolution_y=int(RX*(1.5 if rows==1 else 2.9)/cam.data.ortho_scale);sc.render.filepath=out;bpy.ops.render.render(write_still=True)
