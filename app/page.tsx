"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { Chrono, ajouter, basculer, lancer, useReste, type Timer } from "@/components/Chrono";
import { Musique } from "@/components/Musique";
import { Decor } from "@/components/Decor";
import { Village } from "@/components/Village";
import { QUETES } from "@/lib/game/quetes";
import { ETAPES, NOM_PHASE, plans, type Lumiere, type Plan } from "@/lib/soiree/deroule";
import { morceau } from "@/lib/soiree/musique";

interface Soiree {
  i: number;
  /** Plan affiché dans l'étape. */
  v: number;
  /** Prénoms saisis sur cet ordinateur : ils ne sont jamais dans le repo. */
  noms: string[];
  morts: number[];
  /** tour -> quête choisie */
  quetes: Record<number, string>;
  grille: string[];
  grilleCachee: boolean;
  timer: Timer | null;
  fin: "village" | "loups" | null;
  son: boolean;
}

const DEBUT: Soiree = { i: 0, v: 0, noms: Array(13).fill(""), morts: [], quetes: {}, grille: [], grilleCachee: false, timer: null, fin: null, son: true };
const CLE = "lg:soiree";

function melanger<T>(liste: T[]): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie;
}

/** La quête du tour : celle choisie, sinon la première du catalogue pas encore jouée. */
function queteDuTour(s: Soiree, tour: number): string {
  if (s.quetes[tour]) return s.quetes[tour];
  const prises = Object.values(s.quetes);
  return (QUETES.find((q) => !prises.includes(q.id)) ?? QUETES[0]).id;
}

/** Entrer dans une étape : la quête du tour est fixée, le chrono repart de zéro. */
function aller(s: Soiree, i: number): Soiree {
  if (i < 0 || i >= ETAPES.length) return s;
  const { phase, tour } = ETAPES[i];
  const suite: Soiree = { ...s, i, v: 0, timer: null, fin: null };
  if (phase !== "quete") return suite;
  const id = queteDuTour(s, tour);
  const objets = QUETES.find((q) => q.id === id)?.objets;
  return { ...suite, quetes: { ...s.quetes, [tour]: id }, grille: objets ? melanger(objets) : [], grilleCachee: false };
}

const plansDe = (s: Soiree, i: number) => plans(ETAPES[i], ETAPES[i].phase === "quete" ? queteDuTour(s, ETAPES[i].tour) : null);

/** La flèche : plan suivant, sinon étape suivante. En arrière, on revient sur le dernier plan. */
function avancer(s: Soiree, pas: 1 | -1): Soiree {
  if (s.fin) return { ...s, fin: null };
  const v = s.v + pas;
  if (v >= 0 && v < plansDe(s, s.i).length) return { ...s, v };
  if (pas > 0) return aller(s, s.i + 1);
  if (s.i === 0) return s;
  const avant = aller(s, s.i - 1);
  return { ...avant, v: plansDe(avant, avant.i).length - 1 };
}

const FIN = {
  village: { type: "scene", scene: "libre", haut: "Le village", bas: "a gagné", y: "74%" },
  loups: { type: "scene", scene: "conseil", haut: "Les loups", bas: "ont gagné", y: "60%" },
} satisfies Record<string, Plan>;

interface Annonce {
  nom: string;
  quand: string;
  camp: "loups" | "village" | null;
}

