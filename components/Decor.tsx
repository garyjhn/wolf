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
import queteMorts from "@/design/scenes/quete-morts.svg";
import election from "@/design/scenes/election.svg";
import regleMotMystere from "@/design/scenes/regle-mot-mystere.svg";
import type { Scene } from "@/lib/soiree/deroule";

const IMAGES: Record<Scene, { src: string }> = {
  assemblee, chrono, conseil, election, libre, nuit, ouverture, quete, victime,
  "quete-amours": queteAmours,
  "quete-tailles": queteTailles,
  "quete-mime": queteMime,
  "quete-quiz-video": queteQuizVideo,
  "quete-enigme": queteEnigme,
  "quete-tableaux": queteTableaux,
  "quete-mot-mystere": queteMotMystere,
  "quete-paniers": quetePaniers,
  "quete-morts": queteMorts,
  "regle-mot-mystere": regleMotMystere,
};

/** Une scène de design/scenes/. Le numéro après « ? » change à chaque affichage : l'animation repart de zéro. */
export function Decor({ scene }: { scene: Scene }) {
  const [passage] = useState(() => Date.now());
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="decor" src={`${IMAGES[scene].src}?${passage}`} alt="" />;
}
