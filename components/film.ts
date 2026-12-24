"use client"

/**
 * La vidéo du quiz, gardée dans le navigateur du projecteur (IndexedDB), comme les MP3.
 * Elle montre les invités : elle n'est ni envoyée au serveur ni ajoutée au repo.
 */
export interface Film {
  nom: string
  fichier: Blob
}

const BASE = "loup-garou-film"
const TABLE = "film"
const CLE = "quiz"

async function faire<T>(mode: IDBTransactionMode, geste: (table: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const base = await new Promise<IDBDatabase>((ok, non) => {
    const demande = indexedDB.open(BASE, 1)
    demande.onupgradeneeded = () => demande.result.createObjectStore(TABLE)
    demande.onsuccess = () => ok(demande.result)
    demande.onerror = () => non(demande.error)
  })
  return new Promise((ok, non) => {
    const transaction = base.transaction(TABLE, mode)
    const demande = geste(transaction.objectStore(TABLE))
    transaction.oncomplete = () => {
      base.close()
      ok(demande.result)
    }
    transaction.onerror = transaction.onabort = () => {
      base.close()
      non(transaction.error)
    }
  })
}

export const lireFilm = () => faire<Film | undefined>("readonly", (t) => t.get(CLE))

/** Prévient le site qu'il peut proposer « Lancer la vidéo », ou plus. */
export const signalerFilm = (present: boolean, souci: "son" | "fichier" | null = null) =>
  fetch("/api/ecran", { method: "POST", body: JSON.stringify({ video: present, souci }) }).catch(() => {})

export async function garderFilm(fichier: File) {
  await faire("readwrite", (t) => t.put({ nom: fichier.name, fichier } satisfies Film, CLE))
  window.dispatchEvent(new Event("film"))
}

export async function oterFilm() {
  await faire("readwrite", (t) => t.delete(CLE))
  window.dispatchEvent(new Event("film"))
  await signalerFilm(false)
}

/** La copie en ligne, servie pendant la quête du quiz seulement. `null` tant qu'il n'y en a pas. */
export async function rapatrierFilm(annoncer: () => void): Promise<File | null> {
  const lireEn = async (adresse: string) => {
    const reponse = await fetch(adresse, { cache: "no-store" })
    if (!reponse.ok) throw new Error("La vidéo en ligne ne répond pas")
    return reponse
  }
  const { donnees } = (await (await lireEn("/api/video")).json()) as { donnees: { morceaux: number; taille: number } | null }
  if (!donnees) return null
  annoncer()
  const morceaux = await Promise.all(Array.from({ length: donnees.morceaux }, async (_, i) => (await lireEn(`/api/video?morceau=${i}`)).blob()))
  const fichier = new File(morceaux, "quiz.mp4", { type: "video/mp4" })
  return fichier.size === donnees.taille ? fichier : null
}
