import "server-only"
import { createHash } from "node:crypto"
import { QUETE_VIDEO } from "@/lib/game/quetes"
import { queteDuTour } from "@/lib/game/partie"
import { lire, redis } from "./stockage"

/**
 * La copie en ligne de la vidéo du quiz, dans la base du site et jamais dans le repo :
 * elle montre les invités. Elle s'efface seule au bout de deux jours.
 * Elle se dépose par morceaux avec une clé tirée au hasard, dont seule l'empreinte est ici,
 * et ne se sert que pendant la quête du quiz.
 */
const EMPREINTE = "058eb0a1a53b54d56ceaeb9429481d545402b6357412baee40bc1084412b5bea"
const DUREE = String(2 * 24 * 3600)
/** Vercel refuse les réponses et les envois de plus de 4,5 Mo. */
export const MORCEAU_MAX = 3_000_000
export const MORCEAUX_MAX = 40

const SOMMAIRE = "loup-garou:film"
const cle = (i: number) => `loup-garou:film:${i}`

export const peutDeposer = (clef: string | null) => Boolean(clef) && createHash("sha256").update(clef!).digest("hex") === EMPREINTE

const auQuiz = async () => {
  const partie = await lire()
  return partie.phase === "quete" && queteDuTour(partie)?.id === QUETE_VIDEO
}

export async function sommaire(): Promise<{ morceaux: number; taille: number } | null> {
  if (!(await auQuiz())) return null
  const json = await redis<string | null>("GET", SOMMAIRE)
  return json ? (JSON.parse(json) as { morceaux: number; taille: number }) : null
}

export async function morceau(i: number): Promise<Buffer | null> {
  if (!(await auQuiz())) return null
  const texte = await redis<string | null>("GET", cle(i))
  return texte ? Buffer.from(texte, "base64") : null
}

export const deposer = (i: number, octets: Buffer) => redis("SET", cle(i), octets.toString("base64"), "EX", DUREE)

export const clore = (morceaux: number, taille: number) => redis("SET", SOMMAIRE, JSON.stringify({ morceaux, taille }), "EX", DUREE)

export const effacer = () => redis("DEL", SOMMAIRE, ...Array.from({ length: MORCEAUX_MAX }, (_, i) => cle(i)))
