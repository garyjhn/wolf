"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { Embleme } from "@/components/Embleme";
import { memoire, useParti } from "@/lib/client/parti";
import { NOM_CAMP, moment } from "@/lib/client/textes";
import { QUETES } from "@/lib/game/quetes";
import type { ActionHote } from "@/lib/game/regles";
import { ROLES_SPECIAUX } from "@/lib/game/roles";
import type { Phase } from "@/lib/game/types";
import type { VueHote } from "@/lib/game/vues";

const NOM_PHASE: Record<Phase, string> = {
  salle: "Arrivée",
  cartes: "Cartes",
  presentation: "Présentation",
  libre: "Pause",
  nuit: "Loups",
  reveil: "Réveil",
  quete: "Quête",
  assemblee: "Assemblée",
  vote: "Vote",
  resultat: "Résultat",
  fin: "Fin",
};
/** Les phases où l'on peut sauter à la main. Réveil et résultat naissent d'une élimination. */
const SAUTS: Phase[] = ["cartes", "presentation", "quete", "assemblee", "vote", "nuit", "libre"];

type Agir = (action: ActionHote) => void;
type Props = { vue: VueHote; agir: Agir; occupe: boolean };

export default function TableauHote() {
  const code = String(useParams().code).toUpperCase();
  const [jeton, setJeton] = useState<string | null | undefined>(undefined);

  useEffect(() => {
    // Un lien « présentateur » porte le jeton après le # : il ne part jamais au serveur dans l'URL.
    const recu = new URLSearchParams(location.hash.slice(1)).get("jeton");
    if (recu) {
      memoire.ecrire(`hote:${code}`, recu);
      memoire.ecrire("hote:derniere", code);
      history.replaceState(null, "", location.pathname);
    }
    setJeton(recu ?? memoire.lire(`hote:${code}`));
  }, [code]);

  const { vue, erreur, occupe, envoyer } = useParti(code, jeton);

  if (!vue || vue.type !== "hote") {
    return (
      <main className="ecran hote">
        <h1>{vue ? "Cet appareil n'est pas le présentateur" : (erreur ?? "Chargement…")}</h1>
        <Link className="btn" href="/hote">
          Retour
        </Link>
      </main>
    );
  }

  const agir: Agir = (action) => void envoyer("actions", action);
  const distribue = vue.phase !== "salle";
  const { titre } = moment(vue);

  return (
    <main className="ecran hote">
      <header className="tete">
        <span className="code">{code}</span>
        <span>
          {NOM_PHASE[vue.phase]}
          {distribue && vue.phase !== "fin" && ` · tour ${vue.tour}`}
        </span>
      </header>
      <Liens code={code} jeton={jeton!} />

      {erreur && <p className="erreur" role="alert">{erreur}</p>}

      {distribue && vue.phase !== "fin" && (
        <nav className="sauts" aria-label="Aller à une phase">
          {SAUTS.map((phase) => (
            <button key={phase} type="button" aria-current={vue.phase === phase} disabled={occupe} onClick={() => agir({ type: "phase", phase })}>
              {NOM_PHASE[phase]}
            </button>
          ))}
        </nav>
      )}

      {vue.vainqueurProbable && vue.phase !== "fin" && (
        <section className="bandeau">
          <p>{vue.vainqueurProbable === "loups" ? "Les loups sont à égalité : ils gagnent." : "Plus de loup : le village gagne."}</p>
          <button className="btn plein" disabled={occupe} onClick={() => agir({ type: "terminer", vainqueur: vue.vainqueurProbable! })}>
            Annoncer la victoire
          </button>
        </section>
      )}

      <section className="panneau">
        <h1>{vue.phase === "salle" ? `${vue.joueurs.length} au village` : titre}</h1>
        {vue.phase === "salle" && <Salle vue={vue} agir={agir} occupe={occupe} />}
        {["cartes", "presentation", "assemblee", "libre", "reveil", "resultat"].includes(vue.phase) && (
          <Suite vue={vue} agir={agir} occupe={occupe} />
        )}
        {vue.phase === "nuit" && <Nuit key={vue.tour} vue={vue} agir={agir} occupe={occupe} />}
        {vue.phase === "quete" && <PanneauQuete vue={vue} agir={agir} occupe={occupe} />}
        {vue.phase === "vote" && <Depouillement key={vue.tour} vue={vue} agir={agir} occupe={occupe} />}
        {vue.phase === "fin" && (
          <button className="btn plein" disabled={occupe} onClick={() => confirm("Rejouer avec les mêmes joueurs ?") && agir({ type: "rejouer" })}>
            Rejouer avec les mêmes
          </button>
        )}
      </section>

      <Registre vue={vue} agir={agir} occupe={occupe} />
    </main>
  );
}

