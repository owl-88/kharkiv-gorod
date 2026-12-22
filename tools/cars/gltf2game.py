"""Переводить детальні машини (glTF зі Sketchfab, OBJ із Project Chrono / Webots) у формат гри: models/cars/<kind>.bin + jpg.
Формат такий самий, як у cars.bin (tools/cars/convert.py): кузов під фарбу, деталі, скло, передні фари, одне колесо й 4 місця коліс.
Модель спрощується до ваги, близької до Tesla Model 3 (tools/cars/simplify.cpp), колеса відокремлюються (за матеріалами або за циліндром навколо осі).
Запуск: python3 -I tools/cars/gltf2game.py ДЖЕРЕЛА models/cars [kind ...]
  ДЖЕРЕЛА — тека з підтеками моделей (як /mnt/project-files/kharkiv-cars: audi-a5-chrono, honda-crv-2023, ...).
Рамка гри: перед машини +Z, x>0 — лівий бік, y вгору, земля y=0. Автори й ліцензії — CREDITS.md і титри (08-ui-hero.js)."""
import sys, os, json, struct, base64, re, subprocess, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
HERE = os.path.dirname(os.path.abspath(__file__))
SIMP = os.path.join(HERE, 'simplify')
if not os.path.exists(SIMP) or os.path.getmtime(SIMP) < os.path.getmtime(SIMP + '.cpp'):
    subprocess.check_call(['g++', '-O2', '-std=c++17', '-o', SIMP, SIMP + '.cpp'])

# ---------------- читання ----------------
class Mat:
    def __init__(s, name, color=(1, 1, 1, 1), tex=None, emissive=0.0, metal=0.0, lin=False):
        s.name, s.color, s.tex, s.emissive, s.metal, s.lin = name, tuple(color), tex, emissive, metal, lin
    def srgb(s):
        c = np.clip(np.array(s.color[:3], float), 0, 1); return c ** (1 / 2.2) if s.lin else c

class Soup:
    """трикутники моделі: позиції, кутові uv (частки картинки, t — від верху), матеріал на трикутник"""
    def __init__(s): s.P = []; s.T = []; s.U = []; s.M = []; s.mats = []; s.names = []
    def add(s, P, tris, uv, mat, name=''):
        base = sum(len(p) for p in s.P); mi = len(s.mats); s.mats.append(mat)
        s.P.append(np.asarray(P, float)); s.T.append(np.asarray(tris, int) + base)
        s.U.append(np.asarray(uv, float).reshape(-1, 6)); s.M.append(np.full(len(tris), mi)); s.names.append(name)
    def done(s):
        s.P = np.concatenate(s.P); s.T = np.concatenate(s.T); s.U = np.concatenate(s.U); s.M = np.concatenate(s.M); return s

CT = {5120: 'i1', 5121: 'u1', 5122: '<i2', 5123: '<u2', 5125: '<u4', 5126: '<f4'}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}
def load_gltf(path):
    d = os.path.dirname(path); g = json.load(open(path)); bufs = []
    for b in g['buffers']:
        u = b['uri']; bufs.append(base64.b64decode(u.split(',', 1)[1]) if u.startswith('data:') else open(os.path.join(d, u), 'rb').read())
    def acc(i):
        a = g['accessors'][i]; bv = g['bufferViews'][a['bufferView']]; dt = np.dtype(CT[a['componentType']]); n = NC[a['type']]
        off = bv.get('byteOffset', 0) + a.get('byteOffset', 0); st = bv.get('byteStride', dt.itemsize * n)
        raw = np.frombuffer(bufs[bv['buffer']], np.uint8, count=st * (a['count'] - 1) + dt.itemsize * n, offset=off)
        out = np.lib.stride_tricks.as_strided(raw, (a['count'], dt.itemsize * n), (st, 1)).copy().view(dt).reshape(a['count'], n).astype(float)
        if a.get('normalized'): out /= {5120: 127, 5121: 255, 5122: 32767, 5123: 65535}[a['componentType']]
        return out
    mats = []
    for m in g.get('materials', []):
        pb = m.get('pbrMetallicRoughness', {}); tex = None
        if 'baseColorTexture' in pb:
            im = g['images'][g['textures'][pb['baseColorTexture']['index']]['source']]
            tex = os.path.join(d, im['uri']) if 'uri' in im else None
        em = m.get('emissiveFactor', [0, 0, 0]); emi = max(em) if ('emissiveTexture' in m or max(em) > 0) else 0
        col = list(pb.get('baseColorFactor', [1, 1, 1, 1]))
        if m.get('alphaMode') == 'BLEND' and len(col) == 4 and col[3] > .98: col[3] = .5
        mats.append(Mat(m.get('name', ''), col, tex, emi, pb.get('metallicFactor', 1.0), True))
    S = Soup()
    def mx(n):
        if 'matrix' in n: return np.array(n['matrix'], float).reshape(4, 4).T
        T = np.eye(4); T[:3, 3] = n.get('translation', [0, 0, 0]); x, y, z, w = n.get('rotation', [0, 0, 0, 1])
        R = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
        M = np.eye(4); M[:3, :3] = R * np.array(n.get('scale', [1, 1, 1])); return T @ M
    def walk(i, PM):
        n = g['nodes'][i]; M = PM @ mx(n)
        if 'mesh' in n:
            for pr in g['meshes'][n['mesh']]['primitives']:
                if pr.get('mode', 4) != 4: continue
                P = acc(pr['attributes']['POSITION']); P = P @ M[:3, :3].T + M[:3, 3]
                I = acc(pr['indices']).astype(int).reshape(-1, 3) if 'indices' in pr else np.arange(len(P)).reshape(-1, 3)
                if np.linalg.det(M[:3, :3]) < 0: I = I[:, ::-1]
                uv = acc(pr['attributes']['TEXCOORD_0']) if 'TEXCOORD_0' in pr['attributes'] else np.zeros((len(P), 2))
                mat = mats[pr['material']] if 'material' in pr else Mat('default')
                if 'COLOR_0' in pr['attributes'] and mat.tex is None:   # кольори у вершинах (RAV4): матеріал на кожен колір
                    C = acc(pr['attributes']['COLOR_0'])[:, :3]
                    if C.max() > 1.001: C = C / 255
                    tc = C[I].mean(1); q = np.round(tc * 24) / 24; keys, inv = np.unique(q, axis=0, return_inverse=True)
                    for k, col in enumerate(keys):
                        sel = I[inv.ravel() == k]
                        if len(sel): S.add(P, sel, np.zeros((len(sel), 6)), Mat('%s_vc%d' % (mat.name, k), (*(np.array(mat.color[:3]) * col), mat.color[3]), None, mat.emissive, mat.metal, mat.lin), n.get('name', ''))
                    continue
                S.add(P, I, uv[I].reshape(-1, 6), mat, n.get('name', ''))
        for c in n.get('children', []): walk(c, M)
    for r in g['scenes'][g.get('scene', 0)]['nodes']: walk(r, np.eye(4))
    return S.done()

