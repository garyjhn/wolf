import type { CSSProperties } from "react"

export interface Habitant {
  id: string
  nom: string
  vivant: boolean
}

/** Tirage reproductible : la forêt est la même à chaque affichage, serveur compris. */
function suite(graine: number) {
  let r = graine
  return () => (r = (r * 16807) % 2147483647) / 2147483647
}

const sapins = (hasard: () => number, nombre: number, base: number, hauteur: number) =>
  Array.from({ length: nombre }, (_, i) => {
    const h = Math.round(hauteur * (0.6 + hasard() * 0.7))
    const l = Math.round(h * 0.46)
    return { x: Math.round((i * 1280) / nombre + hasard() * 20 - l / 2), y: base - h, l, h }
  })

const alea = suite(7)
const LOIN = sapins(alea, 46, 400, 190)
const PRES = sapins(alea, 30, 440, 250)
const ETINCELLES = Array.from({ length: 16 }, () => ({
  x: 600 + alea() * 80,
  derive: `${Math.round(alea() * 160 - 80)}px`,
  duree: `${(3 + alea() * 4).toFixed(2)}s`,
  retard: `${(-alea() * 7).toFixed(2)}s`,
  r: 1.4 + alea() * 1.8,
}))
const ETOILES = Array.from({ length: 60 }, () => ({ x: alea() * 1280, y: alea() * 230, r: 0.5 + alea() * 1.1, o: 0.25 + alea() * 0.5 }))
const YEUX = [
  { x: 118, y: 372, d: "5s" },
  { x: 342, y: 352, d: "8s" },
  { x: 905, y: 346, d: "6.5s" },
  { x: 1168, y: 368, d: "9.5s" },
]

const Sapins = ({ arbres, base, couleur }: { arbres: typeof LOIN; base: number; couleur: string }) => (
  <g style={{ fill: couleur }}>
    {arbres.map((a, i) => (
      <use key={i} href="#sapin" x={a.x} y={a.y} width={a.l} height={a.h} />
    ))}
    <path d={`M0 ${base - 52}h1280v260H0z`} />
  </g>
)

/** Avant que les joueurs soient saisis, treize cabanes sans nom. */
const ANONYMES: Habitant[] = Array.from({ length: 13 }, (_, i) => ({ id: `vide${i}`, nom: "", vivant: true }))

export function Village({ joueurs, designe }: { joueurs: Habitant[]; designe: string | null }) {
  const habitants = joueurs.length > 0 ? joueurs : ANONYMES
  const serre = Math.min(1, 13 / habitants.length)
  const cabanes = habitants.map((h, i) => {
    const u = habitants.length > 1 ? (i / (habitants.length - 1)) * 2 - 1 : 0
    const k = (0.62 + 0.36 * u * u) * serre
    return { ...h, i, k, x: 640 + 572 * u * (0.9 + 0.1 * Math.abs(u)), y: 446 + 150 * u * u }
  })

  return (
    <svg className="village" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="ciel" x2="0" y2="1">
          <stop style={{ stopColor: "var(--ciel-haut)" }} />
          <stop offset="1" style={{ stopColor: "var(--ciel-bas)" }} />
        </linearGradient>
        <radialGradient id="halo">
          <stop stopColor="#f0a052" stopOpacity=".75" />
          <stop offset=".45" stopColor="#d2602a" stopOpacity=".25" />
          <stop offset="1" stopColor="#d2602a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="astre">
          <stop stopColor="#ffe3a3" />
          <stop offset=".22" stopColor="#f7b36e" stopOpacity=".8" />
          <stop offset="1" stopColor="#f0a052" stopOpacity="0" />
        </radialGradient>
        <symbol id="sapin" viewBox="0 0 60 120" preserveAspectRatio="none">
          <path d="M30 0l9 38-5-1 11 29-6-1 13 32-19-2v25h-6V95L8 97l13-32-6 1 11-29-5 1z" />
        </symbol>
      </defs>
      <rect width="1280" height="720" fill="url(#ciel)" />
      <g className="etoiles">
        {ETOILES.map((e, i) => (
          <circle key={i} cx={e.x} cy={e.y} r={e.r} opacity={e.o} />
        ))}
      </g>
      <circle className="soleil" cx="640" cy="330" r="330" fill="url(#astre)" />
      <Sapins arbres={LOIN} base={400} couleur="var(--arbres-loin)" />
      <Sapins arbres={PRES} base={440} couleur="var(--arbres-pres)" />
      <g className="yeux">
        {YEUX.map((o) => (
          <g key={o.x} style={{ animationDelay: o.d }}>
            <path d={`M${o.x} ${o.y}l11 5-9 3z`} />
            <path d={`M${o.x + 30} ${o.y}l-11 5 9 3z`} />
          </g>
        ))}
      </g>
      <path style={{ fill: "var(--sol)" }} d="M0 470C300 400 980 400 1280 470V720H0z" />
      <ellipse className="lueur" cx="640" cy="600" rx="620" ry="210" fill="url(#halo)" />
      {cabanes
        .toSorted((a, b) => a.y - b.y)
        .map((c) => (
          <g
            key={c.id}
            className={`cabane${c.vivant ? "" : " mort"}${designe && designe !== c.id ? " eteinte" : ""}`}
            style={{ "--rang": `${c.i * 180}ms` } as CSSProperties}
          >
            <g transform={`translate(${c.x - 50 * c.k} ${c.y - 130 * c.k}) scale(${c.k})`}>
              <path fill="#1a0f0b" d="M0 130C0 72 24 28 50 0c26 28 50 72 50 130z" />
              <path className="facade" d="M9 130C10 78 29 38 50 14c21 24 40 64 41 116z" />
              <path stroke="#1a0f0b" strokeOpacity=".45" strokeWidth="1.6" d="M22 130V66M33 130V44M67 130V44M78 130V66" />
              <path fill="#1a0f0b" d="M35 130V66h30v64z" />
              <path className="fenetre" d="M40 72h9v13h-9zM51 72h9v13h-9zM40 87h9v13h-9zM51 87h9v13h-9z" />
              <circle className="fenetre" cx="50" cy="46" r="4.5" />
            </g>
            <text className="nom" x={c.x} y={c.y + 25}>
              {c.nom}
            </text>
          </g>
        ))}
      <ellipse cx="640" cy="620" rx="150" ry="36" fill="#0b0d12" />
      <ellipse cx="640" cy="614" rx="150" ry="36" fill="none" stroke="#8b93a0" strokeOpacity=".55" strokeWidth="9" />
      <g className="feu">
        <path className="flamme" fill="#d2602a" d="M585 622c-8-40 22-52 26-92 24 16 30 34 34 52 10-10 12-22 10-34 26 24 42 50 34 74z" />
        <path className="flamme" fill="#f0a052" d="M602 622c-6-28 16-36 20-64 16 14 20 26 22 38 8-6 10-14 8-22 18 16 26 34 20 48z" />
        <path className="flamme" fill="#ffe3a3" d="M620 622c-4-16 10-22 13-38 12 12 22 24 16 38z" />
        {ETINCELLES.map((e, i) => (
          <circle
            key={i}
            className="etincelle"
            cx={e.x}
            cy="590"
            r={e.r}
            style={{ "--derive": e.derive, animationDuration: e.duree, animationDelay: e.retard } as CSSProperties}
          />
        ))}
      </g>
    </svg>
  )
}
