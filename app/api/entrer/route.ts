import { entrer } from "@/lib/server/acces"

export async function POST(requete: Request) {
  const corps = (await requete.json().catch(() => null)) as { code?: unknown } | null
  const ok = typeof corps?.code === "string" && (await entrer(corps.code))
  return ok ? Response.json({}) : Response.json({ message: "Ce n'est pas le bon code." }, { status: 401 })
}
