"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Carte } from "@/components/Carte";
import { Cercle, Embleme } from "@/components/Embleme";
import { memoire, useParti } from "@/lib/client/parti";
import { moment } from "@/lib/client/textes";
import { REGLES_FANTOMES } from "@/lib/game/fantomes";
import type { VueJoueur } from "@/lib/game/vues";

export default function Jeu() {
  const code = String(useParams().code).toUpperCase();
  const [jeton, setJeton] = useState<string | null | undefined>(undefined);
  useEffect(() => setJeton(memoire.lire(`joueur:${code}`)), [code]);
  const { vue, erreur, occupe, envoyer } = useParti(code, jeton);

  if (!vue || vue.type !== "joueur") {
    return (
      <main className="tel accueil">
        <Cercle />
        <h2>{vue ? "Tu n'es pas dans la partie" : (erreur ?? "Un instant…")}</h2>
        {(vue || erreur) && (
          <Link className="btn plein" href={`/?code=${code}`}>
            Entrer dans le village
          </Link>
        )}
      </main>
    );
  }

  const { moi } = vue;
  const fantome = !moi.vivant && vue.phase !== "salle" && vue.phase !== "fin";
  const vote = vue.phase === "vote" && moi.vivant;
  const { titre, sous } =
    vue.phase === "salle"
      ? { titre: "Tu es dans le village", sous: "Attends tout le monde." }
      : vue.phase === "cartes"
        ? { titre: "Ta carte", sous: "Mets-toi à l'écart." }
        : vue.phase === "nuit"
          ? { titre: "La nuit", sous: "Ferme les yeux." }
          : fantome
            ? { titre: "Tu es un fantôme", sous: moment(vue).titre }
            : moment(vue);

  return (
    <main className={`tel ${fantome ? "fantome" : ""} ${vote ? "vote-ouvert" : ""}`}>
      <header>
        <b>{moi.nom}</b>
        <span>{fantome ? "Fantôme" : vue.phase === "salle" ? code : `Tour ${vue.tour}`}</span>
      </header>

      {erreur && <p className="erreur" role="alert">{erreur}</p>}

      <section className="moment" aria-live="polite">
        <h1>{titre}</h1>
        <p>{sous}</p>
      </section>

      {vote && <Vote key={vue.tour} vue={vue} occupe={occupe} voter={(cibleId) => envoyer("vote", { cibleId })} />}

      {fantome && (
        <ul className="regles-fantome">
          {REGLES_FANTOMES.map((regle) => (
            <li key={regle}>{regle}</li>
          ))}
        </ul>
      )}

      {vue.phase === "fin" ? <Revelation vue={vue} /> : <Carte role={moi.role} meute={moi.meute} />}
    </main>
  );
}

function Vote({ vue, occupe, voter }: { vue: VueJoueur; occupe: boolean; voter: (id: string) => void }) {
  const [choix, setChoix] = useState<string | null>(vue.moi.monVote);
  const cibles = vue.joueurs.filter((j) => j.vivant && j.id !== vue.moi.id);
  const vise = cibles.find((j) => j.id === choix);
  const envoye = vise && vise.id === vue.moi.monVote;
  return (
    <section className="vote">
      <div className="choix" role="group" aria-label="Qui doit sortir ?">
        {cibles.map((j) => (
          <button key={j.id} type="button" className="nom-choix" aria-pressed={choix === j.id} onClick={() => setChoix(j.id)}>
            {j.nom}
          </button>
        ))}
      </div>
      <button type="button" className="btn plein" disabled={occupe || !vise || envoye} onClick={() => voter(vise!.id)}>
        {!vise ? "Choisis un prénom" : envoye ? "Vote envoyé" : `Voter contre ${vise.nom}`}
      </button>
    </section>
  );
}

function Revelation({ vue }: { vue: VueJoueur }) {
  return (
    <ul className="revelation">
      {vue.joueurs.map((j) => (
        <li key={j.id} className={j.role?.camp === "loups" ? "loup" : ""}>
          {j.role && <Embleme nom={j.role.visuel} />}
          <b>{j.nom}</b>
          <span>{j.role?.nom}</span>
        </li>
      ))}
    </ul>
  );
}