def load_obj(paths, S=None, xf=None):
    """OBJ+MTL (Chrono, Webots); uv OBJ — v вгору -> t = 1 - v"""
    S = S or Soup()
    for path in paths:
        d = os.path.dirname(path); V = []; VT = []; mats = {}; cur = None; faces = {}
        for line in open(path, errors='ignore'):
            p = line.split()
            if not p: continue
            if p[0] == 'v': V.append([float(x) for x in p[1:4]])
            elif p[0] == 'vt': VT.append([float(x) for x in p[1:3]])
            elif p[0] == 'mtllib':
                mp = os.path.join(d, ' '.join(p[1:])); mn = None
                if os.path.exists(mp):
                    for l2 in open(mp, errors='ignore'):
                        q = l2.split()
                        if not q: continue
                        if q[0] == 'newmtl': mn = ' '.join(q[1:]); mats[mn] = Mat(mn)
                        elif q[0] == 'Kd' and mn: mats[mn].color = (float(q[1]), float(q[2]), float(q[3]), mats[mn].color[3])
                        elif q[0] == 'd' and mn: mats[mn].color = mats[mn].color[:3] + (float(q[1]),)
                        elif q[0] == 'Tr' and mn: mats[mn].color = mats[mn].color[:3] + (1 - float(q[1]),)
                        elif q[0] == 'map_Kd' and mn: mats[mn].tex = os.path.join(os.path.dirname(mp), q[-1].replace('\\', '/'))
                        elif q[0] == 'Ke' and mn and max(float(x) for x in q[1:4]) > 0: mats[mn].emissive = 1
            elif p[0] == 'usemtl': cur = ' '.join(p[1:])
            elif p[0] == 'f':
                cs = [c.split('/') for c in p[1:]]
                for k in range(1, len(cs) - 1):
                    tri = [cs[0], cs[k], cs[k + 1]]
                    faces.setdefault(cur, []).append([int(c[0]) for c in tri] + [int(c[1]) if len(c) > 1 and c[1] else 0 for c in tri])
        V = np.array(V); VT = np.array(VT) if VT else np.zeros((1, 2))
        if xf is not None: V = xf(V)
        for mn, F in faces.items():
            F = np.array(F); vi = F[:, :3]; vi = np.where(vi < 0, vi + len(V), vi - 1); ti = F[:, 3:]; ti = np.where(ti < 0, ti + len(VT), ti - 1)
            uv = VT[np.clip(ti, 0, len(VT) - 1)].copy(); uv[..., 1] = 1 - uv[..., 1]
            uv[ti < 0] = 0
            S.add(V, vi, uv.reshape(-1, 6), mats.get(mn, Mat(mn or 'default')), os.path.basename(path))
    return S

# ---------------- класи ----------------
PAINT, DET, GLASS, LIT, TAIL, WHEEL, DROP, PLATE = 'paint', 'det', 'glass', 'lit', 'tail', 'wheel', 'drop', 'plate'

