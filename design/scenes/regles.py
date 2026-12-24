"""Les slides d'explication du début de soirée. Usage : uv run --python 3.12 --with shapely --with numpy --with pillow regles.py

Mêmes outils et mêmes règles que quetes.py. Le titre est posé par l'app, en haut à gauche pour les rôles, en haut au centre pour les schémas.
"""
from quetes import *

ROUGE = '#96141a'
LUNE = '#ddd0c4'

def cle(x, y, k=1.0, rot=0):
    return pose(unary_union([Point(0, 0).buffer(26).difference(Point(0, 0).buffer(13)), box(-5, 24, 5, 96), box(4, 66, 24, 76), box(4, 84, 19, 94)]), x, y, k, rot)

def ferme(x, y, k):
    """Deux yeux fermés."""
    return f'<path fill="none" stroke="#f4f1ea" stroke-width="{4*k:.1f}" stroke-linecap="round" d="M{x-28*k:.1f} {y:.1f}q{9*k:.1f} {8*k:.1f} {19*k:.1f} 0M{x+9*k:.1f} {y:.1f}q{9*k:.1f} {8*k:.1f} {19*k:.1f} 0"/>'

def journee():
    # Trois moments, de gauche à droite : la quête, le vote, la nuit.
    y = 486; s = forme(sol(y - 2, random.Random(51), 4))
    s += anime(unary_union([fil((222, 150), (222, 214)), cle(222, 236, .8, 6)]), d=1)
    s += anime(bonhomme(120, y, .92, *LEVES), d=0) + anime(bonhomme(324, y, .86, *LEVES), d=1.4)
    s += fleche((418, 330), (478, 330))
    s += ombre(8, 650, 322, .74, d=2, rot=0)
    doigt = ((40, -104), (78, -108))
    s += anime(bonhomme(528, y, .88, REPOS[0], doigt), d=.6) + anime(pose(bonhomme(0, 0, .88, REPOS[0], doigt), 772, y, 1, 0, True), d=2)
    s += fleche((826, 330), (886, 330))
    s += lune(1130, 262, 74, random.Random(7), 4)
    s += forme(unary_union([lisse([(900, 520), (980, 446), (1110, 404), (1230, 420), (1340, 470), (1340, 600), (900, 600)])] + [sapin(a, 500, h, random.Random(a)) for a, h in ((946, 120), (990, 86), (1270, 130))]))
    s += forme(pose(loup_marche(), 1126, 408, .56)) + oeil(1078, 326, 4.4, 4, 1)
    scene('regles-journee', 'bleu', s, (650, 300), (800, 400))

def carte_oeil(x, y, l, h, rot=0):
    return feuille(x, y, l, h, rot) + forme(pose(unary_union([cadre(l - 14, h - 14, 4), lisse([(-l*.3, 0), (0, -l*.2), (l*.3, 0), (0, l*.2)]).difference(Point(0, 0).buffer(l*.1))]), x, y, 1, rot), amp=.6)

def quete_role():
    # Le village porte une carte, un loup caché tire dans l'autre sens.
    s = terre(512, 52, (60, 1010, 1270))
    s += anime(bonhomme(660, 512, .96, *LEVES), d=0) + anime(bonhomme(770, 512, 1.0, *LEVES), d=1) + anime(bonhomme(880, 512, .94, *LEVES), d=2)
    s += f'<g class="lent">{carte_oeil(772, 230, 150, 196, -5)}</g>'
    s += forme(LineString([(842, 250), (950, 282), (1052, 268)]).buffer(3), amp=.6)
    tireur = bonhomme(1140, 512, 1.16, ((-46, -92), (-70, -106)), ((-20, -84), (-62, -98)), 16, ((-30, 44), (-62, 92), (18, 46), (30, 98)))
    tx, ty = 1140 + 25.6*1.16, 512 - 116 - 114*1.16
    oreilles = unary_union([Polygon([(tx - 15, ty - 8), (tx - 12, ty - 44), (tx + 1, ty - 16)]), Polygon([(tx + 1, ty - 16), (tx + 14, ty - 44), (tx + 16, ty - 6)])])
    s += anime(unary_union([tireur, oreilles]), d=1.6) + oeil(tx - 7, ty - 2, 5, 12, 1) + oeil(tx + 6, ty - 3, 4.4, -8, 1, 2)
    scene('regles-quete', 'olive', s, (820, 270), (780, 430))