function Liens({ code, jeton }: { code: string; jeton: string }) {
  const [copie, setCopie] = useState<string | null>(null);
  const copier = async (quoi: string, chemin: string) => {
    const lien = location.origin + chemin;
    try {
      await navigator.clipboard.writeText(lien);
      setCopie(quoi);
    } catch {
      // Pas de presse-papiers en http sur un réseau local.
      prompt("Copie ce lien", lien);
    }
  };
  return (
    <div className="liens">
      <a href={`/ecran/${code}`} target="_blank" rel="noreferrer">
        Ouvrir l'écran
      </a>
      <button type="button" onClick={() => copier("joueurs", `/?code=${code}`)}>
        {copie === "joueurs" ? "Copié" : "Lien joueurs"}
      </button>
      <button type="button" onClick={() => copier("hote", `/hote/${code}#jeton=${jeton}`)}>
        {copie === "hote" ? "Copié" : "Lien présentateur"}
      </button>
    </div>
  );
}

function Salle({ vue, agir, occupe }: Props) {
  const [maison, setMaison] = useState("");
  const [pouvoir, setPouvoir] = useState("");
  const choisis = vue.composition.speciaux;
  const n = vue.joueurs.length;
  const villageois = n - vue.composition.loups - choisis.length;
  const composer = (loups: number | null, speciaux: typeof choisis) => agir({ type: "composer", loups, speciaux });
  const basculer = (id: string) =>
    composer(vue.loupsChoisis, choisis.some((r) => r.id === id) ? choisis.filter((r) => r.id !== id) : [...choisis, ROLES_SPECIAUX.find((r) => r.id === id)!]);
  const inventes = choisis.filter((r) => !ROLES_SPECIAUX.some((c) => c.id === r.id));

  return (
    <>
      <div className="reglage">
        <span>Loups</span>
        <button type="button" aria-label="Un loup de moins" disabled={occupe || vue.composition.loups <= 1} onClick={() => composer(vue.composition.loups - 1, choisis)}>
          −
        </button>
        <b>{vue.composition.loups}</b>
        <button type="button" aria-label="Un loup de plus" disabled={occupe || vue.composition.loups >= 10} onClick={() => composer(vue.composition.loups + 1, choisis)}>
          +
        </button>
      </div>

      <p className="aide">Rôles spéciaux ({choisis.length})</p>
      <div className="choix">
        {ROLES_SPECIAUX.map((r) => (
          <button key={r.id} type="button" className="jeton-nom" aria-pressed={choisis.some((c) => c.id === r.id)} disabled={occupe} onClick={() => basculer(r.id)}>
            {r.nom}
          </button>
        ))}
        {inventes.map((r) => (
          <button key={r.id} type="button" className="jeton-nom" aria-pressed disabled={occupe} onClick={() => composer(vue.loupsChoisis, choisis.filter((c) => c !== r))}>
            {r.nom}
          </button>
        ))}
      </div>
      <details>
        <summary>Inventer un rôle</summary>
        <form
          className="pile"
          onSubmit={(e) => {
            e.preventDefault();
            composer(vue.loupsChoisis, [...choisis, { id: "", nom: maison, camp: "village", pouvoir, visuel: "mystere" }]);
            setMaison("");
            setPouvoir("");
          }}
        >
          <label>
            Nom
            <input value={maison} onChange={(e) => setMaison(e.target.value)} maxLength={30} required />
          </label>
          <label>
            Pouvoir
            <input value={pouvoir} onChange={(e) => setPouvoir(e.target.value)} maxLength={140} />
          </label>
          <button className="btn" disabled={occupe}>
            Ajouter
          </button>
        </form>
      </details>

      <label className="coche">
        <input type="checkbox" checked={vue.composition.meuteVisible} disabled={occupe} onChange={(e) => agir({ type: "meute", visible: e.target.checked })} />
        Pendant la nuit, les loups voient leur meute
      </label>

      <button className="btn plein" disabled={occupe || n < 4 || villageois < 0} onClick={() => agir({ type: "distribuer" })}>
        Distribuer les rôles
      </button>
      <p className="aide">
        {n < 4 ? "Il faut au moins 4 joueurs." : villageois < 0 ? "Trop de rôles pour ce nombre de joueurs." : `${vue.composition.loups} loups, ${choisis.length} spéciaux, ${villageois} villageois`}
      </p>
    </>
  );
}

