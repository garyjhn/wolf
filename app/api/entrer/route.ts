import { entrer } from "@/lib/server/acces"
import { compter, oublier } from "@/lib/server/stockage"

/** Un code court se devine : les essais sont comptés par connexion, avec un plafond pour tout le monde. */
const PAR_CONNEXION = 10
const EN_TOUT = 100
const FENETRE = 600

export async function POST(requete: Request) {
  // Vercel écrit lui-même cet en-tête : un visiteur ne peut pas le choisir.
  const cle = `loup-garou:essais:${requete.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "inconnue"}`
  if ((await compter(cle, FENETRE)) > PAR_CONNEXION || (await compter("loup-garou:essais", FENETRE)) > EN_TOUT)
    return Response.json({ message: "Trop d'essais. Attends 10 minutes." }, { status: 429 })
  const corps = (await requete.json().catch(() => null)) as { code?: unknown } | null
  if (typeof corps?.code !== "string" || !(await entrer(corps.code)))
    return Response.json({ message: "Ce n'est pas le bon code." }, { status: 401 })
  await oublier(cle)
  return Response.json({})
}
