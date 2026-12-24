"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Carte } from "@/components/Carte";
import { Decor } from "@/components/Decor";
import { Embleme } from "@/components/Embleme";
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
      <main className="ecran accueil">
        <Decor />
        <h1>{vue ? "Tu n'es pas dans la partie" : (erreur ?? "Chargement…")}</h1>
        {(vue || erreur) && (
          <Link className="btn plein" href={`/?code=${code}`}>
            Entrer dans le village
          </Link>
        )}
      </main>
    );
  }

  const { moi } = vue;
  const { titre, sous } = moment(vue);
  const fantome = !moi.vivant && vue.phase !== "salle";

  return (
    <main className={`ecran joueur phase-${vue.phase} ${fantome ? "fantome" : ""}`}>
      <Decor />
      <header className="tete">
        <span className="nom">{moi.nom}</span>
        <span className="etat">
          {fantome && <Embleme nom="fantome" />}
          {fantome ? "Fantôme" : "En jeu"}
        </span>
      </header>

      {erreur && <p className="erreur" role="alert">{erreur}</p>}

      <section className="moment" aria-live="polite">
        <h1>{vue.phase === "salle" ? "Tu es dans le village" : titre}</h1>
        <p>{vue.phase === "nuit" && !fantome ? "Ferme les yeux." : sous}</p>
      </section>

      {vue.phase === "vote" && moi.vivant && (
        <Vote vue={vue} occupe={occupe} voter={(cibleId) => envoyer("vote", { cibleId })} />
      )}

      {vue.phase === "fin" ? <Resultats vue={vue} /> : <Carte role={moi.role} meute={moi.meute} />}

      {fantome && vue.phase !== "fin" && (
        <ul className="regles-fantome">
          {REGLES_FANTOMES.map((regle) => (
            <li key={regle}>{regle}</li>
          ))}
        </ul>
      )}
    </main>
  );
}

function Vote({ vue, occupe, voter }: { vue: VueJoueur; occupe: boolean; voter: (id: string) => void }) {
  const cibles = vue.joueurs.filter((j) => j.vivant && j.id !== vue.moi.id);
  const choisi = vue.joueurs.find((j) => j.id === vue.moi.monVote);
  return (
    <section className="vote">
      <div className="choix">
        {cibles.map((j) => (
          <button key={j.id} type="button" className="jeton-nom" aria-pressed={vue.moi.monVote === j.id} disabled={occupe} onClick={() => voter(j.id)}>
            {j.nom}
          </button>
        ))}
      </div>
      <p className="aide" role="status">
        {choisi ? `Ton bulletin : ${choisi.nom}. Tu peux encore changer.` : "Touche un prénom pour voter."}
      </p>
    </section>
  );
}

function Resultats({ vue }: { vue: VueJoueur }) {
  return (
    <ul className="revelation">
      {vue.joueurs.map((j) => (
        <li key={j.id} className={j.role?.camp === "loups" ? "rouge" : ""}>
          {j.role && <Embleme nom={j.role.visuel} />}
          <strong>{j.nom}</strong>
          <span>{j.role?.nom}</span>
        </li>
      ))}
    </ul>
  );
}