def classify(S, rules, default=DET):
    """rules: [(regex по імені матеріалу або вузла, клас), ...] — перший збіг; інакше прозоре -> скло, інакше default"""
    cm = []
    for i, m in enumerate(S.mats):
        nm = (m.name + ' | ' + S.names[i]).lower() + ' #%d' % i; c = None
        for rx, cl in rules:
            if re.search(rx, nm): c = cl; break
        if c is None: c = GLASS if m.color[3] < .9 else default
        cm.append(c)
    return np.array(cm, object)[S.M]

# ---------------- спрощення й нормалі ----------------
def simplify(P, T, U, target, keepUV):
    if len(T) <= target: return P, T, U
    q = np.round(P / 2e-4).astype(np.int64); _, first, inv = np.unique(q, axis=0, return_index=True, return_inverse=True)
    Pw = P[first]; Tw = inv.ravel()[T]
    keep = (Tw[:, 0] != Tw[:, 1]) & (Tw[:, 1] != Tw[:, 2]) & (Tw[:, 0] != Tw[:, 2]); Tw, U = Tw[keep], U[keep]
    _, fi = np.unique(np.sort(Tw, 1), axis=0, return_index=True); fi = np.sort(fi); Tw, U = Tw[fi], U[fi]   # однакові трикутники двічі (Chrono) — один
    inp = struct.pack('<4i', len(Pw), len(Tw), int(target), int(keepUV)) + Pw.astype('<f4').tobytes() + Tw.astype('<i4').tobytes() + U.astype('<f4').tobytes()
    out = subprocess.run([SIMP], input=inp, capture_output=True, check=True).stdout
    nv, nt = struct.unpack('<2i', out[:8]); o = 8
    P2 = np.frombuffer(out, '<f4', nv * 3, o).reshape(-1, 3).astype(float); o += nv * 12
    T2 = np.frombuffer(out, '<i4', nt * 3, o).reshape(-1, 3).astype(int); o += nt * 12
    U2 = np.frombuffer(out, '<f4', nt * 6, o).reshape(-1, 6).astype(float)
    return P2, T2, U2

VIS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'visible')
def visible(S, mask, res=1536, ndir=48):
    """трикутники маски, які видно ззовні (скло непрозоре); дрібні, всі вершини яких належать видимим, теж лишаються"""
    idx = np.nonzero(mask)[0]; T = S.T[idx]
    inp = struct.pack('<4i', len(S.P), len(T), res, ndir) + S.P.astype('<f4').tobytes() + T.astype('<i4').tobytes()
    v = np.frombuffer(subprocess.run([VIS], input=inp, capture_output=True, check=True).stdout, np.uint8).astype(bool)
    q = np.round(S.P / 2e-4).astype(np.int64); _, inv = np.unique(q, axis=0, return_inverse=True); W = inv.ravel()[T]
    vv = np.zeros(inv.max() + 1, bool); vv[W[v].ravel()] = True
    v = v | vv[W].all(1)
    out = np.zeros(len(S.T), bool); out[idx[v]] = True; return out

def cluster(P, T, target):
    """спрощення злиттям вершин у кубічних клітинках (розмір підбирається під ціль); вершина клітинки — середнє"""
    used = np.unique(T); ext = np.ptp(P[used], 0).max(); lo, hi = ext * 1e-4, ext; best = None
    for _ in range(22):
        h = (lo * hi) ** .5; q = np.floor(P[used] / h).astype(np.int64); _, inv = np.unique(q, axis=0, return_inverse=True); inv = inv.ravel()
        m = np.full(len(P), -1); m[used] = inv; T2 = m[T]
        ok = (T2[:, 0] != T2[:, 1]) & (T2[:, 1] != T2[:, 2]) & (T2[:, 0] != T2[:, 2]); T2 = T2[ok]
        T2 = np.unique(np.sort(T2, 1), axis=0, return_index=True)[1]; T2 = m[T][ok][np.sort(T2)]
        if len(T2) > target: lo = h
        else:
            hi = h; nv = inv.max() + 1; P2 = np.zeros((nv, 3)); np.add.at(P2, inv, P[used]); P2 /= np.bincount(inv, minlength=nv)[:, None]; best = (P2, T2)
    return best

def reproj_uv(P2, T2, P, T, U):
    """uv для спрощених трикутників: кожен бере один вихідний трикутник (найближчий центр, схожа нормаль) і проєктує кути на його площину"""
    def cn(PP, TT):
        a, b, c = PP[TT[:, 0]], PP[TT[:, 1]], PP[TT[:, 2]]; n = np.cross(b - a, c - a)
        return (a + b + c) / 3, n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-12)
    C2, N2 = cn(P2, T2); C, N = cn(P, T); best = np.zeros(len(T2), int)
    for i in range(0, len(T2), 256):
        d = ((C2[i:i + 256, None, :] - C[None]) ** 2).sum(-1); d += (N2[i:i + 256] @ N.T < .3) * 1e6; best[i:i + 256] = d.argmin(1)
    out = np.zeros((len(T2), 6))
    a, b, c = P[T[best, 0]], P[T[best, 1]], P[T[best, 2]]; uv = U[best].reshape(-1, 3, 2)
    v0, v1 = b - a, c - a; d00 = (v0 * v0).sum(1); d01 = (v0 * v1).sum(1); d11 = (v1 * v1).sum(1); den = np.maximum(d00 * d11 - d01 * d01, 1e-18)
    for k in range(3):
        v2 = P2[T2[:, k]] - a; d20 = (v2 * v0).sum(1); d21 = (v2 * v1).sum(1)
        w1 = (d11 * d20 - d01 * d21) / den; w2 = (d00 * d21 - d01 * d20) / den
        w1 = np.clip(w1, -.5, 1.5); w2 = np.clip(w2, -.5, 1.5); w0 = 1 - w1 - w2
        out[:, k * 2:k * 2 + 2] = w0[:, None] * uv[:, 0] + w1[:, None] * uv[:, 1] + w2[:, None] * uv[:, 2]
    return out

