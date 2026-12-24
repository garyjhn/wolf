/** Un morceau par phase : la bande originale officielle, lue par YouTube (aucun fichier audio dans le repo). */
import type { VueBase } from "../game/vues";

const MORCEAUX = {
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

export function morceau(vue: VueBase): string {
  switch (vue.phase) {
    case "salle":
    case "cartes":
      return MORCEAUX.generique;
    case "presentation":
    case "libre":
      return MORCEAUX.ambiance;
    case "nuit":
      return vue.regles ? MORCEAUX.endormi : MORCEAUX.loups;
    case "reveil":
      return vue.annonce?.joueurId ? MORCEAUX.mort : MORCEAUX.reveil;
    case "quete":
      return MORCEAUX.quete;
    case "assemblee":
      return MORCEAUX.debat;
    case "vote":
      return MORCEAUX.vote;
    case "resultat":
      return vue.annonce?.joueurId ? MORCEAUX.mort : MORCEAUX.debat;
    case "fin":
      return MORCEAUX.victoire;
  }
}
