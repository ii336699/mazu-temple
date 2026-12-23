import bpy
bpy.ops.wm.open_mainfile(filepath='/tmp/bl/zhan.blend')
R={'skin':.16,'hair':.03,'robe':.09,'trim':.22,'inner':.3,'sash':.14,'skin2':.12,'cel':.22,'brow':.3,'eye':.3,'white':.2,'pants':.15,'shoe':.2,'tea':.2,'dark':.12,'mouth':.4}
by={}
for o in list(bpy.context.scene.objects):
    if o.type!='MESH': continue
    bpy.context.view_layer.objects.active=o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    by.setdefault(o.data.materials[0].name,[]).append(o)
n=0
for k,L in by.items():
    bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in L]; bpy.context.view_layer.objects.active=L[0]
    if len(L)>1: bpy.ops.object.join()
    o=L[0]; o.name=k; m=o.modifiers.new('d','DECIMATE'); m.ratio=R.get(k,.2); bpy.ops.object.modifier_apply(modifier='d'); t=sum(len(p.vertices)-2 for p in o.data.polygons); n+=t; print(k,t)
    o.scale=(.1,.1,.1); bpy.ops.object.transform_apply(scale=True)
print('total',n); zs=[(v.co.z) for o in bpy.context.scene.objects if o.type=='MESH' for v in o.data.vertices]; print('z',min(zs),max(zs))
bpy.ops.export_scene.gltf(filepath='/tmp/bl/xiaozhan.glb',export_format='GLB',export_yup=True)
