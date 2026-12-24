"""Dessine les scènes projetées et les 13 ombres. Usage : pip install shapely numpy pillow && python3 generer.py

Tout est en papier découpé : des formes noires posées devant une seule lumière.
Format 1300 x 552 (2,35:1), sans texte : l'app pose le texte par-dessus en HTML.
"""
import json, math, random
from pathlib import Path
import numpy as np
from PIL import Image
from shapely.affinity import affine_transform, rotate, scale, translate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union

ICI = Path(__file__).parent
L, H = 1300, 552
ENCRE = '#0b0709'
LUM = {  # lumière : coeur, milieu, bord
    'rouge': ('#96141a', '#640d13', '#17070a'),
    'olive': ('#83843a', '#565a29', '#12140f'),
    'bleu': ('#23486c', '#17324d', '#0a0d14'),
}

# ---------- Outils ----------
def lisse(pts, n=10):
    """Courbe fermée passant par tous les points."""
    p = np.array(pts, float); k = len(p); out = []
    for i in range(k):
        a, b, c, d = p[i - 1], p[i], p[(i + 1) % k], p[(i + 2) % k]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * (2*b + (c - a)*t + (2*a - 5*b + 4*c - d)*t*t + (3*b - a - 3*c + d)*t**3))
    return Polygon(out).buffer(0)

def membre(*pts):
    """Membre effilé : suite de (x, y, rayon)."""
    c = [Point(x, y).buffer(r, 12) for x, y, r in pts]
    return unary_union([a.union(b).convex_hull for a, b in zip(c, c[1:])])

def fondre(g, r=4):
    """Adoucit les jonctions entre deux formes."""
    return g.buffer(r).buffer(-2*r).buffer(r)

def pose(g, x=0, y=0, k=1, rot=0, miroir=False, o=(0, 0)):
    g = rotate(g, rot, origin=o)
    return translate(scale(g, -k if miroir else k, k, origin=o), x - o[0], y - o[1])

def poils(pts, h, rnd, pas=22):
    """Touffes le long d'une ligne, couchées vers la fin de la ligne."""
    l = LineString(pts); out = []; d = 0
    while d < l.length:
        e = pas * rnd.uniform(.7, 1.4); a, b = l.interpolate(d), l.interpolate(min(d + e, l.length))
        dx, dy = b.x - a.x, b.y - a.y; n = math.hypot(dx, dy) or 1; q = h * rnd.uniform(.5, 1.2)
        out.append(Polygon([(a.x - dy/n*-4, a.y + dx/n*-4 + 8), (b.x + dx/n*q*.5 + dy/n*q, b.y + dy/n*q*.5 - dx/n*q), (b.x + dx*.35, b.y + dy*.35 + 8)]))
        d += e * .8
    return unary_union([g.buffer(0) for g in out])

def chemin(g, rnd=None, amp=.9, pas=9):
    """Contour coupé aux ciseaux : petites facettes légèrement décalées."""
    rnd = rnd or random.Random(3); out = []
    for poly in getattr(g, 'geoms', [g]):
        if poly.area < 6: continue
        for ring in [poly.exterior, *poly.interiors]:
            r = ring.simplify(.45).segmentize(pas) if pas else ring
            out.append('M' + 'L'.join(f'{x + rnd.uniform(-amp, amp):.1f} {y + rnd.uniform(-amp, amp):.1f}' for x, y in list(r.coords)[:-1]) + 'z')
    return ''.join(out)

def forme(g, fill=ENCRE, amp=.9, pas=9, extra=''):
    return f'<path fill="{fill}" fill-rule="evenodd" d="{chemin(g, random.Random(int(g.area) % 997), amp, pas)}"{extra}/>'

def amande(s, rnd, long=1.0):
    """Oeil de papier : un galet blanc irrégulier."""
    n = 11; return [(math.cos(a)*s*long*rnd.uniform(.86, 1.1), math.sin(a)*s*.66*rnd.uniform(.82, 1.12)) for a in np.linspace(0, 2*math.pi, n, endpoint=False)]

def oeil(x, y, s, rot=0, d=0, graine=1, pupille=False, fill='#f4f1ea', classe='o'):
    rnd = random.Random(graine)
    pts = 'M' + 'L'.join(f'{a:.1f} {b:.1f}' for a, b in amande(s, rnd)) + 'z'
    if pupille:  # loup : amande pointue, pupille noire
        pts = f'M{-1.45*s:.1f} {.28*s:.1f}L{-.7*s:.1f} {-.5*s:.1f} {.3*s:.1f} {-.72*s:.1f} {1.5*s:.1f} {-1.0*s:.1f} {1.05*s:.1f} {.25*s:.1f} {.3*s:.1f} {.72*s:.1f} {-.7*s:.1f} {.62*s:.1f}z'
    p = f'<circle cx="{-.1*s:.1f}" cy="{-.05*s:.1f}" r="{.36*s:.1f}" fill="{ENCRE}"/>' if pupille else ''
    return f'<g transform="translate({x:.1f} {y:.1f})rotate({rot})"><g class="{classe}" style="--d:{d}s"><path fill="{fill}" d="{pts}"/>{p}</g></g>'