def simplify_mat(P, T, U, target, keepUV, Mt, mats, clus=False):
    """як simplify, але коли шви uv між матеріалами не дають дійти до цілі — кожен матеріал окремо (частка цілі за кількістю)"""
    P2, T2, U2 = simplify(P, T, U, target, keepUV)
    if not keepUV and clus and len(T2) > target * 1.5:
        P2, T2 = cluster(P, T, target); return P2, T2, np.repeat(U[:1], len(T2), 0)
    if not keepUV or len(T2) <= target * 1.15: return P2, T2, U2
    PP, TT, UU = [], [], []; n = 0
    for mi in np.unique(Mt):
        k = Mt == mi; m = mats[mi]; tx = bool(m.tex and tex_std(m.tex) > 6)
        tg = max(60 if tx else 8, int(round(target * k.sum() / len(T))))
        a, b, c = simplify(P, T[k], U[k], tg, 1 if tx else 0)
        if tx and len(b) > tg * 1.5:  # шви uv тримають сітку: спрощуємо без них, uv беремо з найближчого вихідного трикутника
            a, b, _ = simplify(P, T[k], U[k], tg, 0); c = reproj_uv(a, b, P, T[k], U[k])
        if clus and len(b) > tg * 1.5:  # багато окремих шматків і неманіфолдних вершин (протектор, спиці) — злиття вершин у клітинках
            a, b = cluster(P, T[k], tg); c = reproj_uv(a, b, P, T[k], U[k]) if tx else None
        if not tx: c = np.repeat(U[k][:1], len(b), 0)
        PP.append(a); TT.append(b + n); UU.append(c); n += len(a)
    return np.concatenate(PP), np.concatenate(TT), np.concatenate(UU)

def finish(P, T, U, crease=.7):
    """вершина = (позиція, uv, згладжена в межах кута crease нормаль); повертає P, N, UV, I"""
    a, b, c = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1); ok = ar > 1e-14; T, U, fn, ar = T[ok], U[ok], fn[ok], ar[ok]; fn = fn / ar[:, None]
    cos = np.cos(crease); inc = {}
    for f, t in enumerate(T):
        for k in range(3): inc.setdefault(int(t[k]), []).append(f)
    grp = {}
    for p, L in inc.items():
        F = np.array(L); d = fn[F] @ fn[F].T; par = list(range(len(L)))
        def fd(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        for i in range(len(L)):
            for j in range(i + 1, len(L)):
                if d[i, j] >= cos: par[fd(i)] = fd(j)
        acc = {}
        for i in range(len(L)): r = fd(i); acc[r] = acc.get(r, 0) + fn[L[i]] * ar[L[i]]
        for i in range(len(L)): n = acc[fd(i)]; grp[(p, L[i])] = (fd(i), n / max(np.linalg.norm(n), 1e-12))
    vid = {}; pos = []; nrm = []; uvs = []; idx = []
    for f, t in enumerate(T):
        for k in range(3):
            p = int(t[k]); g, n = grp[(p, f)]; uv = (round(U[f, 2 * k], 5), round(U[f, 2 * k + 1], 5)); key = (p, uv, g)
            if key not in vid: vid[key] = len(pos); pos.append(P[p]); nrm.append(n); uvs.append(uv)
            idx.append(vid[key])
    return np.array(pos), np.array(nrm), np.array(uvs), np.array(idx).reshape(-1, 3)

# ---------------- атлас ----------------
def mat_image(m, cell):
    """клітинка атласу: текстура (зменшена) × колір або суцільний колір; повертає (картинка, суцільна?)"""
    col = m.srgb()
    if m.tex and os.path.exists(m.tex):
        try:
            im = Image.open(m.tex).convert('RGB').resize((cell, cell), Image.LANCZOS)
            a = np.asarray(im, float) * col; return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)), False
        except Exception: pass
    c = tuple(int(round(min(1, max(0, x)) * 255)) for x in col)
    return Image.new('RGB', (8, 8), c), True