/** Le bouton « étape suivante » des phases sans décision. */
function Suite({ vue, agir, occupe }: Props) {
  const libelle: Partial<Record<Phase, string>> = {
    presentation: "Tour des « Je suis villageois »",
    quete: "Lancer la quête",
    vote: "Ouvrir le vote",
    nuit: "La nuit tombe : les loups",
  };
  const { suivante } = vue;
  return (
    <>
      {(vue.phase === "reveil" || vue.phase === "resultat") && <p className="aide">{moment(vue).sous}</p>}
      <button className="btn plein" disabled={occupe} onClick={() => agir({ type: "phase", phase: suivante })}>
        {libelle[suivante] ?? NOM_PHASE[suivante]}
      </button>
      {vue.phase === "cartes" && (
        <button className="btn" disabled={occupe} onClick={() => confirm("Retirer les cartes et en tirer de nouvelles ?") && agir({ type: "distribuer" })}>
          Redistribuer
        </button>
      )}
    </>
  );
}

function Nuit({ vue, agir, occupe }: Props) {
  const [victime, setVictime] = useState<string | null | undefined>(undefined);
  const cibles = vue.joueurs.filter((j) => j.vivant && vue.roles[j.id]?.camp !== "loups");
  return (
    <>
      <p className="aide">Qui les loups ont-ils désigné ?</p>
      <div className="choix">
        {cibles.map((j) => (
          <button key={j.id} type="button" className="jeton-nom" aria-pressed={victime === j.id} onClick={() => setVictime(j.id)}>
            {j.nom}
          </button>
        ))}
        <button type="button" className="jeton-nom" aria-pressed={victime === null} onClick={() => setVictime(null)}>
          Personne
        </button>
      </div>
      <button className="btn plein" disabled={occupe || victime === undefined} onClick={() => agir({ type: "reveil", victimeId: victime! })}>
        Annoncer le réveil
      </button>
    </>
  );
}

function PanneauQuete({ vue, agir, occupe }: Props) {
  const quete = QUETES.find((q) => q.id === vue.quete?.id);
  return (
    <>
      <div className="choix">
        {QUETES.map((q) => (
          <button key={q.id} type="button" className="jeton-nom" aria-pressed={vue.quete?.id === q.id} disabled={occupe} onClick={() => agir({ type: "quete", queteId: q.id })}>
            {q.nom}
          </button>
        ))}
      </div>
      {quete && <p className="aide">Gain : {quete.gain}</p>}
      {vue.quete?.grille && (
        <>
          <p className="aide">Réponse (toi seul la vois)</p>
          <ol className="reponse">
            {vue.quete.grille.map((objet) => (
              <li key={objet}>{objet}</li>
            ))}
          </ol>
          <button className="btn" disabled={occupe} onClick={() => agir({ type: "grille", cachee: !vue.quete!.grilleCachee })}>
            {vue.quete.grilleCachee ? "Montrer la grille" : "Cacher la grille"}
          </button>
        </>
      )}
      <button className="btn plein" disabled={occupe} onClick={() => agir({ type: "phase", phase: vue.suivante })}>
        {vue.suivante === "nuit" ? "La nuit tombe : les loups" : "Ouvrir l'assemblée"}
      </button>
    </>
  );
}

