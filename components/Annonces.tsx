import type { CSSProperties } from "react";
import { Decor } from "@/components/Decor";
import { Pluie } from "@/components/Revelation";
import { Ombre, silhouette } from "@/components/Village";
import type { Lumiere, Scene } from "@/lib/soiree/deroule";

/*
 * Les grandes annonces du mur, à part des diapos : le sacre du Maire, le retour d'un mort,
 * le Chad et la fin de partie. Aucune ne montre un rôle secret.
 */

/** Trois bandes en travers du buste, découpées à la forme de l'ombre. */
function Echarpe({ rang }: { rang: number }) {
  const [x1, y1, x2, y2] = [40, 150, 182, 246];
  const long = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [-(y2 - y1) / long, (x2 - x1) / long];
  const point = (x: number, y: number, d: number) => `${x + nx * d} ${y + ny * d}`;
  return (
    <g className="echarpe">
      <clipPath id={`buste-${rang}`}>
        {silhouette(rang).corps.map((d, n) => (
          <path key={n} d={d} />
        ))}
      </clipPath>
      <g clipPath={`url(#buste-${rang})`}>
        {["#2f5d9c", "var(--papier)", "#c3202a"].map((couleur, n) => {
          const [a, b] = [-18 + n * 12, -6 + n * 12];
          return <path key={couleur} fill={couleur} d={`M${point(x1, y1, a)}L${point(x2, y2, a)}L${point(x2, y2, b)}L${point(x1, y1, b)}z`} />;
        })}
      </g>
    </g>
  );
}

/** Une couronne de papier, posée au-dessus des yeux quelle que soit la coiffure. */
function Couronne({ rang }: { rang: number }) {
  const bas = silhouette(rang).yeux[0]![1]! - 36;
  return (
    <g transform={`translate(100 ${bas})`}>
      <g className="couronne">
        <path d="M-38 0L-46-42-20-22 0-54 20-22 46-42 38 0z" />
        <circle cx="-20" cy="-9" r="4" />
        <circle cx="0" cy="-11" r="5" />
        <circle cx="20" cy="-9" r="4" />
      </g>
    </g>
  );
}

/** L'ombre à gauche, son prénom en géant à droite : le Maire est couronné, le revenant sort de terre. */
export function Sacre({ rang, nom, retour = false }: { rang: number; nom: string; retour?: boolean }) {
  const lettres = Math.max(6, ...nom.split(" ").map((mot) => mot.length));
  return (
    <div className="revelation sacre" data-retour={retour || undefined} data-lumiere={retour ? "olive" : "rouge"}>
      <div className="lumiere" />
      <div className="rayons" />
      <svg className="sujet" viewBox="0 0 1300 552" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <g className="monte">
          <g className="ombre" transform="translate(150 112) scale(1.75)" style={{ "--d": "2.6s" } as CSSProperties}>
            <Ombre rang={rang}>
              {!retour && (
                <>
                  <Echarpe rang={rang} />
                  <Couronne rang={rang} />
                </>
              )}
            </Ombre>
          </g>
        </g>
        {retour && <path className="terre" d="M40 552L90 500 150 512 196 470 262 492 320 462 372 488 430 468 486 504 548 490 620 552z" />}
      </svg>
      <Pluie effet={retour ? "etoiles" : "confettis"} />
      <h1 className="role-nom" style={{ "--lettres": lettres } as CSSProperties}>
        <small>{retour ? "La mort n’a pas voulu de" : "Le village a élu"}</small>
        {nom}
      </h1>
      <p className="camp-grand">
        <span>{retour ? "De retour au village" : "Maire"}</span>
      </p>
    </div>
  );
}

/** Des lunettes noires qui tombent sur les yeux, puis la chaîne en or : la pose du Chad. */
function Lunettes({ rang }: { rang: number }) {
  const [[x1, y1], [x2, y2]] = silhouette(rang).yeux as [number[], number[]] as [[number, number], [number, number]];
  const verre = (x: number, y: number) => `M${x - 18} ${y - 9}h36l-4 15q-14 9-28 0z`;
  return (
    <>
      <g className="chaine">
        <path d="M58 148Q100 236 144 148" />
        <circle cx="101" cy="192" r="11" />
      </g>
      <g className="lunettes">
        <path d={verre(x1, y1)} />
        <path d={verre(x2, y2)} />
        <path d={`M${x1 + 17} ${y1 - 7}L${x2 - 17} ${y2 - 7}M${x1 - 18} ${y1 - 8}l-15-5M${x2 + 18} ${y2 - 8}l15-5`} />
        <path className="reflet" d={`M${x1 - 10} ${y1 - 5}l8 10M${x2 - 10} ${y2 - 5}l8 10`} />
      </g>
    </>
  );
}

/** Le pire ennemi qui a fait éliminer l'autre : intouchable. */
export function Chad({ rang, nom, tours }: { rang: number; nom: string; tours: number }) {
  return (
    <div className="revelation sacre chad" data-lumiere="olive">
      <div className="lumiere" />
      <div className="rayons" />
      <svg className="sujet" viewBox="0 0 1300 552" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
        <g className="monte">
          <g className="ombre" transform="translate(150 112) scale(1.75)" style={{ "--d": "2.6s" } as CSSProperties}>
            <Ombre rang={rang}>
              <Lunettes rang={rang} />
            </Ombre>
          </g>
        </g>
      </svg>
      <Pluie effet="eclats" />
      <h1 className="role-nom" style={{ "--lettres": 7 } as CSSProperties}>
        <small>{nom} est</small>
        le Chad
      </h1>
      <p className="camp-grand">
        <span>Intouchable {tours} tours</span>
        <small>Ni les loups, ni l’assemblée</small>
      </p>
    </div>
  );
}

const FINS: Record<"village" | "loups" | "amoureux", { scene: Scene; lumiere: Lumiere; effet: "confettis" | "griffes" | "coeurs"; qui: string; verbe: string }> = {
  village: { scene: "libre", lumiere: "olive", effet: "confettis", qui: "Le village", verbe: "a gagné" },
  loups: { scene: "conseil", lumiere: "rouge", effet: "griffes", qui: "Les loups", verbe: "ont gagné" },
  amoureux: { scene: "role-cupidon", lumiere: "rouge", effet: "coeurs", qui: "Les amoureux", verbe: "ont gagné" },
};

/** La fin de partie : la feuille se déchire sur les vainqueurs. */
export function Finale({ camp }: { camp: keyof typeof FINS }) {
  const fin = FINS[camp];
  const feuille = (
    <div className="feuille">
      <p>
        Fin de la partie
        <small>les vainqueurs sont…</small>
      </p>
    </div>
  );
  return (
    <div className="revelation finale" data-camp={camp} data-lumiere={fin.lumiere}>
      <div className="lumiere" />
      <Decor scene={fin.scene} />
      <Pluie effet={fin.effet} />
      <h1 className="role-nom" style={{ "--lettres": 11 } as CSSProperties}>
        {fin.qui}
        <br />
        {fin.verbe}
      </h1>
      <div className="moitie gauche">{feuille}</div>
      <div className="moitie droite" aria-hidden="true">
        {feuille}
      </div>
    </div>
  );
}
