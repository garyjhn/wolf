"""Une image d'annonce et un fond de règle pour chaque quête. Usage : uv run --python 3.12 --with shapely --with numpy --with pillow quetes.py

Mêmes outils et mêmes règles que generer.py : du papier découpé noir devant une seule lumière, olive.
L'annonce laisse une place au titre, la règle garde tout son dessin en bas, sous le texte (sauf le schéma des Djamal).
"""
from generer import *

PAPIER = '#e9dfa6'  # le papier éclairé, comme les ampoules de la guirlande

# ---------- Outils ----------
def bonhomme(x, sol_, k, brasg, brasd, penche=0, jambes=((-14, 50), (-17, 98), (14, 50), (17, 98))):
    """Pantin debout, les pieds sur `sol_`. Les bras sont donnés depuis les hanches."""
    a, b, c, d = jambes
    g = pied((0, 0), (penche, -76), (penche*1.6, -114), brasg, brasd, (a, b), (c, d))
    return pose(g, x, sol_ - 100*k, k)

REPOS = (((-34, -36), (-36, 4)), ((34, -36), (36, 4)))
LEVES = (((-40, -110), (-30, -160)), ((40, -110), (32, -160)))
MARCHE = ((-22, 44), (-44, 92), (22, 46), (34, 98))

def anime(*formes, d=0.0, fill=ENCRE, amp=.6):
    return f'<g class="lent" style="animation-delay:-{d:.1f}s">{"".join(forme(g, fill, amp) for g in formes)}</g>'

def terre(y, graine, touffes=(), h=40):
    r = random.Random(graine)
    return forme(unary_union([sol(y, r)] + [herbe(x, y + 4, r, h=h) for x in touffes]))

def fil(*pts, e=1.6):
    return LineString(pts).buffer(e)

def cadre(l, h, e=11):
    return box(-l/2, -h/2, l/2, h/2).difference(box(-l/2 + e, -h/2 + e, l/2 - e, h/2 - e))

def interrogation(x, y, k=1.0, rot=0):
    trait = LineString([(-17, -20), (-12, -36), (4, -42), (18, -33), (18, -17), (4, -3), (0, 14)]).buffer(6.5)
    return pose(unary_union([trait, Point(0, 33).buffer(8)]), x, y, k, rot)

def feuille(x, y, l, h, rot=0, traits=0):
    s = forme(pose(box(-l/2, -h/2, l/2, h/2), x, y, 1, rot), PAPIER, 1.2)
    for i in range(traits):
        yy = -h/2 + h*(i + 1)/(traits + 1)
        s += forme(pose(box(-l*.32, yy - 1.8, l*(.32 if i % 2 == 0 else .12), yy + 1.8), x, y, 1, rot), amp=.5)
    return s

def panier(x, y, k=1.0, haut=300):
    """Panneau, arceau et filet. (x, y) : le centre de l'arceau. Le poteau est à droite."""
    g = [box(66, -96, 80, 22), box(80, -30, 112, -18), box(104, -40, 118, haut), membre((-46, 0, 4.5), (68, 0, 4.5))]
    for i in range(6):
        g.append(fil((-44 + i*17.6, 0), (-28 + i*11.2 + 8, 62), e=1.7))
        g.append(fil((-44 + i*17.6, 0), (-28 + i*11.2 - 8, 62), e=1.7))
    return pose(unary_union(g), x, y, k)

def projecteur(x, y, k=1.0):
    """Projecteur de cinéma tourné vers la gauche. (x, y) : l'objectif."""
    bobine = lambda a, b, r: unary_union([Point(a, b).buffer(r).difference(unary_union([Point(a + math.cos(t)*r*.55, b + math.sin(t)*r*.55).buffer(r*.24) for t in np.linspace(0, 2*math.pi, 5, endpoint=False)]))])
    return pose(unary_union([box(0, -15, 40, 15), box(34, -36, 170, 44), bobine(62, -82, 46), bobine(150, -92, 54),
        membre((70, 40, 6), (30, 260, 5)), membre((102, 40, 6), (104, 260, 5)), membre((134, 40, 6), (182, 260, 5))]), x, y, k)

