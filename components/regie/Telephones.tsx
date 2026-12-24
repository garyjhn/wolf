"use client"
import type { Partie } from "@/lib/game/partie"
import { nombreDePrets, revelationCommencee } from "@/lib/game/sieges"
import type { Agir } from "../Regie"

/** Qui a pris son prénom sur /players, et de quoi le libérer s'il y a eu erreur. */
export function Telephones({ partie, agir }: { partie: Partie; agir: Agir }) {
  const commencee = revelationCommencee(partie)
  return (
    <section>
      <h2>Téléphones</h2>
      <p>
        {nombreDePrets(partie)} prêts sur {partie.joueurs.length}. Les joueurs vont sur{" "}
        <a href="/players" target="_blank" rel="noreferrer">
          /players
        </a>
        .
      </p>
      <table>
        <tbody>
          {partie.joueurs.map((j) => {
            const siege = partie.sieges?.[j.id]
            const pris = Boolean(siege?.jeton)
            return (
              <tr key={j.id}>
                <th scope="row">{j.nom}</th>
                <td>{pris ? (siege!.pret ? "Prêt" : "A choisi") : siege ? "Ouvert" : "Pas encore"}</td>
                <td className="gestes">
                  {(pris || (commencee && !siege)) && (
                    <button
                      onClick={() =>
                        confirm(`${pris ? "Libérer" : "Ouvrir"} le prénom de ${j.nom} ? Le prochain téléphone qui le touche le prend.`) &&
                        agir({ type: "siege-liberer", joueur: j.id })
                      }
                    >
                      {pris ? "Libérer" : "Ouvrir"}
                    </button>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </section>
  )
}
