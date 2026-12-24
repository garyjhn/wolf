"use client"
import { useState } from "react"
import { VILLAGEOIS } from "@/lib/game/contenu"
import { maireMort, vainqueur } from "@/lib/game/consequences"
import { appelsDeNuit } from "@/lib/game/nuit"
import { appelEnCours, plansDe, position, queteDuTour, QUETE_DES_MORTS, rangEtape, rolesAGagner, sansRoles, slideEnCours, type Action, type Partie } from "@/lib/game/partie"
import { DJAMAL, type Quete, QUETE_VIDEO } from "@/lib/game/quetes"
import { cupidonRejoue, dejaLoup, lesMorts, revenantAReveiller } from "@/lib/game/retour"
import { BLOCAGES_DE_LISA, chadAAnnoncer, estEnnemi, estImmortel, etatDuel, sansVote, TOURS_DE_DUEL } from "@/lib/game/statuts"
import { nombreDePrets } from "@/lib/game/sieges"
import { CONDUITE } from "@/lib/soiree/conduite"
import { ETAPES, NOM_PHASE, type Plan } from "@/lib/soiree/deroule"
import { EXPLICATIONS } from "@/lib/soiree/explications"
import { useReste } from "../Chrono"
import type { Agir } from "../Regie"
import { useTimerLocal } from "../useTimerLocal"
import { Maintenir } from "./Maintenir"
import { ChoixJoueur, ChoixPaire } from "./OngletPouvoirs"
import { Telephones } from "./Telephones"

interface Props {
  partie: Partie
  decalage: number
  agir: Agir
}

const VICTOIRE = { village: "le village a gagné", loups: "les loups ont gagné", amoureux: "les amoureux ont gagné" }

const nomDuTour = (tour: number) => (tour === 0 ? "Avant le jour 1" : `Jour ${tour}`)

/** Ce que l'écran va montrer, en mots : le bouton ne dit jamais « image suivante ». */
function afficherPlan(plan: Plan): string {
  switch (plan.type) {
    case "carton":
      return `Afficher « ${plan.texte} »`
    case "scene":
      if (plan.haut === "Quête du jour") return `Afficher la quête « ${plan.bas} »`
      // « Jour 2 », « Nuit 3 » ou « Ce soir » ne disent rien de l'image ; « Les loups » fait partie de la phrase.
      return `Afficher « ${/^(Jour|Nuit|Ce soir)/.test(plan.haut) ? plan.bas : `${plan.haut} ${plan.bas}`} »`
    case "regle":
    case "village":
      return `Afficher « ${plan.titre} »`
    case "grille":
      return "Afficher la grille des objets"
    case "salle":
      return "Afficher le QR code"
    case "chad":
      return "Afficher le Chad"
    case "veto":
      return "Afficher qui ne vote pas"
    case "resultat":
      return "Afficher le résultat de la quête"
    case "portrait":
      return `Afficher ${plan.nom}`
  }
}

