/** Un morceau par moment : la bande originale officielle, lue par YouTube (aucun fichier audio dans le repo). */
import type { Phase, Plan } from "./deroule";

export const MORCEAUX = {
  generique: "QGU4jW4GYTU",
  ambiance: "81LqDUor82Y",
  endormi: "LBk5QPr1ins",
  loups: "CVu0L-WEnNQ",
  reveil: "RHz3A3xRxFs",
  quete: "BqLI-WY-GnQ",
  debat: "IPfxRL-H9TI",
  vote: "zW76jChi4Oo",
  mort: "GCOA2WiSDTg",
  victoire: "jC15f0vl7Xw",
};

const PAR_PHASE: Record<Phase, string> = {
  accueil: MORCEAUX.generique,
  regles: MORCEAUX.generique,
  cartes: MORCEAUX.ambiance,
  presentation: MORCEAUX.ambiance,
  quete: MORCEAUX.quete,
  nuit: MORCEAUX.endormi,
  reveil: MORCEAUX.reveil,
  assemblee: MORCEAUX.debat,
  vote: MORCEAUX.vote,
};

/** `""` : silence (le carton noir). */
export function morceau(phase: Phase, plan: Plan, annonce: boolean, fin: boolean): string {
  if (fin) return MORCEAUX.victoire;
  if (annonce) return MORCEAUX.mort;
  if (plan.type === "carton") return "";
  if (plan.type === "scene" && plan.scene === "conseil") return MORCEAUX.loups;
  return PAR_PHASE[phase];
}
