"use client"
import { useState } from "react"
import { VILLAGEOIS } from "@/lib/game/contenu"
import { maireMort, vainqueur } from "@/lib/game/consequences"
import { bilan, DJAMAL, djamalDuTour } from "@/lib/game/djamal"
import { appelsDeNuit } from "@/lib/game/nuit"
import { appelEnCours, plansDe, queteDuTour, rangEtape, rolesAGagner, sansRoles, type Action, type Partie } from "@/lib/game/partie"
import type { Quete } from "@/lib/game/quetes"
import { BLOCAGES_DE_LISA, estImmortel, etatDuel, sansVote, TOURS_DE_DUEL } from "@/lib/game/statuts"
import { CONDUITE } from "@/lib/soiree/conduite"
import { ETAPES, NOM_PHASE } from "@/lib/soiree/deroule"
import { useReste } from "../Chrono"
import type { Agir } from "../Regie"
import { useTimerLocal } from "../useTimerLocal"
import { Maintenir } from "./Maintenir"
import { ChoixPaire } from "./OngletPouvoirs"

interface Props {
  partie: Partie
  decalage: number
  agir: Agir
}

const VICTOIRE = { village: "le village a gagné", loups: "les loups ont gagné", amoureux: "les amoureux ont gagné" }

const nomDuTour = (tour: number) => (tour === 0 ? "Avant le jour 1" : `Jour ${tour}`)

/** Le seul bouton plein de la page : ce qui vient juste après. */
function prochaine(p: Partie): { texte: string; action: Action } | null {
  if (p.annonce) {
    const role = p.joueurs.find((j) => j.id === p.annonce!.joueur)?.role
    const chagrin = p.joueurs.find((j) => j.id === p.annonce!.chagrin)
    if (p.annonce.camp || !role)
      return { texte: chagrin ? `Son amour meurt aussi : ${chagrin.nom}` : "Fermer l'annonce", action: { type: "annonce-fermer" } }
    return { texte: "Révéler son camp", action: { type: "reveler", camp: role === "loup" ? "loups" : "village" } }
  }
  if (p.carton)
    return {
      texte: p.carton.index + 1 < p.carton.mots.length ? "Mot suivant" : "Fermer l'annonce",
      action: { type: "carton-avancer" },
    }
  if (p.fin) return { texte: "Reprendre la partie", action: { type: "fin", camp: null } }
  if (p.village) return { texte: "Cacher le village", action: { type: "village", visible: false } }
  const gagnant = vainqueur(p)
  if (gagnant) return { texte: `Afficher : ${VICTOIRE[gagnant]}`, action: { type: "fin", camp: gagnant } }
  const total = plansDe(p).length
  if (p.v + 1 < total && p.phase === "presentation") return { texte: "Prochain joueur", action: { type: "suivant" } }
  if (p.phase === "nuit") {
    const appel = appelEnCours({ ...p, v: p.v + 1 })
    if (appel) return { texte: `Appeler : ${appel.nom}`, action: { type: "suivant" } }
  }
  if (p.v + 1 < total) return { texte: `Image suivante (${p.v + 2} sur ${total})`, action: { type: "suivant" } }
  const suite = ETAPES[rangEtape(p) + 1]
  if (!suite) return null
  return {
    texte: suite.tour > p.tour ? `Commencer le jour ${suite.tour}` : `Passer à : ${NOM_PHASE[suite.phase]}`,
    action: { type: "suivant" },
  }
}

const afficher = (secondes: number) => `${Math.floor(secondes / 60)} min ${String(secondes % 60).padStart(2, "0")}`

const REGLAGES_DJAMAL = { isoles: "Isolés au départ", village: "Au village au départ", questions: "Questions", passent: "Passent le mur à chaque erreur" }

