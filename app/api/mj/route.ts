import type { Action } from "@/lib/game/partie"
import { estMaitreDuJeu } from "@/lib/server/acces"
import { refuser, repondre } from "@/lib/server/reponse"
import { lire, modifier } from "@/lib/server/stockage"

export const dynamic = "force-dynamic"

export async function GET() {
  return (await estMaitreDuJeu()) ? repondre(lire) : refuser()
}

export async function POST(requete: Request) {
  if (!(await estMaitreDuJeu())) return refuser()
  const action = (await requete.json().catch(() => null)) as Action | null
  if (!action || typeof action !== "object") return Response.json({ message: "Action illisible." }, { status: 400 })
  return repondre(() => modifier(action))
}