def dos(i, x, y, k):
    """Un spectateur vu de dos : son ombre, sans les yeux."""
    return ombre(i, x, y, k, yeux=False)

# ---------- Les Djamal (id « amours », gardé pour les parties enregistrées) ----------
def mur(x, y0, y1, l, graine):
    """Un mur de pierres noires entre deux groupes, les joints éclairés."""
    r = random.Random(graine)
    g = forme(Polygon([(x - l/2, y1)] + [(x - l/2 + r.uniform(-3, 3), y) for y in range(int(y1) - 30, int(y0), -30)] + [(x - l/2 + 4, y0), (x + l*.1, y0 - 9), (x + l/2 - 3, y0 + 3)] + [(x + l/2 + r.uniform(-3, 3), y) for y in range(int(y0) + 30, int(y1), 30)] + [(x + l/2, y1)]), amp=1.2)
    joints = []; y = y0 + 26; n = 0
    while y < y1 - 6:
        joints.append(fil((x - l/2 + 5, y), (x + l/2 - 5, y + r.uniform(-3, 3)), e=1.5))
        joints.append(fil((x + (l*.16 if n % 2 else -l*.16), y + 3), (x + (l*.16 if n % 2 else -l*.16) + 2, y + 23), e=1.5)); y += 27; n += 1
    return g + forme(unary_union(joints), '#565a29', .5)

def fleche(*pts, e=4.5):
    """Flèche de papier clair, la pointe au dernier point."""
    (x0, y0), (x1, y1) = pts[-2], pts[-1]; a = math.atan2(y1 - y0, x1 - x0); p = 19
    bout = Polygon([(x1 + math.cos(a)*8, y1 + math.sin(a)*8)] + [(x1 + math.cos(a + s_*2.45)*p, y1 + math.sin(a + s_*2.45)*p) for s_ in (1, -1)])
    return forme(unary_union([LineString(pts).buffer(e), bout]), PAPIER, .8)

def question(x, y, l, h, rot, k):
    return f'<g class="lent">{feuille(x, y, l, h, rot)}{forme(interrogation(x, y + 2, k, rot), amp=.5)}</g>'

def djamal():
    # Trois ombres serrées d'un côté du mur, le village tenu à l'écart de l'autre.
    s = ''.join(ombre(j, x, y, k, m, d=d) for j, x, y, k, m, d in ((9, 62, 446, .66, False, 1), (4, 196, 424, .7, False, 3), (0, 330, 440, .68, False, 2), (11, 458, 426, .7, False, 5)))
    s += mur(612, 196, 560, 92, 41)
    s += ombre(8, 958, 214, 1.12, d=4) + ombre(6, 806, 288, 1.3, d=2, rot=7) + ombre(12, 1118, 290, 1.34, d=0, rot=-7)
    scene('quete-amours', 'olive', s, (900, 220), (800, 430))
    # Le schéma : à gauche une question pour les deux groupes, à droite une erreur et le village qui passe le mur.
    s = ''
    def groupe(places, n, k=.42):
        return ''.join(ombre(j, x, y, k, d=(i*1.3 + n) % 6) for i, (j, x, y) in enumerate(places))
    s += groupe([(3, 72, 334), (6, 136, 318), (0, 200, 336)], 0, .5) + mur(278, 236, 440, 46, 42)
    s += groupe([(8, 352, 300), (2, 416, 292), (12, 480, 300), (5, 544, 290), (10, 330, 352), (1, 392, 346), (4, 452, 354), (9, 512, 346), (7, 574, 352)], 1)
    s += question(278, 176, 92, 78, -4, .74) + fleche((222, 186), (172, 206), (142, 250)) + fleche((334, 186), (412, 206), (446, 250))
    s += groupe([(10, 714, 300), (1, 780, 292), (8, 846, 300), (3, 692, 352), (6, 752, 346), (0, 818, 354)], 2) + mur(938, 236, 440, 46, 43)
    s += groupe([(2, 1040, 300), (12, 1112, 292), (5, 1184, 300), (4, 1016, 352), (9, 1084, 346), (7, 1156, 354)], 3)
    croix = unary_union([LineString([(-17, -17), (17, 17)]).buffer(6), LineString([(17, -17), (-17, 17)]).buffer(6)])
    s += f'<g class="lent">{feuille(938, 172, 88, 76, 5)}{forme(pose(croix, 938, 172, 1, 5), amp=.5)}</g>' + fleche((1112, 250), (1070, 200), (996, 186)) + fleche((880, 186), (806, 200), (778, 246))
    s += forme(sol(434, random.Random(44), 4))
    scene('regle-amours', 'olive', s, (650, 270), (820, 330))

