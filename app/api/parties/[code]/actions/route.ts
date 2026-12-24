import { agir, type ActionAdmin } from "@/lib/game/regles";
import { corpsDe, jetonDe, repondre } from "@/lib/server/http";
import { Interdit, modifier, voir } from "@/lib/server/parties";

/** Tout ce que fait le présentateur passe ici. */
export async function POST(requete: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const jeton = jetonDe(requete);
  return repondre(async () => {
    const action = (await corpsDe(requete)) as unknown as ActionAdmin;
    await modifier(code, (p) => {
      if (jeton !== p.jetonAdmin) throw new Interdit("Réservé au présentateur.");
      agir(p, action);
    });
    return voir(code, jeton);
  });
}