def build_atlas(S, tris_mask, size, cell_tex):
    """атлас для трикутників класу: суцільні кольори — клітинки 16×16, текстури — 128 + поле 8 (кратно 16, щоб jpeg не змішував сусідів);
    повертає (картинка, нові кутові uv гри для цих трикутників)"""
    T = np.nonzero(tris_mask)[0]; used = np.unique(S.M[T]); ims = {}; seen = {}; crop = {}
    for mi in used:
        m = S.mats[mi]; U = S.U[T][S.M[T] == mi]
        inrange = m.tex and U.size and U.min() > -.02 and U.max() < 1.02 and os.path.exists(m.tex)
        col = m.srgb()
        if m.metal > .5: col = .35 + .65 * col          # метал у грі матовіший — світліше, щоб диски й хром не чорніли
        if inrange and tex_std(m.tex) > 6:
            uu, tt = np.clip(U[:, 0::2], 0, 1), np.clip(U[:, 1::2], 0, 1)
            box = (max(0, uu.min() - .01), max(0, tt.min() - .01), min(1, uu.max() + .01), min(1, tt.max() + .01))
            if box[2] - box[0] < .02 or box[3] - box[1] < .02: box = (0, 0, 1, 1)
            key = (m.tex, tuple(np.round(col, 3)), tuple(np.round(box, 3)))
            if key in seen: ims[mi] = ims[seen[key]]; crop[mi] = box; continue
            try:
                im = Image.open(m.tex).convert('RGB'); W0, H0 = im.size
                im = im.crop((int(box[0] * W0), int(box[1] * H0), max(int(box[0] * W0) + 1, int(np.ceil(box[2] * W0))), max(int(box[1] * H0) + 1, int(np.ceil(box[3] * H0)))))
                im = im.resize((cell_tex, cell_tex), Image.LANCZOS); ims[mi] = (Image.fromarray(np.clip(np.asarray(im, float) * col, 0, 255).astype(np.uint8)), False); seen[key] = mi; crop[mi] = box; continue
            except Exception: pass
        if m.tex: col = col * avg_tex(m.tex)
        ims[mi] = (Image.new('RGB', (16, 16), tuple(int(round(min(1, max(0, x)) * 255)) for x in col)), True)
    order = sorted(used, key=lambda mi: -ims[mi][0].size[0]); x = y = sh = 0; A = Image.new('RGB', (size, size), (128, 128, 128)); cells = {}
    for mi in order:
        sh_mi = next((o for o in cells if ims[o] is ims[mi]), None)
        if sh_mi is not None: cells[mi] = cells[sh_mi]; continue
        im, solid = ims[mi]; pad = 0 if solid else 8; w, h = im.size; W, Hh = w + 2 * pad, h + 2 * pad
        if x + W > size: x = 0; y += sh; sh = 0
        if y + Hh > size:
            if size >= 2048: raise SystemExit('атлас замалий')
            return build_atlas(S, tris_mask, size * 2, cell_tex)
        if not solid: A.paste(im.resize((W, Hh)), (x, y))
        A.paste(im, (x + pad, y + pad)); cells[mi] = (x + pad, y + pad, w, h, solid); x += W; sh = max(sh, Hh)
    NU = np.zeros((len(T), 6))
    for j, t in enumerate(T):
        cx, cy, w, h, solid = cells[S.M[t]]
        for k in range(3):
            if solid: s, tt = 0.5, 0.5
            else:
                b = crop.get(S.M[t], (0, 0, 1, 1))
                s = np.clip((np.clip(S.U[t, 2 * k], 0, 1) - b[0]) / (b[2] - b[0]), 0, 1); tt = np.clip((np.clip(S.U[t, 2 * k + 1], 0, 1) - b[1]) / (b[3] - b[1]), 0, 1)
            NU[j, 2 * k] = (cx + .5 + s * (w - 1)) / size; NU[j, 2 * k + 1] = 1 - (cy + .5 + tt * (h - 1)) / size
    return A, NU

_avg = {}; _std = {}
def tex_std(p):
    if p not in _std:
        try: _std[p] = np.asarray(Image.open(p).convert('RGB').resize((32, 32)), float).reshape(-1, 3).std(0).max()
        except Exception: _std[p] = 0
    return _std[p]
def avg_tex(p):
    if p not in _avg:
        try: _avg[p] = np.asarray(Image.open(p).convert('RGB').resize((16, 16)), float).reshape(-1, 3).mean(0) / 255
        except Exception: _avg[p] = np.ones(3)
    return _avg[p]

# ---------------- збирання ----------------
BLOB = bytearray()
def put(arr):
    global BLOB
    while len(BLOB) % 4: BLOB += b'\0'
    o = len(BLOB); BLOB += arr.tobytes(); return o
def pack(P, N, UV, I):
    uv0 = UV.min(0); uvs = np.maximum(UV.max(0) - uv0, 1e-6)
    return dict(n=len(P), t=len(I), pos=put(P.astype('<f4')), nrm=put(np.clip(np.round(N * 127), -127, 127).astype('i1')),
                uv=put(np.round((UV - uv0) / uvs * 65535).astype('<u2')), uv0=uv0.tolist(), uvs=uvs.tolist(),
                idx=put(I.astype('<u2' if len(P) < 65536 else '<u4')), i32=int(len(P) >= 65536))
def empty(): return dict(n=0, t=0, pos=put(np.zeros(0, '<f4')), nrm=0, uv=0, uv0=[0, 0], uvs=[1, 1], idx=0, i32=0)