STYLE = '''<style>
.o{animation:cligne 6s var(--d) infinite steps(1)}
@keyframes cligne{0%,94%,100%{transform:none}95.5%{transform:scaleY(.35)}97%{transform:scaleY(.05)}98.5%{transform:scaleY(.5)}}
.lent{animation:balance 3.2s infinite steps(1);transform-box:fill-box;transform-origin:50% 100%}
@keyframes balance{0%{transform:none}25%{transform:rotate(-1.1deg)}50%{transform:rotate(.5deg)}75%{transform:rotate(1.3deg)}}
.iris{animation:lumiere 1.5s 1.3s both steps(15)}
@keyframes lumiere{from{clip-path:circle(0 at 50% 45%)}to{clip-path:circle(78% at 50% 45%)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}
</style>'''

def scene(nom, lum, corps, centre=(650, 290), rayon=(620, 400), plein=False, taille=(L, H), iris=False):
    a, b, c = LUM[lum]; w, h = taille
    lumiere = '' if plein else f'<rect{" class=\'iris\'" if iris else ""} width="{w}" height="{h}" fill="url(#l)"/>'
    fond = f'<radialGradient id="l" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate({centre[0]} {centre[1]})scale({rayon[0]} {rayon[1]})"><stop stop-color="{a}"/><stop offset=".5" stop-color="{b}"/><stop offset="1" stop-color="{c}"/></radialGradient>'
    (ICI / f'{nom}.svg').write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" preserveAspectRatio="xMidYMid slice">{STYLE}<defs>{fond}</defs><rect width="{w}" height="{h}" fill="{ENCRE}"/>{lumiere}{corps}</svg>\n')

# ---------- Les 13 ombres (bustes, boîte 200 x 300, épaules qui descendent hors champ) ----------
def tete(w=78, h=98, menton=30, cx=100, cy=86):
    return lisse([(cx, cy - h/2), (cx + w*.36, cy - h*.42), (cx + w/2, cy - h*.08), (cx + w*.42, cy + h*.22), (cx + menton/2, cy + h*.47), (cx - menton/2, cy + h*.48), (cx - w*.43, cy + h*.2), (cx - w/2, cy - h*.1), (cx - w*.35, cy - h*.43)])

def buste(l=78, cou=13, haut=150, pente=44):
    l *= 1.24
    return fondre(unary_union([membre((100, 110, cou), (100, haut + 14, cou + 1)),
        lisse([(100 - cou, haut), (100 + cou, haut), (100 + l*.62, haut + pente*.55), (100 + l, haut + pente*1.4), (100 + l*1.1, haut + 160), (100 + l*1.05, 900), (100 - l*1.05, 900), (100 - l*1.1, haut + 160), (100 - l, haut + pente*1.4), (100 - l*.62, haut + pente*.55)])]), 7)

def meches(pts, l, rnd, e=8):
    return unary_union([Polygon([(x - e, y - 12), (x + e, y - 12), (x + rnd.uniform(-7, 7), y + l*rnd.uniform(.6, 1.2))]) for x, y in pts])

