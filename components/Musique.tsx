"use client"
import { useEffect, useRef, useState } from "react"

interface Lecteur {
  loadVideoById(id: string): void
  playVideo(): void
  pauseVideo(): void
  setVolume(volume: number): void
  destroy(): void
}
interface YouTube {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string
      playerVars: Record<string, number>
      events: { onReady: () => void; onStateChange: (e: { data: number }) => void }
    },
  ) => Lecteur
}
declare global {
  interface Window {
    YT?: YouTube
    onYouTubeIframeAPIReady?: () => void
  }
}

const FINI = 0

/** Un seul lecteur, monté après le clic « Lancer la soirée » : sans geste, le navigateur bloque le son. */
export function Musique({ video, coupe, silence, volume }: { video: string; coupe: boolean; silence: boolean; volume: number }) {
  const cadre = useRef<HTMLDivElement>(null)
  const lecteur = useRef<Lecteur | null>(null)
  const enCours = useRef(video)
  const [pret, setPret] = useState(false)

  useEffect(() => {
    let annule = false
    const creer = () => {
      if (annule || !cadre.current || !window.YT) return
      const cible = cadre.current.appendChild(document.createElement("div"))
      const nouveau = new window.YT.Player(cible, {
        videoId: enCours.current,
        playerVars: { controls: 0, playsinline: 1, rel: 0 },
        events: {
          onReady: () => {
            lecteur.current = nouveau
            if (!annule) setPret(true)
          },
          onStateChange: (e) => {
            if (e.data === FINI) nouveau.playVideo()
          },
        },
      })
    }
    if (window.YT?.Player) creer()
    else {
      window.onYouTubeIframeAPIReady = creer
      const script = document.createElement("script")
      script.src = "https://www.youtube.com/iframe_api"
      document.head.append(script)
    }
    return () => {
      annule = true
      lecteur.current?.destroy()
      lecteur.current = null
    }
  }, [])

  const muet = coupe || silence
  // Un seul effet pour le morceau et le silence : loadVideoById relance la lecture, même en silence.
  useEffect(() => {
    const l = lecteur.current
    if (!pret || !l) return
    if (muet) {
      l.pauseVideo()
      return
    }
    if (enCours.current === video) {
      l.playVideo()
      return
    }
    let v = 100
    const baisse = setInterval(() => {
      v -= 10
      l.setVolume(Math.max(0, v))
      if (v > 0) return
      clearInterval(baisse)
      enCours.current = video
      l.loadVideoById(video)
      l.setVolume(100)
    }, 100)
    return () => {
      clearInterval(baisse)
      l.setVolume(100)
    }
  }, [pret, video, muet])

  useEffect(() => {
    if (pret) lecteur.current?.setVolume(volume)
  }, [pret, volume])

  return <div ref={cadre} className="lecteur" data-coupe={coupe} />
}
