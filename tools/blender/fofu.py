# 石佛平安符：/tmp/bpyenv/bin/python fofu.py <布面.jpg> <輸出.glb>   高約 1（含繩圈和流蘇），正面朝 +Z（遊戲座標）
import bpy, bmesh, sys, math
from mathutils import Vector
art, out = sys.argv[-2:]
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene
def mat(n, c, r=.5, m=0., tex=None):
    q = bpy.data.materials.new(n); q.use_nodes = True; b = q.node_tree.nodes['Principled BSDF']; b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = m
    L = tuple(((v / 255) / 12.92 if v / 255 <= .04045 else ((v / 255 + .055) / 1.055) ** 2.4) for v in c) + (1,); b.inputs['Base Color'].default_value = L
    if tex: t = q.node_tree.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(tex); q.node_tree.links.new(t.outputs[0], b.inputs['Base Color'])
    return q
CLOTH, GOLD, RED, JADE = mat('cloth', (255, 255, 255), .72, 0, art), mat('gold', (236, 184, 82), .30, .35), mat('cord', (206, 34, 34), .62), mat('jade', (112, 200, 168), .22)
obs = []
def mesh(n, vs, fs, m, uv=None, smooth=True):
    me = bpy.data.meshes.new(n); me.from_pydata(vs, [], fs); me.materials.append(m)
    if uv:
        l = me.uv_layers.new(name='UVMap')
        for p in me.polygons:
            for li in p.loop_indices: l.data[li].uv = uv[me.loops[li].vertex_index]
    for p in me.polygons: p.use_smooth = smooth
    o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); obs.append(o); return o
# ---- 布袋：裡面塞了棉花，中間鼓、四邊收；上面兩個角斜斜折進去
A, B, D = .235, .320, .088; NX, NY = 16, 22
def pt(u, v, s):
    x, y = u * A, v * B; k = max(0, v - .70) / .30; x *= 1 - .30 * k * abs(u) ** 1.2                 # 上面收窄
    r = 1 - .10 * abs(u) ** 6 * abs(v) ** 6; x *= r; y *= r
    x *= 1 - .035 * (1 - v * v) * (1 if abs(u) > .5 else 0) * 0; e = (max(0, 1 - abs(u) ** 3.2) ** .55) * (max(0, 1 - abs(v) ** 3.6) ** .55)
    z = s * (D * e + .008) + .004 * math.sin(u * 9 + v * 3) * (1 - e) * s; return (x, -z, y)                # Blender：y 朝後 → 匯出 +Z 朝前
for s, off in ((1, 0), (-1, .5)):
    vs, uv, fs = [], [], []
    for j in range(NY + 1):
        for i in range(NX + 1):
            u, v = i / NX * 2 - 1, j / NY * 2 - 1; vs.append(pt(u, v, s)); uu = i / NX if s > 0 else 1 - i / NX; uv.append((off + .5 * (.012 + .976 * uu), .012 + .976 * j / NY))
    for j in range(NY):
        for i in range(NX):
            a = j * (NX + 1) + i; q = (a, a + 1, a + NX + 2, a + NX + 1); fs.append(q if s > 0 else q[::-1])
    mesh('cloth', vs, fs, CLOTH, uv)
def tube(pts, r, m, seg=6, close=False, taper=None):
    P = [Vector(p) for p in pts]; n = len(P); vs, fs = [], []; up = Vector((0, 1, 0))
    for i, p in enumerate(P):
        t = (P[(i + 1) % n] - P[i - 1]) if close else (P[min(n - 1, i + 1)] - P[max(0, i - 1)]); t.normalize(); a = t.cross(up); a = a.normalized() if a.length > 1e-4 else Vector((1, 0, 0)); b = t.cross(a).normalized(); up = -b if False else up
        q = r * (taper[i] if taper else 1)
        for k in range(seg): w = k / seg * 2 * math.pi; vs.append(p + a * math.cos(w) * q + b * math.sin(w) * q)
    for i in range(n if close else n - 1):
        for k in range(seg): j = (i + 1) % n; fs.append((i * seg + k, i * seg + (k + 1) % seg, j * seg + (k + 1) % seg, j * seg + k))
    if not close:
        fs.append(tuple(range(seg))); fs.append(tuple((n - 1) * seg + k for k in reversed(range(seg))))
    return mesh('tube', [tuple(v) for v in vs], fs, m)
