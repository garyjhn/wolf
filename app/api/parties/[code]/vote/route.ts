import { joueurParJeton, voter } from "@/lib/game/regles";
import { corpsDe, jetonDe, repondre } from "@/lib/server/http";
import { Interdit, modifier, voir } from "@/lib/server/parties";

export async function POST(requete: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const jeton = jetonDe(requete);
  return repondre(async () => {
    const { cibleId } = await corpsDe(requete);
    await modifier(code, (p) => {
      const votant = joueurParJeton(p, jeton);
      if (!votant) throw new Interdit("Ta place n'est plus reconnue.");
      voter(p, votant, cibleId);
    });
    return voir(code, jeton);
  });
}