def ombres():
    r = random.Random(12); O = []
    def a(nom, g, yeux, rot): O.append((nom, rotate(fondre(g, 2.2), 0, origin=(100, 150)), yeux, rot))
    T, B = tete(), buste()
    a('Cheveux courts', unary_union([T, B, Point(61, 90).buffer(7), Point(139, 90).buffer(7)]), [(82, 88, 8, 8), (119, 84, 6.5, -14)], 5)
    a('Queue de cheval', unary_union([tete(74, 96, 24), buste(64, 11), lisse([(120, 44), (150, 34), (174, 60), (180, 110), (166, 160), (158, 120), (146, 84), (130, 66)])]), [(80, 88, 7, -10), (112, 92, 8.5, 12)], -7)
    a('Bonnet', unary_union([T, B, lisse([(54, 72), (58, 36), (84, 10), (118, 8), (142, 34), (147, 72), (100, 78)]), Point(98, 6).buffer(12)]), [(83, 96, 8.5, 0), (119, 98, 6.5, 18)], 6)
    a('Grandes boucles', unary_union([tete(70, 94, 26), buste(66, 11)] + [Point(100 + math.cos(t)*48, 78 + math.sin(t)*46).buffer(r.uniform(17, 24)) for t in np.linspace(math.pi*.86, math.pi*2.14, 11)] + [Point(48, 118).buffer(17), Point(153, 116).buffer(18)]), [(82, 90, 7.5, 12), (116, 86, 9, -8)], -5)
    a('Cheveux longs', unary_union([tete(72, 98, 24), buste(62, 11), lisse([(100, 30), (140, 42), (152, 90), (158, 160), (150, 214), (128, 200), (126, 120), (74, 120), (72, 206), (48, 212), (42, 150), (50, 86), (62, 42)]), meches([(52, 214), (68, 208), (134, 206), (148, 214)], 22, r)]), [(83, 92, 6.5, -6), (117, 90, 8, 10)], 4)
    a('Chignon', unary_union([tete(72, 96, 22), buste(60, 10), Point(104, 22).buffer(23), lisse([(62, 74), (70, 40), (102, 30), (134, 42), (138, 74), (100, 60)])]), [(82, 90, 8.5, 14), (117, 92, 7, -4)], -9)
    a('Barbe', unary_union([tete(82, 98, 40), buste(86, 16), lisse([(58, 96), (142, 96), (138, 134), (118, 164), (100, 174), (82, 164), (62, 134)]), meches([(74, 158), (88, 168), (102, 172), (118, 164), (130, 148)], 16, r, 9)]), [(82, 82, 7, 6), (120, 80, 8, -10)], 3)
    a('Capuche', unary_union([T, buste(82, 20), lisse([(100, 14), (142, 34), (160, 84), (156, 140), (176, 186), (24, 186), (44, 140), (40, 84), (60, 34)])]), [(82, 94, 7.5, 16), (118, 94, 7.5, -16)], -4)
    a('Carré', unary_union([tete(72, 94, 24), buste(62, 11), lisse([(100, 30), (142, 40), (156, 84), (158, 136), (130, 138), (124, 96), (76, 96), (70, 138), (42, 134), (44, 82), (60, 40)]), meches([(50, 138), (62, 138), (140, 140), (152, 138)], 14, r)]), [(84, 98, 8, -12), (116, 94, 6.5, 6)], 8)
    a('Casquette', unary_union([T, buste(80, 14), lisse([(58, 66), (64, 36), (98, 24), (136, 38), (143, 66), (100, 72)]), lisse([(60, 58), (100, 62), (96, 74), (30, 82), (6, 78), (14, 68)])]), [(78, 94, 7, 4), (112, 92, 8.5, -8)], -6)
    a('Tresses', unary_union([tete(72, 96, 24), buste(62, 11), lisse([(62, 70), (72, 40), (102, 30), (132, 42), (138, 70), (100, 54)])] + [Point(52 - i*2, 100 + i*17).buffer(11 - i*.7) for i in range(7)] + [Point(150 + i*2, 100 + i*17).buffer(11 - i*.7) for i in range(7)]), [(83, 88, 8, 10), (118, 92, 7.5, -12)], 7)
    a('Mèche', unary_union([T, buste(76), lisse([(56, 84), (48, 44), (78, 14), (122, 12), (150, 34), (160, 22), (156, 60), (142, 72), (120, 54), (92, 64), (72, 60)])]), [(82, 90, 6.5, -8), (120, 90, 8.5, 10)], -5)
    a('Chapeau', unary_union([T, buste(80, 14), lisse([(64, 52), (66, 8), (84, -8), (100, 2), (118, -10), (136, 6), (140, 50)]), lisse([(2, 66), (40, 50), (100, 44), (160, 46), (202, 58), (164, 72), (100, 72), (42, 76)])]), [(82, 92, 9, 10), (120, 90, 7, -12)], 6)
    return O

OMBRES = ombres()
def ombre(i, x, y, k, miroir=False, d=0, fill=ENCRE, corps=True, yeux=True, rot=None):
    """Ombre i, tête centrée en (x, y), à l'échelle k."""
    nom, g, yy, r0 = OMBRES[i]; rot = r0 if rot is None else rot; o = (100, 90)
    s = forme(pose(g, x, y, k, rot, miroir, o), fill) if corps else ''
    if yeux:
        for j, (ex, ey, es, er) in enumerate(yy):
            p = pose(Point(ex, ey), x, y, k, rot, miroir, o)
            s += oeil(p.x, p.y, es*k, (-1 if miroir else 1)*(er + rot), d, i*2 + j)
    return s

