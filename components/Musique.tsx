"use client";

import { useCallback, useEffect, useState } from "react";
import { MORCEAUX, type Moment } from "@/lib/soiree/musique";
import { lirePistes } from "./pistes";

const FONDU = 1200;
const PAS = 60;

/** Deux lecteurs qui se relaient, pour passer d'un morceau à l'autre en fondu. */
let platines: [HTMLAudioElement, HTMLAudioElement] | null = null;
let devant: 0 | 1 = 0;

function lecteurs() {
  if (!platines) {
    platines = [new Audio(), new Audio()];
    for (const a of platines) a.loop = true;
  }
  return platines;
}

const ambiance = (moment: Moment) => `/musique/${MORCEAUX[moment].ambiance}.mp3`;

/** À appeler dans le clic « Lancer la soirée » : sans geste, le navigateur bloque le son. */
export function debloquer() {
  for (const a of lecteurs()) {
    if (!a.src) a.src = ambiance("generique");
    a.volume = 0;
    void a.play().catch(() => {});
  }
}

/** `morceau` vaut "" pour le silence. Un MP3 déposé sur cet ordinateur remplace l'ambiance du moment. */
export function Musique({ morceau, actif, doux }: { morceau: string; actif: boolean; doux: boolean }) {
  const [perso, setPerso] = useState<Partial<Record<Moment, string>> | null>(null);

  const charger = useCallback(async () => {
    const pistes = await lirePistes().catch(() => []);
    setPerso(Object.fromEntries(pistes.map((p) => [p.moment, URL.createObjectURL(p.fichier)])));
  }, []);

  useEffect(() => {
    void charger();
    window.addEventListener("pistes", charger);
    return () => window.removeEventListener("pistes", charger);
  }, [charger]);

  useEffect(
    () => () => {
      for (const url of Object.values(perso ?? {})) URL.revokeObjectURL(url);
    },
    [perso],
  );

  const moment = morceau in MORCEAUX ? (morceau as Moment) : null;
  const source = perso && moment ? (perso[moment] ?? ambiance(moment)) : null;
  const muet = !actif || !moment;

  useEffect(() => {
    const deux = lecteurs();
    if (source) {
      const adresse = new URL(source, location.href).href;
      if (deux[devant].src !== adresse) {
        // L'ancien morceau reste derrière le temps de s'effacer.
        devant = devant === 0 ? 1 : 0;
        deux[devant].src = adresse;
        deux[devant].volume = 0;
      }
    }
    const joue = deux[devant];
    const sort = deux[devant === 0 ? 1 : 0];
    if (!muet) void joue.play().catch(() => {});
    const cible = muet ? 0 : doux ? 0.4 : 1;
    const borne = (v: number) => Math.min(1, Math.max(0, v));
    const minuterie = setInterval(() => {
      // Une coupure (carton noir, silence demandé) est plus rapide qu'un changement de morceau.
      const pas = PAS / (muet ? 300 : FONDU);
      joue.volume = borne(joue.volume + Math.sign(cible - joue.volume) * Math.min(pas, Math.abs(cible - joue.volume)));
      sort.volume = borne(sort.volume - pas);
      if (sort.volume === 0) sort.pause();
      if (joue.volume === cible && sort.volume === 0) {
        if (muet) joue.pause();
        clearInterval(minuterie);
      }
    }, PAS);
    return () => clearInterval(minuterie);
  }, [source, muet, doux]);

  useEffect(
    () => () => {
      for (const a of lecteurs()) a.pause();
    },
    [],
  );

  return null;
}
