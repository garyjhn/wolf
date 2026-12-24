"use client"
import { useCallback, useState } from "react"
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

export function Regie() {
  const { donnees: partie, panne, decalage, recevoir } = useSuivi<Partie>("/api/mj")
  const [onglet, setOnglet] = useState<(typeof ONGLETS)[number]>("Soirée")
  const [refus, setRefus] = useState<string | null>(null)

  const agir = useCallback<Agir>(
    async (action) => {
      const reponse = await fetch("/api/mj", { method: "POST", body: JSON.stringify(action) }).catch(() => null)
      const corps = await reponse?.json().catch(() => null)
      if (reponse?.ok && corps) recevoir(corps)
      setRefus(reponse?.ok ? null : (corps?.message ?? "Pas de réseau. Réessaie."))
      return reponse?.ok ?? false
    },
    [recevoir],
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
    </main>
  )
}
