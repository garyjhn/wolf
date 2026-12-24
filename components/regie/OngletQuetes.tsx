"use client"
import type { FormEvent } from "react"
import type { Partie } from "@/lib/game/partie"
import type { Quete } from "@/lib/game/quetes"
import type { Agir } from "../Regie"

function FormulaireQuete({ quete, agir }: { quete: Quete | null; agir: Agir }) {
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formulaire = e.currentTarget
    const f = new FormData(formulaire)
    const ok = await agir({
      type: "quete-enregistrer",
      quete: {
        id: quete?.id ?? crypto.randomUUID(),
        nom: String(f.get("nom")),
        regles: f.getAll("ligne").map(String),
        gain: String(f.get("gain")),
      },
    })
    if (ok && !quete) formulaire.reset()
  }
  return (
    <form className="carte-edition" onSubmit={enregistrer}>
      <label className="large">
        Nom
        <input name="nom" defaultValue={quete?.nom} required maxLength={60} />
      </label>
      {[0, 1, 2].map((i) => (
        <label key={i} className="large">
          Règle, ligne {i + 1}
          <input name="ligne" defaultValue={quete?.regles[i]} maxLength={160} />
        </label>
      ))}
      <label className="large">
        Ce que le village gagne
        <input name="gain" defaultValue={quete?.gain} maxLength={120} />
      </label>
      <div className="ligne">
        <button className="btn second">{quete ? "Enregistrer" : "Ajouter la quête"}</button>
        {quete && (
          <button
            type="button"
            className="discret"
            onClick={() => confirm(`Supprimer la quête ${quete.nom} ?`) && agir({ type: "quete-supprimer", id: quete.id })}
          >
            Supprimer
          </button>
        )}
      </div>
    </form>
  )
}

export function OngletQuetes({ partie, agir }: { partie: Partie; agir: Agir }) {
  return (
    <div className="etroit">
      <section>
        <h2>Nouvelle quête</h2>
        <p>La règle ne s’affiche qu’ici et dans l’onglet Soirée : à l’écran, il n’y a que le nom, l’image et le chrono.</p>
        <FormulaireQuete quete={null} agir={agir} />
      </section>
      <section>
        <h2>Quêtes de la soirée</h2>
        {partie.quetes.length === 0 && <p>Aucune quête pour l’instant.</p>}
        {partie.quetes.map((q) => (
          <FormulaireQuete key={q.id} quete={q} agir={agir} />
        ))}
      </section>
    </div>
  )
}
