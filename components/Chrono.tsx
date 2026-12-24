"use client";

import { useEffect, useState, type RefObject } from "react";
import type { Timer } from "@/lib/game/types";

const FILET = "M4 10h70M126 10h70M100 3l7 7-7 7-7-7zM82 10c0-7 8-7 8 0s-8 7-8 0zM118 10c0-7-8-7-8 0s8 7 8 0zM4 10l8-5M4 10l8 5M196 10l-8-5M196 10l-8 5";

/** Le temps restant, recalculé ici à partir de l'heure de fin : rien à envoyer chaque seconde. */
export function useReste(timer: Timer | null, decalage: RefObject<number>): number | null {
  const [, battre] = useState(0);
  useEffect(() => {
    if (!timer || timer.finA === null) return;
    const id = setInterval(() => battre((n) => n + 1), 200);
    return () => clearInterval(id);
  }, [timer]);
  if (!timer) return null;
  const ms = timer.finA === null ? timer.resteMs : timer.finA - (Date.now() + decalage.current);
  return Math.max(0, Math.ceil(ms / 1000));
}

export function Chrono({ timer, decalage }: { timer: Timer | null; decalage: RefObject<number> }) {
  const reste = useReste(timer, decalage);
  if (!timer || reste === null) return null;
  if (reste === 0) return <div className="chrono fini" role="timer">C'est fini</div>;

  const pause = timer.finA === null;
  const chiffres = `${String(Math.floor(reste / 60)).padStart(2, "0")}${String(reste % 60).padStart(2, "0")}`;
  // Dix dernières secondes : l'écran s'inverse à chaque seconde. Jamais de rouge, c'est la couleur des loups.
  const inverse = !pause && reste <= 10 && reste % 2 === 0;
  const filet = (
    <svg className="filet" viewBox="0 0 200 20" aria-hidden="true">
      <path d={FILET} />
    </svg>
  );
  return (
    <div className={`chrono ${pause ? "pause" : ""} ${inverse ? "inverse" : ""}`} role="timer" aria-label={`${Math.floor(reste / 60)} minutes ${reste % 60} secondes`}>
      {filet}
      <div className="chiffres" aria-hidden="true">
        {[...chiffres].map((c, i) => (
          <span key={i}>{c}</span>
        ))}
      </div>
      {filet}
      {pause && <small>En pause</small>}
      {!pause && reste <= 10 && <small>Dernières secondes</small>}
    </div>
  );
}
