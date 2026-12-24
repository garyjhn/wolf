"use client";

import { useCallback, useEffect, useState } from "react";
import { Chrono, ajouter, basculer, lancer, useReste, type Timer } from "@/components/Chrono";
import { Musique } from "@/components/Musique";
import { Village } from "@/components/Village";
import { QUETES } from "@/lib/game/quetes";
import { ETAPES, NOM_PHASE, ecran } from "@/lib/soiree/deroule";
import { morceau } from "@/lib/soiree/musique";

interface Soiree {
  i: number;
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

const DEBUT: Soiree = { i: 0, noms: Array(13).fill(""), morts: [], quetes: {}, grille: [], grilleCachee: false, timer: null, fin: null, son: true };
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
  if (i < 0 || i >= ETAPES.length || (i === s.i && !s.fin)) return s;
  const { phase, tour } = ETAPES[i];
  const suite: Soiree = { ...s, i, timer: null, fin: null };
  if (phase !== "quete") return suite;
  const id = queteDuTour(s, tour);
  const objets = QUETES.find((q) => q.id === id)?.objets;
  return { ...suite, quetes: { ...s.quetes, [tour]: id }, grille: objets ? melanger(objets) : [], grilleCachee: false };
}

export default function Presentation() {
  const [s, setS] = useState<Soiree | null>(null);
  const [lancee, setLancee] = useState(false);
  /** `null` : on suit l'étape (parchemin s'il y a des règles). */
  const [vueForcee, setVueForcee] = useState<"parchemin" | "village" | null>(null);
  const [annonce, setAnnonce] = useState<{ nom: string; camp: "loups" | "village" | null } | null>(null);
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
  const naviguer = useCallback(
    (pas: number) => {
      setVueForcee(null);
      setAnnonce(null);
      setPanneau(null);
      changer((s) => aller(s, s.fin ? s.i : s.i + pas));
      changer((s) => (s.fin ? { ...s, fin: null } : s));
    },
    [changer],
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
      else if (e.key === "v") setVueForcee((v) => (v === "village" ? "parchemin" : "village"));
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
  const quete = QUETES.find((q) => q.id === queteId);
  const e = ecran(etape, queteId);
  const parchemin = e.lignes.length > 0 && (vueForcee ?? "parchemin") === "parchemin" && !s.fin && !annonce;
  const enQuete = etape.phase === "quete" && !s.fin && !annonce;
  // La lumière derrière les ombres. Les yeux ne se ferment que lorsque le village est à l'écran.
  const lumiere = s.fin
    ? s.fin === "village" ? "reveil" : "conseil"
    : etape.phase === "nuit" ? (parchemin ? "nuit" : "conseil")
    : etape.phase === "reveil" ? "reveil"
    : etape.phase === "quete" ? "libre"
    : etape.tour === 0 ? "ouverture"
    : "assemblee";

  const toucher = (id: string) => {
    const n = Number(id);
    const mort = s.morts.includes(n);
    changer((s) => ({ ...s, morts: mort ? s.morts.filter((m) => m !== n) : [...s.morts, n] }));
    setAnnonce(mort ? null : { nom: s.noms[n] || "Un villageois", camp: null });
  };

  return (
    <main className={`presentation ${regie ? "" : "calme"}`} data-phase={lumiere} data-vainqueur={s.fin ?? undefined}>
      <Village joueurs={s.noms.map((nom, n) => ({ id: String(n), nom, vivant: !s.morts.includes(n) }))} toucher={toucher} />

      {!parchemin && !annonce && !(enQuete && (s.timer || s.grille.length)) && (
        <header className="titre-scene">
          <h1>{s.fin ? (s.fin === "loups" ? "Les loups ont gagné" : "Le village a gagné") : e.village}</h1>
          {!s.fin && etape.tour > 0 && <p className="gravure">Tour {etape.tour}</p>}
        </header>
      )}

      {parchemin && (
        <section className="parchemin" key={`${s.i}-${queteId}`}>
          <div>
            <h1>{e.titre}</h1>
            <ol>
              {e.lignes.map((ligne) => (
                <li key={ligne}>{ligne}</li>
              ))}
            </ol>
            {quete?.gain && <p className="gain gravure">{quete.gain}</p>}
          </div>
          {enQuete && <Chrono timer={s.timer} />}
        </section>
      )}

      {!parchemin && enQuete && Boolean(s.timer || s.grille.length) && (
        <section className="quete-jeu">
          <h1>{quete?.nom}</h1>
          <div className="contenu">
            {s.grille.length > 0 && (
              <ul className="grille">
                {s.grille.map((objet) => (
                  <li key={objet}>{s.grilleCachee ? "" : objet}</li>
                ))}
              </ul>
            )}
            <Chrono timer={s.timer} />
          </div>
        </section>
      )}

      {annonce && (
        <div className="carton">
          <p>Le village a perdu</p>
          <h1>{annonce.nom}</h1>
          {annonce.camp ? (
            <div className="camp" data-camp={annonce.camp}>{annonce.camp === "loups" ? "Loup-garou" : "Village"}</div>
          ) : (
            <div className="choix-camp">
              <button type="button" className="btn" onClick={() => setAnnonce({ ...annonce, camp: "village" })}>
                Du village
              </button>
              <button type="button" className="btn" onClick={() => setAnnonce({ ...annonce, camp: "loups" })}>
                Loup-garou
              </button>
            </div>
          )}
          <button type="button" className="btn retour" onClick={() => setAnnonce(null)}>
            Revenir au village
          </button>
        </div>
      )}

      {lancee && <Musique morceau={morceau(etape.phase, parchemin, Boolean(annonce), Boolean(s.fin))} actif={s.son} doux={reste !== null && reste <= 10 && s.timer?.finA !== null} />}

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
                  setPanneau(null);
                  setVueForcee(null);
                }}
              >
                Recommencer
              </button>
            </div>
          )}

          <div className="barre-regie">
            <button type="button" aria-label="Étape précédente" disabled={s.i === 0} onClick={() => naviguer(-1)}>
              ←
            </button>
            <select
              aria-label="Étape"
              value={s.i}
              onChange={(ev) => {
                ev.target.blur();
                setVueForcee(null);
                setAnnonce(null);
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
            <button type="button" className="suivant" aria-label="Étape suivante" disabled={s.i === ETAPES.length - 1} onClick={() => naviguer(1)}>
              →
            </button>
            {e.lignes.length > 0 && (
              <button type="button" onClick={() => setVueForcee(parchemin ? "village" : "parchemin")}>
                {parchemin ? (quete?.objets ? "La grille" : "Le village") : "Les règles"}
              </button>
            )}
            {enQuete && (
              <>
                <select
                  aria-label="Quête du tour"
                  value={queteId!}
                  onChange={(ev) => {
                    const id = ev.target.value;
                    ev.target.blur();
                    const objets = QUETES.find((q) => q.id === id)?.objets;
                    setVueForcee(null);
                    changer((s) => ({ ...s, quetes: { ...s.quetes, [etape.tour]: id }, grille: objets ? melanger(objets) : [], grilleCachee: false, timer: null }));
                  }}
                >
                  {QUETES.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.nom}
                    </option>
                  ))}
                </select>
                {s.grille.length > 0 && !parchemin && (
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