function SuiviDjamal({ partie, agir }: Omit<Props, "decalage">) {
  const d = djamalDuTour(partie)
  const { isoles, restants, question, issue } = bilan(d)
  return (
    <>
      <p role="status">
        <b>{issue === "gagnee" ? "Quête gagnée : donne un rôle ci-dessous." : issue === "perdue" ? "Quête perdue : il ne reste personne au village." : `Question ${question} sur ${d.questions}`}</b>
        <br />
        {isoles} derrière le mur, {restants} encore au village.
      </p>
      {!issue && (
        <ol className="rappel">
          <li>Pose la question. La réponse est toujours le prénom d’un joueur.</li>
          <li>Les isolés écrivent leur réponse et te la donnent.</li>
          <li>Le village répond.</li>
          <li>En cas d’erreur, le village a 30 secondes pour choisir qui passe le mur ({d.passent}).</li>
        </ol>
      )}
      {!issue && (
        <div className="duo">
          <button className="btn second" onClick={() => agir({ type: "djamal-repondre", juste: true })}>
            Bonne réponse
          </button>
          <button className="btn second" onClick={() => agir({ type: "djamal-repondre", juste: false })}>
            Erreur
          </button>
        </div>
      )}
      {!issue && d.reponses.at(-1) === false && !partie.timer && (
        <button className="btn second" onClick={() => agir({ type: "timer-lancer", secondes: 30 })}>
          Lancer les 30 secondes
        </button>
      )}
      {d.reponses.length > 0 && (
        <button className="discret" onClick={() => agir({ type: "djamal-annuler" })}>
          Annuler la dernière réponse
        </button>
      )}
      <details>
        <summary>Régler les chiffres</summary>
        <form
          key={JSON.stringify(d)}
          onSubmit={(e) => {
            e.preventDefault()
            const lu = new FormData(e.currentTarget)
            const n = (nom: string) => Number(lu.get(nom))
            void agir({ type: "djamal-regler", isoles: n("isoles"), village: n("village"), questions: n("questions"), passent: n("passent") })
          }}
        >
          {(Object.keys(REGLAGES_DJAMAL) as (keyof typeof REGLAGES_DJAMAL)[]).map((nom) => (
            <label key={nom}>
              {REGLAGES_DJAMAL[nom]}
              <input name={nom} type="number" min={1} max={nom === "questions" ? 10 : 15} defaultValue={d[nom]} required />
            </label>
          ))}
          <button className="btn second">Enregistrer</button>
        </form>
        {d.reponses.length > 0 && (
          <button className="discret" onClick={() => confirm("Effacer toutes les réponses ?") && agir({ type: "djamal-recommencer" })}>
            Reprendre à la question 1
          </button>
        )}
      </details>
    </>
  )
}

/** Les notes des maîtres du jeu, une par ligne. Elles restent dans /mj. */
function NotesPrivees({ quete, actuelle, agir }: { quete: Quete; actuelle: number; agir: Agir }) {
  const lignes = (quete.privee ?? "").split("\n").filter(Boolean)
  return (
    <>
      {lignes.length > 0 && (
        <>
          <p>
            <b>Juste pour vous</b>, jamais à l’écran :
          </p>
          <ol className="rappel notes">
            {lignes.map((ligne, i) => (
              <li key={i} aria-current={i === actuelle || undefined}>
                {ligne}
              </li>
            ))}
          </ol>
        </>
      )}
      <details key={quete.id}>
        <summary>{lignes.length ? "Modifier vos notes" : "Ajouter vos notes ou vos questions"}</summary>
        <form
          key={quete.privee}
          onSubmit={(e) => {
            e.preventDefault()
            void agir({ type: "quete-noter", id: quete.id, texte: String(new FormData(e.currentTarget).get("notes")) })
          }}
        >
          <textarea name="notes" aria-label="Vos notes, une par ligne" placeholder="Une question par ligne" rows={7} maxLength={3000} defaultValue={quete.privee} />
          <button className="btn second">Enregistrer</button>
        </form>
      </details>
    </>
  )
}

