"""Налаштування кожної детальної машини для gltf2game.py: звідки, які матеріали чим є, справжня довжина, скільки трикутників.
Запуск: python3 -I tools/cars/models.py ДЖЕРЕЛА models/cars [kind ...]"""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from gltf2game import *

INTERIOR = r'interior|furniture|dashboard|steering|seat|belt|carpet|speaker|screen|interno'
M = {}

def wheel_cyl(S, cls, longs, y, lat, r, hw, la=0, lt=2):
    """у вихідній рамці: колеса — циліндри з віссю вздовж lt (поперек машини); longs — координати осей уздовж la,
    lat — відстань центру колеса від середини, hw — пів-ширини; все, що повністю всередині, крім скла, — колесо"""
    Pt = S.P[S.T]
    for a in longs:
        for sg in (-1, 1):
            d = np.hypot(Pt[..., la] - a, Pt[..., 1] - y).max(1); l = Pt[..., lt] * sg
            m = (d < r) & (l > lat - hw).all(1) & (l < lat + hw).all(1) & (cls != GLASS)
            cls[m] = WHEEL
    return cls

def inner_disc_drop(S, cls, mat, lat, lt=2):
    """внутрішній (дзеркальний) диск колеса матеріалу mat ближче до середини, ніж lat, — прибрати"""
    C = S.P[S.T].mean(1); cls[(S.M == mat) & (cls == WHEEL) & (np.abs(C[:, lt]) < lat)] = DROP
    return cls

def hub_drop(S, cls, mats, longs, y, r, la=0):
    """прибрати всередині радіуса r трикутники матеріалів mats (чужий чорний диск під текстурою диска)"""
    Pt = S.P[S.T]; k = np.isin(S.M, mats)
    for a in longs: cls[k & (np.hypot(Pt[..., la] - a, Pt[..., 1] - y).max(1) < r)] = DROP
    return cls

def glass_drop(S, cls, *boxes):
    """прибрати прозоре скло в коробках [(min xyz), (max xyz)] вихідної рамки — ковпаки фар і ліхтарів"""
    C = S.P[S.T].mean(1); g = cls == GLASS
    for lo, hi in boxes: cls[g & (C > lo).all(1) & (C < hi).all(1)] = DROP
    return cls

def lens_drop(S, cls, front=None, rear=None):
    """прозорі ковпаки фар (у вихідній рамці, перед +z): прибрати, щоб у грі було видно фари й ліхтарі під ними"""
    C = S.P[S.T].mean(1); g = cls == GLASS
    if front: cls[g & (C[:, 2] > front[0]) & (C[:, 1] < front[1])] = DROP
    if rear: cls[g & (C[:, 2] < rear[0]) & (C[:, 1] < rear[1])] = DROP
    return cls
# Chevrolet Cruze (2009–2016) — Sketchfab, ALEX .STD, CC BY 4.0; матеріали без назв, розібрані за місцем на машині
M['cruze'] = dict(src='chevrolet-cruze/scene.gltf', L=4.597, rules=[
    (r'^material_0 ', PAINT), (r'^material_(4|16|17|27|10) ', WHEEL), (r'^material_(5|7|8) ', TAIL),
    (r'^material_(22|24) ', LIT), (r'^material_25 ', PLATE), (r'^material_(2|12|13|19|28|20) ', DROP), (r'^material_29 ', GLASS)])

# Honda CR-V 2023 — Sketchfab, Palma123 JAAT, CC BY 4.0; кольори у текстурах, кубики-зразки фарб прибрано
M['crv'] = dict(src='honda-crv-2023/scene.gltf', L=4.694, rules=[
    (r'#(0|1|2|5|10|11|13)$', DROP), (r'^paintblue ', PAINT), (r'rim|tyre', WHEEL), (r'^license ', PLATE),
    (r'^redlamp ', TAIL), (r'#(7|23|27|28|29)$', LIT), (r'^(glassclear|winshield) ', GLASS)])

# Toyota Corolla E180 (2013–2019) — Sketchfab, Armored Wave, CC BY 4.0; салон прибрано (скло в грі непрозоре)
M['corolla'] = dict(src='toyota-corolla-e180/scene.gltf', L=4.62, rules=[
    (r'#(10|11|12|2[3-9]|30|3[2-9]|4[0-9]|5[0-8])$', DROP), (r'#(4|5)$', PAINT), (r'#(14|15|16|17)$', WHEEL),
    (r'#(0|2)$', PLATE), (r'#7$', TAIL), (r'#(19|21|22)$', LIT)])

# Tesla Model Y — Sketchfab, tonielpro520, CC BY 4.0; колеса — шина, диски (Metal_Preto біля осей), гальма
M['modely'] = dict(src='tesla-model-y/scene.gltf', L=4.751, rules=[
    (r'^carro_interno ', DROP), (r'^carro_pintura ', PAINT), (r'^carro_(pneu|freio)|#(11|12|19|21|23)$', WHEEL),
    (r'vermelho|lanterna', TAIL), (r'farol', LIT)], fix=lambda S, c: lens_drop(S, c, front=(1.75, 1.0), rear=(-1.95, 1.13)))

# Kia Sportage NQ5 (2022) — Sketchfab, xnova360, CC BY 4.0; довжина вздовж x, перед у -x; шини й диски — циліндрами
M['sportage'] = dict(src='kia-sportage-nq5/scene.gltf', L=4.515, rules=[
    (r'#8$', PAINT), (r'#(12|14|42)$', TAIL)], targets=dict(wheel=600, details=5000),
    fix=lambda S, c: glass_drop(S, inner_disc_drop(S, wheel_cyl(S, c, [-4.06, 3.955], 1.44, 2.39, 1.08, .75), 2, 2.2), ((-9, 2.4, -9), (-5.6, 3.8, 9)), ((5.4, 2.9, -9), (9, 4.4, 9))))

def run(kind, src, out, debug=None):
    c = M[kind]; S = load_gltf(os.path.join(src, c['src'])) if c['src'].endswith('.gltf') else c['load'](src)
    cls = classify(S, c['rules'], c.get('default', DET))
    if c.get('fix'): cls = c['fix'](S, cls)
    if os.environ.get('CARS_VIS', '1') == '1' and c.get('vis'):
        keep = cls != DROP; v = visible(S, keep); cls[keep & ~v] = DROP
        print(kind, 'видно', int(v.sum()), 'з', int(keep.sum()))
    if debug:
        S2 = Soup(); S2.__dict__.update({k: (v.copy() if hasattr(v, 'copy') else v) for k, v in S.__dict__.items()})
        to_game(S2, cls, c.get('L'), c.get('rot')); S2.P[:, 1] -= S2.P[:, 1].min(); dump_cls(S2, cls, os.path.join(debug, kind + '_cls.obj'))
    return build(kind, S, cls, out, L_real=c.get('L'), rot=c.get('rot'), wheel_cyl=c.get('wheel_cyl'), targets=c.get('targets'), crease=c.get('crease', .7))

if __name__ == '__main__':
    src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
    dbg = os.environ.get('CARS_DEBUG')
    for k in (sys.argv[3:] or list(M)): run(k, src, out, dbg)
