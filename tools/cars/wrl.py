"""Парсер Webots .proto (VRML IndexedFaceSet) і .obj: повертає список трикутників з позиціями, uv."""
import re, numpy as np

def _arr(s, key, start=0):
    i = s.index(key, start); j = s.index('[', i); k = s.index(']', j)
    return s[j+1:k], k

def proto_ifs(path):
    s = open(path).read()
    out = []
    pos = 0
    while True:
        try:
            pts, k = _arr(s, 'coord Coordinate', pos)
        except ValueError:
            break
        P = np.array(pts.replace(',', ' ').split(), float).reshape(-1, 3)
        T, k2 = _arr(s, 'texCoord TextureCoordinate', k)
        UV = np.array(T.replace(',', ' ').split(), float).reshape(-1, 2)
        CI, k3 = _arr(s, 'coordIndex', k2)
        TI, k4 = _arr(s, 'texCoordIndex', k3)
        ci = np.array(CI.replace(',', ' ').split(), int); ti = np.array(TI.replace(',', ' ').split(), int)
        m = re.search(r'creaseAngle\s+([\d.]+)', s[k4:k4+200]); crease = float(m.group(1)) if m else 0
        tr = _tri(ci, ti)
        _, inv = np.unique(np.round(UV, 6), axis=0, return_inverse=True)   # однакові uv під різними номерами -> один
        u2 = np.zeros((inv.max() + 1, 2)); u2[inv.ravel()] = UV; tr[:, 3:] = inv.ravel()[tr[:, 3:]]
        out.append(dict(P=P, UV=u2, tris=tr, crease=crease))
        pos = k4
    return out

def _tri(ci, ti):
    tris = []; f = []; g = []
    for a, b in zip(ci, ti):
        if a < 0:
            for i in range(1, len(f)-1): tris.append((f[0], f[i], f[i+1], g[0], g[i], g[i+1]))
            f = []; g = []
        else: f.append(a); g.append(b)
    if len(f) > 2:
        for i in range(1, len(f)-1): tris.append((f[0], f[i], f[i+1], g[0], g[i], g[i+1]))
    return np.array(tris, int)

def obj(path):
    V = []; VT = []; tris = []
    for ln in open(path):
        if ln.startswith('v '): V.append([float(x) for x in ln.split()[1:4]])
        elif ln.startswith('vt '): VT.append([float(x) for x in ln.split()[1:3]])
        elif ln.startswith('f '):
            idx = []
            for t in ln.split()[1:]:
                q = t.split('/'); a = int(q[0]); b = int(q[1]) if len(q) > 1 and q[1] else 0
                idx.append((a-1 if a > 0 else len(V)+a, (b-1 if b > 0 else len(VT)+b) if b else -1))
            for i in range(1, len(idx)-1):
                tris.append((idx[0][0], idx[i][0], idx[i+1][0], idx[0][1], idx[i][1], idx[i+1][1]))
    UV = np.array(VT, float) if VT else np.zeros((1, 2))
    t = np.array(tris, int); t[:, 3:][t[:, 3:] < 0] = 0
    return dict(P=np.array(V, float), UV=UV, tris=t, crease=0.8)
