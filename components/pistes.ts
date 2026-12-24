"use client"
import type { Moment } from "@/lib/soiree/musique"

/**
 * Les MP3 de la maison, gardés dans le navigateur du projecteur (IndexedDB).
 * Rien n'est envoyé au serveur ni ajouté au repo.
 */
export interface Piste {
  moment: Moment
  nom: string
  fichier: Blob
}

const BASE = "loup-garou"
const TABLE = "pistes"

function ouvrir(): Promise<IDBDatabase> {
  return new Promise((ok, non) => {
    const demande = indexedDB.open(BASE, 1)
    demande.onupgradeneeded = () => demande.result.createObjectStore(TABLE, { keyPath: "moment" })
    demande.onsuccess = () => ok(demande.result)
    demande.onerror = () => non(demande.error)
  })
}

async function faire<T>(mode: IDBTransactionMode, geste: (table: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const base = await ouvrir()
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

export const lirePistes = () => faire<Piste[]>("readonly", (t) => t.getAll())

async function changer(geste: (table: IDBObjectStore) => IDBRequest) {
  await faire("readwrite", geste)
  window.dispatchEvent(new Event("pistes"))
}

export const garderPiste = (moment: Moment, fichier: File) =>
  changer((t) => t.put({ moment, nom: fichier.name, fichier } satisfies Piste))
export const oterPiste = (moment: Moment) => changer((t) => t.delete(moment))