# ---------- Loups ----------
def loup_profil(ouvert=False, rnd=random.Random(5)):
    """Tourné vers la gauche. Museau en (0,0), corps vers la droite."""
    crane = [(0, -6), (14, -26), (70, -58), (104, -96), (118, -118), (96, -214), (152, -150), (160, -160), (170, -236), (206, -146), (250, -140), (330, -160), (450, -130), (600, -30), (760, 120), (760, 500), (420, 500), (400, 300), (356, 180), (300, 110), (236, 74)]
    bas = [(196, 62), (120, 40), (60, 26), (12, 14)]
    if ouvert: bas = [(214, 84), (190, 112), (120, 128), (50, 128), (30, 108), (92, 92), (140, 60), (146, 34), (110, 26), (60, 20), (14, 12)]
    g = Polygon(crane + bas).buffer(0)
    if ouvert:
        g = unary_union([g] + [Polygon([(x - 8, 18), (x + 8, 20), (x - 1, 42 + d)]) for x, d in ((26, 8), (50, 0), (74, 4), (98, 0))] + [Polygon([(x - 8, 118), (x + 8, 116), (x + 1, 92 - d)]) for x, d in ((52, 6), (76, 0), (100, 4))])
    return unary_union([g, poils([(212, -140), (330, -160), (450, -130), (600, -30), (760, 120)], 34, rnd, 34), poils([(420, 500), (400, 300), (356, 180), (300, 110), (240, 78)][::-1], 6, rnd, 30)])

# ---------- Décor ----------
def cabane(x, y, w, h):
    """Cabane ogivale posée en (x, y)."""
    return lisse([(x, y - h), (x + w*.2, y - h*.8), (x + w*.42, y - h*.45), (x + w*.5, y - 2), (x + w*.46, y + 2), (x - w*.46, y + 2), (x - w*.5, y - 2), (x - w*.42, y - h*.45), (x - w*.2, y - h*.8)], 6)

def sapin(x, y, h, rnd):
    p, n = [(x, y - h)], 6
    for s in (1, -1):
        c = []
        for i in range(1, n + 1):
            yy = y - h + h*i/n; c += [(x + s*h*.2*i/n*rnd.uniform(.8, 1.15), yy), (x + s*h*.1*i/n, yy - h*.02)]
        p = p + c if s == 1 else p + c[::-1]
    return Polygon(p).buffer(0)

def sol(y, rnd, amp=7, pas=46):
    return Polygon([(-20, H + 20)] + [(x, y + rnd.uniform(-amp, amp)) for x in range(-20, L + pas, pas)] + [(L + 40, H + 20)])

def herbe(x, y, rnd, n=9, h=62):
    return unary_union([Polygon([(x + i*5 - 3, y + 6), (x + i*5 + 3, y + 6), (x + i*5 + (i - n/2)*rnd.uniform(3, 6), y - h*rnd.uniform(.4, 1))]) for i in range(n)])

def tronc(x, w, rnd, penche=0):
    g = [Polygon([(x - w/2, -10), (x + w/2, -10), (x + w*.62 + penche, H + 10), (x - w*.62 + penche, H + 10)])]
    for _ in range(5):
        y = rnd.uniform(20, 380); s = rnd.choice((-1, 1)); l = rnd.uniform(22, 52)
        g.append(Polygon([(x + s*w*.3, y), (x + s*(w*.5 + l), y - l*.7), (x + s*w*.3, y + 10)]))
    return unary_union(g)

def lune(x, y, r, rnd, traits=5):
    g = lisse([(x + math.cos(a)*r*rnd.uniform(.97, 1.03), y + math.sin(a)*r*rnd.uniform(.97, 1.03)) for a in np.linspace(0, 2*math.pi, 22, endpoint=False)], 4)
    s = forme(g, '#ddd0c4')
    for i in range(traits):
        k = r*(1.05 + i*.05); ox, oy = rnd.uniform(-6, 6), rnd.uniform(-6, 6)
        p = [(x + ox + math.cos(a)*k*rnd.uniform(.985, 1.015), y + oy + math.sin(a)*k*rnd.uniform(.985, 1.015)) for a in np.linspace(0, 2*math.pi, 40)]
        s += f'<path fill="none" stroke="#ddd0c4" stroke-width="1.1" opacity="{.75 - i*.12:.2f}" d="M{"L".join(f"{a:.1f} {b:.1f}" for a, b in p)}"/>'
    return s

