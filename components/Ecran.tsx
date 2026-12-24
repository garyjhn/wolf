"use client"
import { useState } from "react"
import type { VueEcran } from "@/lib/game/vues"
import { Bande } from "./Bande"
import { useReste } from "./Chrono"
import { Disques } from "./Disques"
import { debloquer, Musique } from "./Musique"
import { useSuivi } from "./useSuivi"
import { useTimerLocal } from "./useTimerLocal"

const rien = () => {}

/** La même image que la présentation au clavier, mais c'est /mj qui la fait avancer. */
export function Ecran({ retour }: { retour: boolean }) {
  const { donnees: vue, panne, decalage } = useSuivi<VueEcran>("/api/ecran")
  const [lancee, setLancee] = useState(false)
  const [disques, setDisques] = useState(false)
  const timer = useTimerLocal(vue?.timer ?? null, decalage)
  const reste = useReste(timer)
  if (!vue)
    return (
      <main className="presentation">
        <p className="panne" role="status">
          {panne}
        </p>
      </main>
    )

  return (
    <main className={`presentation ${lancee || retour ? "calme" : ""}`}>
      <Bande {...vue} timer={timer} toucher={rien} />
      {lancee && (
        <Musique morceau={vue.morceau} actif={vue.morceau !== ""} doux={reste !== null && reste <= 10 && timer?.finA !== null} />
      )}
      {!lancee && !retour && (
        <button
          type="button"
          className="btn plein lancer"
          onClick={() => {
            setLancee(true)
            debloquer()
            // Safari sur iPad et certains navigateurs refusent le plein écran : le site marche sans.
            void document.documentElement.requestFullscreen?.().catch(() => {})
          }}
        >
          Lancer la soirée
        </button>
      )}
      {!retour && (
        <div className="disques">
          {disques && <Disques />}
          <button type="button" aria-expanded={disques} onClick={() => setDisques(!disques)}>
            {disques ? "Fermer" : "Musiques"}
          </button>
        </div>
      )}
    </main>
  )
}