def villageois():
    s = ''.join(ombre(j, x, y, k, m, d=i*1.3) for i, (j, x, y, k, m) in enumerate(((3, 700, 330, .9, False), (6, 1190, 322, .96, True), (10, 1040, 262, 1.05, True), (0, 868, 236, 1.22, False))))
    scene('role-villageois', 'olive', s, (900, 230), (760, 430))

def voyante():
    # Elle regarde dans la boule, la boule la regarde.
    x = 930; s = ombre(7, x, 176, 1.5, d=1, rot=0)
    s += forme(Point(x, 412).buffer(92), LUNE) + oeil(x, 408, 0, 0, 2)
    s += forme(lisse([(x - 62, 410), (x, 366), (x + 62, 410), (x, 454)]), '#f4f1ea', .8) + forme(Point(x, 410).buffer(25))
    for m in (1, -1):
        g = [membre((x + m*330, 640, 48), (x + m*190, 500, 28), (x + m*122, 446, 17))] + [membre((x + m*122, 446, 13), (x + m*(100 - i*4), 408 + i*22, 8), (x + m*(76 - i*2), 392 + i*28, 5)) for i in range(4)]
        s += forme(fondre(unary_union(g), 2))
    s += forme(lisse([(x - 96, 520), (x, 486), (x + 96, 520), (x + 120, 600), (x - 120, 600)]))
    scene('role-voyante', 'bleu', s, (900, 280), (720, 420))

def fiole(x, y, couleur, rot, d):
    corps = unary_union([Point(0, 34).buffer(44), box(-13, -52, 13, 4), box(-21, -60, 21, -50)])
    dedans = Point(0, 34).buffer(35).intersection(box(-60, 18, 60, 90))
    return f'<g class="lent" style="animation-delay:-{d}s">{forme(pose(corps, x, y, 1.15, rot))}{forme(pose(dedans, x, y, 1.15, rot), couleur, .8)}{forme(pose(box(-10, -76, 10, -58), x, y, 1.15, rot), "#d9b98c", .6)}</g>'

def sorciere():
    # Une potion claire pour sauver, une rouge pour tuer.
    x, y = 930, 262
    chapeau = unary_union([lisse([(-128, -40), (-60, -62), (0, -66), (60, -62), (128, -44), (64, -30), (0, -26), (-64, -30)]), Polygon([(-62, -46), (-34, -128), (-6, -176), (52, -206), (30, -160), (44, -118), (64, -46)])])
    s = ombre(4, x, y, 1.3, d=1, rot=0) + forme(pose(chapeau, x, y, 1.16, 3))
    for m in (1, -1):
        s += forme(fondre(unary_union([membre((x + m*150, 640, 44), (x + m*232, 500, 24), (x + m*222, 424, 15)), membre((x + m*222, 424, 12), (x + m*200, 404, 7)), membre((x + m*222, 424, 12), (x + m*246, 402, 7))]), 2))
    s += fiole(x - 222, 336, PAPIER, -7, .4) + fiole(x + 222, 336, ROUGE, 7, 1.7)
    scene('role-sorciere', 'bleu', s, (930, 260), (740, 430))

def cupidon():
    coeur = lisse([(0, -28), (22, -58), (58, -54), (68, -16), (40, 28), (0, 66), (-40, 28), (-68, -16), (-58, -54), (-22, -58)])
    fleche_ = unary_union([box(-150, -4, 140, 4), Polygon([(176, 0), (134, -17), (142, 0), (134, 17)])] + [Polygon([(-150 + i*16, 0), (-172 + i*16, s_*20), (-160 + i*16, s_*20), (-136 + i*16, 0)]) for i in range(3) for s_ in (1, -1)])
    s = ombre(1, 704, 322, 1.0, d=1, rot=6) + ombre(11, 1156, 322, 1.0, True, d=2.6, rot=-6)
    s += f'<g class="lent">{forme(pose(coeur, 930, 236, 1.15, -4), PAPIER, 1.2)}{forme(pose(fleche_, 930, 236, 1.0, -20), amp=.6)}</g>'
    scene('role-cupidon', 'rouge', s, (930, 240), (740, 430))

