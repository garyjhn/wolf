"use client"
import { useCallback, useEffect, useRef, useState } from "react"

interface Reponse<T> {
  donnees?: T
  maintenant?: number
  message?: string
}

/** Relit une route chaque seconde. `decalage` recale l'horloge de l'écran sur celle du serveur. */
export function useSuivi<T extends { version: number }>(url: string) {
  const [donnees, setDonnees] = useState<T | null>(null)
  const [panne, setPanne] = useState<string | null>(null)
  const [decalage, setDecalage] = useState(0)
  const derniere = useRef(-1)

  const recevoir = useCallback((r: Reponse<T>) => {
    if (!r.donnees) return
    if (r.maintenant) {
      const ecart = r.maintenant - Date.now()
      setDecalage((avant) => (Math.abs(avant - ecart) > 400 ? ecart : avant))
    }
    // Une lecture partie avant une action peut arriver après : on ignore les versions plus anciennes.
    if (r.donnees.version <= derniere.current) return
    derniere.current = r.donnees.version
    setDonnees(r.donnees)
  }, [])

  useEffect(() => {
    let arret = false
    let minuterie: ReturnType<typeof setTimeout>
    const boucle = async () => {
      try {
        const reponse = await fetch(url, { cache: "no-store", signal: AbortSignal.timeout(8000) })
        const corps = (await reponse.json()) as Reponse<T>
        if (arret) return
        if (reponse.ok) recevoir(corps)
        setPanne(reponse.ok ? null : (corps.message ?? "Le serveur ne répond pas."))
      } catch {
        if (!arret) setPanne("Pas de réseau.")
      }
      if (!arret) minuterie = setTimeout(boucle, 1000)
    }
    void boucle()
    return () => {
      arret = true
      clearTimeout(minuterie)
    }
  }, [url, recevoir])

  return { donnees, panne, decalage, recevoir }
}