function PanneauQuete({ partie, decalage, agir }: Props) {
  const [minutes, setMinutes] = useState("")
  const reste = useReste(useTimerLocal(partie.timer, decalage))
  const tourne = partie.timer?.finA != null
  const quete = queteDuTour(partie)
  const jouee = (id: string) => Object.entries(partie.quetesDuTour).find(([tour, q]) => q === id && Number(tour) !== partie.tour)?.[0]
  const lancer = (duree: number) => agir({ type: "timer-lancer", secondes: Math.round(duree * 60) })
  return (
    <section>
      <h2>Quête du jour</h2>
      {partie.quetes.length === 0 && <p>Aucune quête. Ajoute-les dans l’onglet Quêtes.</p>}
      <div className="choix">
        {partie.quetes.map((q) => (
          <button key={q.id} aria-pressed={quete?.id === q.id} onClick={() => agir({ type: "quete-choisir", id: q.id })}>
            {q.nom}
            {jouee(q.id) && <small>Jour {jouee(q.id)}</small>}
          </button>
        ))}
      </div>
      {quete && (
        <>
          {quete.regles.length > 0 && (
            <p>
              <b>À expliquer :</b> {quete.regles.join(" ")} {quete.gain && `À gagner : ${quete.gain}`}
            </p>
          )}
          {quete.note && <p>{quete.note}</p>}
          {quete.id === DJAMAL && <SuiviDjamal partie={partie} agir={agir} />}
          <NotesPrivees quete={quete} actuelle={quete.id === DJAMAL ? djamalDuTour(partie).reponses.length : -1} agir={agir} />
          {quete.objets && (
            <button className="btn second" onClick={() => agir({ type: "grille", cachee: !partie.grilleCachee })}>
              {partie.grilleCachee ? "Montrer les objets" : "Cacher les objets"}
            </button>
          )}
          {reste === null ? (
            <form
              className="ligne chrono-mj"
              onSubmit={(e) => {
                e.preventDefault()
                void lancer(Number(minutes.replace(",", ".")))
              }}
            >
              <span>Lancer le chrono</span>
              {[1, 2, 3, 5].map((m) => (
                <button key={m} type="button" className="btn second" onClick={() => lancer(m)}>
                  {m} min
                </button>
              ))}
              <input
                aria-label="Autre durée en minutes"
                placeholder="autre"
                inputMode="decimal"
                value={minutes}
                onChange={(e) => setMinutes(e.target.value)}
                required
              />
              <button className="btn second">Lancer</button>
            </form>
          ) : (
            <div className="ligne">
              <b className="mini-timer">{afficher(reste)}</b>
              <button className="btn second" onClick={() => agir({ type: tourne ? "timer-pause" : "timer-reprendre" })}>
                {tourne ? "Mettre en pause" : "Reprendre"}
              </button>
              <button className="btn second" onClick={() => agir({ type: "timer-ajouter", secondes: 30 })}>
                Ajouter 30 secondes
              </button>
              <button className="discret" onClick={() => agir({ type: "timer-retirer" })}>
                Retirer
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

function RecompenseDeQuete({ partie, agir }: Omit<Props, "decalage">) {
  const roles = rolesAGagner(partie)
  const [role, setRole] = useState("")
  const [joueur, setJoueur] = useState("")
  const choisi = roles.find((r) => r.id === role) ?? roles[0]
  return (
    <section>
      <h2>Le village a réussi</h2>
      {sansRoles(partie) ? (
        <p className="dire">Distribue d’abord les rôles, en haut de la page.</p>
      ) : !choisi ? (
        <p>Tous les rôles de quête ont été gagnés.</p>
      ) : (
        <form
          className="ligne"
          onSubmit={async (e) => {
            e.preventDefault()
            if (await agir({ type: "gagner-role", role: choisi.id, joueur: joueur || null })) setJoueur("")
          }}
        >
          <label>
            Rôle gagné
            <select value={choisi.id} onChange={(e) => setRole(e.target.value)}>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nom}
                </option>
              ))}
            </select>
          </label>
          <label>
            Pour qui
            <select value={joueur} onChange={(e) => setJoueur(e.target.value)}>
              <option value="">Tirage secret, simple villageois</option>
              {partie.joueurs
                .filter((j) => j.vivant)
                .map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.nom}
                  </option>
                ))}
            </select>
          </label>
          <button className="btn second">Donner le rôle</button>
        </form>
      )}
      <p>Rien ne s’affiche à l’écran. Maintiens le bouton sous la liste pour voir qui l’a reçu.</p>
    </section>
  )
}

