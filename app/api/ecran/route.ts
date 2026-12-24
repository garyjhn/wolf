import { vueEcran } from "@/lib/game/vues"
import { repondre } from "@/lib/server/reponse"
import { lire, modifier } from "@/lib/server/stockage"

export const dynamic = "force-dynamic"

export const GET = () => repondre(async () => vueEcran(await lire()))

/** Le projecteur dit seulement s'il a la vidéo du quiz sous la main : rien d'autre ne change par ici. */
export async function POST(requete: Request) {
  const corps = (await requete.json().catch(() => null)) as { video?: unknown } | null
  const prete = corps?.video
  if (typeof prete !== "boolean") return Response.json({ message: "Message illisible." }, { status: 400 })
  return repondre(async () => {
    if (Boolean((await lire()).videoPrete) !== prete) await modifier({ type: "video-prete", prete })
    return true
  })
}
