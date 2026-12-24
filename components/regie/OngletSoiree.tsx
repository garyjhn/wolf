"use client"
import { useState } from "react"
import { VILLAGEOIS } from "@/lib/game/contenu"
import { rolesAGagner, type Partie } from "@/lib/game/partie"
import { PHASES, TOUR, type Phase } from "@/lib/game/phases"
import { BLOCAGES_DE_LISA, estImmortel, etatDuel, sansVote } from "@/lib/game/statuts"
import type { Agir } from "../Regie"
import { chiffres, useReste } from "../useReste"
import { Maintenir } from "./Maintenir"

interface Props {
  partie: Partie
  decalage: number
  agir: Agir
}

function prochaine(p: Partie): string | null {
  if (p.carton) return p.carton.index + 1 < p.carton.mots.length ? "Mot suivant" : "Fermer l'annonce"
  if (p.phase === "ouverture") return "Commencer le jour 1"
  const i = (TOUR as readonly Phase[]).indexOf(p.phase)
  if (i < 0) return null
  const suite = TOUR[i + 1]
  return suite ? `Passer à : ${PHASES[suite].nom}` : `Commencer le jour ${p.tour + 1}`
}

function PanneauQuete({ partie, decalage, agir }: Props) {
  const [minutes, setMinutes] = useState("")
  const reste = useReste(partie.timer, decalage)
  const tourne = partie.timer?.fin != null
  return (
    <section>
      <h2>Quête du jour</h2>
      {partie.quetes.length === 0 && <p>Aucune quête pour l’instant. Ajoute-les dans l’onglet Quêtes.</p>}
      <div className="choix">
        {partie.quetes.map((q) => (
          <button
            key={q.id}
            aria-pressed={partie.quete === q.id}
            onClick={() => agir({ type: "quete-choisir", id: partie.quete === q.id ? null : q.id })}
          >
            {q.nom}
            {q.faite && <small>Faite</small>}
          </button>
        ))}
      </div>
      {partie.quete && (
        <>
          <div className="choix">
            <button aria-pressed={partie.ecranQuete === "regle"} onClick={() => agir({ type: "ecran-quete", ecran: "regle" })}>
              Montrer la règle
            </button>
            <button
              aria-pressed={partie.ecranQuete === "timer"}
              disabled={!partie.timer}
              onClick={() => agir({ type: "ecran-quete", ecran: "timer" })}
            >
              Montrer le timer
            </button>
          </div>
          <form
            className="ligne"
            onSubmit={(e) => {
              e.preventDefault()
              void agir({ type: "timer-regler", secondes: Number(minutes.replace(",", ".")) * 60 })
            }}
          >
            <label>
              Durée en minutes
              <input inputMode="decimal" value={minutes} onChange={(e) => setMinutes(e.target.value)} required />
            </label>
            <button className="btn second">Régler</button>
          </form>
          {reste !== null && (
            <div className="ligne">
              <b className="mini-timer">{chiffres(reste).replace(/(..)(..)/, "$1 $2")}</b>
              <button className="btn second" onClick={() => agir({ type: tourne ? "timer-pause" : "timer-lancer" })}>
                {tourne ? "Mettre en pause" : "Lancer"}
              </button>
              <button className="btn second" onClick={() => agir({ type: "timer-ajouter", secondes: 30 })}>
                Ajouter 30 secondes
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
      {!choisi ? (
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
      {partie.maire && <p>En cas d’égalité, {nom(partie.maire)} tranche.</p>}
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

export function OngletSoiree({ partie, decalage, agir }: Props) {
  const [visible, setVisible] = useState(false)
  const [annonce, setAnnonce] = useState("")
  const fiche = PHASES[partie.phase]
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
      partie.duel?.ennemis.includes(id) && duel?.type === "en-cours" && `Pire ennemi, tour ${duel.numero} sur 3`,
      estImmortel(partie, id) && "Immortel",
      partie.amoureux?.includes(id) && "Amoureux",
    ]
      .filter(Boolean)
      .join(", ")

  const amants = partie.joueurs.filter((j) => partie.amoureux?.includes(j.id))
  const survivant = amants.some((j) => !j.vivant) ? amants.find((j) => j.vivant) : undefined

  function annoncerMort(id: string, nom: string) {
    if (estImmortel(partie, id) && !confirm(`${nom} est immortel ce tour-ci. Annoncer sa mort quand même ?`)) return
    void agir({ type: "annoncer", joueur: id })
  }

  return (
    <div className="colonnes">
      <section>
        <h2>Tour {partie.tour}</h2>
        <ol className="phases">
          {(Object.keys(PHASES) as Phase[]).map((phase) => (
            <li key={phase}>
              <button aria-current={phase === partie.phase ? "step" : undefined} onClick={() => agir({ type: "phase", phase })}>
                {PHASES[phase].nom}
              </button>
            </li>
          ))}
        </ol>
      </section>

      <div className="pile">
        <section className="fiche">
          <h2>{fiche.nom}</h2>
          <p className="dire">« {fiche.dire} »</p>
          <p>{fiche.faire}</p>
          {partie.phase === "nuit" && (
            <ol className="appel">
              {partie.roles
                .filter((r) => r.nuit === "chaque" || (r.nuit === "premiere" && partie.tour === 1))
                .filter((r) => vivants.some((j) => j.role === r.id))
                .map((r) => (
                  <li key={r.id}>
                    <b>{r.nom}</b> {r.texte}
                  </li>
                ))}
            </ol>
          )}
        </section>
        {partie.phase === "quete" && <PanneauQuete partie={partie} decalage={decalage} agir={agir} />}
        {partie.phase === "quete" && <RecompenseDeQuete partie={partie} agir={agir} />}
        {partie.phase === "assemblee" && <AvantLeVote partie={partie} agir={agir} />}
        <section>
          <h2>
            {vivants.length} {vivants.length > 1 ? "vivants" : "vivant"}
          </h2>
          {survivant && <p className="dire">{survivant.nom} a perdu son amour et doit mourir aussi.</p>}
          {partie.joueurs.length === 0 && <p>Ajoute les prénoms dans l’onglet Joueurs.</p>}
          <table>
            <tbody>
              {partie.joueurs.map((j) => (
                <tr key={j.id} className={j.vivant ? "" : "mort"}>
                  <th scope="row">{j.nom}</th>
                  <td>{visible ? secrets(j.id) : !j.vivant ? "Fantôme" : partie.maire === j.id ? "Maire" : ""}</td>
                  <td className="gestes">
                    {j.vivant ? (
                      <>
                        {partie.phase === "assemblee" && (
                          <button
                            aria-pressed={partie.designe === j.id}
                            onClick={() => agir({ type: "designer", joueur: partie.designe === j.id ? null : j.id })}
                          >
                            Désigner
                          </button>
                        )}
                        <button onClick={() => annoncerMort(j.id, j.nom)}>Annoncer sa mort</button>
                      </>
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
          <iframe src="/?retour" title="Ce que montre l'écran projeté" tabIndex={-1} />
        </div>
        {suite && (
          <button className="btn" onClick={() => agir({ type: partie.carton ? "carton-avancer" : "suivant" })}>
            {suite}
          </button>
        )}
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
        <a href="/" target="_blank" rel="noreferrer">
          Ouvrir l’écran à projeter
        </a>
      </section>
    </div>
  )
}
