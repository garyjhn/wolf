/**
 * Un morceau par moment. Par défaut, une ambiance de public/musique/ (fabriquée par scripts/ambiances.py,
 * libre de droits). Le projecteur peut la remplacer par un MP3 à lui, gardé dans son navigateur.
 */
import type { Phase, Plan } from "./deroule";

export type Ambiance = "feu" | "foret" | "tambours" | "tension" | "aube";

export const MORCEAUX = {
  generique: { nom: "Arrivée et règles", ambiance: "feu" },
  ambiance: { nom: "Cartes et présentations", ambiance: "feu" },
  quete: { nom: "Quête", ambiance: "tambours" },
  debat: { nom: "Assemblée", ambiance: "tension" },
  vote: { nom: "Vote", ambiance: "tension" },
  endormi: { nom: "La nuit tombe", ambiance: "foret" },
  loups: { nom: "Les loups", ambiance: "foret" },
  reveil: { nom: "Réveil", ambiance: "aube" },
  mort: { nom: "Annonce d'une victime", ambiance: "tension" },
  victoire: { nom: "Victoire", ambiance: "aube" },
} satisfies Record<string, { nom: string; ambiance: Ambiance }>;

export type Moment = keyof typeof MORCEAUX;

const PAR_PHASE: Record<Phase, Moment> = {
  accueil: "generique",
  regles: "generique",
  cartes: "ambiance",
  presentation: "ambiance",
  quete: "quete",
  election: "vote",
  nuit: "endormi",
  reveil: "reveil",
  morts: "quete",
  assemblee: "debat",
  vote: "vote",
};

/** `""` : silence (le carton noir). */
export function morceau(phase: Phase, plan: Plan, annonce: boolean, fin: boolean): Moment | "" {
  if (fin) return "victoire";
  if (annonce) return "mort";
  if (plan.type === "carton") return "";
  if (plan.type === "scene" && plan.scene === "conseil" && phase !== "regles") return "loups";
  return PAR_PHASE[phase];
}