# ---------- Le classement par taille ----------
def tailles():
    # Du plus grand, coupé par le cadre, au plus petit. Le titre se pose au-dessus des petits.
    s = terre(512, 32, (20, 620, 1240))
    x = 96
    for i, k in enumerate((2.02, 1.72, 1.45, 1.2, .99, .8, .64, .5, .38)):
        s += anime(bonhomme(x, 512, k, *(REPOS if i % 3 else (((-36, -40), (-14, -8)), ((36, -40), (14, -8))))), d=i*.7)
        x += 108*k**.62 + 40
    scene('quete-tailles', 'olive', s, (720, 260), (760, 430))
    # Dans l'autre sens : les grands sous le chrono, les petits sous la règle.
    s = ''.join(ombre(j, 62 + i*126, 508 - i*8.6, .4 + i*.062, d=(i*1.7) % 6) for i, j in enumerate((10, 8, 5, 4, 1, 0, 2, 9, 6, 12)))
    scene('regle-tailles', 'olive', s, (650, 210), (700, 370))

# ---------- Le téléphone arabe mimé ----------
GESTES = [
    (((-44, -96), (-22, -132)), ((44, -96), (76, -128))),    # le geste d'origine
    (((-46, -90), (-30, -130)), ((46, -84), (84, -104))),
    (((-48, -78), (-62, -118)), ((46, -70), (86, -72))),
    (((-46, -66), (-82, -66)), ((44, -56), (72, -24))),
    (((-42, -52), (-14, -24)), ((42, -52), (14, -24))),      # il n'en reste rien
]
def mime():
    s = terre(512, 33, (30, 520, 1270))
    for i, g in enumerate(GESTES):
        s += anime(bonhomme(150 + i*220, 512, 1.04, *g, penche=(8, 4, 0, -4, 0)[i]), d=i*.8)
    s += anime(bonhomme(1236, 512, 1.12, ((-40, -52), (-20, -92)), REPOS[1]), d=1) + anime(interrogation(1160, 236, 1.0, 8), d=2)
    scene('quete-mime', 'olive', s, (650, 270), (760, 430))
    s = terre(520, 34, (90, 700, 1230), 30)
    for i in range(9):
        s += anime(bonhomme(90 + i*140, 518, .54, *GESTES[min(4, i//2)]), d=i*.8)
    scene('regle-mime', 'olive', s, (650, 230), (700, 380))

# ---------- Le quiz vidéo ----------
def quiz_video():
    # Le titre est dans le faisceau du projecteur, la salle regarde.
    s = f'<g class="lent">{forme(Polygon([(1010, 196), (1010, 214), (-20, 480), (-20, -110)]), "#7b7d36", .5)}</g>' + forme(projecteur(1010, 205, 1.06))
    s += ''.join(dos(j, x, y, k) for j, x, y, k in ((3, 90, 430, .9), (9, 250, 456, .8), (5, 400, 436, .85), (0, 556, 462, .8), (12, 710, 440, .85), (10, 866, 462, .78)))
    scene('quete-quiz-video', 'olive', s, (900, 300), (620, 400))
    s = ''.join(dos(j, 50 + i*150, 458 + (i % 2)*16, .72) for i, j in enumerate((7, 1, 8, 11, 0, 4, 12, 3, 5)))
    scene('regle-quiz-video', 'olive', s, (650, 200), (680, 380))

# ---------- La chasse à l'énigme ----------
def enigme():
    # L'enquêteur au chapeau : derrière la loupe, son oeil devient énorme.
    x, y, k = 930, 226, 1.75
    s = ombre(12, x, y, k, d=1, rot=0, yeux=False) + oeil(x - 40, y + 6, 13, 8, 1, 3)
    lx, ly, r = x + 62, y + 8, 68
    s += forme(Point(lx, ly).buffer(r), '#6d6f31') + oeil(lx, ly, 42, -10, 1, 8)
    s += forme(unary_union([Point(lx, ly).buffer(r + 13).difference(Point(lx, ly).buffer(r)), membre((lx + 62, ly + 66, 9), (lx + 100, ly + 106, 14), (lx + 206, ly + 218, 17)),
        membre((lx + 420, ly + 420, 60), (lx + 236, ly + 246, 40), (lx + 172, ly + 182, 30))]))
    scene('quete-enigme', 'olive', s, (900, 230), (760, 430))
    s = terre(520, 35, (250, 800), 30)
    cle = unary_union([Point(0, 0).buffer(20).difference(Point(0, 0).buffer(10)), box(-4, 18, 4, 74), box(3, 50, 19, 58), box(3, 64, 15, 72)])
    s += anime(pose(cle, 1190, 430, 1.1, 12), d=1)
    for i in range(7):  # la piste, jusqu'à la clé
        s += interrogation_plate(600 + i*82, 508)
    for i, (x, kk) in enumerate(((90, .56), (270, .5), (450, .56))):
        loupe = unary_union([Point(76, -36).buffer(17).difference(Point(76, -36).buffer(11)), membre((64, -26, 3), (50, -14, 3))])
        g = pied((0, 0), (22, -72), (42, -106), ((-8, -40), (18, -6)), ((44, -44), (52, -16)), *(((-22, 44), (-44, 92)), ((22, 46), (34, 98))))
        s += anime(pose(unary_union([g, loupe]), x, 518 - 98*kk, kk), d=i*.9)
    scene('regle-enigme', 'olive', s, (700, 250), (820, 420))

def interrogation_plate(x, y):
    """Une empreinte de pas, claire sur la terre."""
    return forme(pose(unary_union([lisse([(-14, -4), (4, -6), (8, 0), (4, 6), (-14, 4)]), Point(16, 0).buffer(4.5)]), x, y + 14*(int(x/82) % 2), .9), '#6d6f31', .4)

# ---------- Les tableaux ----------
def tableaux():
    # Des portraits de travers au mur, un clou vide, et deux ombres qui rapportent le cadre manquant.
    s = terre(520, 36, (40, 1250))
    for i, (j, x, y, l, h, rot, k) in enumerate(((4, 700, 128, 150, 184, -6, .74), (7, 1140, 136, 158, 190, 7, .78))):
        dedans = pose(box(-l/2 + 4, -h/2 + 4, l/2 - 4, h/2 - 4), x, y, 1, rot)
        buste_ = pose(OMBRES[j][1], x, y - 6, k, rot, False, (100, 90)).intersection(dedans)
        yeux = ''.join(oeil(p.x, p.y, es*k, er + rot, i*2, n + 1) for n, (ex, ey, es, er) in enumerate(OMBRES[j][2]) for p in [pose(Point(ex, ey), x, y - 6, k, rot, False, (100, 90))])
        s += f'<g class="lent" style="animation-delay:-{i}s">{forme(dedans, "#83843a")}{forme(unary_union([pose(cadre(l, h, 12), x, y, 1, rot), buste_, fil((x - 40, y - h/2 + 4), (x, y - h/2 - 26), (x + 40, y - h/2 + 4))]), amp=.6)}{yeux}</g>'
    s += forme(unary_union([Point(920, 60).buffer(6), fil((920, 60), (926, 74), e=2.4)]))
    porte = [bonhomme(800, 520, .98, ((-20, -92), (4, -58)), ((42, -84), (62, -62)), 6, MARCHE), bonhomme(1050, 520, .94, ((-42, -84), (-62, -62)), ((20, -92), (-4, -58)), -6, MARCHE)]
    s += anime(unary_union([porte[0], porte[1], pose(cadre(156, 124, 13), 924, 382, 1, -4)]), d=1.4)
    scene('quete-tableaux', 'olive', s, (840, 250), (780, 430))
    s = terre(520, 37, (330, 660, 990), 30)
    for i, x in enumerate((165, 495, 825, 1155)):
        a = bonhomme(x - 62, 518, .54, ((-20, -92), (4, -58)), ((42, -84), (62, -62)), 6, MARCHE); b = bonhomme(x + 62, 518, .54, ((-42, -84), (-62, -62)), ((20, -92), (-4, -58)), -6, MARCHE)
        s += anime(unary_union([a, b, pose(cadre(66, 58, 7), x, 442, 1, (-5, 4, -3, 6)[i])]), d=i*.9)
    scene('regle-tableaux', 'olive', s, (650, 230), (700, 380))

# ---------- Le mot mystère ----------
def mot_mystere():
    # Une ombre avec un papier collé sur le front : tout le monde connaît le mot, sauf elle.
    x, y = 940, 290
    s = ombre(0, x, y, 1.75, d=1, rot=0)
    s += f'<g class="lent">{feuille(x, y - 78, 124, 96, -5)}{forme(interrogation(x, y - 76, .82, -5), amp=.5)}</g>'
    s += feuille(664, 392, 92, 70, -9, 1) + feuille(1214, 380, 92, 70, 8, 1)
    s += forme(unary_union([membre((600, 640, 40), (650, 500, 26), (664, 440, 18)), membre((640, 436, 9), (644, 404, 6)), membre((1290, 640, 40), (1232, 500, 26), (1214, 430, 18)), membre((1234, 424, 9), (1232, 392, 6))]))
    scene('quete-mot-mystere', 'olive', s, (900, 230), (760, 430))

# ---------- Les paniers ----------
BALLON = '''<style>.tir{animation:tir 3.2s infinite steps(1)}
@keyframes tir{0%{transform:none}25%{transform:translate(170px,-70px)}50%{transform:translate(345px,-62px)}75%{transform:translate(478px,62px)}}
@media(prefers-reduced-motion:reduce){.tir{transform:translate(170px,-70px)}}</style>'''
def ballon(x, y, r):
    return forme(lisse([(x + math.cos(a)*r, y + math.sin(a)*r) for a in np.linspace(0, 2*math.pi, 14, endpoint=False)], 4), amp=.8)

def paniers():
    # Le tireur, le ballon en quatre poses, et le panier trop haut.
    s = BALLON + terre(512, 39, (40, 420, 860, 1260))
    s += anime(bonhomme(620, 512, 1.12, ((26, -118), (48, -162)), ((44, -104), (72, -146)), 12, ((-18, 48), (-34, 94), (20, 46), (22, 98))))
    s += anime(bonhomme(150, 512, .8, *LEVES), d=1) + anime(bonhomme(300, 512, .74, *LEVES), d=2) + anime(bonhomme(450, 512, .8, *REPOS), d=1.6)
    s += forme(panier(1160, 214, 1.1, 290)) + f'<g class="tir">{ballon(696, 196, 25)}</g>'
    scene('quete-paniers', 'olive', s, (760, 260), (780, 430))
    s = terre(520, 40, (250, 600, 950), 30) + forme(panier(1160, 424, .56, 180))
    for i, x in enumerate((80, 260, 440, 620, 800, 980)):
        s += anime(bonhomme(x, 518, .48, ((26, -118), (48, -162)), ((44, -104), (72, -146)), 10), d=i*.8) + f'<g class="lent" style="animation-delay:-{i*.8:.1f}s">{ballon(x + 34, 380 + 5*(i % 2), 10)}</g>'
    scene('regle-paniers', 'olive', s, (700, 240), (820, 420))

# ---------- Le schéma du mot mystère : il se lit sans une phrase ----------
SOL = 440

def schema(nom, *dessins):
    """Chaque dessin reçoit son bord gauche et sa largeur."""
    l = L/len(dessins)
    s = ''.join(f'<g transform="translate({i*l:.0f} 0)">{d(l)}</g>' for i, d in enumerate(dessins))
    scene(f'regle-{nom}', 'olive', s + forme(sol(SOL - 6, random.Random(len(nom)), 4)), (650, 270), (820, 330))

def debout(x, k, bras=REPOS, **o):
    return bonhomme(x, SOL, k, *bras, **o)

def croix(x, y, k, e=6, fill=ENCRE):
    return forme(pose(unary_union([LineString([(-17, -17), (17, 17)]).buffer(e), LineString([(17, -17), (-17, 17)]).buffer(e)]), x, y, k), fill, .5)

def carte(x, y, l, h, rot, dedans='', d=0.0):
    return f'<g class="lent" style="animation-delay:-{d:.1f}s">{feuille(x, y, l, h, rot)}{dedans}</g>'

def schema_mot():
    def devin(l):
        return ombre(0, 216, 290, 1.0, d=1, rot=0) + question(216, 232, 88, 68, -5, .6)
    def indices(l):
        return ''.join(anime(debout(66 + i*100, .62, LEVES), d=i*.8) + carte(66 + i*100, 222 + 8*(i % 2), 76, 54, (-6, 4, -3, 7)[i], forme(pose(box(-24, -3, 24, 3), 66 + i*100, 222 + 8*(i % 2), 1, (-6, 4, -3, 7)[i]), amp=.6), d=i*.8) for i in range(4))
    def elimine(l):
        trait = lambda x, y, rot, w: forme(pose(box(-w, -4, w, 4), x, y, 1, rot), amp=.6)
        s = carte(100, 210, 116, 84, -5, trait(100, 210, -5, 36)) + carte(238, 210, 116, 84, 4, trait(238, 210, 4, 36), d=1)
        s += croix(100, 210, 2.3, 4.4, '#5a1a14') + croix(238, 210, 2.3, 4.4, '#5a1a14')
        return s + carte(330, 338, 116, 84, -3, forme(pose(unary_union([LineString([(-20, 2), (-6, 16), (22, -16)]).buffer(6)]), 330, 338, 1, -3), amp=.5), d=2)
    schema('mot-mystere', devin, indices, elimine)

# ---------- La quête des morts ----------
def tombe(x, y, l, h, rot=0, croix_=False):
    """Une stèle penchée, plantée dans la terre."""
    if croix_:
        g = unary_union([box(-9, -h, 9, 30), box(-l/2, -h*.74, l/2, -h*.74 + 18)])
    else:
        g = lisse([(-l/2, 30), (-l/2, -h*.62), (-l*.36, -h*.92), (0, -h), (l*.36, -h*.92), (l/2, -h*.62), (l/2, 30)], 5)
    return pose(g, x, y, 1, rot)

def morts():
    # Un cimetière : trois regards derrière les stèles, et une main qui sort de la terre.
    s = ombre(8, 706, 330, .82, d=1) + ombre(5, 934, 262, 1.02, d=2.4) + ombre(12, 1168, 322, .86, d=.4)
    r = random.Random(41)
    s += forme(unary_union([sol(462, r)] + [herbe(x, 468, r, h=34) for x in (60, 560, 830, 1060, 1262)] + [tombe(80, 470, 84, 150, -7, True), tombe(1262, 470, 92, 190, 6, True)]))
    for i, (x, l, h, rot) in enumerate(((650, 128, 108, -6), (880, 146, 124, 4), (1118, 132, 112, -3))):
        s += forme(tombe(x, 474, l, h, rot), '#3b3d1b', 1.4) + forme(pose(unary_union([box(-26, -h*.6, 26, -h*.6 + 5), box(-18, -h*.6 + 16, 18, -h*.6 + 21)]), x, 474, 1, rot), amp=.5)
    x, y = 400, 470
    doigts = [((-20, -96, 8), (-46, -128, 7), (-54, -160, 4.5)), ((-9, -106, 8), (-20, -150, 7), (-18, -188, 4.5)), ((4, -108, 8), (6, -156, 7), (14, -196, 4.5)), ((16, -100, 8), (30, -140, 7), (44, -170, 4.5)), ((20, -76, 8), (48, -92, 6.5), (66, -116, 4.5))]
    main = fondre(unary_union([membre((6, 30, 21), (0, -30, 15), (0, -62, 17), (0, -90, 23))] + [membre(*d) for d in doigts]), 3)
    motte = lisse([(-92, 24), (-70, -8), (-34, -20), (0, -14), (38, -22), (74, -4), (96, 24)], 5)
    s += anime(pose(unary_union([main, motte]), x, y, 1.12, 5), d=1.2, amp=.9)
    scene('quete-morts', 'olive', s, (820, 270), (800, 430))

# ---------- L'élection du Maire ----------
def election():
    # Une urne au milieu, des mains de tous les côtés, et les votants qui regardent.
    x, y = 650, 372
    s = ''.join(ombre(j, a, b, k, m, d=i*1.1) for i, (j, a, b, k, m) in enumerate(((3, 108, 262, .92, False), (0, 300, 316, .76, False), (10, 1000, 316, .76, True), (12, 1192, 262, .92, True))))
    papiers = ((560, 262, -16), (742, 256, 14), (652, 236, -4))
    for i, (a, b, rot) in enumerate(papiers):
        s += f'<g class="lent" style="animation-delay:-{i*.9:.1f}s">{feuille(a, b, 62, 44, rot)}{forme(pose(box(-18, -2.5, 18, 2.5), a, b, 1, rot), amp=.5)}</g>'
    bras = [((330, 600, 40), (470, 380, 22), (536, 284, 13)), ((970, 600, 40), (830, 378, 22), (768, 278, 13))]
    s += forme(unary_union([membre(*b) for b in bras] + [membre((536, 284, 10), (560, 268, 6)), membre((534, 278, 8), (552, 250, 5)), membre((768, 278, 10), (744, 264, 6)), membre((770, 272, 8), (752, 244, 5))]))
    urne = unary_union([Polygon([(x - 104, y - 40), (x + 104, y - 46), (x + 94, 600), (x - 96, 600)]), Polygon([(x - 118, y - 62), (x + 118, y - 68), (x + 116, y - 38), (x - 116, y - 34)])])
    s += forme(urne, '#101c2c', 1.4) + forme(pose(box(-44, -5, 44, 5), x, y - 51, 1, -1.5), amp=.5)
    s += forme(pose(unary_union([box(-30, -3, 30, 3), box(-20, 15, 20, 20)]), x, y + 50, 1, 2), '#31507a', .5)
    scene('election', 'bleu', s, (650, 250), (760, 420))

if __name__ == '__main__':
    for f in (djamal, tailles, mime, quiz_video, enigme, tableaux, mot_mystere, paniers, schema_mot, morts, election): f()
