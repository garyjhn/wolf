/**
 * Le village de la présentation (DESIGN.md) : une cabane par joueur en arc autour du feu.
 * Fenêtre allumée : vivant. Cabane bleue et éteinte : fantôme. La lumière suit `data-phase`.
 */
const SAPIN = "M30 0l9 38-5-1 11 29-6-1 13 32-19-2v25h-6V95L8 97l13-32-6 1 11-29-5 1z";

/** Forêt tirée d'une suite fixe : la même à chaque rendu. */
function foret(nombre: number, base: number, hauteur: number, graine: number) {
  let r = graine;
  const alea = () => (r = (r * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: nombre }, (_, i) => {
    const t = hauteur * (0.6 + alea() * 0.7);
    const l = t * 0.46;
    return { x: Math.round((i * 1280) / nombre + alea() * 20 - l / 2), y: Math.round(base - t), l: Math.round(l), t: Math.round(t) };
  });
}
const LOIN = foret(46, 400, 190, 7);
const PRES = foret(30, 440, 250, 91);

export interface Habitant {
  id: string;
  nom: string;
  vivant: boolean;
}

/** Toucher une cabane l'éteint (ou la rallume). */
export function Village({ joueurs, toucher }: { joueurs: Habitant[]; toucher: (id: string) => void }) {
  const milieu = (joueurs.length - 1) / 2;
  const places = joueurs
    .map((j, i) => {
      const u = milieu ? (i - milieu) / milieu : 0;
      return { ...j, x: 640 + 560 * u * (0.9 + 0.1 * Math.abs(u)), y: 450 + 150 * u * u, k: 0.64 + 0.36 * u * u };
    })
    // Les plus proches de la salle passent devant.
    .sort((a, b) => a.y - b.y);

  return (
    <svg className="village" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Le village">
      <defs>
        <linearGradient id="ciel" x2="0" y2="1">
          <stop stopColor="var(--ciel-haut)" />
          <stop offset="1" stopColor="var(--ciel-bas)" />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#f0a052" stopOpacity=".75" />
          <stop offset=".45" stopColor="#d2602a" stopOpacity=".25" />
          <stop offset="1" stopColor="#d2602a" stopOpacity="0" />
        </radialGradient>
        <symbol id="sapin" viewBox="0 0 60 120" preserveAspectRatio="none">
          <path d={SAPIN} />
        </symbol>
      </defs>
      <rect width="1280" height="720" fill="url(#ciel)" />
      {[
        { arbres: LOIN, couleur: "var(--arbres-loin)", base: 400 },
        { arbres: PRES, couleur: "var(--arbres-pres)", base: 440 },
      ].map(({ arbres, couleur, base }) => (
        <g key={couleur} style={{ fill: couleur }}>
          {arbres.map((a) => (
            <use key={a.x} href="#sapin" x={a.x} y={a.y} width={a.l} height={a.t} />
          ))}
          <path d={`M0 ${base - 52}h1280v340H0z`} />
        </g>
      ))}
      <path style={{ fill: "var(--sol)" }} d="M0 470C300 400 980 400 1280 470V720H0z" />
      <ellipse cx="640" cy="600" rx="620" ry="210" fill="url(#halo)" style={{ opacity: "var(--lueur)" }} />

      {places.map((h) => {
        const l = 100 * h.k;
        const t = 130 * h.k;
        return (
          <g key={h.id} className={h.vivant ? "cabane" : "cabane mort"} role="button" aria-label={`${h.nom || "Cabane"} : ${h.vivant ? "éteindre" : "rallumer"}`} onClick={() => toucher(h.id)}>
            <g transform={`translate(${h.x - l / 2} ${h.y - t}) scale(${h.k})`}>
              <path fill="#1a0f0b" d="M0 130C0 72 24 28 50 0c26 28 50 72 50 130z" />
              <path style={{ fill: h.vivant ? "var(--facade)" : "#1a2a3b" }} d="M9 130C10 78 29 38 50 14c21 24 40 64 41 116z" />
              <path stroke="#1a0f0b" strokeOpacity=".45" strokeWidth="1.6" d="M22 130V66M33 130V44M67 130V44M78 130V66" />
              <path fill="#1a0f0b" d="M35 130V66h30v64z" />
              <g style={{ fill: h.vivant ? "var(--fenetre)" : "#0a121d" }}>
                <path d="M40 72h9v13h-9zM51 72h9v13h-9zM40 87h9v13h-9zM51 87h9v13h-9z" />
                <circle cx="50" cy="46" r="4.5" />
              </g>
            </g>
            <text className="prenom" x={h.x} y={h.y + 26}>
              {h.nom}
            </text>
          </g>
        );
      })}

      <ellipse cx="640" cy="620" rx="150" ry="36" fill="#0b0d12" />
      <ellipse cx="640" cy="614" rx="150" ry="36" fill="none" stroke="#8b93a0" strokeOpacity=".55" strokeWidth="9" />
      <g style={{ opacity: "var(--flamme)" }}>
        <path className="flamme" fill="#d2602a" d="M585 622c-8-40 22-52 26-92 24 16 30 34 34 52 10-10 12-22 10-34 26 24 42 50 34 74z" />
        <path className="flamme" fill="#f0a052" d="M602 622c-6-28 16-36 20-64 16 14 20 26 22 38 8-6 10-14 8-22 18 16 26 34 20 48z" />
        <path className="flamme" fill="#ffe3a3" d="M620 622c-4-16 10-22 13-38 12 12 22 24 16 38z" />
      </g>
    </svg>
  );
}
