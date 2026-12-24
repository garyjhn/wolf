import type { Visuel } from "@/lib/game/types";

/** Emblèmes des cartes. Couleurs par `--a`, `--b`, `--e`. */
const DESSINS: Record<Visuel | "fantome", React.ReactNode> = {
  loup: (
    <>
      {[undefined, "matrix(-1 0 0 1 100 0)"].map((miroir, i) => (
        <g key={i} transform={miroir}>
          <path fill="var(--a)" d="M50 27 40 30 23 3 18 35 8 53l8-1-4 13 10-3 3 13 10 2 6 14 9 6z" />
          <path fill="var(--b)" d="M37 31 25 12l-3 22zM50 34l-7 5-3 13-15-9 5 8-8 0 9 8 9 4-2 11 5 12 7 5z" />
          <path fill="var(--a)" d="M50 50l-5 12-3 13 8 3z" />
          <path fill="var(--e)" d="M25 46l16 9-3 5-9-4zM50 79l-8-3 3 7 5 3z" />
        </g>
      ))}
    </>
  ),
  villageois: (
    <>
      <path fill="var(--a)" d="M10 100c0-18 8-27 20-31-8-10-8-26-4-37C30 20 39 12 50 12s20 8 24 20c4 11 4 27-4 37 12 4 20 13 20 31z" />
      <path fill="var(--b)" d="M35 42c8 0 14-3 17-9 3 6 8 9 13 9 0 14-6 23-15 23s-15-9-15-23zM38 73c7 6 17 6 24 0l-12 27z" />
    </>
  ),
  oeil: (
    <>
      <path fill="none" stroke="var(--a)" strokeWidth="4" strokeLinecap="round" d="M50 8v13M27 14l6 12M73 14l-6 12M10 30l10 9M90 30l-10 9M50 92v-7M30 88l3-6M70 88l-3-6" />
      <path fill="var(--a)" d="M4 54c14-19 29-27 46-27s32 8 46 27C82 73 67 80 50 80S18 73 4 54z" />
      <path fill="var(--b)" d="M15 54c11-12 22-18 35-18s24 6 35 18c-11 12-22 17-35 17S26 66 15 54z" />
      <circle cx="50" cy="53" r="16" fill="var(--e)" />
      <path fill="var(--a)" d="M55 40a14 14 0 1 0 6 22 13 13 0 0 1-6-22z" />
    </>
  ),
  fiole: (
    <>
      <path fill="var(--a)" d="M38 6h24v9h-4v21c15 5 24 16 24 31 0 18-14 28-32 28S18 85 18 67c0-15 9-26 24-31V15h-4z" />
      <path fill="var(--b)" d="M47 15h6v26c14 3 22 13 22 25H25c0-12 8-22 22-25z" />
      <path fill="var(--e)" d="M25 66h50c0 14-11 22-25 22S25 80 25 66z" />
      <path fill="none" stroke="var(--a)" strokeWidth="3" strokeLinecap="round" d="M50 84V54" />
      <path fill="var(--a)" d="M50 68c-9 0-13-5-13-12 8 0 13 4 13 12zM50 62c0-8 5-12 13-12 0 8-4 12-13 12zM50 79c0-6 4-10 11-10 0 7-4 10-11 10z" />
    </>
  ),
  arc: (
    <>
      <path fill="none" stroke="var(--a)" strokeWidth="7" strokeLinecap="round" d="M22 14c44-6 70 20 64 64" />
      <path stroke="var(--a)" strokeWidth="2.5" d="M22 14l64 64" />
      <path stroke="var(--e)" strokeWidth="6" d="M14 86l62-62" />
      <path fill="var(--e)" d="M92 8l-8 28-20-20z" />
      <path fill="var(--a)" d="M8 92l2-19 11-9 1 14 14 1-9 11z" />
    </>
  ),
  mystere: (
    <>
      <circle cx="50" cy="50" r="40" fill="none" stroke="var(--a)" strokeWidth="4" strokeDasharray="10 8" />
      <path fill="none" stroke="var(--a)" strokeWidth="9" strokeLinecap="round" d="M37 40c0-17 27-18 27-1 0 11-14 11-14 23" />
      <circle cx="50" cy="76" r="6" fill="var(--e)" />
    </>
  ),
  fantome: (
    <>
      <path fill="var(--a)" d="M50 8C30 8 20 24 20 44v48l10-8 10 8 10-8 10 8 10-8 10 8V44C80 24 70 8 50 8z" />
      <ellipse cx="39" cy="42" rx="6" ry="9" fill="var(--b)" />
      <ellipse cx="61" cy="42" rx="6" ry="9" fill="var(--b)" />
    </>
  ),
};

/** Le cercle de treize cabanes autour du feu (DESIGN.md) : dos des cartes et accueil. */
export function Cercle() {
  return (
    <svg viewBox="-100 -100 200 200" className="embleme" fill="currentColor" aria-hidden="true">
      {Array.from({ length: 13 }, (_, i) => (
        <path key={i} fillRule="evenodd" transform={`rotate(${((i * 360) / 13).toFixed(2)})`} d="M-11-50C-11-66-6-80 0-91 6-80 11-66 11-50zM-4-50h8v-15h-8z" />
      ))}
      <path fillRule="evenodd" d="M0-43A43 43 0 1 1-.1-43zM0-38A38 38 0 1 0 .1-38z" />
      <path d="M0-27C13-13 19-5 17 9 15 20 8 25 0 25S-16 20-17 9c-1-8 5-12 7-19 4 3 5 6 6 10 3-8 6-17 4-27z" />
    </svg>
  );
}

export function Embleme({ nom }: { nom: keyof typeof DESSINS }) {
  return (
    <svg viewBox="0 0 100 100" className="embleme" aria-hidden="true">
      {DESSINS[nom]}
    </svg>
  );
}
