/** Un morceau par moment : la bande originale officielle, lue par YouTube (aucun fichier audio dans le repo). */
import type { Phase } from "./deroule";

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

export function morceau(phase: Phase, parchemin: boolean, annonce: boolean, fin: boolean): string {
  if (fin) return MORCEAUX.victoire;
  if (annonce) return MORCEAUX.mort;
  const parPhase: Record<Phase, string> = {
    accueil: MORCEAUX.generique,
    regles: MORCEAUX.generique,
    cartes: MORCEAUX.ambiance,
    presentation: MORCEAUX.ambiance,
    quete: MORCEAUX.quete,
    nuit: parchemin ? MORCEAUX.endormi : MORCEAUX.loups,
    reveil: MORCEAUX.reveil,
    assemblee: MORCEAUX.debat,
    vote: MORCEAUX.vote,
  };
  return parPhase[phase];
}
