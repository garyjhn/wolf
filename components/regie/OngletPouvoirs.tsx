"use client"
import { useState } from "react"
import type { Partie } from "@/lib/game/partie"
import { BLOCAGES_DE_LISA, etatDuel, TOURS_DE_DUEL, type Paire } from "@/lib/game/statuts"
import type { Agir } from "../Regie"

interface Props {
  partie: Partie
  agir: Agir
}

export function ChoixJoueur({ partie, titre, valeur, choisir }: { partie: Partie; titre: string; valeur: string; choisir: (id: string) => void }) {
  return (
    <label>
      {titre}
      <select value={valeur} onChange={(e) => choisir(e.target.value)}>
        <option value="">Personne</option>
        {partie.joueurs.map((j) => (
          <option key={j.id} value={j.id}>
            {j.nom}
            {j.vivant ? "" : " (fantôme)"}
          </option>
        ))}
      </select>
    </label>
  )
}

export function ChoixPaire({ partie, actuelle, enregistrer }: { partie: Partie; actuelle: Paire | null; enregistrer: (paire: Paire | null) => void }) {
  const [a, setA] = useState(actuelle?.[0] ?? "")
  const [b, setB] = useState(actuelle?.[1] ?? "")
  return (
    <>
      <div className="duo">
        <ChoixJoueur partie={partie} titre="Premier" valeur={a} choisir={setA} />
        <ChoixJoueur partie={partie} titre="Second" valeur={b} choisir={setB} />
      </div>
      <button className="btn second" onClick={() => enregistrer(a || b ? [a, b] : null)}>
        Enregistrer les deux
      </button>
    </>
  )
}

export function OngletPouvoirs({ partie, agir }: Props) {
  const nom = (id: string) => partie.joueurs.find((j) => j.id === id)?.nom ?? ""
  const duel = etatDuel(partie)
  const suivi =
    duel?.type === "en-cours"
      ? `Tour ${duel.numero} sur ${TOURS_DE_DUEL}.`
      : duel?.type === "immortel"
        ? `${nom(duel.joueur)} a gagné et reste immortel ce tour-ci.`
        : duel?.type === "marbella"
          ? "Personne n'a gagné : ils sont à Marbella et ne votent pas à cette assemblée."
          : duel
            ? "Le duel est terminé."
            : "Deux joueurs tirés au sort, loups compris."

  return (
    <div className="etroit">
      <div>
        <section className="pouvoir">
          <h2>Maire et Lisa</h2>
          <p>Le Maire est élu et tranche les égalités. Lisa est arrivée deuxième, et elle a le seum.</p>
          <ChoixJoueur partie={partie} titre="Maire" valeur={partie.maire ?? ""} choisir={(id) => agir({ type: "maire", joueur: id || null })} />
          <ChoixJoueur
            partie={partie}
            titre="Lisa"
            valeur={partie.lisa?.joueur ?? ""}
            choisir={(id) => agir({ type: "lisa", joueur: id || null })}
          />
          {partie.lisa && (
            <p>
              Votes bloqués : {partie.lisa.bloques.length} sur {BLOCAGES_DE_LISA}. Ça se choisit pendant l’assemblée.
            </p>
          )}
        </section>
      </div>
      <div>
        <section className="pouvoir">
          <h2>Pires ennemis</h2>
          <p>{suivi}</p>
          <button
            className="btn second"
            onClick={() => (!partie.duel || confirm("Refaire le tirage des ennemis ?")) && agir({ type: "ennemis", paire: "hasard" })}
          >
            {partie.duel ? "Refaire le tirage" : "Tirer deux ennemis au sort"}
          </button>
          <ChoixPaire
            key={partie.duel?.ennemis.join()}
            partie={partie}
            actuelle={partie.duel?.ennemis ?? null}
            enregistrer={(paire) => agir({ type: "ennemis", paire })}
          />
        </section>
        <section className="pouvoir">
          <h2>Amoureux</h2>
          <p>Désignés par Cupidon la première nuit. Si l’un meurt, l’autre aussi.</p>
          <ChoixPaire
            key={partie.amoureux?.join()}
            partie={partie}
            actuelle={partie.amoureux}
            enregistrer={(paire) => agir({ type: "amoureux", paire })}
          />
        </section>
      </div>
    </div>
  )
}