function AvantLeVote({ partie, agir }: Omit<Props, "decalage">) {
  const nom = (id: string) => partie.joueurs.find((j) => j.id === id)?.nom ?? ""
  const muets = sansVote(partie)
  const { lisa } = partie
  const bloque = lisa?.bloques.find((b) => b.tour === partie.tour)
  const reste = lisa ? BLOCAGES_DE_LISA - lisa.bloques.length : 0
  const lisaVivante = partie.joueurs.some((j) => j.id === lisa?.joueur && j.vivant)
  return (
    <section>
      <h2>Avant le vote</h2>
      {muets.length > 0 && (
        <p className="dire">Ne votent pas : {muets.map((m) => `${nom(m.joueur)} (${m.raison})`).join(", ")}</p>
      )}
      {partie.maire && !maireMort(partie) && <p>En cas d’égalité, {nom(partie.maire)} tranche.</p>}
      {lisa && lisaVivante && (bloque || reste > 0) && (
        <label className="etroite">
          Après le débat, Lisa bloque le vote de
          <select value={bloque?.joueur ?? ""} onChange={(e) => agir({ type: "lisa-bloquer", joueur: e.target.value || null })}>
            <option value="">Personne</option>
            {partie.joueurs
              .filter((j) => j.vivant)
              .map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nom}
                </option>
              ))}
          </select>
        </label>
      )}
      {!partie.maire && <p>Pas encore de Maire : note-le dans l’onglet Pouvoirs, avec Lisa.</p>}
    </section>
  )
}

/** Ce que la dernière mort entraîne et que le maître du jeu doit régler. */
function Consequences({ partie, agir }: Omit<Props, "decalage">) {
  const maire = maireMort(partie)
  const gagnant = vainqueur(partie)
  const veuf = partie.joueurs.find(
    (j) => j.vivant && partie.amoureux?.includes(j.id) && estImmortel(partie, j.id) && partie.joueurs.some((k) => !k.vivant && partie.amoureux!.includes(k.id)),
  )
  const cartesOubliees = partie.joueurs.length > 0 && sansRoles(partie) && rangEtape(partie) >= ETAPES.findIndex((e) => e.phase === "cartes")
  if (partie.fin || !(maire || gagnant || veuf || cartesOubliees)) return null
  return (
    <section className="fiche">
      <h2>À régler</h2>
      {cartesOubliees && (
        <>
          <p className="dire">Les rôles ne sont pas distribués.</p>
          <p>Le site ne sait pas encore qui est loup ou villageois. Si tu as déjà donné les cartes, note-les plutôt dans l’onglet Rôles.</p>
          <button className="btn second" onClick={() => agir({ type: "distribuer" })}>
            Distribuer au hasard
          </button>
        </>
      )}
      {gagnant && (
        <>
          <p className="dire">D’après les rôles, {VICTOIRE[gagnant]}.</p>
          <p>S’il reste une mort à annoncer, fais-le d’abord. Pour continuer quand même, choisis une étape dans le déroulé.</p>
        </>
      )}
      {maire && !gagnant && (
        <label className="etroite">
          {maire.nom} était Maire et désigne son successeur
          <select value="" onChange={(e) => agir({ type: "maire", joueur: e.target.value })}>
            <option value="">Choisir</option>
            {partie.joueurs
              .filter((j) => j.vivant)
              .map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nom}
                </option>
              ))}
          </select>
        </label>
      )}
      {veuf && <p className="dire">{veuf.nom} a perdu son amour. Son immortalité l’empêche d’en mourir.</p>}
    </section>
  )
}