# ---------- Personnages en pied, longs et maigres ----------
def pied(hanche, epaules, tete_, brasg, brasd, jambeg, jambed, k=1.0, verre=None):
    """Pantin d'encre : chaque membre est une suite d'articulations."""
    hx, hy = hanche; ex, ey = epaules; tx, ty = tete_
    g = [lisse([(hx - 12, hy), (hx + 12, hy), (ex + 9, (hy + ey)/2 + 6), (ex + 24, ey + 4), (ex + 6, ey - 8), (ex - 6, ey - 8), (ex - 24, ey + 4), (ex - 9, (hy + ey)/2 + 6)]),
         membre((ex, ey, 7), (tx, ty + 12, 5)), lisse([(tx, ty - 21), (tx + 14, ty - 12), (tx + 12, ty + 8), (tx + 3, ty + 20), (tx - 6, ty + 19), (tx - 13, ty + 6), (tx - 13, ty - 12)])]
    doigts = []
    for s, b in ((-1, brasg), (1, brasd)):
        (cx, cy), (mx, my) = b; g.append(membre((ex + s*18, ey + 2, 7.5), (cx, cy, 4.6), (mx, my, 3.2)))
        a = math.atan2(my - cy, mx - cx)
        doigts += [membre((mx, my, 3), (mx + math.cos(a + e)*17, my + math.sin(a + e)*17, 1.3)) for e in (-.55, -.18, .18, .6)]
    for s, j in ((-1, jambeg), (1, jambed)):
        (cx, cy), (px, py) = j; g.append(membre((hx + s*6, hy - 2, 12), (cx, cy, 7), (px, py, 4))); g.append(membre((px, py, 4), (px + s*20, py + 4, 2.4)))
    g = unary_union([fondre(unary_union(g), 1.6)] + doigts)
    if verre:
        x, y = verre; g = unary_union([g, Polygon([(x - 13, y - 34), (x + 13, y - 34), (x + 5, y - 10), (x + 2, y - 8), (x + 2, y + 10), (x - 2, y + 10), (x - 2, y - 8), (x - 5, y - 10)])])
    return scale(g, k, k, origin=(hx, hy))

def main_geante(rnd):
    """Main ouverte, doigts vers le bas, poignet vers le haut."""
    paume = lisse([(-52, -40), (52, -44), (78, 20), (72, 96), (30, 116), (-34, 112), (-74, 82), (-76, 10)])
    d = [membre((-60, 80, 22), (-86, 150, 17), (-92, 214, 11)), membre((-22, 100, 22), (-34, 190, 17), (-30, 262, 11)), membre((22, 102, 22), (26, 190, 17), (30, 254, 11)), membre((60, 84, 20), (82, 156, 15), (90, 206, 10)), membre((-66, 14, 24), (-128, 54, 19), (-150, 108, 12))]
    return fondre(unary_union([paume, membre((0, -400, 74), (0, -20, 46))] + d), 5)

# ---------- Scènes ----------
def ouverture():
    # La foule s'ouvre sur la lumière : les plus proches sont immenses et sortent du cadre.
    P = [(3, 556, 330, .62), (8, 748, 344, .60, True), (5, 652, 392, .56), (1, 470, 300, .86), (10, 846, 300, .88, True), (4, 372, 380, 1.0), (0, 934, 372, 1.02, True), (12, 330, 176, 1.5), (2, 1006, 172, 1.5, True), (11, 176, 392, 1.5), (9, 1146, 392, 1.55, True), (7, 62, 130, 2.6), (6, 1246, 130, 2.6, True)]
    # Tous les corps d'abord, tous les yeux ensuite : dans la masse noire, il ne reste que des regards.
    s = ''.join(ombre(i, x, y, k, bool(m), yeux=False) for i, x, y, k, *m in P)
    s += ''.join(ombre(i, x, y, k, bool(m), d=round((n*1.7) % 6, 1), corps=False) for n, (i, x, y, k, *m) in enumerate(P))
    scene('ouverture', 'rouge', s, (650, 230), (560, 390), iris=True)

def libre():
    # La fête sous la guirlande : une ombre trinque sur la table, les autres dansent autour.
    r = random.Random(4); table = Polygon([(462, 404), (842, 398), (838, 424), (800, 428), (806, 506), (780, 506), (770, 430), (538, 432), (526, 506), (500, 506), (508, 430), (464, 428)])
    decor = unary_union([sol(492, r), table] + [herbe(x, 496, r) for x in (60, 430, 868, 1214)])
    fil = lambda x: 20 + 88*(1 - ((x - 650)/700)**2)
    guirlande = forme(LineString([(x, fil(x)) for x in range(-20, 1330, 30)]).buffer(1.8), amp=.4)
    for i, x in enumerate(range(50, 1300, 100)):
        y = fil(x); guirlande += forme(Polygon([(x - 5, y), (x + 5, y), (x + 5, y + 10), (x - 5, y + 10)]), amp=.4) + forme(translate(lisse([(0, 0), (9, 9), (10, 20), (0, 31), (-10, 20), (-9, 9)]), x, y + 9), '#e9dfa6' if i % 4 != 2 else ENCRE, .5)
    g = [pied((646, 292), (654, 206), (668, 166), ((606, 226), (622, 268)), ((708, 184), (736, 128)), ((622, 344), (610, 396)), ((676, 346), (688, 394)), verre=(742, 118)),
         pied((300, 368), (270, 290), (244, 256), ((222, 304), (178, 262)), ((316, 262), (356, 214)), ((262, 420), (216, 458)), ((330, 430), (322, 490)), 1.1),
         pied((1010, 370), (1034, 290), (1058, 254), ((986, 258), (944, 226)), ((1080, 310), (1126, 280)), ((982, 432), (996, 490)), ((1058, 412), (1112, 436)), 1.1, verre=(938, 214)),
         pied((116, 398), (126, 328), (138, 294), ((92, 346), (110, 384)), ((168, 346), (196, 316)), ((96, 446), (88, 494)), ((136, 446), (142, 494)), .96),
         pied((1204, 398), (1192, 328), (1182, 294), ((1152, 322), (1120, 352)), ((1226, 350), (1204, 390)), ((1182, 446), (1174, 494)), ((1222, 446), (1230, 494)), .96)]
    scene('libre', 'olive', forme(decor) + guirlande + ''.join(f'<g class="lent" style="animation-delay:{-i*.8:.1f}s">{forme(p, amp=.6)}</g>' for i, p in enumerate(g)), (650, 280), (740, 420))

