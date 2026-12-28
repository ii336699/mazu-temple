# 雲霧茶譜（掛畫）：外框直接用「三寶魚拓」的模型改成直式，兩幅掛在一起是同一套。
# 用法：python3 teascroll.py <畫心.jpg> <treasures 資料夾>
#   一個一個零件看：長條（木軸、綠綾邊、掛繩）拉長縮短，小零件（金釘、流蘇、軸頭）整顆搬過去，不會變形
import sys, os, json, struct, numpy as np
art, d = sys.argv[1], sys.argv[2]
b = open(os.path.join(d, '04_DragonPrint.glb'), 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
T = {5126: ('<f4', 4), 5123: ('<u2', 2), 5125: ('<u4', 4), 5121: ('u1', 1)}; C = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def get(i):
    a = J['accessors'][i]; v = J['bufferViews'][a['bufferView']]; t, z = T[a['componentType']]; c = C[a['type']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0)
    return np.frombuffer(B, t, a['count'] * c, o).reshape(-1, c).copy(), a
# 舊的畫心：x ±.696、y -1.025～-.329；新的：.56 寬 × 1.12 高
CX, T0, B0 = .696, -.329, -1.025; NX, NH = .30, 1.20; DX, DY = NX - CX, -(NH - (T0 - B0)); MID = (T0 + B0) / 2; SC = .80
mx = lambda x: np.sign(x) * np.where(np.abs(x) > CX, np.abs(x) + DX, np.abs(x) * NX / CX)
my = lambda y: np.where(y > T0, y, np.where(y < B0, y + DY, T0 + (y - T0) * NH / (T0 - B0)))
buf, views, accs, prims = bytearray(), [], [], []
def put(a, target=None, kind=None, norm=False):
    while len(buf) % 4: buf.append(0)
    views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': a.nbytes, **({'target': target} if target else {})}); buf.extend(a.tobytes())
    ct = {'f4': 5126, 'u2': 5123, 'u4': 5125, 'u1': 5121}[a.dtype.str[1:]]
    x = {'bufferView': len(views) - 1, 'componentType': ct, 'count': len(a), 'type': {1: 'SCALAR', 2: 'VEC2', 3: 'VEC3', 4: 'VEC4'}[a.shape[1]]}
    if norm: x['normalized'] = True
    if kind == 'P': x['min'] = [float(v) for v in a.min(0)]; x['max'] = [float(v) for v in a.max(0)]
    accs.append(x); return len(accs) - 1
for p in J['meshes'][0]['primitives']:
    A = {k: get(i) for k, i in p['attributes'].items()}; P = A['POSITION'][0]; I = get(p['indices'])[0].astype(np.int64)
    if p['material'] != 2:
        # 同一個位置的點算同一點，分出一顆一顆的零件
        _, w = np.unique(np.round(P, 5), axis=0, return_inverse=True); w = w.ravel(); par = np.arange(w.max() + 1)
        def f(a):
            while par[a] != a: par[a] = par[par[a]]; a = par[a]
            return a
        for t in w[I.reshape(-1, 3)]:
            a, q, c = map(f, t); par[q] = a; par[f(c)] = a
        lab = np.array([f(v) for v in w]); keep, extra = np.ones(len(I) // 3, bool), []
        side = []
        for l in np.unique(lab):
            m = lab == l; lo, hi = P[m].min(0), P[m].max(0); c = (lo + hi) / 2; e = hi - lo; Q = P[m].copy()
            nx = mx(Q[:, 0]) if e[0] > .30 else Q[:, 0] + float(mx(c[0])) - c[0]
            ny = my(Q[:, 1]) if e[1] > .30 else Q[:, 1] + float(my(c[1])) - c[1]
            if c[1] < B0 + .02 and e[1] > .30: ny = Q[:, 1] + DY
            small = e.max() < .05
            if small and abs(c[1] - T0) < .09 or small and abs(c[1] - B0) < .09:
                side.append((l, 'h', c)) if abs(c[0]) < CX else side.append((l, 'c', c))
            elif small: side.append((l, 'v', c))
            P[m] = np.c_[nx, ny, Q[:, 2]]
        print(p['material'], '零件', len(np.unique(lab)), '小釘', [(k, len([1 for s in side if s[1] == k])) for k in 'hvc'])
        for k, ax in (('h', 0), ('v', 1)):
            S = [s for s in side if s[1] == k]
            for g in {round(float(s[2][1 - ax]), 2) for s in S}:
                R = sorted((s for s in S if round(float(s[2][1 - ax]), 2) == g), key=lambda s: s[2][ax]); print('  ', k, g, [round(float(s[2][ax]), 2) for s in R])
        A['POSITION'] = (P, A['POSITION'][1]); p['_lab'] = lab; p['_side'] = side
    else:
        P[:, 0] = np.sign(P[:, 0]) * NX; P[:, 1] = np.where(P[:, 1] < MID, T0 - NH, T0); A['POSITION'] = (P, A['POSITION'][1])
    p['_A'] = A; p['_I'] = I
if len(sys.argv) > 3: sys.exit()
for p in J['meshes'][0]['primitives']:
    A, I = p['_A'], p['_I']
    if p.get('_side'):
        lab, T3 = p['_lab'], I.reshape(-1, 3); P = A['POSITION'][0]; add = {k: [v[0]] for k, v in A.items()}; idx = []; drop = set(); base = len(P)
        for k, ax, cnt in (('h', 0, 6),):  # 上下邊的金釘重新排，間距才不會擠
            S = [s for s in p['_side'] if s[1] == k]
            for g in {round(float(s[2][1 - ax]), 2) for s in S}:
                R = [s for s in S if round(float(s[2][1 - ax]), 2) == g]; l = R[0][0]; m = np.flatnonzero(lab == l); tri = T3[lab[T3[:, 0]] == l]; re = {v: i for i, v in enumerate(m)}; Q = P[m]; mid = (Q.min(0) + Q.max(0)) / 2
                lo, hi = (-NX, NX) if ax == 0 else (T0 - NH, T0)
                for t in np.linspace(lo, hi, cnt):
                    V = Q.copy(); V[:, ax] += t - mid[ax]
                    for kk, v in A.items(): add[kk].append(V if kk == 'POSITION' else v[0][m])
                    idx.append(np.vectorize(re.get)(tri) + base); base += len(m)
                drop |= {s[0] for s in R}
        T3 = T3[~np.isin(lab[T3[:, 0]], list(drop))]; I = np.concatenate([T3.ravel()] + [i.ravel() for i in idx]); A = {k: (np.concatenate(add[k]).astype(v[0].dtype), v[1]) for k, v in A.items()}
        u, inv = np.unique(I, return_inverse=True); I = inv.ravel(); A = {k: (v[0][u], v[1]) for k, v in A.items()}
    P = A['POSITION'][0] * SC
    A['POSITION'] = (P.astype('<f4'), 0)
    at = {k: put(v[0], 34962, 'P' if k == 'POSITION' else None, bool(v[1] and v[1].get('normalized'))) for k, v in A.items()}
    prims.append({'attributes': at, 'indices': put(I.astype('<u2' if len(P) < 65535 else '<u4').reshape(-1, 1), 34963), 'material': p['material'], 'mode': 4})
img = open(art, 'rb').read()
while len(buf) % 4: buf.append(0)
views.append({'buffer': 0, 'byteOffset': len(buf), 'byteLength': len(img)}); buf.extend(img)
while len(buf) % 4: buf.append(0)
M = J['materials']; M[2]['name'] = '茶譜'
G = {'asset': {'version': '2.0', 'generator': 'tools/yunhu/teascroll.py'}, 'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': '07_TeaScroll'}], 'meshes': [{'name': '07_TeaScroll', 'primitives': prims}], 'materials': M, 'textures': J['textures'], 'samplers': J.get('samplers', [{}]), 'images': [{'mimeType': 'image/jpeg', 'bufferView': len(views) - 1, 'name': 'tea'}], 'accessors': accs, 'bufferViews': views, 'buffers': [{'byteLength': len(buf)}]}
j = json.dumps(G, ensure_ascii=False, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4)
open(os.path.join(d, '07_TeaScroll.glb'), 'wb').write(b'glTF' + struct.pack('<II', 2, 28 + len(j) + len(buf)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(buf), 0x004E4942) + bytes(buf))
P = np.concatenate([np.array([accs[q['attributes']['POSITION']]['min'], accs[q['attributes']['POSITION']]['max']]) for q in prims]); print('大小', (P.max(0) - P.min(0)).round(4), 'z 最小', P.min(0)[2].round(4), 28 + len(j) + len(buf), 'bytes')
