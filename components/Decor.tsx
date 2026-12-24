"use client";

import { useState } from "react";
import assemblee from "@/design/scenes/assemblee.svg";
import chrono from "@/design/scenes/chrono.svg";
import conseil from "@/design/scenes/conseil.svg";
import libre from "@/design/scenes/libre.svg";
import nuit from "@/design/scenes/nuit.svg";
import ouverture from "@/design/scenes/ouverture.svg";
import quete from "@/design/scenes/quete.svg";
import victime from "@/design/scenes/victime.svg";
import queteAmours from "@/design/scenes/quete-amours.svg";
import queteTailles from "@/design/scenes/quete-tailles.svg";
import queteMime from "@/design/scenes/quete-mime.svg";
import queteQuizVideo from "@/design/scenes/quete-quiz-video.svg";
import queteEnigme from "@/design/scenes/quete-enigme.svg";
import queteTableaux from "@/design/scenes/quete-tableaux.svg";
import queteMotMystere from "@/design/scenes/quete-mot-mystere.svg";
import quetePaniers from "@/design/scenes/quete-paniers.svg";
import regleAmours from "@/design/scenes/regle-amours.svg";
import regleTailles from "@/design/scenes/regle-tailles.svg";
import regleMime from "@/design/scenes/regle-mime.svg";
import regleQuizVideo from "@/design/scenes/regle-quiz-video.svg";
import regleEnigme from "@/design/scenes/regle-enigme.svg";
import regleTableaux from "@/design/scenes/regle-tableaux.svg";
import regleMotMystere from "@/design/scenes/regle-mot-mystere.svg";
import reglePaniers from "@/design/scenes/regle-paniers.svg";
import type { Scene } from "@/lib/soiree/deroule";

const IMAGES: Record<Scene, { src: string }> = {
  assemblee, chrono, conseil, libre, nuit, ouverture, quete, victime,
  "quete-amours": queteAmours,
  "quete-tailles": queteTailles,
  "quete-mime": queteMime,
  "quete-quiz-video": queteQuizVideo,
  "quete-enigme": queteEnigme,
  "quete-tableaux": queteTableaux,
  "quete-mot-mystere": queteMotMystere,
  "quete-paniers": quetePaniers,
  "regle-amours": regleAmours,
  "regle-tailles": regleTailles,
  "regle-mime": regleMime,
  "regle-quiz-video": regleQuizVideo,
  "regle-enigme": regleEnigme,
  "regle-tableaux": regleTableaux,
  "regle-mot-mystere": regleMotMystere,
  "regle-paniers": reglePaniers,
};

/** Une scène de design/scenes/. Le numéro après « ? » change à chaque affichage : l'animation repart de zéro. */
export function Decor({ scene }: { scene: Scene }) {
  const [passage] = useState(() => Date.now());
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="decor" src={`${IMAGES[scene].src}?${passage}`} alt="" />;
}
