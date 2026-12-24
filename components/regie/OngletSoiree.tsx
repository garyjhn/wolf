"use client"
import { useState } from "react"
import { VILLAGEOIS } from "@/lib/game/contenu"
import type { Partie } from "@/lib/game/partie"
import { PHASES, TOUR, type Phase } from "@/lib/game/phases"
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

export function OngletSoiree({ partie, decalage, agir }: Props) {
  const [visible, setVisible] = useState(false)
  const [annonce, setAnnonce] = useState("")
  const fiche = PHASES[partie.phase]
  const suite = prochaine(partie)
  const vivants = partie.joueurs.filter((j) => j.vivant)
  const nomDuRole = (id: string | null) =>
    id === null ? "Pas de rôle" : id === VILLAGEOIS ? "Villageois" : (partie.roles.find((r) => r.id === id)?.nom ?? "Pas de rôle")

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
                .filter((r) => r.nuit && r.nombre > 0)
                .map((r) => (
                  <li key={r.id}>
                    <b>{r.nom}</b> {r.texte}
                  </li>
                ))}
            </ol>
          )}
        </section>
        {partie.phase === "quete" && <PanneauQuete partie={partie} decalage={decalage} agir={agir} />}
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
                  <td>{visible ? nomDuRole(j.role) : j.vivant ? "" : "Fantôme"}</td>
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
                        <button onClick={() => agir({ type: "annoncer", joueur: j.id })}>Annoncer sa mort</button>
                      </>
                    ) : (
                      <button onClick={() => agir({ type: "vivant", joueur: j.id, vivant: true })}>Ranimer</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {partie.joueurs.some((j) => j.role) && <Maintenir voir={setVisible}>Maintenir pour voir les rôles</Maintenir>}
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
