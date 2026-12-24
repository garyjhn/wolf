import type { CSSProperties } from "react";
import { bilan, type Djamal as Suivi } from "@/lib/game/djamal";
import { Degrades, Ombre } from "./Village";

const MUR = 650;

/** Les Djamal en cours : une ombre par joueur, le mur au milieu, une case par question. */
export function Djamal({ suivi }: { suivi: Suivi }) {
  const { isoles, restants, question, issue } = bilan(suivi);
  const total = suivi.isoles + suivi.village;
  // Deux rangs de chaque côté, avec assez de place pour que tout le monde finisse à gauche.
  const pas = 540 / (Math.ceil(total / 2) + 0.5);
  const k = Math.min(0.62, pas / 150);
  const places = Array.from({ length: total }, (_, i) => {
    const devant = i % 2;
    const colonne = Math.floor(i / 2) + devant * 0.5;
    const passe = i < isoles;
    // Ceux qui passent en premier sont contre le mur : les autres ne bougent pas.
    const x = passe ? 60 + colonne * pas : MUR + 90 + (colonne - Math.floor(suivi.isoles / 2)) * pas;
    return { i, x, y: 268 + devant * 66, devant };
  }).sort((a, b) => a.devant - b.devant);
  const cases = MUR - (suivi.questions - 1) * 29;

  return (
    <>
      <svg className="village djamal" viewBox="0 0 1300 552" aria-hidden="true">
        <defs>
          <Degrades />
        </defs>
        <rect width="1300" height="552" fill="url(#lumiere)" />
        <path className="mur" d="M622 452L625 210 640 202 668 200 677 208 679 452z" />
        <path className="joints" d="M627 236L675 234M626 268L676 270M626 302L677 300M625 334L676 336M625 368L678 366M624 400L677 402M645 206v28M660 238v30M642 272v29M661 303v31M644 338v29M660 370v31" />
        {places.map((p) => (
          <g
            key={p.i}
            className="ombre marche"
            style={{ "--d": `${((p.i * 1.7) % 6).toFixed(1)}s`, transform: `translate(${p.x - 100 * k}px, ${p.y - 90 * k}px) scale(${k})` } as CSSProperties}
          >
            <Ombre rang={p.i} />
          </g>
        ))}
        <path className="sol" d="M0 436L180 431 390 438 620 433 860 439 1080 432 1300 437V552H0z" />
        {Array.from({ length: suivi.questions }, (_, n) => {
          const reponse = suivi.reponses[n];
          return (
            <g key={n} transform={`translate(${cases + n * 58} 142) rotate(${n % 2 ? 4 : -3})`} className="case" data-etat={reponse === undefined ? (n === suivi.reponses.length && !issue ? "ici" : "vide") : "faite"}>
              <path d="M-22-21L21-23 23 20-20 23z" />
              {reponse !== undefined && <path className="marque" d={reponse ? "M-12 1L-4 10 12-10" : "M-11-11L11 11M11-11L-11 11"} />}
            </g>
          );
        })}
      </svg>
      <section className="djamal-textes">
        <h2 key={issue ?? question}>{issue ? `Quête ${issue === "gagnee" ? "gagnée" : "perdue"}` : `Question ${question} sur ${suivi.questions}`}</h2>
        <p>
          <b>{isoles}</b> derrière le mur
        </p>
        <p>
          <b>{restants}</b> encore au village
        </p>
      </section>
    </>
  );
}
