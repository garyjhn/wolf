import { jetonDe, repondre } from "@/lib/server/http";
import { voir } from "@/lib/server/parties";

/** La vue dépend du jeton : présentateur, joueur, ou écran public. */
export async function GET(requete: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return repondre(() => voir(code, jetonDe(requete)));
}