def quete():
    r = random.Random(6); m = pose(main_geante(r), 858, 60, 1.18, 14)
    cle = unary_union([Point(0, 0).buffer(26).difference(Point(0, 0).buffer(13)), box(-5, 24, 5, 96), box(4, 66, 24, 76), box(4, 84, 19, 94)])
    fil = LineString([(822, 330), (786, 372)]).buffer(1.6)
    petits = [pied((520, 420), (526, 352), (534, 314), ((492, 312), (510, 250)), ((566, 306), (586, 246)), ((500, 458), (488, 508)), ((542, 458), (546, 508)), .92),
              pied((640, 436), (652, 372), (664, 336), ((626, 340), (652, 280)), ((696, 332), (724, 282)), ((614, 470), (590, 510)), ((664, 470), (668, 510)), .84),
              pied((420, 440), (420, 378), (430, 342), ((386, 350), (392, 294)), ((462, 346), (484, 296)), ((400, 474), (392, 512)), ((440, 474), (446, 512)), .78)]
    s = forme(unary_union([sol(508, r)] + [herbe(x, 512, r, h=46) for x in (150, 330, 980, 1150)])) + forme(m) + f'<g class="lent">{forme(unary_union([fil, pose(cle, 782, 392, .9, 8)]), amp=.5)}</g>'
    scene('quete', 'olive', s + ''.join(f'<g class="lent" style="animation-delay:{-i}s">{forme(p, amp=.6)}</g>' for i, p in enumerate(petits)), (560, 330), (700, 420))

def chrono():
    # Fond du grand timer : lumière au centre, tout le monde court en bas.
    r = random.Random(9); g = []
    for i, x in enumerate(range(90, 1290, 160)):
        c = pied((x, 456), (x + 20, 398), (x + 36, 366), ((x - 18, 420), (x - 34, 448)), ((x + 56, 424), (x + 82, 400)), ((x - 26, 480), (x - 62, 470)), ((x + 34, 484), (x + 24, 520)), .74); g.append(translate(c, 0, 14 + i % 3*4))
    scene('chrono', 'olive', forme(unary_union([sol(516, r)] + [herbe(x, 520, r, h=34) for x in (40, 380, 700, 1010, 1240)])) + ''.join(f'<g class="lent" style="animation-delay:{-i*.8}s">{forme(p, amp=.5)}</g>' for i, p in enumerate(g)), (650, 230), (700, 380))

def nuit():
    r = random.Random(7); s = lune(968, 132, 66, r)
    colline = lisse([(-60, 420), (180, 372), (460, 392), (760, 330), (1010, 268), (1200, 292), (1380, 330), (1380, 700), (-60, 700)])
    loin = forme(unary_union([colline] + [sapin(x, 410 - abs(x - 200)*.05, r.uniform(60, 130), r) for x in range(-10, 620, 38)]), '#10243a')
    marche = pose(loup_marche(), 1010, 272, .62)
    cab = [cabane(x, y, w, h) for x, y, w, h in ((120, 548, 210, 300), (330, 540, 180, 250), (520, 532, 160, 216), (694, 530, 156, 208), (872, 536, 172, 236), (1068, 546, 200, 280), (1236, 556, 220, 320))]
    dort = ''
    for i, (x, y, w, h) in zip((7, 1, 6, 8, 2, 5, 0), ((120, 548, 210, 300), (330, 540, 180, 250), (520, 532, 160, 216), (694, 530, 156, 208), (872, 536, 172, 236), (1068, 546, 200, 280), (1236, 556, 220, 320))):
        porte = cabane(x, 530, w*.56, h*.62); k = w/210*.62; ty = 530 - h*.24
        dort += forme(porte, '#2b557d') + forme(pose(OMBRES[i][1], x, ty, k, 0, False, (100, 90)).intersection(porte))
        dort += f'<path fill="none" stroke="#f4f1ea" stroke-width="{3.4*k/.62:.1f}" stroke-linecap="round" d="M{x-27*k:.1f} {ty+2:.1f}q{9*k:.1f} {7*k:.1f} {18*k:.1f} 0M{x+9*k:.1f} {ty+2:.1f}q{9*k:.1f} {7*k:.1f} {18*k:.1f} 0"/>'
    scene('nuit', 'bleu', s + loin + forme(marche) + oeil(960, 180, 4.5, 4, 1) + forme(unary_union(cab)) + dort + forme(sol(526, r)), (760, 230), (760, 420))