export default function Presentation() {
  const [s, setS] = useState<Soiree | null>(null);
  const [lancee, setLancee] = useState(false);
  /** Le village affiché à la demande, par-dessus le plan en cours. */
  const [village, setVillage] = useState(false);
  const [annonce, setAnnonce] = useState<Annonce | null>(null);
  const [panneau, setPanneau] = useState<"joueurs" | "chrono" | "fin" | null>(null);
  const [regie, setRegie] = useState(true);
  const reste = useReste(s?.timer ?? null);

  useEffect(() => {
    try {
      setS({ ...DEBUT, ...JSON.parse(localStorage.getItem(CLE) ?? "{}") });
    } catch {
      setS(DEBUT);
    }
  }, []);
  useEffect(() => {
    if (s) localStorage.setItem(CLE, JSON.stringify(s));
  }, [s]);

  const changer = useCallback((f: (s: Soiree) => Soiree) => setS((s) => s && f(s)), []);
  const fermer = useCallback(() => {
    setVillage(false);
    setAnnonce(null);
    setPanneau(null);
  }, []);
  const naviguer = useCallback(
    (pas: 1 | -1) => {
      fermer();
      changer((s) => avancer(s, pas));
    },
    [changer, fermer],
  );

  // La barre du présentateur disparaît quand on ne touche à rien.
  useEffect(() => {
    let minuteur: ReturnType<typeof setTimeout>;
    const montrer = () => {
      setRegie(true);
      clearTimeout(minuteur);
      minuteur = setTimeout(() => setRegie(false), 4000);
    };
    montrer();
    window.addEventListener("pointermove", montrer);
    window.addEventListener("pointerdown", montrer);
    return () => {
      clearTimeout(minuteur);
      window.removeEventListener("pointermove", montrer);
      window.removeEventListener("pointerdown", montrer);
    };
  }, []);

  // Flèches, ou les boutons d'une télécommande de présentation.
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).closest("input, textarea, select")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") naviguer(1);
      else if (e.key === "ArrowLeft" || e.key === "PageUp") naviguer(-1);
      else if (e.key === "v") setVillage((v) => !v);
      else if (e.key === "m") changer((s) => ({ ...s, son: !s.son }));
      else if (e.key === "p") changer((s) => (s.timer ? { ...s, timer: basculer(s.timer) } : s));
      else if (e.key === "Escape") {
        setPanneau(null);
        setAnnonce(null);
      }
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [naviguer, changer]);

  if (!s) return <main className="presentation" />;

  const etape = ETAPES[s.i];
  const queteId = etape.phase === "quete" ? queteDuTour(s, etape.tour) : null;
  const liste = plansDe(s, s.i);
  const rang = Math.min(s.v, liste.length - 1);
  const plan: Plan = s.fin ? FIN[s.fin] : village ? { type: "village", titre: "Le village" } : liste[rang];
  const enQuete = etape.phase === "quete" && !s.fin;
  const lumiere: Lumiere = plan.type === "regle" ? plan.lumiere : "bleu";

  const toucher = (id: string) => {
    const n = Number(id);
    const mort = s.morts.includes(n);
    changer((s) => ({ ...s, morts: mort ? s.morts.filter((m) => m !== n) : [...s.morts, n] }));
    setAnnonce(mort ? null : { nom: s.noms[n] || "Un villageois", quand: etape.phase === "reveil" ? "Cette nuit" : "Le village a chassé", camp: null });
  };

  return (
    <main className={`presentation ${regie ? "" : "calme"}`}>
      <div className="bande" data-plan={annonce ? "victime" : plan.type} data-scene={!annonce && plan.type === "scene" ? plan.scene : undefined} data-lumiere={lumiere}>
        {annonce ? (
          <>
            <Decor scene="victime" />
            <h1 className="credit lune" style={{ "--y": "47.4%", "--x": "8.5%", "--lettres": Math.max(6, ...annonce.nom.split(" ").map((m) => m.length)) } as CSSProperties}>
              <small>{annonce.quand}</small>
              {annonce.nom}
            </h1>
            <div className="camps">
              {annonce.camp ? (
                <span className="camp" data-camp={annonce.camp}>
                  {annonce.camp === "loups" ? "Loup-garou" : "Du village"}
                </span>
              ) : (
                <>
                  <button type="button" className="camp" onClick={() => setAnnonce({ ...annonce, camp: "village" })}>
                    Du village
                  </button>
                  <button type="button" className="camp" data-camp="loups" onClick={() => setAnnonce({ ...annonce, camp: "loups" })}>
                    Loup-garou
                  </button>
                </>
              )}
            </div>
          </>
        ) : plan.type === "carton" ? (
          <p className="carton">
            {plan.texte}
            <svg viewBox="0 0 200 20" aria-hidden="true">
              <path d="M4 10h70M126 10h70M100 3l7 7-7 7-7-7zM82 10c0-7 8-7 8 0s-8 7-8 0zM118 10c0-7-8-7-8 0s8 7 8 0zM4 10l8-5M4 10l8 5M196 10l-8-5M196 10l-8 5" />
            </svg>
          </p>
        ) : plan.type === "scene" ? (
          <>
            <Decor key={plan.scene} scene={plan.scene} />
            <h1 className="credit" key={plan.bas} style={{ "--y": plan.y, "--x": plan.x } as CSSProperties}>
              <small>{plan.haut}</small>
              {plan.bas}
            </h1>
          </>
        ) : plan.type === "regle" ? (
          <>
            {plan.chrono ? <Decor scene="chrono" /> : <div className="lumiere" />}
            <section className="regle" key={plan.titre}>
              <div>
                <h2>{plan.titre}</h2>
                <ol>
                  {plan.lignes.map((ligne) => (
                    <li key={ligne}>{ligne}</li>
                  ))}
                </ol>
                {plan.gain && <p className="gain">{plan.gain}</p>}
              </div>
              {plan.chrono && <Chrono timer={s.timer} />}
            </section>
          </>
        ) : plan.type === "grille" ? (
          <>
            <Decor scene="chrono" />
            <section className="quete-jeu">
              <h2>{plan.titre}</h2>
              <div className="contenu">
                <ul className="grille">
                  {s.grille.map((objet) => (
                    <li key={objet}>{s.grilleCachee ? "" : objet}</li>
                  ))}
                </ul>
                <Chrono timer={s.timer} />
              </div>
            </section>
          </>
        ) : (
          <>
            <Village joueurs={s.noms.map((nom, n) => ({ id: String(n), nom, vivant: !s.morts.includes(n) }))} toucher={toucher} />
            <h1 className="credit haut" key={plan.titre} style={{ "--y": "12%" } as CSSProperties}>
              {plan.titre}
            </h1>
          </>
        )}
      </div>

      {lancee && <Musique morceau={morceau(etape.phase, plan, Boolean(annonce), Boolean(s.fin))} actif={s.son && morceau(etape.phase, plan, Boolean(annonce), Boolean(s.fin)) !== ""} doux={reste !== null && reste <= 10 && s.timer?.finA !== null} />}

      {!lancee ? (
        <button
          type="button"
          className="btn plein lancer"
          onClick={() => {
            setLancee(true);
            void document.documentElement.requestFullscreen?.().catch(() => {});
          }}
        >
          Lancer la soirée
        </button>
      ) : (
        <nav className="regie" aria-label="Commandes du présentateur">
          {panneau === "chrono" && enQuete && <PanneauChrono s={s} changer={changer} fermer={() => setPanneau(null)} />}
          {panneau === "joueurs" && (
            <div className="panneau">
              <label>
                Un prénom par ligne. Toucher une ombre l'élimine.
                <textarea
                  rows={13}
                  defaultValue={s.noms.join("\n").trim()}
                  onChange={(ev) => {
                    const noms = ev.target.value.split("\n").map((n) => n.trim()).filter(Boolean).slice(0, 30);
                    changer((s) => ({ ...s, noms: noms.length ? noms : DEBUT.noms, morts: noms.length === s.noms.length ? s.morts : [] }));
                  }}
                />
              </label>
            </div>
          )}
          {panneau === "fin" && (
            <div className="panneau outils">
              <button type="button" onClick={() => (changer((s) => ({ ...s, fin: "village" })), setPanneau(null))}>
                Le village gagne
              </button>
              <button type="button" onClick={() => (changer((s) => ({ ...s, fin: "loups" })), setPanneau(null))}>
                Les loups gagnent
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!confirm("Recommencer la soirée depuis l'arrivée ?")) return;
                  changer((s) => ({ ...DEBUT, noms: s.noms, son: s.son }));
                  fermer();
                }}
              >
                Recommencer
              </button>
            </div>
          )}

          <div className="barre-regie">
            <button type="button" aria-label="Précédent" disabled={s.i === 0 && rang === 0} onClick={() => naviguer(-1)}>
              ←
            </button>
            <select
              aria-label="Étape"
              value={s.i}
              onChange={(ev) => {
                ev.target.blur();
                fermer();
                changer((s) => aller(s, Number(ev.target.value)));
              }}
            >
              {ETAPES.map((et, i) => (
                <option key={i} value={i}>
                  {et.tour ? `Tour ${et.tour} · ` : ""}
                  {NOM_PHASE[et.phase]}
                </option>
              ))}
            </select>
            <span className="position">
              {rang + 1}/{liste.length}
            </span>
            <button type="button" className="suivant" aria-label="Suivant" disabled={s.i === ETAPES.length - 1 && rang === liste.length - 1} onClick={() => naviguer(1)}>
              →
            </button>
            <button type="button" aria-pressed={village} onClick={() => (setAnnonce(null), setVillage(!village))}>
              {village ? "Revenir" : "Le village"}
            </button>
            {enQuete && (
              <>
                <select
                  aria-label="Quête du tour"
                  value={queteId!}
                  onChange={(ev) => {
                    const id = ev.target.value;
                    ev.target.blur();
                    const objets = QUETES.find((q) => q.id === id)?.objets;
                    fermer();
                    changer((s) => ({ ...s, v: Math.min(s.v, 1), quetes: { ...s.quetes, [etape.tour]: id }, grille: objets ? melanger(objets) : [], grilleCachee: false, timer: null }));
                  }}
                >
                  {QUETES.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.nom}
                    </option>
                  ))}
                </select>
                {plan.type === "grille" && (
                  <button type="button" onClick={() => changer((s) => ({ ...s, grilleCachee: !s.grilleCachee }))}>
                    {s.grilleCachee ? "Montrer les objets" : "Cacher les objets"}
                  </button>
                )}
                <button type="button" aria-expanded={panneau === "chrono"} onClick={() => setPanneau(panneau === "chrono" ? null : "chrono")}>
                  Chrono
                </button>
              </>
            )}
            <button type="button" onClick={() => changer((s) => ({ ...s, son: !s.son }))}>
              {s.son ? "Couper le son" : "Remettre le son"}
            </button>
            <button type="button" aria-expanded={panneau === "joueurs"} onClick={() => setPanneau(panneau === "joueurs" ? null : "joueurs")}>
              Joueurs
            </button>
            <button type="button" aria-expanded={panneau === "fin"} onClick={() => setPanneau(panneau === "fin" ? null : "fin")}>
              Fin
            </button>
          </div>
        </nav>
      )}
    </main>
  );
}