/** Le seul bouton plein de la page : ce qui vient juste après. */
function prochaine(p: Partie): { texte: string; action: Action } | null {
  const slide = slideEnCours(p)
  if (slide !== null && EXPLICATIONS[slide + 1]) return { texte: `Slide suivant : ${EXPLICATIONS[slide + 1]!.nom}`, action: { type: "suivant" } }
  if (p.explication != null) return { texte: "Terminer les explications", action: { type: "suivant" } }
  if (p.annonce) {
    const role = p.joueurs.find((j) => j.id === p.annonce!.joueur)?.role
    const chagrin = p.joueurs.find((j) => j.id === p.annonce!.chagrin)
    if (p.annonce.camp || !role)
      return { texte: chagrin ? `Son amour meurt aussi : ${chagrin.nom}` : "Fermer l'annonce", action: { type: "annonce-fermer" } }
    return { texte: "Révéler sa carte", action: { type: "reveler", camp: role === "loup" ? "loups" : "village" } }
  }
  if (p.carton)
    return {
      texte: p.carton.index + 1 < p.carton.mots.length ? `Afficher « ${p.carton.mots[p.carton.index + 1]} »` : "Fermer l'annonce",
      action: { type: "carton-avancer" },
    }
  if (p.chad) return { texte: "Fermer l'annonce", action: { type: "chad", visible: false } }
  if (p.fin) return { texte: "Reprendre la partie", action: { type: "fin", camp: null } }
  if (p.village) return { texte: "Cacher le village", action: { type: "village", visible: false } }
  const total = plansDe(p).length
  if (p.phase === "cartes" && p.joueurs.length) {
    if (sansRoles(p)) return { texte: "Distribuer les rôles au hasard", action: { type: "distribuer" } }
    const prets = nombreDePrets(p)
    return {
      texte: prets === p.joueurs.length ? "Tout le monde est prêt : commencer" : `Commencer quand même (${prets} prêts sur ${p.joueurs.length})`,
      action: { type: "suivant" },
    }
  }
  // Le retour se montre avant tout, même si la nouvelle carte change le résultat.
  if (p.phase === "morts" && p.v + 1 < total) return { texte: "Montrer son retour à l’écran", action: { type: "suivant" } }
  if (p.phase === "election" && p.v + 1 < total) return { texte: "Montrer le Maire à l’écran", action: { type: "suivant" } }
  const gagnant = vainqueur(p)
  if (gagnant) return { texte: `Afficher : ${VICTOIRE[gagnant]}`, action: { type: "fin", camp: gagnant } }
  const chad = chadAAnnoncer(p)
  if (chad) return { texte: `Annoncer : ${p.joueurs.find((j) => j.id === chad)!.nom} est le Chad`, action: { type: "chad", visible: true } }
  if (p.v + 1 < total && p.phase === "presentation") {
    const joueur = p.joueurs[p.v]!
    return { texte: `Appeler ${joueur.nom}${p.sieges?.[joueur.id]?.jeton ? "" : " (sans téléphone)"}`, action: { type: "suivant" } }
  }
  if (p.phase === "nuit") {
    const appel = appelEnCours({ ...p, v: p.v + 1 })
    if (appel) return { texte: `Appeler : ${appel.nom}`, action: { type: "suivant" } }
  }
  if (p.v + 1 < total) return { texte: afficherPlan(plansDe(p)[p.v + 1]!), action: { type: "suivant" } }
  const suite = ETAPES[rangEtape(p) + 1]
  if (!suite) return null
  return {
    texte: suite.tour > p.tour ? `Commencer le jour ${suite.tour}` : `Passer à : ${NOM_PHASE[suite.phase]}`,
    action: { type: "suivant" },
  }
}

const afficher = (secondes: number) => `${Math.floor(secondes / 60)} min ${String(secondes % 60).padStart(2, "0")}`

/** Les notes des maîtres du jeu, une par ligne. Elles restent dans /mj. */
function NotesPrivees({ quete, agir }: { quete: Pick<Quete, "id" | "privee">; agir: Agir }) {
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
              <li key={i}>{ligne}</li>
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

function ChronoMj({ partie, decalage, agir }: Props) {
  const [minutes, setMinutes] = useState("")
  const reste = useReste(useTimerLocal(partie.timer, decalage))
  const tourne = partie.timer?.finA != null
  const lancer = (duree: number) => agir({ type: "timer-lancer", secondes: Math.round(duree * 60) })
  return reste === null ? (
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
    )
}

function PanneauQuete({ partie, decalage, agir }: Props) {
  const quete = queteDuTour(partie)
  const jouee = (id: string) => Object.entries(partie.quetesDuTour).find(([tour, q]) => q === id && Number(tour) !== partie.tour)?.[0]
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
          {/* Les Djamal : pas d'explication, seulement les questions (demande de Jossua). */}
          {quete.id !== DJAMAL && quete.regles.length > 0 && (
            <p>
              <b>À expliquer :</b> {quete.regles.join(" ")} {quete.gain && `À gagner : ${quete.gain}`}
            </p>
          )}
          {quete.id !== DJAMAL && quete.note && <p>{quete.note}</p>}
          <NotesPrivees quete={quete} agir={agir} />
          {quete.objets && (
            <button className="btn second" onClick={() => agir({ type: "grille", cachee: !partie.grilleCachee })}>
              {partie.grilleCachee ? "Montrer les objets" : "Cacher les objets"}
            </button>
          )}
          <ChronoMj partie={partie} decalage={decalage} agir={agir} />
        </>
      )}
    </section>
  )
}

