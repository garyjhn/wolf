"use client"
import { useCallback, useEffect, useRef, useState } from "react"

/** La vidéo du quiz, par-dessus tout, avec le son. Elle rend l'écran à la quête quand elle finit. */
export function Projection({ source, fin }: { source: string; fin: () => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [refus, setRefus] = useState<"son" | "fichier" | null>(null)

  // Sans geste sur cette page depuis son chargement, le navigateur refuse le son : un appui suffit.
  const jouer = useCallback(() => {
    video.current?.play().then(
      () => setRefus(null),
      (erreur: Error) => erreur.name === "NotAllowedError" && setRefus("son"),
    )
  }, [])
  useEffect(jouer, [jouer])

  return (
    <div className="projection">
      <video ref={video} src={source} playsInline preload="auto" onEnded={fin} onError={() => setRefus("fichier")} />
      {refus === "son" && (
        <button type="button" className="btn plein" onClick={jouer}>
          Toucher pour lancer la vidéo
        </button>
      )}
      {refus === "fichier" && <p role="status">Ce fichier ne se lit pas ici. Choisis un MP4.</p>}
    </div>
  )
}
