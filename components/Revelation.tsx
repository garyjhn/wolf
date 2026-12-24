import type { CSSProperties } from "react";
import { Decor } from "@/components/Decor";
import type { Lumiere, Scene } from "@/lib/soiree/deroule";

/**
 * La carte d'un mort, au mur : « untel était… », la feuille se déchire par le centre,
 * et le rôle sort en géant sur sa propre image, avec son animation à lui.
 */
export interface CarteRevelee {
  id: string;
  nom: string;
}

type Effet = "griffes" | "plumes" | "etoiles" | "bulles" | "coeurs" | "regards" | "eclats" | "confettis";
interface Mise {
  scene?: Scene;
  lumiere: Lumiere;
  effet: Effet;
  /** Les personnages de l'image sont à droite : le nom du rôle se range à gauche. */
  cote?: "gauche";
}

const MISES: Record<string, Mise> = {
  loup: { scene: "conseil", lumiere: "rouge", effet: "griffes" },
  village: { scene: "role-villageois", lumiere: "olive", effet: "plumes", cote: "gauche" },
  villageois: { scene: "role-villageois", lumiere: "olive", effet: "plumes", cote: "gauche" },
  voyante: { scene: "role-voyante", lumiere: "bleu", effet: "etoiles", cote: "gauche" },
  sorciere: { scene: "role-sorciere", lumiere: "bleu", effet: "bulles", cote: "gauche" },
  cupidon: { scene: "role-cupidon", lumiere: "rouge", effet: "coeurs", cote: "gauche" },
  "petite-fille": { scene: "role-petite-fille", lumiere: "rouge", effet: "regards", cote: "gauche" },
};
/** Un rôle inventé pendant la soirée : pas d'image, des rayons et des éclats. */
const AUTRE: Mise = { lumiere: "olive", effet: "eclats" };

const FORMES: Partial<Record<Effet, string>> = {
  plumes: "M12 0C20 6 19 17 12 24 5 17 4 6 12 0z",
  etoiles: "M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z",
  eclats: "M12 0l3 9 9 3-9 3-3 9-3-9-9-3 9-3z",
  bulles: "M12 2a10 10 0 1 0 .1 0zM12 6a6 6 0 1 1-.1 0z",
  coeurs: "M12 22C-7 10 4-4 12 6c8-10 19 4 0 16z",
  confettis: "M3 7l17-3 2 10-18 4z",
};

/** Des places fixes, pour que l'image ne saute pas quand l'écran se relit. */
const GRAINS = Array.from({ length: 28 }, (_, i) => ({ x: (i * 37 + 5) % 100, y: (i * 61 + 11) % 90, d: ((i * 53) % 24) / 10, t: 2.4 + ((i * 29) % 22) / 10, k: 0.6 + ((i * 17) % 10) / 10 }));

export function Pluie({ effet }: { effet: Effet }) {
  if (effet === "griffes")
    return (
      <>
        <svg className="griffes" viewBox="0 0 1300 552" aria-hidden="true">
          <path d="M392 20L452 96 540 250 612 420 628 512 566 390 486 236 420 112z" />
          <path d="M560 8L636 100 730 262 806 434 820 540 752 404 668 250 596 108z" />
          <path d="M742 34L802 108 886 250 954 404 966 486 906 374 832 244 768 128z" />
        </svg>
        <Regards />
      </>
    );
  if (effet === "regards") return <Regards />;
  return (
    <div className="pluie" data-effet={effet} aria-hidden="true">
      {GRAINS.map((g, i) => (
        <svg key={i} viewBox="0 0 24 24" style={{ "--x": `${g.x}%`, "--y": `${g.y}%`, "--d": `${g.d}s`, "--t": `${g.t}s`, "--k": g.k } as CSSProperties}>
          <path d={FORMES[effet]} fillRule="evenodd" />
        </svg>
      ))}
    </div>
  );
}

/** Des paires d'yeux qui s'allument autour. */
function Regards() {
  const places = [[5, 14], [14, 82], [30, 9], [70, 8], [88, 76], [93, 22]];
  return (
    <div className="regards" aria-hidden="true">
      {places.map(([x, y], i) => (
        <svg key={i} viewBox="0 0 60 16" style={{ "--x": `${x}%`, "--y": `${y}%`, "--d": `${1.9 + i * 0.28}s` } as CSSProperties}>
          <path d="M2 9L8 2 20 5 18 12 9 13zM58 9L52 2 40 5 42 12 51 13z" />
        </svg>
      ))}
    </div>
  );
}

export function Revelation({ nom, carte, loup }: { nom: string; carte: CarteRevelee; loup: boolean }) {
  const mise = MISES[carte.id] ?? AUTRE;
  const lettres = Math.max(7, carte.nom.length);
  const feuille = (
    <div className="feuille">
      <p>
        {nom}
        <small>était…</small>
      </p>
    </div>
  );
  return (
    <div className="revelation" data-effet={mise.effet} data-cote={mise.cote} data-lumiere={mise.lumiere}>
      <div className="lumiere" />
      {mise.scene ? <Decor scene={mise.scene} /> : <div className="rayons" />}
      <Pluie effet={mise.effet} />
      <h1 className="role-nom" style={{ "--lettres": lettres } as CSSProperties}>
        <small>{nom} était</small>
        {carte.nom}
      </h1>
      <p className="camp-grand" data-camp={loup ? "loups" : "village"}>
        <span>{loup ? "Camp des loups" : "Camp du village"}</span>
      </p>
      <div className="moitie gauche">{feuille}</div>
      <div className="moitie droite" aria-hidden="true">
        {feuille}
      </div>
      <svg className="fissure" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <polyline pathLength="1" points="49,0 52,9 47.5,18 51,27 48,38 53,47 49,58 51.5,67 47,78 52,89 49.5,100" />
      </svg>
    </div>
  );
}

/** La quête du jour, au mur : le village fête ou les loups ricanent. */
export function Resultat({ gagnee }: { gagnee: boolean }) {
  return (
    <div className="revelation resultat" data-gagnee={gagnee} data-lumiere={gagnee ? "olive" : "rouge"}>
      <div className="lumiere" />
      <Decor scene={gagnee ? "libre" : "conseil"} />
      <Pluie effet={gagnee ? "confettis" : "griffes"} />
      <h1 className="role-nom" style={{ "--lettres": 13 } as CSSProperties}>
        <small>{gagnee ? "Le village a réussi" : "Le village a échoué"}</small>
        {gagnee ? "Quête gagnée" : "Quête perdue"}
      </h1>
    </div>
  );
}