def to_game(S, cls, L_real, rot=None):
    """поворот до рамки гри (перед +Z за передніми фарами), масштаб до довжини L_real, земля y=0 (низ коліс)"""
    P = S.P.copy()
    if rot is not None: P = P @ np.array(rot, float).T
    ext = P.max(0) - P.min(0); ax = 0 if ext[0] > ext[2] else 2; c = (P.max(0) + P.min(0)) / 2
    def ctr(mask): return P[S.T[mask].ravel()].mean(0) if mask.any() else None
    fl, rl = ctr(cls == LIT), ctr(cls == TAIL)
    ref = fl - (rl if rl is not None else c) if fl is not None else (c - rl if rl is not None else np.ones(3))
    sg = 1.0 if ref[ax] >= 0 else -1.0
    # довга вісь у бік передніх фар -> +Z; поворот навколо Y (права трійка лишається: x>0 — лівий бік)
    R = np.array([[0, 0, -sg], [0, 1, 0], [sg, 0, 0]]) if ax == 0 else np.array([[sg, 0, 0], [0, 1, 0], [0, 0, sg]])
    P = P @ R.T
    sc = L_real / (P[:, 2].max() - P[:, 2].min()) if L_real else 1.0
    P = P * sc; P[:, 0] -= (P[:, 0].max() + P[:, 0].min()) / 2; P[:, 2] -= (P[:, 2].max() + P[:, 2].min()) / 2
    S.P = P; return sc

def wheel_split(S, cls, wheels=None, r=None, w=None):
    """клас WHEEL: або за матеріалами (cls уже WHEEL), або циліндри навколо осей (wheels=[x,y,z] лівого переднього ... , r, w)"""
    C = S.P[S.T].mean(1)
    if wheels is not None:
        Pt = S.P[S.T]
        for (x, y, z) in wheels:
            sx = np.sign(x); dyz = np.hypot(Pt[..., 1] - y, Pt[..., 2] - z).max(1)
            inx = ((Pt[..., 0] * sx) > abs(x) - w).all(1) & ((Pt[..., 0] * sx) < abs(x) + .03).all(1)
            m = (dyz < r) & inx & (cls != GLASS)
            cls[m] = WHEEL
    wm = cls == WHEEL; Cw = C[wm]
    q = [(Cw[:, 0] > 0) & (Cw[:, 2] > 0), (Cw[:, 0] < 0) & (Cw[:, 2] > 0), (Cw[:, 0] > 0) & (Cw[:, 2] < 0), (Cw[:, 0] < 0) & (Cw[:, 2] < 0)]
    cen = []
    for k in range(4):
        Pk = S.P[S.T[wm][q[k]].ravel()]; mn, mx = Pk.min(0), Pk.max(0); c = (mn + mx) / 2
        c[1] = mn[1] + (mx[1] - mn[1]) / 2; cen.append(c)
    return wm, q, cen

