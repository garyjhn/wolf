"use client";

import { useState, type CSSProperties } from "react";
import ombres from "@/design/ombres.json";

/**
 * Le village de la présentation (DESIGN.md, « Les ombres ») : une ombre par joueur, serrées face à la salle.
 * La lumière et les yeux suivent `data-phase` (voir globals.css).
 */
interface Dessin {
  corps: string[];
  /** x, y, taille, angle */
  yeux: number[][];
  rot: number;
  miroir: boolean;
}
const OMBRES = ombres as Dessin[];

const SAPIN = "M30 0l9 38-5-1 11 29-6-1 13 32-19-2v25h-6V95L8 97l13-32-6 1 11-29-5 1z";

/** Forêt tirée d'une suite fixe : la même à chaque rendu. */
let graine = 7;
const alea = () => (graine = (graine * 16807) % 2147483647) / 2147483647;
const SAPINS = Array.from({ length: 44 }, (_, i) => {
  const t = 210 * (0.6 + alea() * 0.7);
  const l = t * 0.46;
  return { x: Math.round((i * 1280) / 44 + alea() * 20 - l / 2), y: Math.round(520 - t), l: Math.round(l), t: Math.round(t) };
});

/** Des yeux sans propriétaire : toujours à la même place, jamais au-dessus d'un joueur précis. */
const YEUX_DES_LOUPS = [
  [330, 268, 1.5],
  [655, 300, 1.15],
  [925, 262, 1.7],
];

export interface Habitant {
  id: string;
  nom: string;
  vivant: boolean;
}

function Oeil({ o: [x, y, taille, angle] }: { o: number[] }) {
  return (
    <g transform={`translate(${x} ${y})rotate(${angle})scale(${taille})`}>
      <g className="ouvert">
        <path fill="var(--blanc)" d="M-14 1C-9-9 4-12 13-3 16 1 9 9 1 10-6 10-12 7-14 1z" />
        <g className="iris">
          <circle r="6.4" fill="var(--iris)" />
          <circle r="2.7" fill="#1a0204" />
        </g>
      </g>
      <path className="ferme" d="M-12-1C-6 5 6 5 12-1" />
    </g>
  );
}

/** Toucher un joueur l'élimine (ou le fait revenir). Le survoler fait tourner tous les regards vers lui. */
export function Village({ joueurs, toucher }: { joueurs: Habitant[]; toucher: (id: string) => void }) {
  const [vise, setVise] = useState<number | null>(null);

  // Les plus grandes aux bords, comme une foule qui se penche vers le titre.
  const milieu = (joueurs.length - 1) / 2;
  const formes = joueurs.map((_, i) => {
    const u = milieu ? (i - milieu) / milieu : 0;
    return { u, k: 0.66 + 0.3 * u * u };
  });
  const total = formes.reduce((somme, f) => somme + f.k, 0);
  let bord = 26;
  const places = joueurs.map((j, i) => {
    const { u, k } = formes[i];
    const largeur = (1228 * k) / total;
    const gauche = bord;
    bord += largeur;
    return { ...j, i, k, gauche, largeur, x: gauche + largeur / 2, y: 402 - 170 * Math.abs(u) ** 1.6 + (i % 2 ? 26 : 0) };
  });

  return (
    <svg className="village" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMax meet" role="img" aria-label="Le village">
      <defs>
        <linearGradient id="ciel" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="720">
          <stop stopColor="var(--ciel-haut)" />
          <stop offset=".62" stopColor="var(--ciel-bas)" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="var(--halo)" stopOpacity=".95" />
          <stop offset=".5" stopColor="var(--halo)" stopOpacity=".35" />
          <stop offset="1" stopColor="var(--halo)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bas" x2="0" y2="1">
          <stop stopColor="#030203" stopOpacity="0" />
          <stop offset=".55" stopColor="#030203" />
        </linearGradient>
        <linearGradient id="fondu-degrade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="120" y2="290">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="fondu" maskUnits="userSpaceOnUse" x="-50" y="-60" width="300" height="900">
          <path fill="url(#fondu-degrade)" d="M-50-60h300v900H-50z" />
        </mask>
        <symbol id="sapin" viewBox="0 0 60 120" preserveAspectRatio="none">
          <path d={SAPIN} />
        </symbol>
      </defs>

      {/* Le ciel et le sol débordent du cadre : aucun bord visible si le projecteur n'est pas en 16:9. */}
      <rect x="-640" y="-720" width="2560" height="1800" fill="url(#ciel)" />
      <g className="bois">
        {SAPINS.map((a) => (
          <use key={a.x} href="#sapin" x={a.x} y={a.y} width={a.l} height={a.t} />
        ))}
        <path d="M-640 470h2560v330H-640z" />
      </g>
      <ellipse cx="640" cy="560" rx="760" ry="330" fill="url(#halo)" />
      <rect x="-640" y="520" width="2560" height="200" fill="url(#bas)" />
      <g className="yeux-loups">
        {YEUX_DES_LOUPS.map(([x, y, k]) => (
          <path key={x} transform={`translate(${x} ${y})scale(${k})`} d="M-27-6C-19-7-9-1-7 5-15 8-24 4-27-6zM27-6C19-7 9-1 7 5 15 8 24 4 27-6z" />
        ))}
      </g>

      {places.map((p) => {
        const o = OMBRES[p.i % OMBRES.length];
        const regard = vise === null ? 0 : Math.max(-5, Math.min(5, (vise - p.x) / 60));
        const rythme = { "--d": `${((p.i * 1.7) % 5).toFixed(1)}s`, "--f": `${(0.3 + ((p.i * 7) % 13) * 0.18).toFixed(2)}s`, "--rx": `${regard}px` } as CSSProperties;
        return (
          <g key={p.id} className={p.vivant ? "ombre" : "ombre fantome"} style={rythme} transform={`translate(${p.x - 100 * p.k} ${p.y}) scale(${p.k})`}>
            <g transform={`${o.miroir ? "translate(200 0)scale(-1 1)" : ""}rotate(${o.rot} 100 150)`}>
              <g className="corps">
                {o.corps.map((d) => (
                  <path key={d} d={d} />
                ))}
              </g>
              {o.yeux.map((oeil) => (
                <Oeil key={oeil[0]} o={oeil} />
              ))}
            </g>
          </g>
        );
      })}
      <path className="socle" d="M-640 719h2560v400H-640z" />

      {places.map((p) => (
        <g
          key={p.id}
          className="place"
          role="button"
          aria-label={`${p.nom || `Joueur ${p.i + 1}`} : ${p.vivant ? "éliminer" : "faire revenir"}`}
          onClick={() => toucher(p.id)}
          onPointerEnter={() => setVise(p.x)}
          onPointerLeave={() => setVise(null)}
        >
          <rect x={p.gauche} y="220" width={p.largeur} height="500" fill="transparent" />
          <text className={p.vivant ? "prenom" : "prenom mort"} x={p.x} y={p.i % 2 ? 690 : 656}>
            {p.nom}
          </text>
        </g>
      ))}
    </svg>
  );
}