def loup_marche():
    """Loup maigre qui avance vers la gauche, pattes en (0,0)."""
    g = [Polygon([(-150, -112), (-120, -140), (-92, -160), (-88, -200), (-66, -166), (-50, -196), (-42, -152), (20, -130), (110, -134), (140, -118), (196, -160), (240, -150), (200, -128), (150, -84), (120, -72), (30, -66), (-40, -76), (-66, -104), (-100, -98), (-140, -100)])]
    g += [membre((-44, -90, 18), (-66, -46, 8), (-92, 0, 6)), membre((-24, -84, 16), (-22, -40, 8), (-14, 0, 6)), membre((112, -96, 20), (90, -44, 9), (104, 0, 6)), membre((126, -92, 18), (148, -46, 9), (172, 0, 6))]
    return fondre(unary_union([x.buffer(0) for x in g] + [poils([(-40, -150), (20, -130), (110, -134)], 14, random.Random(2), 18)]), 1.2)

def conseil():
    r = random.Random(11)
    troncs = ''.join(forme(tronc(x, w, r), c) for x, w, c in ((60, 44, '#2a090c'), (214, 26, '#4a0d11'), (300, 18, '#5a0f13'), (1010, 20, '#5a0f13'), (1096, 30, '#4a0d11')))
    village = unary_union([sol(520, r, 5)] + [sapin(x, 530, r.uniform(50, 110), r) for x in range(300, 1010, 34) if not 520 < x < 790] + [cabane(x, 526, 44, h) for x, h in ((560, 64), (612, 72), (664, 76), (716, 70), (764, 62))])
    lum = ''.join(f'<path fill="#e8c98f" d="M{x-6} 524v-15q6-12 12 0v15z"/>' for x in (560, 612, 664, 716, 764))
    f, g, d = pose(loup_profil(True, random.Random(21)), 566, 84, .5, 52), pose(loup_profil(), 520, 330, .98, -6, True), pose(loup_profil(True), 800, 264, 1.12, 4)
    yf = oeil(638, 128, 9, 58, 0, pupille=True)
    yg = f'<g transform="matrix(-1 0 0 1 {2*430} 0)">{oeil(430, 262, 17, 4, 1.4, pupille=True)}</g>'
    yd = oeil(912, 208, 21, 6, 2.6, pupille=True)
    scene('conseil', 'rouge', troncs + forme(f, '#1d090c') + yf + forme(g) + yg + forme(d) + yd + forme(village) + lum, (650, 330), (680, 430))

def victime():
    # Plan inversé : le loup est rouge, la nuit est noire. Le nom de la victime s'écrit dans la lune.
    r = random.Random(13); ROUGE = '#8f1318'
    haut = Polygon([(-20, 560), (-20, 250), (60, 190), (120, 130), (128, 24), (186, 104), (214, 10), (252, 100), (330, 96), (470, 62), (560, 48), (590, 70), (566, 92), (470, 128), (400, 170), (370, 226), (372, 300), (420, 350), (520, 398), (610, 424), (628, 452), (600, 472), (480, 470), (360, 460), (300, 500), (270, 560)])
    dents = [Polygon([(x - 13, y - 6), (x + 13, y - 14), (x + 6, y + h)]) for x, y, h in ((560, 88, 38), (520, 106, 30), (482, 124, 34), (446, 142, 28))] + [Polygon([(x - 13, y + 6), (x + 13, y + 12), (x + 6, y - h)]) for x, y, h in ((594, 426, 40), (552, 414, 30), (510, 398, 34), (468, 380, 28))]
    g = unary_union([haut.buffer(0)] + dents + [poils([(-20, 250), (60, 190), (120, 130)], 26, r, 28)])
    arbres = unary_union([sapin(x, 566, r.uniform(90, 230), r) for x in range(860, 1330, 52)])
    scene('victime', 'rouge', forme(sol(600, r)) + forme(arbres, '#241015') + lune(760, 262, 176, r, 7) + forme(g, ROUGE) + oeil(300, 176, 26, -8, 0, pupille=True, classe='o'), plein=True)

