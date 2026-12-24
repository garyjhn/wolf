"use client"
import { useState } from "react"
import { PHASES } from "@/lib/game/phases"
import type { VueEcran } from "@/lib/game/vues"
import { Filet, Loup } from "./Dessins"
import { Musique } from "./Musique"
import { chiffres, useReste } from "./useReste"
import { useSuivi } from "./useSuivi"
import { Village } from "./Village"

const DERNIERES_SECONDES = 10

function Quete({ vue, reste }: { vue: VueEcran; reste: number | null }) {
  if (!vue.quete) return null
  if (vue.ecranQuete === "regle" || !vue.timer || reste === null)
    return (
      <div className="quete">
        <h1 className="titre">{vue.quete.nom}</h1>
        <ol>
          {vue.quete.regle.map((ligne) => (
            <li key={ligne}>{ligne}</li>
          ))}
        </ol>
      </div>
    )
  const pause = vue.timer.fin === null
  const inverse = !pause && reste > 0 && reste <= DERNIERES_SECONDES && reste % 2 === 0
  return (
    <div className="quete avec-timer" data-inverse={inverse}>
      {reste === 0 ? (
        <h1 className="titre fini">C’est fini</h1>
      ) : (
        <div className="timer" role="timer" data-pause={pause}>
          <Filet />
          <div>
            {[...chiffres(reste)].map((c, i) => (
              <span key={i}>{c}</span>
            ))}
          </div>
          <Filet />
          {pause && <p>En pause</p>}
        </div>
      )}
    </div>
  )
}

export function Ecran({ retour }: { retour: boolean }) {
  const { donnees: vue, panne, decalage } = useSuivi<VueEcran>("/api/ecran")
  const [lance, setLance] = useState(retour)
  const reste = useReste(vue?.timer ?? null, decalage)
  if (!vue) return (
      <main className="ecran attente" data-phase="nuit">
        <p>{panne}</p>
      </main>
    )

  const { phase, carton } = vue
  const quete = phase === "quete" && vue.quete !== null
  const fin = reste !== null && reste > 0 && reste <= DERNIERES_SECONDES && vue.timer?.fin != null

  const lancer = () => {
    setLance(true)
    // Safari sur iPad et certains navigateurs refusent le plein écran : le site marche sans.
    document.documentElement.requestFullscreen?.().catch(() => {})
  }

  return (
    <main className="ecran" data-phase={phase} data-lance={lance}>
      <Village joueurs={vue.joueurs} designe={vue.designe} />
      <div className="brouillard" aria-hidden="true" />
      {phase === "victoire-loups" && <Loup />}
      {!quete && (
        <header className="scene" key={phase}>
          <h1 className="titre">{PHASES[phase].titre}</h1>
          {phase !== "ouverture" && !phase.startsWith("victoire") && (
            <p className="gravure">
              {phase === "nuit" ? "Nuit" : "Jour"} {vue.tour}
            </p>
          )}
        </header>
      )}
      <Quete vue={vue} reste={reste} />
      {carton && (
        <div
          className={`carton ${carton.genre}`}
          data-clair={carton.genre === "mots" && carton.dernier}
          key={`${carton.index}-${carton.mot}`}
        >
          {carton.genre === "jour" ? (
            <p className="gravure">
              {carton.mot}
              <Filet />
            </p>
          ) : (
            <p data-long={carton.mot.length > 11}>{carton.mot}</p>
          )}
        </div>
      )}
      {!lance && (
        <button className="btn lancer" onClick={lancer}>
          Lancer la soirée
        </button>
      )}
      {lance && !retour && (
        <Musique video={PHASES[phase].musique} coupe={!vue.musique} silence={carton !== null} volume={fin ? 40 : 100} />
      )}
    </main>
  )
}