# 邊上一圈金色的滾邊
E = []; N = 88
for i in range(N):
    t = i / N * 4; q = int(t); f = t - q; u, v = [(-1 + 2 * f, -1), (1, -1 + 2 * f), (1 - 2 * f, 1), (-1, 1 - 2 * f)][q]
    p = pt(u, v, 1); E.append((p[0] * 1.012, 0, p[2] * 1.008))
tube(E, .0105, GOLD, 5, True)
def lathe(prof, m, seg=12, at=(0, 0, 0)):
    vs, fs = [], []
    for r, z in prof:
        for k in range(seg): w = k / seg * 2 * math.pi; vs.append((at[0] + math.cos(w) * r, at[1] + math.sin(w) * r, at[2] + z))
    for i in range(len(prof) - 1):
        for k in range(seg): fs.append((i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k))
    o = mesh('lathe', vs, fs, m); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); return o
ball = lambda r, m, at, n=6, sq=1.: lathe([(max(.0004, math.sin(i / n * math.pi) * r), -math.cos(i / n * math.pi) * r * sq) for i in range(n + 1)], m, 10, at)
# ---- 袋口綁的平安結：四個圈，中間一顆金扣
top = B * .955; ky = -.075
for a, L, w in ((.62, .150, .050), (-.62, .150, .050), (2.30, .092, .036), (-2.30, .092, .036)):
    pts = []
    for i in range(18):
        t = i / 18 * 2 * math.pi; y = L * (.5 - .5 * math.cos(t)); x = w * math.sin(t) * (.55 + .45 * (y / L)); c, s = math.cos(a), math.sin(a); pts.append((x * c + y * s, ky - .010 * math.sin(t / 2), top + -x * s + y * c))
    tube(pts, .0118, RED, 6, True)
ball(.030, GOLD, (0, ky - .014, top), 6, .82)
# ---- 上面的掛繩，穿一顆玉珠
pts = []
for i in range(19):
    t = i / 18; y = .235 * math.sin(t * math.pi) ** .62; x = -.060 * math.cos(t * math.pi) * (1 - .15 * math.sin(t * math.pi)); pts.append((x * (1 if .12 < t < .88 else .55 + .45 * min(t, 1 - t) / .12), -.020, top + .118 + y))
tube([(0, -.040, top)] + [(-.012, -.030, top + .06)] + pts + [(.012, -.030, top + .06), (0, -.040, top)], .0112, RED, 6)
ball(.034, JADE, (0, -.026, top + .092), 7); 
for z in (.056, .128): lathe([(.0004, -.007), (.021, -.007), (.024, 0), (.021, .007), (.0004, .007)], GOLD, 10, (0, -.026, top + z))
# ---- 下面：金扣、玉珠、流蘇
bz = -B
ball(.020, GOLD, (0, 0, bz - .012), 5, .9); ball(.025, JADE, (0, 0, bz - .050), 6); lathe([(.0004, -.016), (.030, -.016), (.034, -.004), (.026, .010), (.0004, .014)], GOLD, 10, (0, 0, bz - .086))
R = []; M = 9
for i in range(M + 1): t = i / M; R.append((.026 + .019 * t ** .7, -.100 - .165 * t))
vs, fs = [], []; seg = 20
for j, (r, z) in enumerate(R):
    for k in range(seg): w = k / seg * 2 * math.pi; q = r * (1 + .10 * (1 if k % 2 else -1) * min(1, j / 2)); vs.append((math.cos(w) * q, math.sin(w) * q * .8, bz + z - (.008 if k % 2 and j == M else 0)))
for j in range(M):
    for k in range(seg): fs.append((j * seg + (k + 1) % seg, j * seg + k, (j + 1) * seg + k, (j + 1) * seg + (k + 1) % seg))
fs.append(tuple(M * seg + k for k in range(seg))); mesh('tassel', vs, fs, RED); lathe([(.034, -.006), (.036, 0), (.034, .006)], GOLD, 12, (0, 0, bz - .128))
for o in obs: o.select_set(True)
bpy.context.view_layer.objects.active = obs[0]; bpy.ops.object.join(); o = bpy.context.object; o.name = o.data.name = '08_BuddhaCharm'
o.data.materials.clear if False else None
print('三角形', sum(len(p.vertices) - 2 for p in o.data.polygons), '大小', [round(v, 3) for v in o.dimensions])
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=86, export_yup=True, use_selection=True)
