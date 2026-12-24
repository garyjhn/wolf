import "server-only"
import { createHmac, timingSafeEqual } from "node:crypto"
import { cookies } from "next/headers"

const COOKIE = "mj"
const code = process.env.CODE_MJ

/** En ligne, l'espace reste fermé tant que CODE_MJ n'est pas défini. En local, il s'ouvre sans code. */
export const etatAcces = (): "libre" | "code" | "ferme" => (code ? "code" : process.env.VERCEL ? "ferme" : "libre")

const signer = (valeur: string) => createHmac("sha256", valeur).update("maitre-du-jeu").digest()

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
