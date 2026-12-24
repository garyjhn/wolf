import { randomBytes, randomInt, randomUUID } from "node:crypto";
import { creerPartie } from "../game/regles";
import type { Partie } from "../game/types";
import { vuePour, type Vue } from "../game/vues";
import { depot } from "./depot";

export class Introuvable extends Error {}
export class Interdit extends Error {}

export const nouveauJeton = () => randomBytes(18).toString("base64url");
export const nouvelId = () => randomUUID().slice(0, 8);

/** Lettres sans ambiguïté à l'oral ni à l'écran. */
const LETTRES = "ABCDEFGHJKLMNPRSTUVWXYZ";

export async function creer(): Promise<{ code: string; jeton: string }> {
  for (let essai = 0; essai < 20; essai++) {
    const code = Array.from({ length: 4 }, () => LETTRES[randomInt(LETTRES.length)]).join("");
    const jeton = nouveauJeton();
    if (await depot().creer(creerPartie(code, jeton))) return { code, jeton };
  }
  throw new Error("Impossible de créer un code libre.");
}

async function lire(code: string) {
  const ligne = await depot().lire(code.toUpperCase());
  if (!ligne) throw new Introuvable("Partie introuvable.");
  return ligne;
}

/** `maintenant` : l'heure du serveur, pour que le chrono soit le même sur tous les écrans. */
export type Reponse = Vue & { version: number; maintenant: number };

export async function voir(code: string, jeton: string | null): Promise<Reponse> {
  const { partie, version } = await lire(code);
  return { ...vuePour(partie, jeton), version, maintenant: Date.now() };
}

/** Lit, modifie, écrit. Recommence si quelqu'un d'autre a écrit entre-temps. */
export async function modifier<T>(code: string, changement: (p: Partie) => T): Promise<T> {
  for (let essai = 0; essai < 40; essai++) {
    const { partie, version } = await lire(code);
    const resultat = changement(partie);
    if (await depot().ecrire(partie, version)) return resultat;
    await new Promise((ok) => setTimeout(ok, randomInt(5, 20 + Math.min(essai, 10) * 15)));
  }
  throw new Error("Trop de monde en même temps, réessaie.");
}