def build(kind, S, cls, out, L_real=None, rot=None, wheel_cyl=None, targets=None, crease=.7, wheel_from=None, paint_tex=None):
    global BLOB
    BLOB = bytearray(); targets = targets or {}
    sc = to_game(S, cls, L_real, rot); S.P[:, 1] -= S.P[:, 1].min()
    if wheel_cyl: wheel_cyl = dict(wheels=[[a * 1 for a in p] for p in wheel_cyl['wheels']], r=wheel_cyl['r'], w=wheel_cyl['w'])
    wm, q, cen = wheel_split(S, cls, **(wheel_cyl or {}))
    ground = np.mean([S.P[S.T[wm][q[k]].ravel()][:, 1].min() for k in range(4)])
    S.P[:, 1] -= ground; cen = [c - np.array([0, ground, 0]) for c in cen]
    H = {}
    # кузов під фарбу: біла картинка, uv у центр
    for part, cl in [('coachwork', [PAINT]), ('details', [DET, TAIL]), ('windows', [GLASS]), ('frontlights', [LIT])]:
        mk = np.isin(cls, cl); T = S.T[mk]
        if not len(T): H[part] = empty(); continue
        if part == 'details':
            A, NU = build_atlas(S, mk, 256, 128); A.save(os.path.join(out, kind + '_det.jpg'), quality=90, optimize=True, subsampling=0)
            U = NU; keep = 1
        else: U = np.full((len(T), 6), .5); keep = 0
        P2, T2, U2 = simplify_mat(S.P, T, U, targets.get(part, {'coachwork': 5300, 'details': 2600, 'windows': 540, 'frontlights': 220}[part]), keep, S.M[mk], S.mats, clus=part == 'frontlights')
        P3, N3, UV3, I3 = finish(P2, T2, U2, crease); H[part] = pack(P3, N3, UV3, I3); print(kind, part, len(T), '->', len(I3))
    Image.new('RGB', (16, 16), (255, 255, 255)).save(os.path.join(out, kind + '_body.jpg'), quality=90)
    # колесо: лівий передній, центр у осі
    sel = np.nonzero(wm)[0][q[0]]; c0 = cen[0]
    msk = np.zeros(len(S.T), bool); msk[sel] = True
    A, NU = build_atlas(S, msk, 128, 128); A.save(os.path.join(out, kind + '_wheel.jpg'), quality=90, optimize=True, subsampling=0)
    Pw = S.P - c0
    P2, T2, U2 = simplify_mat(Pw, S.T[msk], NU, targets.get('wheel', 1000), 1, S.M[msk], S.mats, clus=True)
    P3, N3, UV3, I3 = finish(P2, T2, U2, .6); H['wheel'] = pack(P3, N3, UV3, I3); print(kind, 'wheel', msk.sum(), '->', len(I3))
    # 4 колеса симетрично: середні з лівого/правого
    fz = (cen[0][2] + cen[1][2]) / 2; rz = (cen[2][2] + cen[3][2]) / 2; fx = (abs(cen[0][0]) + abs(cen[1][0])) / 2; rx = (abs(cen[2][0]) + abs(cen[3][0])) / 2
    fy = (cen[0][1] + cen[1][1]) / 2; ry = (cen[2][1] + cen[3][1]) / 2
    H['wheels'] = [[round(fx, 3), round(fy, 3), round(fz, 3)], [round(-fx, 3), round(fy, 3), round(fz, 3)], [round(rx, 3), round(ry, 3), round(rz, 3)], [round(-rx, 3), round(ry, 3), round(rz, 3)]]
    body = S.P[S.T[np.isin(cls, [PAINT, DET, TAIL, GLASS, LIT, WHEEL])].ravel()]
    H['box'] = [body.min(0).round(3).tolist(), body.max(0).round(3).tolist()]
    H['tex'] = dict(body=kind + '_body.jpg', det=kind + '_det.jpg', wheel=kind + '_wheel.jpg')
    # місця ліхтарів, номерів і снігу — для C3LT
    H['lt'] = lights_layout(S, cls, H['box'])
    h = json.dumps({kind: H}, separators=(',', ':')).encode()
    while (4 + len(h)) % 4: h += b' '
    with open(os.path.join(out, kind + '.bin'), 'wb') as f: f.write(struct.pack('<I', len(h))); f.write(h); f.write(BLOB)
    tot = sum(H[p]['t'] for p in ['coachwork', 'details', 'windows', 'frontlights']) + 4 * H['wheel']['t']
    print(kind, 'bin', os.path.getsize(os.path.join(out, kind + '.bin')), 'bytes, трикутників з колесами', tot, 'масштаб', round(sc, 4), 'box', H['box'], 'wheels', H['wheels'])
    return H

def lights_layout(S, cls, box):
    (x0, y0, z0), (x1, y1, z1) = box; C = S.P[S.T].mean(1)
    def bb(mask, side=None):
        Pm = S.P[S.T[mask].ravel()]
        if side is not None: Pm = Pm[(Pm[:, 0] * side) > 0]
        return (Pm.min(0), Pm.max(0)) if len(Pm) else None
    out = {}
    tl = bb(cls == TAIL, 1)
    if tl is not None:
        mn, mx = tl; out['brk'] = [round((mn[0] + mx[0]) / 2, 3), round((mn[1] + mx[1]) / 2, 3), round(mn[2] - .005, 3), round(min(.32, mx[0] - mn[0]), 3), .08]
    else: out['brk'] = [round(x1 * .7, 3), round(y1 * .62, 3), round(z0 - .005, 3), .28, .08]
    fl = bb(cls == LIT, 1)
    fr = [round(fl[1][0] - .03, 3), round((fl[0][1] + fl[1][1]) / 2, 3), round(fl[1][2] - .02, 3)] if fl else [round(x1 * .8, 3), .75, round(z1 - .05, 3)]
    out['ind'] = [fr, [out['brk'][0] + .05, out['brk'][1] + .04, out['brk'][2] + .03]]
    pl = []
    for side in (1, -1):
        m = (cls == PLATE) & ((C[:, 2] * side) > 0)
        if m.any():
            Pm = S.P[S.T[m].ravel()]; pl.append([round((Pm[:, 1].min() + Pm[:, 1].max()) / 2, 3), round(Pm[:, 2].max() + .006 if side > 0 else Pm[:, 2].min() - .006, 3)])
        else:
            # бампер по центру: найдальша точка кузова на висоті 0,4–0,55 м
            pm = np.isin(cls, [PAINT, DET]); Pm = S.P[S.T[pm].ravel()]; Pm = Pm[(abs(Pm[:, 0]) < .3) & (Pm[:, 1] > .35) & (Pm[:, 1] < .6)]
            z = Pm[:, 2].max() + .006 if side > 0 else Pm[:, 2].min() - .006; pl.append([.47, round(z, 3)])
    out['plate'] = pl
    # сніг: дах (найвища частина), капот (перед), кришка багажника (якщо задній звис нижчий за дах)
    # DET теж: дах буває чорним (дві фарби, RAV4)
    pm = np.isin(cls, [PAINT, GLASS, DET]); Pm = S.P[S.T[pm].ravel()]; Pm = Pm[abs(Pm[:, 0]) < .3]
    zs = np.linspace(z0, z1, 40); top = np.array([Pm[(Pm[:, 2] >= a) & (Pm[:, 2] < b)][:, 1].max() if ((Pm[:, 2] >= a) & (Pm[:, 2] < b)).any() else 0 for a, b in zip(zs[:-1], zs[1:])]); zc = (zs[:-1] + zs[1:]) / 2
    roof = top > top.max() - .06; rz0, rz1 = zc[roof].min(), zc[roof].max(); W = (x1 - x0)
    snow = [[round(W * .55, 2), .07, round(rz1 - rz0 + .2, 2), round(top.max() + .01, 3), round((rz0 + rz1) / 2, 3), 0]]
    hood = (zc > z1 - (z1 - z0) * .26) & (zc < z1 - .15) & (top < top.max() - .3) & (top > .5)  # без лобового скла
    if hood.any():
        hz, hy = zc[hood], top[hood]; k = np.polyfit(hz, hy, 1)[0]
        snow.append([round(W * .58, 2), .05, round((hz.max() - hz.min()) * .8, 2), round(hy.mean() + .005, 3), round(hz.mean() - .05, 3), round(float(-np.arctan(k)), 3)])  # капот: коротше й нижче — на гнутому капоті прямий шар висів над носом  # rotateX(+) опускає перед: капот униз до носа = додатний кут
    trunk = (zc < z0 + (z1 - z0) * .16) & (zc > z0 + .15)
    if trunk.any() and top.max() - .9 < top[trunk].mean() < top.max() - .25:
        tz, ty = zc[trunk], top[trunk]; snow.append([round(W * .5, 2), .05, round(tz.max() - tz.min() + .05, 2), round(ty.mean() + .02, 3), round(tz.mean(), 3), 0])
    out['snow'] = snow
    return out

