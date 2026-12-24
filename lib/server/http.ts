import { NextResponse } from "next/server";
import { ErreurRegle } from "../game/regles";
import { Interdit, Introuvable } from "./parties";

const SANS_CACHE = { "Cache-Control": "no-store" };

export const jetonDe = (requete: Request) => requete.headers.get("x-jeton");

export async function corpsDe(requete: Request): Promise<Record<string, unknown>> {
  const corps = await requete.json().catch(() => null);
  if (!corps || typeof corps !== "object") throw new ErreurRegle("Requête illisible.");
  return corps as Record<string, unknown>;
}

export async function repondre(travail: () => Promise<unknown>): Promise<NextResponse> {
  try {
    return NextResponse.json(await travail(), { headers: SANS_CACHE });
  } catch (erreur) {
    const statut =
      erreur instanceof Introuvable ? 404 : erreur instanceof Interdit ? 403 : erreur instanceof ErreurRegle ? 409 : 500;
    if (statut === 500) console.error(erreur);
    const message = erreur instanceof Error ? erreur.message : "Erreur inconnue.";
    return NextResponse.json({ erreur: message }, { status: statut, headers: SANS_CACHE });
  }
}