function Depouillement({ vue, agir, occupe }: Props) {
  const [choix, setChoix] = useState<string | null>(null);
  const enJeu = vue.joueurs.filter((j) => j.vivant);
  const voix = (id: string) => Object.values(vue.bulletins).filter((cible) => cible === id).length;
  const classes = [...enJeu].sort((a, b) => voix(b.id) - voix(a.id));
  const max = classes[0] ? voix(classes[0].id) : 0;
  const enTete = max > 0 ? classes.filter((j) => voix(j.id) === max) : [];
  const vise = enJeu.find((j) => j.id === (choix ?? (enTete.length === 1 ? enTete[0].id : null)));
  const attendus = enJeu.filter((j) => !vue.bulletins[j.id]);

  return (
    <>
      <p className="aide" role="status">
        {vue.votes.exprimes} sur {vue.votes.attendus} ont voté
        {attendus.length > 0 && attendus.length <= 5 && ` · manque ${attendus.map((j) => j.nom).join(", ")}`}
      </p>
      {enTete.length > 1 && <p className="alerte">Égalité : {enTete.map((j) => j.nom).join(", ")}. Ils se défendent, les fantômes tranchent.</p>}
      <ul className="urne">
        {classes.map((j) => (
          <li key={j.id}>
            <button type="button" aria-pressed={vise?.id === j.id} onClick={() => setChoix(j.id)}>
              <span className="barre" style={{ width: `${(voix(j.id) / enJeu.length) * 100}%` }} />
              <span>{j.nom}</span>
              <b>{voix(j.id)}</b>
            </button>
          </li>
        ))}
      </ul>
      <button className="btn danger" disabled={occupe || !vise} onClick={() => agir({ type: "verdict", joueurId: vise!.id })}>
        {vise ? `${vise.nom} sort` : "Choisis qui sort"}
      </button>
      <button className="btn" disabled={occupe} onClick={() => agir({ type: "verdict", joueurId: null })}>
        Personne ne sort
      </button>
    </>
  );
}

/** Tous les joueurs et leurs rôles, avec les gestes de rattrapage. */
function Registre({ vue, agir, occupe }: Props) {
  const [masque, setMasque] = useState(false);
  const [ouvert, setOuvert] = useState<string | null>(null);
  const distribue = vue.phase !== "salle";
  if (vue.joueurs.length === 0) return <p className="aide">Les joueurs apparaissent ici dès qu'ils entrent le code.</p>;

  return (
    <section className="registre">
      <header>
        <h2>Joueurs</h2>
        {distribue && (
          <button type="button" aria-pressed={masque} onClick={() => setMasque(!masque)}>
            {masque ? "Montrer les rôles" : "Masquer les rôles"}
          </button>
        )}
      </header>
      <ul>
        {vue.joueurs.map((j) => {
          const role = vue.roles[j.id];
          const libre = vue.placesLibres.includes(j.id);
          return (
            <li key={j.id} className={`${j.vivant ? "" : "mort"} ${!masque && role?.camp === "loups" ? "loup" : ""}`}>
              <button type="button" aria-expanded={ouvert === j.id} onClick={() => setOuvert(ouvert === j.id ? null : j.id)}>
                <span className="nom">
                  {!j.vivant && <Embleme nom="fantome" />}
                  {j.nom}
                </span>
                <span className="role">{libre ? "place libre" : masque ? (j.vivant ? "" : NOM_CAMP[j.camp ?? "village"]) : (role?.nom ?? "")}</span>
              </button>
              {ouvert === j.id && (
                <div className="gestes">
                  {distribue &&
                    (j.vivant ? (
                      <button type="button" disabled={occupe} onClick={() => agir({ type: "eliminer", joueurId: j.id })}>
                        Éliminer
                      </button>
                    ) : (
                      <button type="button" disabled={occupe} onClick={() => agir({ type: "ressusciter", joueurId: j.id })}>
                        Ressusciter
                      </button>
                    ))}
                  {!libre && (
                    <button type="button" disabled={occupe} onClick={() => agir({ type: "liberer", joueurId: j.id })}>
                      Libérer la place (téléphone perdu)
                    </button>
                  )}
                  {!distribue && (
                    <button type="button" disabled={occupe} onClick={() => agir({ type: "retirer", joueurId: j.id })}>
                      Retirer
                    </button>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
