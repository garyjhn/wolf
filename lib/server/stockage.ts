import "server-only"
import { readFileSync, renameSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { renommer } from "@/lib/game/quetes"
import { appliquer, nouvellePartie, plansDe, type Action, type Partie } from "@/lib/game/partie"

const CLE = "loup-garou:partie"
const FICHIER = join(process.cwd(), ".partie.json")
/** Treize téléphones peuvent toucher leur prénom au même instant. */
const ESSAIS = 25

export class StockageAbsent extends Error {
  constructor() {
    super("Aucune base reliée au site. Ajoute un Redis Upstash dans Vercel, onglet Storage.")
  }
}

const redisUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL
const redisToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN

export async function redis<T>(...commande: string[]): Promise<T> {
  if (!redisUrl || !redisToken) throw new StockageAbsent()
  const reponse = await fetch(redisUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${redisToken}` },
    body: JSON.stringify(commande),
    cache: "no-store",
  })
  if (!reponse.ok) throw new Error(`Redis a répondu ${reponse.status}`)
  return ((await reponse.json()) as { result: T }).result
}

/** Sur un ordinateur, la partie tient dans un fichier. Vercel n'a pas de disque partagé : il faut Redis. */
const surDisque = !redisUrl && !process.env.VERCEL

/** Une partie commencée suit le site : les textes changés, et la dernière image si celle en cours n'existe plus. */
function reprendre(enregistree: Partie): Partie {
  const partie = { ...enregistree, quetes: renommer(enregistree.quetes) }
  return partie.phase === "quete" ? { ...partie, v: Math.min(partie.v, plansDe(partie).length - 1) } : partie
}

function lireFichier(): Partie {
  try {
    return reprendre(JSON.parse(readFileSync(FICHIER, "utf8")) as Partie)
  } catch (erreur) {
    if ((erreur as NodeJS.ErrnoException).code === "ENOENT") return nouvellePartie()
    throw erreur
  }
}

export async function lire(): Promise<Partie> {
  if (surDisque) return lireFichier()
  const json = await redis<string | null>("GET", CLE)
  return json ? reprendre(JSON.parse(json) as Partie) : nouvellePartie()
}

/** N'écrit que si personne n'a modifié la partie entre-temps. */
const ECRIRE_SI_INCHANGE = `
local actuel = redis.call('GET', KEYS[1])
local version = actuel and cjson.decode(actuel).version or 0
if version ~= tonumber(ARGV[2]) then return 0 end
redis.call('SET', KEYS[1], ARGV[1])
return 1`

/** Compte un essai et rend le total depuis la première fois, oublié après `secondes`. Rien n'est compté en local. */
export async function compter(cle: string, secondes: number): Promise<number> {
  if (surDisque) return 0
  const script = "local n = redis.call('INCR', KEYS[1]) if n == 1 then redis.call('EXPIRE', KEYS[1], ARGV[1]) end return n"
  return redis<number>("EVAL", script, "1", cle, String(secondes))
}

export async function oublier(cle: string): Promise<void> {
  if (!surDisque) await redis("DEL", cle)
}

const jouer = (avant: Partie, action: Action): Partie => ({
  ...appliquer(avant, action, { maintenant: Date.now(), hasard: Math.random }),
  version: avant.version + 1,
})

export async function modifier(action: Action): Promise<Partie> {
  if (surDisque) {
    const apres = jouer(lireFichier(), action)
    writeFileSync(`${FICHIER}.tmp`, JSON.stringify(apres))
    renameSync(`${FICHIER}.tmp`, FICHIER)
    return apres
  }
  for (let essai = 0; essai < ESSAIS; essai++) {
    const avant = await lire()
    const apres = jouer(avant, action)
    const ecrit = await redis<number>("EVAL", ECRIRE_SI_INCHANGE, "1", CLE, JSON.stringify(apres), String(avant.version))
    if (ecrit === 1) return apres
    await new Promise((fin) => setTimeout(fin, 15 + Math.random() * 25 * Math.min(essai + 1, 6)))
  }
  throw new Error("La partie change trop vite")
}
