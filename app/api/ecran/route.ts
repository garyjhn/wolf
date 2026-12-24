import { vueEcran } from "@/lib/game/vues"
import { repondre } from "@/lib/server/reponse"
import { lire } from "@/lib/server/stockage"

export const dynamic = "force-dynamic"

export const GET = () => repondre(async () => vueEcran(await lire()))
