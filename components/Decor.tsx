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
import type { Scene } from "@/lib/soiree/deroule";

const IMAGES: Record<Scene, { src: string }> = { assemblee, chrono, conseil, libre, nuit, ouverture, quete, victime };

/** Une scène de design/scenes/. Le numéro après « ? » change à chaque affichage : l'animation repart de zéro. */
export function Decor({ scene }: { scene: Scene }) {
  const [passage] = useState(() => Date.now());
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="decor" src={`${IMAGES[scene].src}?${passage}`} alt="" />;
}