def petite_fille():
    # Derrière l'arbre, elle voit le loup. Le loup regarde ailleurs.
    r = random.Random(53)
    s = forme(tronc(1010, 20, r), '#5a0f13') + forme(tronc(1262, 30, r), '#4a0d11')
    s += forme(pose(loup_profil(True, random.Random(21)), 1216, 292, .52, -4, True)) + f'<g transform="matrix(-1 0 0 1 {2*1160} 0)">{oeil(1160, 262, 10, 4, 1.4, pupille=True)}</g>'
    s += ombre(10, 706, 372, .74, d=.6, rot=9) + forme(tronc(628, 118, r))
    s += forme(unary_union([membre((684, 470, 13), (672, 440, 10)), sol(520, r, 5)] + [membre((676, 432 + i*11, 6), (654, 430 + i*12, 4.5)) for i in range(4)] + [herbe(a, 526, r, h=44) for a in (560, 770, 980)]))
    scene('role-petite-fille', 'rouge', s, (900, 280), (740, 430))

def maire():
    # Haut-de-forme et écharpe.
    x, y, k = 930, 246, 1.42
    corps = pose(OMBRES[0][1], x, y, k, 0, False, (100, 90))
    s = ombre(0, x, y, k, d=1, rot=0)
    s += forme(pose(unary_union([lisse([(-78, -30), (0, -40), (78, -32), (74, -20), (0, -24), (-74, -18)]), Polygon([(-46, -30), (-52, -126), (54, -130), (48, -30)])]), x, y, k*.92, -4))
    s += forme(pose(Polygon([(-49, -50), (49, -53), (49, -40), (-48, -37)]), x, y, k*.92, -4), '#31507a', .6)
    bande = Polygon([(x - 124, 330), (x - 70, 318), (x + 150, 552), (x + 60, 552)]).intersection(corps.buffer(-3))
    s += forme(bande, PAPIER, 1) + forme(lisse([(x + 40 + math.cos(a)*r_, 474 + math.sin(a)*r_) for a, r_ in zip(np.linspace(0, 2*math.pi, 16, endpoint=False), (34, 25)*8)], 3), ROUGE, .6)
    scene('role-maire', 'bleu', s, (930, 230), (740, 430))

def ennemis():
    s = ombre(9, 1160, 300, 1.2, d=1, rot=-9) + ombre(6, 700, 330, 1.16, d=2.4, rot=9)
    eclair = Polygon([(944, 40), (900, 214), (940, 208), (896, 372), (936, 364), (908, 512), (990, 312), (948, 322), (992, 168), (952, 176), (984, 40)])
    s += forme(eclair, PAPIER, 1.4)
    scene('role-ennemis', 'rouge', s, (930, 260), (740, 430))

def morts_regles():
    # Sa carte est montrée, il dort la nuit, il joue encore.
    y = 486; r = random.Random(54); ombre_claire = '#a9aa63'
    s = ombre(5, 150, 300, .86, d=1, rot=0) + forme(tombe(150, 484, 150, 112, -4), '#3b3d1b', 1.4)
    s += f'<g class="lent">{carte_oeil(316, 316, 100, 136, 8)}</g>' + forme(membre((214, 500, 17), (282, 430, 11), (300, 376, 8)))
    s += lune(752, 206, 34, r, 3) + ombre(2, 650, 316, .9, rot=0, yeux=False) + ferme(650, 324, 1.05) + forme(tombe(650, 484, 156, 104, 3), '#3b3d1b', 1.4)
    s += anime(unary_union([fil((1096, 150), (1096, 196)), cle(1096, 216, .74, 6)]), d=1)
    s += anime(bonhomme(980, y, .84, *LEVES), d=0) + anime(bonhomme(1212, y, .84, *LEVES), d=1.4)
    s += anime(bonhomme(1096, y - 8, .84, *LEVES), d=.8, fill=ombre_claire)
    s += forme(sol(y - 2, r, 4))
    scene('regles-morts', 'olive', s, (650, 290), (800, 400))

if __name__ == '__main__':
    for f in (journee, quete_role, villageois, voyante, sorciere, cupidon, petite_fille, maire, ennemis, morts_regles): f()