function PanneauChrono({ s, changer, fermer }: { s: Soiree; changer: (f: (s: Soiree) => Soiree) => void; fermer: () => void }) {
  const [autre, setAutre] = useState("");
  const partir = (minutes: number) => {
    if (!(minutes > 0 && minutes <= 60)) return;
    changer((s) => ({ ...s, timer: lancer(Math.round(minutes * 60)) }));
    fermer();
  };
  return (
    <div className="panneau outils">
      {s.timer ? (
        <>
          <button type="button" onClick={() => changer((s) => ({ ...s, timer: s.timer && basculer(s.timer) }))}>
            {s.timer.finA === null ? "Reprendre" : "Pause"}
          </button>
          <button type="button" onClick={() => changer((s) => ({ ...s, timer: s.timer && ajouter(s.timer) }))}>
            + 30 s
          </button>
          <button type="button" onClick={() => changer((s) => ({ ...s, timer: null }))}>
            Retirer
          </button>
        </>
      ) : (
        <form
          onSubmit={(ev) => {
            ev.preventDefault();
            partir(Number(autre.replace(",", ".")));
          }}
        >
          {[1, 2, 3, 5].map((m) => (
            <button key={m} type="button" onClick={() => partir(m)}>
              {m} min
            </button>
          ))}
          <input aria-label="Autre durée en minutes" inputMode="decimal" placeholder="autre" value={autre} onChange={(ev) => setAutre(ev.target.value)} />
          <button type="submit">Lancer</button>
        </form>
      )}
    </div>
  );
}