/** La nuit, un appel à la fois : quoi dire, quoi faire, et ce qu'il faut noter sur le moment. */
function Nuit({ partie, agir }: Omit<Props, "decalage">) {
  const appel = appelEnCours(partie)
  const nom = (id: string) => partie.joueurs.find((j) => j.id === id)?.nom ?? ""
  return (
    <section className="fiche">
      <h2>{appel?.nom ?? NOM_PHASE.nuit}</h2>
      <p className="dire">« {appel?.dire ?? CONDUITE.nuit.dire} »</p>
      <p>{appel?.faire ?? CONDUITE.nuit.faire}</p>
      {appel?.id === "cupidon" && (
        <div className="pouvoir">
          <ChoixPaire
            key={partie.amoureux?.join()}
            partie={partie}
            actuelle={partie.amoureux}
            enregistrer={(paire) => agir({ type: "amoureux", paire })}
          />
        </div>
      )}
      {appel?.id === "amoureux" && (
        <p className="dire">{partie.amoureux ? partie.amoureux.map(nom).join(" et ") : "Reviens à Cupidon pour noter les amoureux."}</p>
      )}
      {appel?.id === "ennemis" && (
        <>
          {partie.duel && <p className="dire">{partie.duel.ennemis.map(nom).join(" et ")}</p>}
          <button
            className="btn second"
            onClick={() => (!partie.duel || confirm("Refaire le tirage des ennemis ?")) && agir({ type: "ennemis", paire: "hasard" })}
          >
            {partie.duel ? "Refaire le tirage" : "Tirer deux ennemis au sort"}
          </button>
        </>
      )}
      {appel && <p className="dire">« {appel.fin} »</p>}
      <ol className="appel">
        {appelsDeNuit(partie).map((a) => (
          <li key={a.id} aria-current={a.id === appel?.id ? "step" : undefined}>
            {a.nom}
          </li>
        ))}
      </ol>
    </section>
  )
}

