"use client"
import { useCallback, useEffect, useState } from "react"
import { VILLAGEOIS } from "@/lib/game/contenu"
import type { Action, Partie } from "@/lib/game/partie"
import { OngletJoueurs } from "./regie/OngletJoueurs"
import { OngletPouvoirs } from "./regie/OngletPouvoirs"
import { OngletQui } from "./regie/OngletQui"
import { OngletQuetes } from "./regie/OngletQuetes"
import { OngletRoles } from "./regie/OngletRoles"
import { OngletSoiree } from "./regie/OngletSoiree"
import { useSuivi } from "./useSuivi"

export type Agir = (action: Action) => Promise<boolean>

const ONGLETS = ["Soirée", "Qui est qui", "Joueurs", "Rôles", "Pouvoirs", "Quêtes"] as const

/** Ce qu'une action vient de donner. Une fenêtre quand un joueur reçoit une carte en jeu, sinon un mot qui passe. */
interface Avis {
  titre: string
  role?: string
}

function avisDe(a: Action, avant: Partie | null, apres: Partie): Avis | null {
  const nomDuRole = (id: string | null) =>
    id === null ? "pas de rôle" : id === VILLAGEOIS ? "Villageois" : (apres.roles.find((r) => r.id === id)?.nom ?? "pas de rôle")
  if (a.type === "gagner-role") {
    // Au tirage secret, on retrouve qui a reçu la carte en comparant avec la partie d'avant.
    const j = apres.joueurs.find((k) => k.role === a.role && avant?.joueurs.find((x) => x.id === k.id)?.role !== a.role)
    return j ? { titre: `${j.nom} reçoit`, role: nomDuRole(a.role) } : null
  }
  if (a.type === "revenir") {
    const j = apres.joueurs.find((k) => k.id === a.joueur)
    return j ? { titre: `${j.nom} revient avec`, role: nomDuRole(j.role) } : null
  }
  if (a.type === "role-joueur") {
    const j = apres.joueurs.find((k) => k.id === a.joueur)
    return j ? { titre: `${j.nom} : ${nomDuRole(j.role)}` } : null
  }
  if (a.type === "distribuer") return { titre: `Rôles distribués aux ${apres.joueurs.length} joueurs` }
  return null
}

export function Regie() {
  const { donnees: partie, panne, decalage, recevoir } = useSuivi<Partie>("/api/mj")
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number]>("Soirée")
  const [refus, setRefus] = useState<string | null>(null)
  const [avis, setAvis] = useState<Avis | null>(null)

  useEffect(() => {
    if (!avis || avis.role) return
    const fin = setTimeout(() => setAvis(null), 3000)
    return () => clearTimeout(fin)
  }, [avis])

  const agir = useCallback<Agir>(
    async (action) => {
      const reponse = await fetch("/api/mj", { method: "POST", body: JSON.stringify(action) }).catch(() => null)
      const corps = await reponse?.json().catch(() => null)
      if (reponse?.ok && corps) {
        recevoir(corps)
        const nouveau = corps.donnees && avisDe(action, partie, corps.donnees)
        if (nouveau) setAvis(nouveau)
      }
      setRefus(reponse?.ok ? null : (corps?.message ?? "Pas de réseau. Réessaie."))
      return reponse?.ok ?? false
    },
    [recevoir, partie],
  )

  const message = refus ?? panne
  return (
    <main className="mj">
      <nav aria-label="Espace maître du jeu">
        {ONGLETS.map((o) => (
          <button key={o} aria-current={o === onglet ? "page" : undefined} onClick={() => setOnglet(o)}>
            {o}
          </button>
        ))}
      </nav>
      <p className="message" role="status">
        {message}
      </p>
      {partie && onglet === "Soirée" && <OngletSoiree partie={partie} decalage={decalage} agir={agir} />}
      {partie && onglet === "Qui est qui" && <OngletQui partie={partie} />}
      {partie && onglet === "Joueurs" && <OngletJoueurs partie={partie} agir={agir} />}
      {partie && onglet === "Rôles" && <OngletRoles partie={partie} agir={agir} />}
      {partie && onglet === "Pouvoirs" && <OngletPouvoirs partie={partie} agir={agir} />}
      {partie && onglet === "Quêtes" && <OngletQuetes partie={partie} agir={agir} />}
      {onglet !== "Soirée" && (
        <button
          className="btn vers-soiree"
          onClick={() => {
            setOnglet("Soirée")
            window.scrollTo(0, 0)
          }}
        >
          Retour à la soirée →
        </button>
      )}
      {avis?.role && (
        <div className="fenetre" role="alertdialog" aria-modal="true" aria-label={`${avis.titre} ${avis.role}`}>
          <div>
            <p>{avis.titre}</p>
            <strong>{avis.role}</strong>
            <button className="btn" autoFocus onClick={() => setAvis(null)}>
              Compris
            </button>
          </div>
        </div>
      )}
      {avis && !avis.role && (
        <p className="toast" role="status">
          ✓ {avis.titre}
        </p>
      )}
    </main>
  )
}
