import "server-only"
import { ActionImpossible } from "@/lib/game/partie"
import { StockageAbsent } from "./stockage"

/** `maintenant` permet à chaque écran de caler le timer sur l'heure du serveur. */
export async function repondre(donnees: () => Promise<unknown>): Promise<Response> {
  const headers = { "Cache-Control": "no-store" }
  try {
    return Response.json({ donnees: await donnees(), maintenant: Date.now() }, { headers })
  } catch (erreur) {
    if (erreur instanceof ActionImpossible) return Response.json({ message: erreur.message }, { status: 409, headers })
    if (erreur instanceof StockageAbsent) return Response.json({ message: erreur.message }, { status: 503, headers })
    console.error(erreur)
    return Response.json({ message: "Le serveur ne répond pas. Réessaie." }, { status: 500, headers })
  }
}

export const refuser = () => Response.json({ message: "Entre d'abord le code." }, { status: 401 })