def assemblee():
    # Tous les bras accusent la même ombre.
    r = random.Random(15)
    def bras(x0, y0, x1, y1, k):
        a = math.degrees(math.atan2(y1 - y0, x1 - x0)); lg = math.hypot(x1 - x0, y1 - y0)
        g = [membre((-lg, 0, 46), (-lg*.5, 8, 30), (-96, 0, 19)), lisse([(-104, -18), (-60, -28), (-34, -20), (-28, 4), (-44, 24), (-84, 24), (-106, 16)]), membre((-40, -15, 9), (2, -13, 5)), membre((-46, 6, 9), (-26, 10, 8), (-40, 18, 7)), membre((-70, -22, 9), (-44, -36, 6))]
        return pose(fondre(unary_union(g), 3), x1, y1, k, a)
    B = [bras(*p) for p in ((-60, 40, 470, 214, 1.35), (-60, 330, 500, 322, 1.1), (60, 640, 520, 424, 1.2), (1360, 20, 836, 206, 1.35), (1360, 350, 806, 330, 1.12), (1240, 640, 782, 430, 1.2), (330, -90, 566, 128, .92), (980, -90, 742, 124, .92))]
    scene('assemblee', 'bleu', ombre(8, 652, 258, 1.16, rot=0, d=2) + ''.join(forme(b) for b in B), (650, 280), (640, 420))

def cartes():
    # Une couleur par camp : rouge pour les loups, olive pour le village, bleu pour les rôles spéciaux.
    t = (400, 400)
    scene('carte-loup', 'rouge', forme(pose(loup_profil(True, random.Random(3)), 46, 250, .84, 4)) + oeil(132, 207, 17, 6, 0, pupille=True), (190, 190), (300, 300), taille=t)
    s = [(3, 92, 232, 1.0), (6, 312, 226, 1.05, True), (0, 200, 178, 1.5)]
    scene('carte-village', 'olive', ''.join(ombre(i, x, y, k, bool(m), d=n*1.9) for n, (i, x, y, k, *m) in enumerate(s)), (200, 150), (260, 280), taille=t)
    scene('carte-special', 'bleu', ombre(12, 200, 178, 1.75, d=1), (200, 150), (260, 280), taille=t)
    hutte = unary_union([rotate(cabane(200, 92, 46, 70).difference(cabane(200, 92, 16, 30)), 360/13*i, origin=(200, 200)) for i in range(13)] + [Point(200, 200).buffer(11)])
    feu = ''.join(f'<path fill="#d9b98c" d="M{200+math.cos(a)*18:.1f} {200+math.sin(a)*18:.1f}L{200+math.cos(a+.12)*36:.1f} {200+math.sin(a+.12)*36:.1f} {200+math.cos(a+.3)*18:.1f} {200+math.sin(a+.3)*18:.1f}z"/>' for a in np.linspace(0, 2*math.pi, 11, endpoint=False))
    scene('carte-dos', 'bleu', forme(hutte, '#d9b98c', .7) + feu, (200, 200), (300, 300), plein=True, taille=t)

def grain():
    """Tuile de pigment : poussière claire et trous sombres, à poser par-dessus toute scène."""
    rng = np.random.default_rng(5); n = 512
    b = rng.integers(0, 256, (n, n))
    a = np.zeros((n, n, 4), 'uint8'); s = b > 236; f = b < 60
    a[s] = (255, 240, 214, 0); a[s, 3] = rng.integers(8, 46, s.sum()); a[f] = (0, 0, 0, 0); a[f, 3] = rng.integers(18, 74, f.sum())
    im = Image.fromarray(a).copy(); px = im.load()
    for _ in range(46):  # grosses poussières
        x, y = rng.integers(2, n - 3, 2); al = int(rng.integers(60, 150))
        for dx, dy in ((0, 0), (1, 0), (0, 1))[:rng.integers(1, 4)]: px[int(x + dx), int(y + dy)] = (246, 232, 208, al)
    im.save(ICI / 'grain.png')

def ombres_json():
    O = [dict(id=i, nom=n, corps=[chemin(g, random.Random(i), .7, 9)], yeux=[[x, y, round(s/12, 2), round(r)] for x, y, s, r in yy], rot=rot, miroir=False) for i, (n, g, yy, rot) in enumerate(OMBRES)]
    (ICI.parent / 'ombres.json').write_text(json.dumps(O, ensure_ascii=False, separators=(',', ':')) + '\n')

if __name__ == '__main__':
    for f in (ouverture, libre, quete, chrono, nuit, conseil, victime, assemblee, cartes, grain, ombres_json): f()