# ---------------- перегляд для перевірки ----------------
CLSCOL = {PAINT: (.2, .45, .9), DET: (.55, .55, .55), GLASS: (.1, .9, .9), LIT: (1, 1, .3), TAIL: (.9, .1, .1), WHEEL: (.15, .8, .2), DROP: (1, 0, 1), PLATE: (1, .6, 0)}
def dump_cls(S, cls, path, show_drop=False):
    with open(path, 'w') as f, open(path[:-4] + '.mtl', 'w') as m:
        f.write('mtllib %s\n' % os.path.basename(path[:-4] + '.mtl'))
        for k, c in CLSCOL.items(): m.write('newmtl %s\nKd %f %f %f\n' % (k, *c))
        for p in S.P: f.write('v %.4f %.4f %.4f\n' % tuple(p))
        for k in CLSCOL:
            if k == DROP and not show_drop: continue
            f.write('usemtl %s\n' % k)
            for t in S.T[cls == k]: f.write('f %d %d %d\n' % tuple(t + 1))

def dump_bin(path, out_obj, col=(.75, .1, .1)):
    """models/cars/<kind>.bin -> OBJ+MTL з текстурами (для перегляду в браузері)"""
    b = open(path, 'rb').read(); n = struct.unpack('<I', b[:4])[0]; H = json.loads(b[4:4 + n]); o = 4 + n; kind = list(H)[0]; h = H[kind]; d = os.path.dirname(path)
    def geo(m):
        if not m['t']: return None
        P = np.frombuffer(b, '<f4', m['n'] * 3, o + m['pos']).reshape(-1, 3); q = np.frombuffer(b, '<u2', m['n'] * 2, o + m['uv']).reshape(-1, 2) / 65535 * m['uvs'] + m['uv0']
        I = np.frombuffer(b, '<u4' if m['i32'] else '<u2', m['t'] * 3, o + m['idx']).reshape(-1, 3); return P, q, I
    parts = [('coachwork', 'paint', None), ('details', 'det', h['tex']['det']), ('windows', 'glass', None), ('frontlights', 'lit', None)]
    wg = geo(h['wheel'])
    for (x, y, z) in h['wheels']:
        P, q, I = wg; P = P.copy()
        if x < 0: P[:, 0] *= -1; P[:, 2] *= -1
        parts.append(((P + [x, y, z], q, I), 'wheel', h['tex']['wheel']))
    with open(out_obj, 'w') as f, open(out_obj[:-4] + '.mtl', 'w') as m:
        f.write('mtllib %s\n' % os.path.basename(out_obj[:-4] + '.mtl'))
        m.write('newmtl paint\nKd %f %f %f\nnewmtl glass\nKd .05 .07 .09\nnewmtl lit\nKd 1 .97 .85\nnewmtl det\nKd 1 1 1\nmap_Kd %s\nnewmtl wheel\nKd 1 1 1\nmap_Kd %s\n' % (*col, h['tex']['det'], h['tex']['wheel']))
        base = 1
        for part, mt, tx in parts:
            g = geo(h[part]) if isinstance(part, str) else part
            if g is None: continue
            P, q, I = g; f.write('usemtl %s\n' % mt)
            for p in P: f.write('v %.4f %.4f %.4f\n' % tuple(p))
            for t in q: f.write('vt %.5f %.5f\n' % tuple(t))
            for t in I: a, bb, c = t + base; f.write('f %d/%d %d/%d %d/%d\n' % (a, a, bb, bb, c, c))
            base += len(P)
    return h
