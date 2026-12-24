import { clore, deposer, effacer, MORCEAU_MAX, MORCEAUX_MAX, morceau, peutDeposer, sommaire } from "@/lib/server/film"
import { repondre } from "@/lib/server/reponse"

export const dynamic = "force-dynamic"

const numero = (texte: string | null) => {
  const n = Number(texte)
  return texte !== null && Number.isInteger(n) && n >= 0 && n < MORCEAUX_MAX ? n : null
}
const non = (status: number, message: string) => Response.json({ message }, { status })

/** Sans `morceau` : de combien de morceaux la vidéo est faite. Rien hors de la quête du quiz. */
export async function GET(requete: Request) {
  const demande = new URL(requete.url).searchParams.get("morceau")
  if (demande === null) return repondre(sommaire)
  const i = numero(demande)
  const octets = i === null ? null : await morceau(i).catch(() => null)
  if (!octets) return non(404, "Rien ici.")
  return new Response(new Uint8Array(octets), { headers: { "Content-Type": "application/octet-stream", "Cache-Control": "no-store" } })
}

export async function PUT(requete: Request) {
  if (!peutDeposer(requete.headers.get("x-depot"))) return non(401, "Refusé.")
  const i = numero(new URL(requete.url).searchParams.get("morceau"))
  const octets = Buffer.from(await requete.arrayBuffer())
  if (i === null || !octets.length || octets.length > MORCEAU_MAX) return non(400, "Morceau illisible.")
  return repondre(async () => {
    await deposer(i, octets)
    return { morceau: i, taille: octets.length }
  })
}

export async function POST(requete: Request) {
  if (!peutDeposer(requete.headers.get("x-depot"))) return non(401, "Refusé.")
  const corps = (await requete.json().catch(() => null)) as { morceaux?: unknown; taille?: unknown } | null
  const morceaux = Number(corps?.morceaux)
  const taille = Number(corps?.taille)
  if (!Number.isInteger(morceaux) || morceaux < 1 || morceaux > MORCEAUX_MAX || !(taille > 0)) return non(400, "Sommaire illisible.")
  return repondre(async () => {
    await clore(morceaux, taille)
    return { morceaux, taille }
  })
}

export async function DELETE(requete: Request) {
  if (!peutDeposer(requete.headers.get("x-depot"))) return non(401, "Refusé.")
  return repondre(async () => {
    await effacer()
    return true
  })
}
