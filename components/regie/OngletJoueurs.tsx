"use client"
import { useState } from "react"
import type { Partie } from "@/lib/game/partie"
import type { Agir } from "../Regie"
import { Telephones } from "./Telephones"

export function OngletJoueurs({ partie, agir }: { partie: Partie; agir: Agir }) {
  const [noms, setNoms] = useState(partie.joueurs.map((j) => j.nom).join("\n"))
  const [enregistre, setEnregistre] = useState(false)
  const nombre = noms.split("\n").filter((n) => n.trim()).length
  return (
    <div className="etroit">
      <section>
        <h2>Joueurs</h2>
        <p>Un prénom par ligne, dans l’ordre des places. C’est aussi l’ordre des ombres à l’écran.</p>
        <textarea
          aria-label="Prénoms"
          rows={14}
          value={noms}
          onChange={(e) => {
            setNoms(e.target.value)
            setEnregistre(false)
          }}
        />
        <button
          className="btn"
          onClick={async () => setEnregistre(await agir({ type: "joueurs", noms: noms.split("\n") }))}
        >
          {enregistre ? "Joueurs enregistrés" : `Enregistrer ${nombre} ${nombre > 1 ? "joueurs" : "joueur"}`}
        </button>
      </section>
      <Telephones partie={partie} agir={agir} />
      <section>
        <h2>Nouvelle partie</h2>
        <p>Tout le monde revient en vie et les rôles sont effacés. Les joueurs, les rôles et les quêtes restent. Les téléphones rechoisissent leur prénom.</p>
        <button
          className="btn second"
          onClick={() => confirm("Recommencer la partie depuis le début ?") && agir({ type: "nouvelle-partie" })}
        >
          Recommencer la partie
        </button>
      </section>
    </div>
  )
}
