"""Fabrique les ambiances de public/musique/ : des sons synthétisés ici, donc libres de droits (CC0).

    python3 scripts/ambiances.py        (demande numpy et ffmpeg)

Chaque piste boucle sans couture : les événements débordent sur le début et les filtres sont circulaires.
"""
import subprocess
from pathlib import Path

import numpy as np

HZ = 44100
SORTIE = Path(__file__).resolve().parent.parent / "public" / "musique"
alea = np.random.default_rng(24)


def temps(secondes):
    return np.arange(int(secondes * HZ)) / HZ


def filtre(signal, bas=0.0, haut=HZ / 2, pente=4):
    """Passe-bande circulaire, à pentes douces."""
    spectre = np.fft.rfft(signal)
    f = np.fft.rfftfreq(len(signal), 1 / HZ)
    gain = np.ones_like(f)
    if bas > 0:
        gain *= (f / bas) ** pente / (1 + (f / bas) ** pente)
    if haut < HZ / 2:
        gain *= 1 / (1 + (f / haut) ** pente)
    return np.fft.irfft(spectre * gain, len(signal))


def norme(signal, crete=1.0):
    return signal * (crete / (np.max(np.abs(signal)) + 1e-9))


def bruit(n, bas, haut):
    return norme(filtre(alea.standard_normal(n), bas, haut))


def lent(n, cycles, mini, maxi):
    """Une respiration lente qui retombe sur ses pieds à la fin de la boucle."""
    x = np.arange(n) / n
    onde = sum(np.sin(2 * np.pi * (c * x + alea.random())) for c in cycles) / len(cycles)
    return mini + (maxi - mini) * (onde + 1) / 2


def poser(piste, son, debut, volume=1.0, pan=0.0):
    """Ajoute un son dans la piste stéréo ; ce qui dépasse revient au début."""
    i = (int(debut * HZ) + np.arange(len(son))) % piste.shape[1]
    angle = (pan + 1) * np.pi / 4
    np.add.at(piste[0], i, son * volume * np.cos(angle))
    np.add.at(piste[1], i, son * volume * np.sin(angle))


def echo(piste, duree, dose):
    """Réverbération : un bruit qui s'éteint, différent de chaque côté."""
    t = temps(duree)
    for canal in range(2):
        reponse = np.zeros(piste.shape[1])
        reponse[: len(t)] = filtre(alea.standard_normal(len(t)), 150, 4000) * np.exp(-6 * t / duree)
        reponse /= np.sqrt(np.sum(reponse**2))
        mouille = np.fft.irfft(np.fft.rfft(piste[canal]) * np.fft.rfft(reponse), piste.shape[1])
        piste[canal] = (1 - dose) * piste[canal] + dose * mouille
    return piste


def note(freqs, duree, attaque, chute, harmoniques=(1.0,), vibrato=0.0):
    """Un son tenu dont la hauteur suit `freqs` (une suite de points de passage)."""
    t = temps(duree)
    f = np.interp(t, np.linspace(0, duree, len(freqs)), freqs)
    f = f * (1 + vibrato * np.sin(2 * np.pi * 5.2 * t))
    phase = 2 * np.pi * np.cumsum(f) / HZ
    son = sum(a * np.sin((k + 1) * phase) for k, a in enumerate(harmoniques))
    enveloppe = np.minimum(1, t / attaque) * np.minimum(1, (duree - t) / chute)
    return norme(son * np.clip(enveloppe, 0, 1) ** 1.5)


def nappe(n, freqs, coupure):
    """Des cordes graves : chaque note doublée, légèrement désaccordée, calée sur la boucle."""
    duree = n / HZ
    t = np.arange(n) / HZ
    son = np.zeros(n)
    for f in freqs:
        for ecart in (-0.17, 0.0, 0.21):
            g = round((f + ecart) * duree) / duree
            son += sum(np.sin(2 * np.pi * g * k * t + alea.random() * 6) / k for k in range(1, 7))
    return norme(filtre(son, 40, coupure, 3))


def vent(piste, bas, haut, volume):
    n = piste.shape[1]
    for canal in range(2):
        piste[canal] += volume * bruit(n, bas, haut) * lent(n, (2, 3, 5), 0.25, 1.0) ** 2


