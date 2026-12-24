"use client"
import { useEffect, useState } from "react"
import type { VueEcran } from "@/lib/game/vues"
import { Bande } from "./Bande"
import { useReste } from "./Chrono"
import { Disques } from "./Disques"
import { lireFilm, signalerFilm } from "./film"
import { debloquer, Musique } from "./Musique"
import { Projection } from "./Projection"
import { useSuivi } from "./useSuivi"
import { useTimerLocal } from "./useTimerLocal"

const rien = () => {}

/** L'adresse de la vidéo gardée sur cet ordinateur, relue quand on en choisit une autre. */
function useFilm(ignorer: boolean) {
  const [source, setSource] = useState<string | null>(null)
  useEffect(() => {
    if (ignorer) return
    let adresse: string | null = null
    const charger = async () => {
      const film = await lireFilm().catch(() => undefined)
      if (adresse) URL.revokeObjectURL(adresse)
      adresse = film ? URL.createObjectURL(film.fichier) : null
      setSource(adresse)
    }
    void charger()
    window.addEventListener("film", charger)
    return () => {
      window.removeEventListener("film", charger)
      if (adresse) URL.revokeObjectURL(adresse)
    }
  }, [ignorer])
  return source
}

/** La même image que la présentation au clavier, mais c'est /mj qui la fait avancer. */
export function Ecran({ retour }: { retour: boolean }) {
  const { donnees: vue, panne, decalage } = useSuivi<VueEcran>("/api/ecran")
  const [lancee, setLancee] = useState(false)
  const [disques, setDisques] = useState(false)
  const timer = useTimerLocal(vue?.timer ?? null, decalage)
  const reste = useReste(timer)
  // L'aperçu dans /mj ne joue jamais la vidéo.
  const film = useFilm(retour)
  const [vu, setVu] = useState<number | null>(null)
  useEffect(() => setVu(Number(sessionStorage.getItem("film-vu")) || null), [])
  const aDire = Boolean(film) && vue !== null && !vue.videoPrete
  useEffect(() => {
    if (aDire) void signalerFilm(true)
  }, [aDire, vue?.version])
  const joue = film && vue?.video != null && vue.video !== vu ? vue.video : null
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
        <Musique morceau={vue.morceau} actif={vue.morceau !== "" && joue === null} doux={reste !== null && reste <= 10 && timer?.finA !== null} />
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
      {joue !== null && (
        <Projection
          key={joue}
          source={film!}
          fin={() => {
            sessionStorage.setItem("film-vu", String(joue))
            setVu(joue)
          }}
        />
      )}
      {!retour && (
        <div className="disques">
          {disques && <Disques />}
          <button type="button" aria-expanded={disques} onClick={() => setDisques(!disques)}>
            {disques ? "Fermer" : "Musiques et vidéo"}
          </button>
        </div>
      )}
    </main>
  )
}
