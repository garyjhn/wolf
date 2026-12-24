import { rejoindre } from "@/lib/game/regles";
import { corpsDe, repondre } from "@/lib/server/http";
import { modifier, nouveauJeton, nouvelId } from "@/lib/server/parties";

export async function POST(requete: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return repondre(async () => {
    const { nom } = await corpsDe(requete);
    const id = nouvelId();
    const jeton = nouveauJeton();
    await modifier(code, (p) => rejoindre(p, nom, id, jeton));
    return { jeton };
  });
}