def foret():
    duree = 64
    piste = np.zeros((2, duree * HZ))
    vent(piste, 80, 520, 0.22)
    # Grillons : trois voix, chacune avec sa hauteur et son rythme.
    for hauteur, pas, pan, volume in ((4350, 0.82, -0.7, 0.030), (4720, 1.07, 0.6, 0.022), (3980, 1.39, 0.1, 0.016)):
        chant = np.zeros(int(0.16 * HZ))
        for k in range(4):
            i = int(k * 0.038 * HZ)
            grain = temps(0.026)
            chant[i : i + len(grain)] = np.sin(2 * np.pi * hauteur * grain) * np.hanning(len(grain))
        for debut in np.arange(0, duree, pas):
            poser(piste, chant, debut + alea.random() * 0.05, volume, pan)
    # La chouette.
    for debut, pan in ((7, -0.5), (31, 0.55), (52, -0.2)):
        poser(piste, note((370, 392, 360), 0.55, 0.08, 0.3, (1, 0.12)), debut, 0.16, pan)
        for k, ecart in enumerate((0.95, 1.27, 1.55)):
            poser(piste, note((380, 405, 370), 0.24 + 0.2 * (k == 2), 0.04, 0.14, (1, 0.12)), debut + ecart, 0.13, pan)
    # Un loup, très loin.
    loup = note((290, 430, 510, 505, 480, 350), 4.6, 0.9, 1.8, (1, 0.35, 0.12), 0.012)
    poser(piste, filtre(loup, 150, 1100), 19, 0.20, 0.35)
    poser(piste, filtre(note((330, 500, 570, 540, 400), 3.8, 0.8, 1.6, (1, 0.3, 0.1), 0.014), 150, 900), 45, 0.10, -0.6)
    return echo(piste, 3.2, 0.34)


def feu():
    duree = 60
    piste = np.zeros((2, duree * HZ))
    n = piste.shape[1]
    for canal in range(2):
        piste[canal] += 0.20 * bruit(n, 40, 260) * lent(n, (7, 11, 17), 0.5, 1.0)
        piste[canal] += 0.018 * bruit(n, 1500, 6000) * lent(n, (13, 23, 31), 0.0, 1.0) ** 3
    # Les braises qui claquent.
    for _ in range(duree * 9):
        longueur = alea.uniform(0.004, 0.03)
        t = temps(longueur)
        clac = filtre(alea.standard_normal(len(t)), alea.uniform(700, 3000), 9000) * np.exp(-t * 6 / longueur)
        poser(piste, norme(clac), alea.random() * duree, alea.pareto(2.5) * 0.07 + 0.015, alea.uniform(-0.5, 0.5))
    accords = ((110, 164.8, 220, 261.6), (87.3, 130.8, 174.6, 220), (98, 146.8, 196, 246.9), (82.4, 123.5, 164.8, 196))
    for i, accord in enumerate(accords):
        morceau = nappe(19 * HZ, accord, 700)
        morceau *= np.hanning(len(morceau))
        poser(piste, morceau, i * 15, 0.13)
    return echo(piste, 1.8, 0.18)


def peau(f0, f1, duree, claque):
    t = temps(duree)
    f = f1 + (f0 - f1) * np.exp(-t * 28)
    corps = np.sin(2 * np.pi * np.cumsum(f) / HZ) * np.exp(-t * 5.5 / duree)
    main = filtre(alea.standard_normal(len(t)), 300, 3500) * np.exp(-t * 90)
    return norme(corps + claque * norme(main))