/** Seuls les morts jouent. La carte ne se voit qu'en maintenant le bouton, et jamais à l'écran. */
function QueteDesMorts({ partie, decalage, agir }: Props) {
  const [gagnantChoisi, setGagnant] = useState("")
  const [joueurChoisi, setJoueur] = useState("")
  const [carte, setCarte] = useState("")
  const [visible, setVisible] = useState(false)
  const morts = lesMorts(partie)
  const nomDuRole = (id: string | null) => (id === VILLAGEOIS ? "Villageois" : (partie.roles.find((r) => r.id === id)?.nom ?? "Pas de carte"))
  const retour = partie.retour?.tour === partie.tour ? partie.retour : null
  const revenu = partie.joueurs.find((j) => j.id === retour?.joueur)
  const gagnant = morts.find((j) => j.id === gagnantChoisi)
  const choisitUnAutre = Boolean(gagnant && dejaLoup(gagnant))
  const possibles = morts.filter((j) => !dejaLoup(j))
  const joueur = choisitUnAutre ? possibles.find((j) => j.id === joueurChoisi) : gagnant
  return (
    <section>
      <h2>Quête des morts</h2>
      <NotesPrivees quete={{ id: QUETE_DES_MORTS, privee: partie.noteMorts }} agir={agir} />
      <ChronoMj partie={partie} decalage={decalage} agir={agir} />
      {revenu && retour ? (
        <>
          <p className="dire">{revenu.nom} revient en jeu.</p>
          <p>
            {visible
              ? `Sa carte : ${nomDuRole(revenu.role)}.`
              : `Sa carte reste secrète. La nuit prochaine, réveille d'abord « le revenant » pour la lui montrer.`}
          </p>
          <Maintenir voir={setVisible}>Maintenir pour voir sa carte</Maintenir>
          <button className="discret" onClick={() => confirm(`Annuler le retour de ${revenu.nom} ?`) && agir({ type: "revenir-annuler" })}>
            Annuler ce retour
          </button>
        </>
      ) : morts.length === 0 ? (
        <p>Personne n’est mort : passe à la suite.</p>
      ) : (
        <form
          className="ligne"
          onSubmit={async (e) => {
            e.preventDefault()
            if (gagnant && joueur && (await agir({ type: "revenir", gagnant: gagnant.id, joueur: joueur.id, carte: carte || null }))) {
              setGagnant("")
              setJoueur("")
              setCarte("")
            }
          }}
        >
          <label>
            Qui a gagné, du premier mort au dernier
            <select value={gagnant?.id ?? ""} onChange={(e) => setGagnant(e.target.value)} required>
              <option value="">Choisir</option>
              {morts.map((j) => (
                <option key={j.id} value={j.id}>
                  {j.nom}
                  {j.mort ? ` (${j.mort})` : ""}
                </option>
              ))}
            </select>
          </label>
          {choisitUnAutre && (
            <label>
              {gagnant!.nom} a été loup et choisit qui revient
              <select value={joueur?.id ?? ""} onChange={(e) => setJoueur(e.target.value)} required>
                <option value="">{possibles.length ? "Choisir" : "Personne ne peut revenir"}</option>
                {possibles.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.nom}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            Sa nouvelle carte
            <select value={carte} onChange={(e) => setCarte(e.target.value)}>
              <option value="">Tirage secret parmi les cartes des morts</option>
              {[VILLAGEOIS, ...partie.roles.map((r) => r.id)].map((id) => (
                <option key={id} value={id}>
                  {nomDuRole(id)}
                </option>
              ))}
            </select>
          </label>
          <button className="btn second">Faire revenir</button>
        </form>
      )}
      {!retour && <p>Pour sauter la quête, passe au jour {partie.tour + 1}.</p>}
    </section>
  )
}

function RecompenseDeQuete({ partie, agir, passer }: Omit<Props, "decalage"> & { passer?: () => void }) {
  const roles = rolesAGagner(partie)
  // Rien n'est choisi d'avance, et tout se vide après un don : on ne donne pas deux fois par erreur.
  const [role, setRole] = useState("")
  const [pour, setPour] = useState("")
  const [etat, setEtat] = useState<"libre" | "envoi" | "fait">("libre")
  const choisi = roles.find((r) => r.id === role)
  return (
    <section>
      <h2>Le village a réussi</h2>
      {sansRoles(partie) ? (
        <p className="dire">Distribue d’abord les rôles, en haut de la page.</p>
      ) : roles.length === 0 ? (
        <p>Tous les rôles de quête ont été gagnés.</p>
      ) : (
        <form
          className="ligne"
          onSubmit={async (e) => {
            e.preventDefault()
            if (!choisi || !pour || etat === "envoi") return
            setEtat("envoi")
            if (await agir({ type: "gagner-role", role: choisi.id, joueur: pour === "hasard" ? null : pour })) {
              setRole("")
              setPour("")
              setEtat("fait")
            } else setEtat("libre")
          }}
        >
          <label>
            Rôle gagné
            <select
              value={choisi?.id ?? ""}
              onChange={(e) => {
                setRole(e.target.value)
                setEtat("libre")
              }}
            >
              <option value="">Choisir</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nom}
                </option>
              ))}
            </select>
          </label>
          <label>
            Pour qui
            <select
              value={pour}
              onChange={(e) => {
                setPour(e.target.value)
                setEtat("libre")
              }}
            >
              <option value="">Choisir</option>
              <option value="hasard">Tirage secret, un simple villageois</option>
              {partie.joueurs
                .filter((j) => j.vivant)
                .map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.nom}
                  </option>
                ))}
            </select>
          </label>
          <button className="btn second" disabled={!choisi || !pour || etat === "envoi"}>
            {etat === "fait" ? "Rôle donné ✓" : "Donner le rôle"}
          </button>
        </form>
      )}
      <p>Rien ne s’affiche à l’écran : la nouvelle carte est sur son téléphone. Une fenêtre vous dit qui l’a reçue.</p>
      {passer && (
        <button className="discret" onClick={passer}>
          Continuer sans donner de rôle
        </button>
      )}
    </section>
  )
}

