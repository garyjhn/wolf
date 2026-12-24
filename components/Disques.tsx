"use client"
import { useCallback, useEffect, useState } from "react"
import { MORCEAUX, type Moment } from "@/lib/soiree/musique"
import { garderFilm, lireFilm, oterFilm } from "./film"
import { garderPiste, lirePistes, oterPiste } from "./pistes"

/** « Musiques » : un MP3 par moment, choisi sur l'ordinateur relié à l'enceinte. */
export function Disques() {
  const [noms, setNoms] = useState<Partial<Record<Moment, string>>>({})
  const [refus, setRefus] = useState("")
  const [film, setFilm] = useState<string | null>(null)

  const relire = useCallback(async () => {
    setFilm((await lireFilm())?.nom ?? null)
    const pistes = await lirePistes()
    setNoms(Object.fromEntries(pistes.map((p) => [p.moment, p.nom])))
  }, [])

  useEffect(() => {
    relire().catch(() => setRefus("Ce navigateur ne peut pas garder de fichiers."))
  }, [relire])

  const agir = (geste: Promise<void>) =>
    geste.then(relire).then(
      () => setRefus(""),
      () => setRefus("Fichier non gardé. Vérifie la place libre."),
    )

  return (
    <div className="bac">
      <ul>
        <li>
          <b>Vidéo du quiz</b>
          <span>{film ?? "Aucune"}</span>
          <label>
            Choisir la vidéo
            <input
              type="file"
              accept="video/*,.mp4"
              aria-label="Vidéo du quiz"
              onChange={(e) => {
                const fichier = e.target.files?.[0]
                e.target.value = ""
                if (fichier) void agir(garderFilm(fichier))
              }}
            />
          </label>
          {film && (
            <button type="button" onClick={() => void agir(oterFilm())}>
              Retirer
            </button>
          )}
        </li>
        {(Object.keys(MORCEAUX) as Moment[]).map((moment) => (
          <li key={moment}>
            <b>{MORCEAUX[moment].nom}</b>
            <span>{noms[moment] ?? `Ambiance « ${MORCEAUX[moment].ambiance} »`}</span>
            <label>
              Choisir un MP3
              <input
                type="file"
                accept="audio/*,.mp3"
                aria-label={`MP3 pour ${MORCEAUX[moment].nom}`}
                onChange={(e) => {
                  const fichier = e.target.files?.[0]
                  e.target.value = ""
                  if (fichier) void agir(garderPiste(moment, fichier))
                }}
              />
            </label>
            {noms[moment] && (
              <button type="button" onClick={() => void agir(oterPiste(moment))}>
                Retirer
              </button>
            )}
          </li>
        ))}
      </ul>
      <p role="status">{refus || "Tes fichiers restent sur cet ordinateur."}</p>
    </div>
  )
}