def tambours():
    tempo, mesures = 104, 24
    pas = 60 / tempo / 4
    duree = mesures * 16 * pas
    piste = np.zeros((2, int(round(duree * HZ))))
    grave, medium, aigu = peau(120, 58, 0.55, 0.25), peau(230, 128, 0.32, 0.5), peau(380, 240, 0.18, 0.8)
    t = temps(0.07)
    hochet = norme(filtre(alea.standard_normal(len(t)), 5000, 11000) * np.sin(np.pi * t / 0.07) ** 2)
    for m in range(mesures):
        couche = m // 4
        for i in range(16):
            quand = (m * 16 + i) * pas
            if i in (0, 6, 10):
                poser(piste, grave, quand, 0.55)
            if i in (4, 7, 12, 14) and couche >= 1:
                poser(piste, medium, quand, 0.26, -0.35)
            if i in (2, 3, 9, 11, 15) and couche >= 2:
                poser(piste, aigu, quand, 0.14 + 0.05 * alea.random(), 0.4)
            if i % 2 == 0:
                poser(piste, hochet, quand, 0.07 if i % 4 == 2 else 0.035, 0.6)
        if m % 8 == 7:
            for i in range(8):
                poser(piste, medium, (m * 16 + 8 + i) * pas, 0.14 + 0.03 * i, (i - 4) / 6)
    sol = nappe(piste.shape[1], (73.4, 110), 420) * lent(piste.shape[1], (3, 6), 0.4, 1.0)
    piste += 0.10 * sol
    return echo(piste, 1.4, 0.2)


def tension():
    duree = 64
    piste = np.zeros((2, duree * HZ))
    n = piste.shape[1]
    piste[0] += 0.17 * nappe(n, (55, 82.4), 330) * lent(n, (2, 5), 0.6, 1.0)
    piste[1] += 0.17 * nappe(n, (55, 82.4), 330) * lent(n, (3, 4), 0.6, 1.0)
    frotte = nappe(n, (233.1, 246.9, 329.6), 1600)
    for canal in range(2):
        piste[canal] += 0.09 * frotte * lent(n, (4, 6), 0.0, 1.0) ** 3
    coeur = filtre(peau(95, 42, 0.3, 0.05), 25, 220)
    for battement in np.arange(0, duree, 1.25):
        poser(piste, coeur, battement, 0.5)
        poser(piste, coeur, battement + 0.3, 0.32)
    t = temps(0.02)
    tic = norme(np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 320))
    for k, quand in enumerate(np.arange(0, duree, 1.25)):
        poser(piste, tic, quand + 0.75, 0.05, 0.5 if k % 2 else -0.5)
    return echo(piste, 2.6, 0.26)


def aube():
    duree = 60
    piste = np.zeros((2, duree * HZ))
    vent(piste, 200, 1400, 0.035)
    for i, accord in enumerate(((130.8, 196, 261.6, 329.6), (174.6, 220, 261.6, 349.2), (146.8, 196, 246.9, 293.7), (130.8, 196, 261.6, 392))):
        morceau = nappe(19 * HZ, accord, 1300)
        morceau *= np.hanning(len(morceau))
        poser(piste, morceau, i * 15, 0.16)
    # Les oiseaux : chacun son motif, répété avec de petites variations.
    for oiseau in range(7):
        base = alea.uniform(2400, 4600)
        motif = [(base * alea.uniform(0.8, 1.25), base * alea.uniform(0.8, 1.25), alea.uniform(0.05, 0.16)) for _ in range(alea.integers(2, 6))]
        pan, volume = alea.uniform(-0.9, 0.9), alea.uniform(0.02, 0.06)
        quand = alea.uniform(0, 8)
        while quand < duree:
            decalage = 0.0
            for f0, f1, longueur in motif:
                poser(piste, note((f0, f1), longueur, 0.012, 0.03, (1, 0.08)), quand + decalage, volume, pan)
                decalage += longueur + 0.05
            quand += alea.uniform(4, 11)
    return echo(piste, 2.4, 0.3)


def ecrire(nom, piste):
    piste = piste - piste.mean(axis=1, keepdims=True)
    # Même volume ressenti pour toutes les pistes, sans écrêter.
    piste = piste * (0.11 / np.sqrt(np.mean(piste**2)))
    piste = np.tanh(piste / 0.9) * 0.9
    brut = (piste.T * 32767).astype("<i2").tobytes()
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-f", "s16le", "-ar", str(HZ), "-ac", "2", "-i", "-",
         "-codec:a", "libmp3lame", "-b:a", "96k", str(SORTIE / f"{nom}.mp3")],
        input=brut, check=True,
    )


if __name__ == "__main__":
    SORTIE.mkdir(parents=True, exist_ok=True)
    for piste in (foret, feu, tambours, tension, aube):
        ecrire(piste.__name__, piste())
        print(piste.__name__)