/** Les slides des règles, à montrer à tout moment : la partie reste où elle en est. */
function Explications({ partie, agir }: Omit<Props, "decalage">) {
  const rang = slideEnCours(partie)
  const slide = rang === null ? null : EXPLICATIONS[rang]
  const liste = (
    <div className="choix">
      {EXPLICATIONS.map((e, i) => (
        <button key={e.nom} aria-pressed={i === rang} onClick={() => agir({ type: "explication", rang: i })}>
          {e.nom}
        </button>
      ))}
    </div>
  )
  if (!slide)
    return (
      <section>
        <details>
          <summary>Expliquer les règles à l’écran</summary>
          {liste}
        </details>
      </section>
    )
  return (
    <section className="fiche">
      <h2>{slide.nom}</h2>
      <p className="dire">{partie.roles.find((r) => r.id === slide.role)?.texte ?? slide.memo}</p>
      {liste}
      <button className="btn second" onClick={() => agir({ type: "explication", rang: null })}>
        {partie.explication != null ? "Fermer les explications" : "Passer les explications"}
      </button>
    </section>
  )
}

/** Le vote se fait dans la pièce : ici, on note seulement le résultat. */
function Election({ partie, agir }: Omit<Props, "decalage">) {
  const nom = (id?: string | null) => partie.joueurs.find((j) => j.id === id)?.nom
  const memes = partie.maire !== null && partie.maire === partie.lisa?.joueur
  return (
    <section className="pouvoir">
      <h2>Résultat du vote</h2>
      <ChoixJoueur partie={partie} titre="Premier : Maire" valeur={partie.maire ?? ""} choisir={(id) => agir({ type: "maire", joueur: id || null })} />
      <ChoixJoueur partie={partie} titre="Deuxième : Lisa" valeur={partie.lisa?.joueur ?? ""} choisir={(id) => agir({ type: "lisa", joueur: id || null })} />
      {memes && <p className="dire">{nom(partie.maire)} ne peut pas être Maire et Lisa : change l’un des deux.</p>}
      <p>
        L’écran montre seulement le Maire, quand tu appuies sur le bouton. Lisa pourra bloquer {BLOCAGES_DE_LISA} votes dans la partie, un par assemblée.
      </p>
    </section>
  )
}

