"""Переводить реалістичні машини в models/cars/cars.bin (+ текстури jpg).
Джерела (див. CREDITS.md): Webots — Tesla Model 3 (CC BY 4.0), Mercedes-Benz Sprinter (Apache 2.0).
Запуск: python3 -I tools/cars/convert.py ШЛЯХ_ДО_webots/projects/vehicles/protos models/cars
Рамка гри: перед машини +Z, x>0 — лівий бік, y вгору, земля y=0."""
import sys, os, json, struct, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import wrl
from PIL import Image, ImageChops

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)

def normals(P, UV, tris, crease):
    """вершина = (позиція, uv, згладжена нормаль у межах кута crease)"""
    a, b, c = P[tris[:, 0]], P[tris[:, 1]], P[tris[:, 2]]
    fn = np.cross(b - a, c - a); ar = np.linalg.norm(fn, axis=1, keepdims=True); fn = fn / np.maximum(ar, 1e-12)
    keep = ar[:, 0] > 1e-12; tris, fn, ar = tris[keep], fn[keep], ar[keep]
    # грані навколо кожної позиції
    inc = {}
    for f, t in enumerate(tris):
        for k in range(3): inc.setdefault(t[k], []).append(f)
    cos = np.cos(crease)
    grp = {}   # (позиція, грань) -> згладжена нормаль: грані біля позиції в одну групу, якщо між ними кут < crease
    for p, L in inc.items():
        par = list(range(len(L)))
        def fd(i):
            while par[i] != i: par[i] = par[par[i]]; i = par[i]
            return i
        F = np.array(L); d = fn[F] @ fn[F].T
        for i in range(len(L)):
            for j in range(i + 1, len(L)):
                if d[i, j] >= cos: par[fd(i)] = fd(j)
        acc = {}
        for i in range(len(L)): r = fd(i); acc[r] = acc.get(r, 0) + fn[L[i]] * ar[L[i]]
        for i in range(len(L)):
            n = acc[fd(i)]; grp[(p, L[i])] = (fd(i), n / max(np.linalg.norm(n), 1e-12))
    verts = {}; pos = []; nrm = []; uv = []; idx = []
    for f, t in enumerate(tris):
        for k in range(3):
            p = t[k]; g, n = grp[(p, f)]
            key = (p, t[3 + k], g)
            if key not in verts:
                verts[key] = len(pos); pos.append(P[p]); nrm.append(n); uv.append(UV[t[3 + k]])
            idx.append(verts[key])
    return np.array(pos), np.array(nrm), np.array(uv), np.array(idx).reshape(-1, 3)

BLOB = bytearray(); HEAD = {}
def put(arr):
    global BLOB
    while len(BLOB) % 4: BLOB += b'\0'
    o = len(BLOB); BLOB += arr.tobytes(); return o

def pack(P, N, UV, I):
    uv0 = UV.min(0); uvs = np.maximum(UV.max(0) - uv0, 1e-6)
    m = dict(n=len(P), t=len(I), pos=put(P.astype('<f4')), nrm=put(np.clip(np.round(N * 127), -127, 127).astype('i1')),
             uv=put(np.round((UV - uv0) / uvs * 65535).astype('<u2')), uv0=uv0.tolist(), uvs=uvs.tolist(),
             idx=put(I.astype('<u2' if len(P) < 65536 else '<u4')), i32=int(len(P) >= 65536))
    return m

def tex(path_base, path_ao, out, size, red=False):
    im = Image.open(path_base).convert('RGB')
    if red:   # у Webots задні ліхтарі пофарбовані синім (місце під світло) -> червоне скло ліхтарів
        a = np.asarray(im, float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (b > r + 40) & (b > g + 20)
        a[m] = np.stack([b[m] * .62, b[m] * .05, b[m] * .06], 1); im = Image.fromarray(a.astype(np.uint8))
    if path_ao:
        ao = Image.open(path_ao).convert('RGB').resize(im.size)
        im = ImageChops.multiply(im, ao)
    im = im.resize((size, size), Image.LANCZOS)
    im.save(os.path.join(OUT, out), quality=86, optimize=True, progressive=False)
    return out

# ---------- Tesla Model 3 ----------
T = os.path.join(SRC, 'tesla'); TT = os.path.join(T, 'textures')
def tesla_part(name, gy=-0.03):
    m = wrl.proto_ifs(os.path.join(T, 'TeslaModel3%s.proto' % name))[0]
    P = m['P'].copy(); Pg = np.stack([P[:, 2], P[:, 1] + gy, -P[:, 0]], 1)   # (x,y,z)->(z,y,-x): перед -X -> +Z
    return normals(Pg, m['UV'], m['tris'], m['crease'])

tes = {}
for part in ['Coachwork', 'Details', 'Windows', 'FrontLights']:
    P, N, UV, I = tesla_part(part); tes[part.lower()] = pack(P, N, UV, I)
    print('tesla', part, len(P), len(I))
w = wrl.proto_ifs(os.path.join(T, 'TeslaModel3Wheel.proto'))[0]
Pw = w['P']; Pw = np.stack([Pw[:, 2], Pw[:, 1], -Pw[:, 0]], 1)    # обід (+z колеса) -> +X гри
P, N, UV, I = normals(Pw, w['UV'], w['tris'], w['crease']); tes['wheel'] = pack(P, N, UV, I); print('tesla wheel', len(P), len(I))
tes['wheels'] = [[.86, .36, 1.55], [-.86, .36, 1.55], [.86, .35, -1.39], [-.86, .35, -1.39]]
tes['tex'] = dict(body=tex(os.path.join(TT, 'tesla_model3_bodywork_base_color.png'), os.path.join(TT, 'tesla_model3_bodywork_occlusion.jpg'), 'tesla_body.jpg', 512),
                  det=tex(os.path.join(TT, 'tesla_model3_details_base_color.jpg'), os.path.join(TT, 'tesla_model3_details_occlusion.jpg'), 'tesla_det.jpg', 1024, red=True),
                  wheel=tex(os.path.join(TT, 'tesla_model3_wheels_base_color.png'), os.path.join(TT, 'tesla_model3_wheels_occlusion.jpg'), 'tesla_wheel.jpg', 256))
allP = np.frombuffer(bytes(BLOB[tes['coachwork']['pos']:tes['coachwork']['pos'] + tes['coachwork']['n'] * 12]), '<f4').reshape(-1, 3)
tes['box'] = [allP.min(0).round(3).tolist(), allP.max(0).round(3).tolist()]
HEAD['tesla'] = tes

h = json.dumps(HEAD, separators=(',', ':')).encode()
while (4 + len(h)) % 4: h += b' '
with open(os.path.join(OUT, 'cars.bin'), 'wb') as f:
    f.write(struct.pack('<I', len(h))); f.write(h); f.write(BLOB)
print('cars.bin', 4 + len(h) + len(BLOB), 'bytes'); print(json.dumps(tes['box']))