export function OngletSoiree({ partie, decalage, agir }: Props) {
  const [visible, setVisible] = useState(false)
  const [annonce, setAnnonce] = useState("")
  const conduite = CONDUITE[partie.phase]
  const suite = prochaine(partie)
  const vivants = partie.joueurs.filter((j) => j.vivant)
  const nomDuRole = (id: string | null) =>
    id === null ? "Pas de rôle" : id === VILLAGEOIS ? "Villageois" : (partie.roles.find((r) => r.id === id)?.nom ?? "Pas de rôle")

  const duel = etatDuel(partie)
  /** Ce qui s'ajoute à la carte. Le Maire est public, le reste ne se voit qu'en maintenant. */
  const secrets = (id: string) =>
    [
      nomDuRole(partie.joueurs.find((j) => j.id === id)?.role ?? null),
      partie.lisa?.joueur === id && "Lisa",
      partie.duel?.ennemis.includes(id) && duel?.type === "en-cours" && `Pire ennemi, tour ${duel.numero} sur ${TOURS_DE_DUEL}`,
      estImmortel(partie, id) && "Immortel",
      partie.amoureux?.includes(id) && "Amoureux",
    ]
      .filter(Boolean)
      .join(", ")

  function annoncerMort(id: string, nom: string) {
    if (estImmortel(partie, id) && !confirm(`${nom} est immortel ce tour-ci. Annoncer sa mort quand même ?`)) return
    void agir({ type: "annoncer", joueur: id })
  }

  return (
    <div className="colonnes">
      <section>
        <h2>{nomDuTour(partie.tour)}</h2>
        <ol className="phases">
          {ETAPES.filter((e) => e.tour === partie.tour).map(({ phase, tour }) => (
            <li key={phase}>
              <button aria-current={phase === partie.phase ? "step" : undefined} onClick={() => agir({ type: "etape", phase, tour })}>
                {NOM_PHASE[phase]}
              </button>
            </li>
          ))}
        </ol>
        <label className="etroite">
          Aller à un autre moment
          <select value={rangEtape(partie)} onChange={(e) => agir({ type: "etape", ...ETAPES[Number(e.target.value)]! })}>
            {ETAPES.map((e, i) => (
              <option key={i} value={i}>
                {e.tour ? `Jour ${e.tour} · ` : ""}
                {NOM_PHASE[e.phase]}
              </option>
            ))}
          </select>
        </label>
      </section>

      <div className="pile">
        <Consequences partie={partie} agir={agir} />
        {partie.phase === "nuit" ? (
          <Nuit partie={partie} agir={agir} />
        ) : (
          <section className="fiche">
            <h2>{NOM_PHASE[partie.phase]}</h2>
            <p className="dire">« {conduite.dire} »</p>
            <p>{conduite.faire}</p>
          </section>
        )}
        {partie.phase === "quete" && <PanneauQuete partie={partie} decalage={decalage} agir={agir} />}
        {partie.phase === "quete" && <RecompenseDeQuete partie={partie} agir={agir} />}
        {(partie.phase === "assemblee" || partie.phase === "vote") && <AvantLeVote partie={partie} agir={agir} />}
        <section>
          <h2>
            {vivants.length} {vivants.length > 1 ? "vivants" : "vivant"}
          </h2>
          {partie.joueurs.length === 0 && <p>Ajoute les prénoms dans l’onglet Joueurs.</p>}
          <table>
            <tbody>
              {partie.joueurs.map((j) => (
                <tr key={j.id} className={j.vivant ? "" : "mort"}>
                  <th scope="row">{j.nom}</th>
                  <td>{visible ? secrets(j.id) : !j.vivant ? "Fantôme" : partie.maire === j.id ? "Maire" : ""}</td>
                  <td className="gestes">
                    {j.vivant ? (
                      <button onClick={() => annoncerMort(j.id, j.nom)}>Annoncer sa mort</button>
                    ) : (
                      <button onClick={() => agir({ type: "vivant", joueur: j.id, vivant: true })}>Ranimer</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {partie.joueurs.length > 0 && <Maintenir voir={setVisible}>Maintenir pour voir les rôles</Maintenir>}
        </section>
      </div>

      <section className="action">
        <h2>À l’écran</h2>
        <div className="retour">
          <iframe src="/ecran?retour" title="Ce que montre l'écran projeté" tabIndex={-1} />
        </div>
        {suite && (
          <button className="btn" onClick={() => agir(suite.action)}>
            {suite.texte}
          </button>
        )}
        {partie.annonce && !partie.annonce.camp && !partie.joueurs.find((j) => j.id === partie.annonce!.joueur)?.role && (
          <div className="duo">
            <button className="btn second" onClick={() => agir({ type: "reveler", camp: "village" })}>
              Du village
            </button>
            <button className="btn second" onClick={() => agir({ type: "reveler", camp: "loups" })}>
              Loup-garou
            </button>
          </div>
        )}
        <div className="duo">
          <button className="btn second" disabled={rangEtape(partie) === 0 && partie.v === 0} onClick={() => agir({ type: "precedent" })}>
            Revenir
          </button>
          <button className="btn second" aria-pressed={partie.village} onClick={() => agir({ type: "village", visible: !partie.village })}>
            Le village
          </button>
        </div>
        <button className="btn second" onClick={() => agir({ type: "musique", active: !partie.musique })}>
          {partie.musique ? "Couper le son" : "Remettre le son"}
        </button>
        <form
          onSubmit={async (e) => {
            e.preventDefault()
            if (await agir({ type: "carton", mots: annonce.split("/") })) setAnnonce("")
          }}
        >
          <label>
            Annonce libre, un « / » entre chaque carton
            <input value={annonce} onChange={(e) => setAnnonce(e.target.value)} placeholder="Un loup / est parmi / vous" required />
          </label>
          <button className="btn second">Afficher l’annonce</button>
        </form>
        <details>
          <summary>Finir la partie</summary>
          <div className="duo">
            <button className="btn second" onClick={() => agir({ type: "fin", camp: "village" })}>
              Le village gagne
            </button>
            <button className="btn second" onClick={() => agir({ type: "fin", camp: "loups" })}>
              Les loups gagnent
            </button>
            <button className="btn second" onClick={() => agir({ type: "fin", camp: "amoureux" })}>
              Les amoureux gagnent
            </button>
          </div>
        </details>
        <a href="/ecran" target="_blank" rel="noreferrer">
          Ouvrir l’écran à projeter
        </a>
      </section>
    </div>
  )
}
