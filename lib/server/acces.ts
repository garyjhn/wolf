import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

const COOKIE = "mj"
/** Posé dans les variables de Vercel, jamais dans le repo. Sans lui, /mj s'ouvre à qui connaît l'adresse. */
const code = process.env.CODE_SOIREE?.trim()
/** La signature du cookie tient à un secret long : connaître la forme d'un code court ne permet pas de le fabriquer. */
const secret = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN ?? "en-local"

export const etatAcces = (): "libre" | "code" => (code ? "code" : "libre")

const signer = (valeur: string) => createHmac("sha256", secret).update(`maitre-du-jeu:${valeur}`).digest()

export async function estMaitreDuJeu(): Promise<boolean> {
  if (etatAcces() !== "code") return etatAcces() === "libre"
  const recu = Buffer.from((await cookies()).get(COOKIE)?.value ?? "", "hex")
  const attendu = signer(code!)
  return recu.length === attendu.length && timingSafeEqual(recu, attendu)
}

export async function entrer(propose: string): Promise<boolean> {
  if (etatAcces() !== "code" || !timingSafeEqual(signer(propose), signer(code!))) return false
  ;(await cookies()).set(COOKIE, signer(code!).toString("hex"), {
    httpOnly: true,
    sameSite: "strict",
    secure: Boolean(process.env.VERCEL),
    maxAge: 60 * 60 * 24 * 2,
    path: "/",
  })
  return true
}
