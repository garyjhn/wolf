"use client"
import { useEffect, useRef, useState } from "react"

/**
 * La vidéo du quiz, par-dessus tout. Elle part dès que /mj la lance, sans rien toucher ici,
 * et rend l'écran à la quête quand elle finit.
 */
export function Projection({ source, fin, souci }: { source: string; fin: () => void; souci: (quoi: "son" | "fichier" | null) => void }) {
  const video = useRef<HTMLVideoElement>(null)
  const [refus, setRefus] = useState<"son" | "fichier" | null>(null)

  // Sans aucun appui sur cette page depuis son chargement, le navigateur refuse le son : elle part muette.
  useEffect(() => {
    const v = video.current!
    v.play().catch((erreur: Error) => {
      if (erreur.name !== "NotAllowedError") return
      v.muted = true
      v.play().then(() => setRefus("son"), () => {})
    })
  }, [source])

  // Le premier appui, n'importe où, rend le son.
  useEffect(() => {
    if (refus !== "son") return
    const rendre = () => {
      video.current!.muted = false
      setRefus(null)
    }
    const gestes = ["pointerdown", "keydown"]
    gestes.forEach((g) => document.addEventListener(g, rendre))
    return () => gestes.forEach((g) => document.removeEventListener(g, rendre))
  }, [refus])

  // /mj affiche la même chose : celui qui lance ne regarde pas forcément le mur.
  useEffect(() => souci(refus), [refus, souci])

  return (
    <div className="projection">
      <video ref={video} src={source} playsInline preload="auto" onEnded={fin} onError={() => setRefus("fichier")} />
      {refus === "son" && <p className="sans-son">Sans le son : touchez l’écran</p>}
      {refus === "fichier" && <p role="status">Ce fichier ne se lit pas ici. Choisissez un MP4.</p>}
    </div>
  )
}
