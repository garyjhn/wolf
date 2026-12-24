import { Fragment, type CSSProperties } from "react";
import { Chrono, type Timer } from "@/components/Chrono";
import { Decor } from "@/components/Decor";
import { Revelation, type CarteRevelee } from "@/components/Revelation";
import { Salle } from "@/components/Salle";
import { Couple, Portrait, Village, type Habitant } from "@/components/Village";
import type { Lumiere, Plan } from "@/lib/soiree/deroule";

export type Camp = "loups" | "village";

export interface Annonce {
  nom: string;
  quand: string;
  camp: Camp | null;
  /** La carte exacte du mort, une fois révélée. Absente au clavier, qui ne connaît que le camp. */
  carte?: CarteRevelee;
  /** Les deux amoureux, quand le second meurt de chagrin. */
  couple?: { noms: string[]; rangs: number[] };
}

interface Props {
  plan: Plan;
  annonce: Annonce | null;
  /** Absent : l'écran attend que le camp soit révélé ailleurs, sans montrer de bouton. */
  reveler?: (camp: Camp) => void;
  joueurs: Habitant[];
  toucher: (id: string) => void;
  grille: string[];
  grilleCachee: boolean;
  timer: Timer | null;
}

/** L'image projetée, commune à la présentation au clavier (/clavier) et à l'écran relié à la régie (/ecran). */
export function Bande({ plan, annonce, reveler, joueurs, toucher, grille, grilleCachee, timer }: Props) {
  const couple = annonce?.couple;
  const carte = annonce?.camp ? (annonce.carte ?? (annonce.camp === "loups" ? { id: "loup", nom: "Loup-garou" } : { id: "village", nom: "Du village" })) : null;
  const lumiere: Lumiere = couple ? "rouge" : plan.type === "regle" ? plan.lumiere : plan.type === "salle" ? "rouge" : plan.type === "portrait" && plan.retour ? "olive" : "bleu";
  return (
    <div className="bande" data-plan={couple ? "couple" : annonce ? "victime" : plan.type} data-scene={!annonce && plan.type === "scene" ? plan.scene : undefined} data-lumiere={lumiere} data-retour={(!annonce && plan.type === "portrait" && plan.retour) || undefined}>
      {annonce && carte ? (
        <Revelation key={`${annonce.nom}-${carte.id}`} nom={annonce.nom} carte={carte} loup={annonce.camp === "loups"} />
      ) : annonce ? (
        <>
          {couple ? (
            <Fragment key="couple">
              <Couple rangs={couple.rangs} />
              <h1 className="credit duo-mort" style={{ "--y": "82%", "--lettres": couple.noms.join(" et ").length } as CSSProperties}>
                <small>{annonce.quand}</small>
                {couple.noms.join(" et ")}
              </h1>
            </Fragment>
          ) : (
            <Fragment key="seul">
              <Decor scene="victime" />
              <h1 className="credit lune" style={{ "--y": "47.4%", "--x": "8.5%", "--lettres": Math.max(6, ...annonce.nom.split(" ").map((m) => m.length)) } as CSSProperties}>
                <small>
                  {annonce.quand === "Cette nuit" ? (
                    <>
                      Cette nuit,
                      <br />
                      le village a perdu
                    </>
                  ) : annonce.quand === "Le village a chassé" ? (
                    <>
                      Au vote,
                      <br />
                      le village a chassé
                    </>
                  ) : (
                    annonce.quand
                  )}
                </small>
                {annonce.nom}
              </h1>
            </Fragment>
          )}
          <div className="camps">
            {reveler ? (
              <>
                <button type="button" className="camp" onClick={() => reveler("village")}>
                  Du village
                </button>
                <button type="button" className="camp" data-camp="loups" onClick={() => reveler("loups")}>
                  Loup-garou
                </button>
              </>
            ) : null}
          </div>
        </>
      ) : plan.type === "carton" ? (
        <p className="carton">
          {plan.texte}
          <svg viewBox="0 0 200 20" aria-hidden="true">
            <path d="M4 10h70M126 10h70M100 3l7 7-7 7-7-7zM82 10c0-7 8-7 8 0s-8 7-8 0zM118 10c0-7-8-7-8 0s8 7 8 0zM4 10l8-5M4 10l8 5M196 10l-8-5M196 10l-8 5" />
          </svg>
        </p>
      ) : plan.type === "scene" ? (
        <>
          <Decor key={plan.scene} scene={plan.scene} />
          {timer && plan.scene.startsWith("quete") ? (
            // Le chrono prend la place du titre : les images laissent déjà cet endroit libre.
            <div className="credit minuteur" key="chrono" style={{ "--y": plan.y, "--x": plan.x } as CSSProperties}>
              <small>{plan.bas}</small>
              <Chrono timer={timer} />
            </div>
          ) : (
            <h1 className="credit" key={plan.bas} style={{ "--y": plan.y, "--x": plan.x } as CSSProperties}>
              <small>{plan.haut}</small>
              {plan.bas}
            </h1>
          )}
        </>
      ) : plan.type === "regle" ? (
        <>
          <div className="lumiere" />
          <section className="regle" key={plan.titre}>
            <div>
              <h2>{plan.titre}</h2>
              <ol>
                {plan.lignes.map((ligne) => (
                  <li key={ligne}>{ligne}</li>
                ))}
              </ol>
            </div>
          </section>
        </>
      ) : plan.type === "salle" ? (
        <Salle titre={plan.titre} joueurs={joueurs} />
      ) : plan.type === "grille" ? (
        <>
          <Decor scene="chrono" />
          <section className="quete-jeu">
            <h2>{plan.titre}</h2>
            <div className="contenu">
              <ul className="grille">
                {grille.map((objet, n) => (
                  <li key={n}>{grilleCachee ? "" : objet}</li>
                ))}
              </ul>
              <Chrono timer={timer} />
            </div>
          </section>
        </>
      ) : plan.type === "portrait" ? (
        <Fragment key={plan.rang}>
          <Portrait rang={plan.rang} />
          <h1 className="credit" style={{ "--y": "87%" } as CSSProperties}>
            {plan.haut && <small>{plan.haut}</small>}
            {plan.nom}
          </h1>
        </Fragment>
      ) : (
        <>
          <Village joueurs={joueurs} toucher={toucher} />
          <h1 className="credit haut" key={plan.titre} style={{ "--y": "12%" } as CSSProperties}>
            {plan.titre}
          </h1>
        </>
      )}
    </div>
  );
}
