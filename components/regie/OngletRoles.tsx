"use client"
import { useState, type FormEvent } from "react"
import { VILLAGEOIS } from "@/lib/game/contenu"
import type { Partie, Role } from "@/lib/game/partie"
import type { Agir } from "../Regie"

function FormulaireRole({ role, agir }: { role: Role | null; agir: Agir }) {
  async function enregistrer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const formulaire = e.currentTarget
    const f = new FormData(formulaire)
    const ok = await agir({
      type: "role-enregistrer",
      role: {
        id: role?.id ?? crypto.randomUUID(),
        nom: String(f.get("nom")),
        nombre: Number(f.get("nombre")),
        texte: String(f.get("texte")),
        nuit: f.get("nuit") === "on",
      },
    })
    if (ok && !role) formulaire.reset()
  }
  return (
    <form className="carte-edition" onSubmit={enregistrer}>
      <label>
        Nom
        <input name="nom" defaultValue={role?.nom} required maxLength={40} />
      </label>
      <label className="court">
        Cartes
        <input name="nombre" type="number" min={0} max={30} defaultValue={role?.nombre ?? 1} required />
      </label>
      <label className="large">
        Pouvoir
        <textarea name="texte" rows={2} defaultValue={role?.texte} maxLength={300} />
      </label>
      <label className="case">
        <input name="nuit" type="checkbox" defaultChecked={role?.nuit} /> Appelé la nuit
      </label>
      <div className="ligne">
        <button className="btn second">{role ? "Enregistrer" : "Ajouter le rôle"}</button>
        {role && (
          <button
            type="button"
            className="discret"
            onClick={() => confirm(`Supprimer le rôle ${role.nom} ?`) && agir({ type: "role-supprimer", id: role.id })}
          >
            Supprimer
          </button>
        )}
      </div>
    </form>
  )
}

export function OngletRoles({ partie, agir }: { partie: Partie; agir: Agir }) {
  const cartes = partie.roles.reduce((total, r) => total + r.nombre, 0)
  const villageois = partie.joueurs.length - cartes
  const distribue = partie.joueurs.some((j) => j.role)
  return (
    <div className="etroit">
      <section>
        <h2>Distribuer</h2>
        <p>
          {partie.joueurs.length} joueurs, {cartes} cartes spéciales
          {villageois >= 0 ? `, ${villageois} villageois.` : " : il y a trop de cartes."}
        </p>
        <button
          className="btn"
          disabled={villageois < 0 || partie.joueurs.length === 0}
          onClick={() => (!distribue || confirm("Redistribuer tous les rôles ?")) && agir({ type: "distribuer" })}
        >
          {distribue ? "Redistribuer au hasard" : "Distribuer au hasard"}
        </button>
        <details>
          <summary>Voir et changer les rôles à la main</summary>
          <table>
            <tbody>
              {partie.joueurs.map((j) => (
                <tr key={j.id}>
                  <th scope="row">{j.nom}</th>
                  <td>
                    <select
                      aria-label={`Rôle de ${j.nom}`}
                      value={j.role ?? ""}
                      onChange={(e) => agir({ type: "role-joueur", joueur: j.id, role: e.target.value || null })}
                    >
                      <option value="">Pas de rôle</option>
                      <option value={VILLAGEOIS}>Villageois</option>
                      {partie.roles.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.nom}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </section>
      <section>
        <h2>Rôles de la partie</h2>
        {partie.roles.map((r) => (
          <FormulaireRole key={r.id} role={r} agir={agir} />
        ))}
        <h2>Nouveau rôle</h2>
        <FormulaireRole role={null} agir={agir} />
      </section>
    </div>
  )
}
