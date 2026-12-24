import type { Action } from "@/lib/game/partie"
import { vueTelephone } from "@/lib/game/vues"
import { repondre } from "@/lib/server/reponse"
import { lire, modifier } from "@/lib/server/stockage"

export const dynamic = "force-dynamic"

/** Le jeton, tiré par le téléphone, voyage dans un en-tête et jamais dans l'adresse. */
const jetonDe = (requete: Request) => (requete.headers.get("x-jeton") ?? "").slice(0, 64)

export const GET = (requete: Request) => repondre(async () => vueTelephone(await lire(), jetonDe(requete)))

/** Un téléphone ne peut que prendre un prénom, se dire prêt ou le lâcher. */
export async function POST(requete: Request) {
  const corps = (await requete.json().catch(() => null)) as { action?: unknown; joueur?: unknown } | null
  const jeton = jetonDe(requete)
  const action: Action | null =
    corps?.action === "prendre" && typeof corps.joueur === "string"
      ? { type: "siege-prendre", joueur: corps.joueur, jeton }
      : corps?.action === "pret"
        ? { type: "siege-pret", jeton, pret: true }
        : corps?.action === "lacher"
          ? { type: "siege-lacher", jeton }
          : null
  if (!action) return Response.json({ message: "Action illisible." }, { status: 400 })
  return repondre(async () => vueTelephone(await modifier(action), jeton))
}
