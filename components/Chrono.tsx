"use client";

import { useEffect, useState } from "react";

/** Chrono d'une quête : on garde l'heure de fin, il survit à un rechargement de page. */
export interface Timer {
  /** Heure de fin (ms) quand il tourne, `null` en pause. */
  finA: number | null;
  /** Temps restant (ms) quand il est en pause. */
  resteMs: number;
}

export const lancer = (secondes: number): Timer => ({ finA: Date.now() + secondes * 1000, resteMs: secondes * 1000 });
const restant = (t: Timer) => (t.finA === null ? t.resteMs : Math.max(0, t.finA - Date.now()));
export const basculer = (t: Timer): Timer =>
  t.finA === null ? { finA: Date.now() + t.resteMs, resteMs: t.resteMs } : { finA: null, resteMs: restant(t) };
export const ajouter = (t: Timer, ms = 30_000): Timer =>
  t.finA === null ? { finA: null, resteMs: t.resteMs + ms } : { finA: Date.now() + restant(t) + ms, resteMs: restant(t) + ms };

export function useReste(timer: Timer | null): number | null {
  const [, battre] = useState(0);
  useEffect(() => {
    if (!timer || timer.finA === null) return;
    const id = setInterval(() => battre((n) => n + 1), 200);
    return () => clearInterval(id);
  }, [timer]);
  return timer ? Math.ceil(restant(timer) / 1000) : null;
}

const FILET = "M4 10h70M126 10h70M100 3l7 7-7 7-7-7zM82 10c0-7 8-7 8 0s-8 7-8 0zM118 10c0-7-8-7-8 0s8 7 8 0zM4 10l8-5M4 10l8 5M196 10l-8-5M196 10l-8 5";

export function Chrono({ timer }: { timer: Timer | null }) {
  const reste = useReste(timer);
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