function AvantLeVote({ partie }: { partie: Partie }) {
  const nom = (id: string) => partie.joueurs.find((j) => j.id === id)?.nom ?? ""
  const muets = sansVote(partie)
  return (
    <section>
      <h2>Avant le vote</h2>
      {muets.length > 0 && (
        <p className="dire">Ne votent pas : {muets.map((m) => `${nom(m.joueur)} (${m.raison})`).join(", ")}</p>
      )}
      <Intouchable partie={partie} />
      {partie.maire && !maireMort(partie) && <p>En cas d’égalité, {nom(partie.maire)} tranche.</p>}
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
  const cartesOubliees = partie.joueurs.length > 0 && sansRoles(partie) && rangEtape(partie) > ETAPES.findIndex((e) => e.phase === "cartes")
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

/** Au réveil et au vote, tant que personne n'est parti, c'est la seule chose à faire. */
function attendUnDepart(p: Partie): boolean {
  if (p.phase !== "reveil" && p.phase !== "vote") return false
  if (p.annonce || p.carton || p.fin || p.village || p.explication != null || vainqueur(p)) return false
  const moment = p.phase === "reveil" ? `nuit ${p.tour}` : `vote du jour ${p.tour}`
  return p.joueurs.length > 0 && !p.joueurs.some((j) => !j.vivant && j.mort?.endsWith(moment))
}

/** Les prénoms en gros, en haut : on touche celui qui part. */
function QuiPart({ partie, choisir, personne }: { partie: Partie; choisir: (id: string, nom: string) => void; personne: () => void }) {
  return (
    <section className="fiche">
      <h2>{partie.phase === "reveil" ? "Qui est mort cette nuit ?" : "Qui est éliminé ?"}</h2>
      <div className="noms">
        {partie.joueurs
          .filter((j) => j.vivant)
          .map((j) => {
            const chad = estImmortel(partie, j.id)
            return (
              <button
                key={j.id}
                className="btn second"
                data-chad={chad || undefined}
                // Le présentateur garde le dernier mot, mais pas par mégarde.
                onClick={() => (!chad || confirm(`${j.nom} est le Chad, intouchable. L’éliminer quand même ?`)) && choisir(j.id, j.nom)}
              >
                {j.nom}
                {chad && <small>Chad, intouchable</small>}
              </button>
            )
          })}
      </div>
      <Intouchable partie={partie} />
      <button className="btn second" onClick={personne}>
        Personne : continuer
      </button>
    </section>
  )
}

/** Le rappel du Chad, la nuit et au vote. */
function Intouchable({ partie }: { partie: Partie }) {
  const chad = partie.joueurs.find((j) => estImmortel(partie, j.id))
  if (!chad) return null
  return <p className="dire">{chad.nom} est le Chad : ni les loups ni l’assemblée ne peuvent l’éliminer.</p>
}

/** La vidéo se joue sur le projecteur : d'ici on la lance, on la relance ou on l'arrête. */
function VideoDuQuiz({ partie, agir }: Omit<Props, "decalage">) {
  const lancee = partie.video?.tour === partie.tour
  return (
    <section className="fiche">
      <h2>Vidéo du quiz</h2>
      {!partie.videoPrete ? (
        <p className="alerte">Le projecteur n’a pas encore la vidéo. Elle arrive seule ; sinon, rechargez sa page.</p>
      ) : partie.videoSouci === "son" ? (
        <p className="alerte">La vidéo joue sans le son : touchez l’écran projeté pour l’entendre.</p>
      ) : partie.videoSouci === "fichier" ? (
        <p className="alerte">Le projecteur ne lit pas ce fichier. Lancez-la depuis l’ordi, hors du site.</p>
      ) : (
        partie.video?.joue && <p>Elle se joue à l’écran, puis la quête revient toute seule.</p>
      )}
      <div className="noms">
        <button className="btn second" onClick={() => agir({ type: "video", lancer: true })}>
          {lancee ? "Relancer la vidéo" : "Lancer la vidéo"}
        </button>
        {lancee && (
          <button className="btn second" onClick={() => agir({ type: "video", lancer: false })}>
            Arrêter la vidéo
          </button>
        )}
      </div>
    </section>
  )
}

/** La fin d'une quête : on dit au mur si elle est gagnée, pour ne rien oublier. */
function ResultatDeQuete({ agir, passer }: { agir: Agir; passer: () => void }) {
  return (
    <section className="fiche">
      <h2>Résultat de la quête</h2>
      <div className="noms">
        <button className="btn" onClick={() => agir({ type: "quete-resultat", gagnee: true })}>
          Gagnée
        </button>
        <button className="btn second" onClick={() => agir({ type: "quete-resultat", gagnee: false })}>
          Perdue
        </button>
      </div>
      <button className="discret" onClick={passer}>
        Passer sans annoncer
      </button>
    </section>
  )
}

/** Au début de l'assemblée : qui est privé de vote. Lisa reste secrète, l'écran ne montre que le résultat. */
function Veto({ partie, agir }: Omit<Props, "decalage">) {
  const lisa = partie.lisa!
  const bloque = lisa.bloques.find((b) => b.tour === partie.tour)
  const vivante = partie.joueurs.some((j) => j.id === lisa.joueur && j.vivant)
  const peut = vivante && (bloque !== undefined || lisa.bloques.length < BLOCAGES_DE_LISA)
  const muets = sansVote(partie).flatMap((m) => partie.joueurs.filter((j) => j.id === m.joueur && j.vivant).map((j) => j.nom))
  return (
    <section className="fiche">
      <h2>Lisa : qui ne vote pas ?</h2>
      {!peut ? (
        <p>{vivante ? "Lisa n’a plus de blocage." : "Lisa est morte."}</p>
      ) : (
        <>
          <div className="noms">
            {partie.joueurs
              .filter((j) => j.vivant)
              .map((j) => (
                <button key={j.id} className="btn second" aria-pressed={bloque?.joueur === j.id} onClick={() => agir({ type: "lisa-bloquer", joueur: j.id })}>
                  {j.nom}
                </button>
              ))}
          </div>
          <button className="btn second" onClick={() => agir({ type: "lisa-bloquer", joueur: null })}>
            Personne
          </button>
        </>
      )}
      <p className="dire">
        L’écran dira : {muets.length === 0 ? "tout le monde vote." : `${muets.join(" et ")} ${muets.length > 1 ? "ne votent pas" : "ne vote pas"}.`}
      </p>
    </section>
  )
}

/** La nuit, un appel à la fois : quoi dire, quoi faire, et ce qu'il faut noter sur le moment. */
function Nuit({ partie, agir }: Omit<Props, "decalage">) {
  const appel = appelEnCours(partie)
  const revenant = revenantAReveiller(partie)
  const nom = (id: string) => partie.joueurs.find((j) => j.id === id)?.nom ?? ""
  // Pour que personne ne cherche la Sorcière : un rôle qui ne se gagne qu'en quête peut n'être à personne.
  const appeles = appelsDeNuit(partie).map((a) => a.id)
  const sansCarte = sansRoles(partie)
    ? []
    : partie.roles.filter((r) => (r.nuit === "chaque" || (r.nuit === "premiere" && partie.tour === 1)) && !appeles.includes(r.id)).map((r) => r.nom)
  return (
    <section className="fiche">
      <h2>{appel?.nom ?? NOM_PHASE.nuit}</h2>
      {appel?.reveilles && (
        <p className="vrai-faux" data-faux={appel.reveilles.length === 0 || undefined}>
          {appel.reveilles.length ? `Vrai appel : ${appel.reveilles.join(", ")}` : "Faux appel : attends 10 secondes"}
        </p>
      )}
      {!appel && revenant && <p className="vrai-faux">Cette nuit, commence par réveiller le revenant : {revenant.nom}</p>}
      <p className="dire">« {appel?.dire ?? CONDUITE.nuit.dire} »</p>
      <p>{appel?.faire ?? CONDUITE.nuit.faire}</p>
      {(appel?.id === "cupidon" || (appel?.id === "revenant" && cupidonRejoue(partie))) && (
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
      <Intouchable partie={partie} />
      {sansCarte.length > 0 && <p>Pas d’appel pour {sansCarte.join(" ni ")} : personne en vie n’a la carte.</p>}
      <ol className="appel">
        {appelsDeNuit(partie).map((a) => (
          <li key={a.id} aria-current={a.id === appel?.id ? "step" : undefined}>
            {a.nom}
            {a.reveilles?.length === 0 && " (faux appel)"}
          </li>
        ))}
      </ol>
    </section>
  )
}

export function OngletSoiree({ partie, decalage, agir }: Props) {
  const [visible, setVisible] = useState(false)
  const [annonce, setAnnonce] = useState("")
  /** Sur téléphone, l'aperçu et les réglages restent repliés. */
  const [plus, setPlus] = useState(false)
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
      estEnnemi(partie, id) && duel?.type === "en-cours" && `Pire ennemi, tour ${duel.numero} sur ${TOURS_DE_DUEL}`,
      estImmortel(partie, id) && "Immortel",
      partie.joueurs.find((j) => j.id === id)?.vies && "Revenant",
      partie.amoureux?.includes(id) && "Amoureux",
    ]
      .filter(Boolean)
      .join(", ")

  function annoncerMort(id: string, nom: string) {
    // La mort s'affiche aussitôt au mur : on confirme, un pouce part vite.
    const question = estImmortel(partie, id) ? `${nom} est immortel ce tour-ci. Annoncer sa mort quand même ?` : `Annoncer la mort de ${nom} ?`
    if (confirm(question)) void agir({ type: "annoncer", joueur: id })
  }

  /** Avec la position vue : l'autre maître du jeu a peut-être déjà avancé. */
  const avancer = (action: Action) =>
    agir(action.type === "suivant" || action.type === "precedent" || action.type === "carton-avancer" || action.type === "annonce-fermer" ? { ...action, de: position(partie) } : action)

  const attend = attendUnDepart(partie)
  /** La quête choisie ou jouée ce jour-là, pour s'y retrouver dans le menu. */
  const nomDeQuete = (tour: number) => {
    const quete = partie.quetes.find((q) => q.id === partie.quetesDuTour[tour])
    return quete ? ` : ${quete.nom}` : ""
  }
  const enQuete = partie.phase === "quete" && !partie.annonce && !partie.carton && !partie.fin && !partie.village && partie.explication == null
  const gagnee = partie.resultats?.[partie.tour]
  const quiz = enQuete && queteDuTour(partie)?.id === QUETE_VIDEO
  const lancee = partie.video?.tour === partie.tour
  const aLancer = quiz && !lancee && gagnee === undefined && Boolean(partie.videoPrete) && partie.v + 1 >= plansDe(partie).length
  const aAnnoncer = !aLancer && enQuete && gagnee === undefined && partie.v + 1 >= plansDe(partie).length
  const aRecompenser = enQuete && gagnee === true && !partie.recompenses?.includes(partie.tour) && !sansRoles(partie) && rolesAGagner(partie).length > 0
  /** Ce qui attend en haut de la page passe avant l'étape suivante. */
  const aFaire = attend
    ? partie.phase === "reveil"
      ? "Choisir la victime ↑"
      : "Choisir l’éliminé ↑"
    : aAnnoncer
      ? "Annoncer le résultat ↑"
      : aRecompenser
        ? "Donner le rôle gagné ↑"
        : null
  const passer = () => void (suite && avancer(suite.action))
  const [occupe, setOccupe] = useState(false)
  async function suivre(action: Action) {
    setOccupe(true)
    await avancer(action)
    setTimeout(() => setOccupe(false), 500)
  }
  const enCoursDeJeu = partie.fin !== null || rangEtape(partie) > ETAPES.findIndex((e) => e.phase === "presentation")

  async function nouvellesCartes() {
    if (!confirm(`Effacer la partie en cours (${nomDuTour(partie.tour)}) et revenir aux cartes ? Les prénoms restent.`)) return
    if (await agir({ type: "nouvelle-partie" })) await agir({ type: "etape", phase: "cartes", tour: 0 })
    window.scrollTo(0, 0)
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
          Changer d’étape
          <select value={rangEtape(partie)} onChange={(e) => agir({ type: "etape", ...ETAPES[Number(e.target.value)]! })}>
            {ETAPES.map((e, i) => (
              <option key={i} value={i}>
                {e.tour ? `Jour ${e.tour} · ` : ""}
                {NOM_PHASE[e.phase]}
                {e.phase === "quete" && nomDeQuete(e.tour)}
              </option>
            ))}
          </select>
        </label>
        {enCoursDeJeu && (
          <button className="btn second recommencer" onClick={nouvellesCartes}>
            Nouvelle partie : les cartes
          </button>
        )}
      </section>

      <div className="pile">
        {attend && <QuiPart partie={partie} choisir={annoncerMort} personne={passer} />}
        {quiz && !lancee && <VideoDuQuiz partie={partie} agir={agir} />}
        {aAnnoncer && <ResultatDeQuete agir={agir} passer={passer} />}
        {quiz && lancee && <VideoDuQuiz partie={partie} agir={agir} />}
        {aRecompenser && <RecompenseDeQuete partie={partie} agir={agir} passer={passer} />}
        {partie.phase === "assemblee" && partie.lisa && partie.v <= 1 && <Veto partie={partie} agir={agir} />}
        {slideEnCours(partie) !== null && <Explications partie={partie} agir={agir} />}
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
        {(partie.phase === "cartes" || partie.phase === "presentation") && <Telephones partie={partie} agir={agir} />}
        {partie.phase === "election" && <Election partie={partie} agir={agir} />}
        {partie.phase === "morts" && <QueteDesMorts partie={partie} decalage={decalage} agir={agir} />}
        {partie.phase === "quete" && <PanneauQuete partie={partie} decalage={decalage} agir={agir} />}
        {partie.phase === "quete" && gagnee === true && !aRecompenser && <RecompenseDeQuete partie={partie} agir={agir} />}
        {(partie.phase === "assemblee" || partie.phase === "vote") && <AvantLeVote partie={partie} />}
        {slideEnCours(partie) === null && <Explications partie={partie} agir={agir} />}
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
                      <button onClick={() => annoncerMort(j.id, j.nom)}>Éliminer</button>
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

      <section className={plus ? "action ouvert" : "action"}>
        <h2>À l’écran</h2>
        <div className="retour">
          <iframe src="/ecran?retour" title="Ce que montre l'écran projeté" tabIndex={-1} loading="lazy" />
        </div>
        {/* Sur téléphone, cette barre reste sous le pouce. */}
        <div className="barre">
          {partie.annonce && !partie.annonce.camp && !partie.joueurs.find((j) => j.id === partie.annonce!.joueur)?.role && (
            <div className="duo camps-mj">
              <button className="btn second" onClick={() => agir({ type: "reveler", camp: "village" })}>
                Du village
              </button>
              <button className="btn second" onClick={() => agir({ type: "reveler", camp: "loups" })}>
                Loup-garou
              </button>
            </div>
          )}
          <button
            className="btn second revenir"
            aria-label="Revenir"
            disabled={partie.explication == null && rangEtape(partie) === 0 && partie.v === 0}
            onClick={() => avancer({ type: "precedent" })}
          >
            ←
          </button>
          {aLancer ? (
            <button className="btn suite" disabled={occupe} onClick={() => void avancer({ type: "video", lancer: true })}>
              Lancer la vidéo
            </button>
          ) : aFaire ? (
            <button className="btn suite" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
              {aFaire}
            </button>
          ) : (
            suite && (
              <button className="btn suite" disabled={occupe} onClick={() => void suivre(suite.action)}>
                {suite.texte}
              </button>
            )
          )}
          <button className="btn second village-mj" aria-pressed={partie.village} onClick={() => agir({ type: "village", visible: !partie.village })}>
            Village
          </button>
        </div>
        <button className="btn second deplier" aria-expanded={plus} onClick={() => setPlus(!plus)}>
          {plus ? "Replier" : "Écran, son, annonce"}
        </button>
        <div className="plus">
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
        </div>
      </section>
    </div>
  )
}
