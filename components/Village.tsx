"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import ombres from "@/design/ombres.json";

/**
 * Le village (DESIGN.md, « Les ombres ») : une ombre par joueur, son prénom dessous.
 * Même format que les scènes (1300 × 552), éclairé par la lumière bleue du village.
 */
interface Dessin {
  corps: string[];
  /** x, y, taille, angle */
  yeux: number[][];
  rot: number;
  miroir: boolean;
}
const OMBRES = ombres as Dessin[];

export interface Habitant {
  id: string;
  nom: string;
  vivant: boolean;
  /** Pour la salle d'attente : un téléphone tient ce prénom, et son joueur est prêt. */
  pris?: boolean;
  pret?: boolean;
}

function Oeil({ o: [x, y, taille, angle] }: { o: number[] }) {
  return (
    <g transform={`translate(${x} ${y})rotate(${angle})scale(${taille})`}>
      <path className="ouvert" d="M-12 1L-9-5-2-8 6-7 12-1 9 5 2 8-7 6z" />
    </g>
  );
}

/** L'ombre d'une place : la même au village et pendant la présentation. */
export const silhouette = (rang: number) => OMBRES[rang % OMBRES.length];

/** Ce qu'on lui passe en plus (une couronne, une écharpe) suit sa pose. */
export function Ombre({ rang, children }: { rang: number; children?: ReactNode }) {
  const o = silhouette(rang);
  return (
    <g transform={`${o.miroir ? "translate(200 0)scale(-1 1)" : ""}rotate(${o.rot} 100 150)`}>
      <g className="corps">
        {o.corps.map((d, n) => (
          <path key={n} d={d} />
        ))}
      </g>
      {o.yeux.map((oeil, n) => (
        <Oeil key={n} o={oeil} />
      ))}
      {children}
    </g>
  );
}

export function Degrades() {
  return (
    <>
      <radialGradient id="lumiere" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(650 300)scale(720 440)">
        <stop stopColor="var(--coeur)" />
        <stop offset=".5" stopColor="var(--milieu)" />
        <stop offset="1" stopColor="var(--bord)" />
      </radialGradient>
      <linearGradient id="bas" x2="0" y2="1">
        <stop stopColor="var(--encre)" stopOpacity="0" />
        <stop offset=".6" stopColor="var(--encre)" />
      </linearGradient>
    </>
  );
}

/** Un joueur se présente : ses yeux dans le noir, puis la lumière s'ouvre et l'ombre se redresse. */
export function Portrait({ rang }: { rang: number }) {
  return (
    <svg className="village portrait" viewBox="0 0 1300 552" aria-hidden="true">
      <defs>
        <Degrades />
      </defs>
      <rect className="iris" width="1300" height="552" fill="url(#lumiere)" />
      <g className="ombre" style={{ "--d": "2s" } as CSSProperties}>
        <g className="pose">
          <g transform="translate(490 22) scale(1.6)">
            <Ombre rang={rang} />
          </g>
        </g>
      </g>
      <rect x="0" y="360" width="1300" height="192" fill="url(#bas)" />
    </svg>
  );
}

/** Deux amoureux : l'un est déjà mort, l'autre ferme les yeux à son tour, puis ils s'enfoncent ensemble. */
export function Couple({ rangs }: { rangs: number[] }) {
  return (
    <svg className="village couple" viewBox="0 0 1300 552" aria-hidden="true">
      <defs>
        <Degrades />
      </defs>
      <rect className="iris" width="1300" height="552" fill="url(#lumiere)" />
      {rangs.map((rang, n) => (
        <g key={rang} className="ombre">
          <g className="pose">
            <g transform={`translate(${n ? 652 : 368} 60) rotate(${n ? -7 : 7} 140 420) scale(1.4)`}>
              <Ombre rang={rang} />
            </g>
          </g>
        </g>
      ))}
      <rect x="0" y="340" width="1300" height="212" fill="url(#bas)" />
    </svg>
  );
}

/** Toucher un joueur l'élimine (ou le fait revenir). */
export function Village({ joueurs, toucher }: { joueurs: Habitant[]; toucher: (id: string) => void }) {
  const [vise, setVise] = useState<string | null>(null);

  // Les plus grandes aux bords, comme une foule qui se penche vers le titre.
  const milieu = (joueurs.length - 1) / 2;
  const formes = joueurs.map((_, i) => {
    const u = milieu ? (i - milieu) / milieu : 0;
    return { u, k: 0.6 + 0.3 * u * u };
  });
  const total = formes.reduce((somme, f) => somme + f.k, 0);
  let bord = 26;
  const places = joueurs.map((j, i) => {
    const { u, k } = formes[i];
    const largeur = (1248 * k) / total;
    const gauche = bord;
    bord += largeur;
    return { ...j, i, k, gauche, largeur, x: gauche + largeur / 2, y: 190 - 130 * Math.abs(u) ** 1.6 + (i % 2 ? 24 : 0) };
  });

  return (
    <svg className="village" viewBox="0 0 1300 552" role="img" aria-label="Le village">
      <defs>
        <Degrades />
        <linearGradient id="fondu-degrade" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="120" y2="290">
          <stop stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </linearGradient>
        <mask id="fondu" maskUnits="userSpaceOnUse" x="-50" y="-60" width="300" height="900">
          <path fill="url(#fondu-degrade)" d="M-50-60h300v900H-50z" />
        </mask>
      </defs>

      <rect width="1300" height="552" fill="url(#lumiere)" />
      {places.map((p) => (
        <g
          key={p.id}
          className={p.vivant ? "ombre" : "ombre fantome"}
          style={{ "--d": `${((p.i * 1.7) % 6).toFixed(1)}s` } as CSSProperties}
          transform={`translate(${p.x - 100 * p.k} ${p.y}) scale(${p.k})`}
        >
          <Ombre rang={p.i} />
        </g>
      ))}
      <rect x="0" y="430" width="1300" height="122" fill="url(#bas)" />

      {places.map((p) => (
        <g
          key={p.id}
          className={vise === p.id ? "place visee" : "place"}
          role="button"
          aria-label={`${p.nom || `Joueur ${p.i + 1}`} : ${p.vivant ? "éliminer" : "faire revenir"}`}
          onClick={() => toucher(p.id)}
          onPointerEnter={() => setVise(p.id)}
          onPointerLeave={() => setVise(null)}
        >
          <rect x={p.gauche} y="80" width={p.largeur} height="472" fill="transparent" />
          <text className={p.vivant ? "prenom" : "prenom mort"} x={p.x} y={p.i % 2 ? 536 : 500}>
            {p.nom}
          </text>
        </g>
      ))}
    </svg>
  );
}
