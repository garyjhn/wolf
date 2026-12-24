"use client"
import { VILLAGEOIS } from "@/lib/game/contenu"
import type { Joueur, Partie } from "@/lib/game/partie"
import { BLOCAGES_DE_LISA, estEnnemi, estImmortel, etatDuel, TOURS_DE_DUEL, type Paire } from "@/lib/game/statuts"

/** Tout ce qu'il faut savoir sur chacun, d'un coup d'œil. Rien ne se change ici, et tout est secret. */
export function OngletQui({ partie }: { partie: Partie }) {
  const { joueurs, amoureux, lisa, maire } = partie
  const duel = etatDuel(partie)
  const ennemis = partie.duel?.ennemis ?? null
  const nom = (id?: string | null) => joueurs.find((j) => j.id === id)?.nom ?? ""
  const autre = (paire: Paire | null, id: string) => (paire?.includes(id) ? nom(paire.find((p) => p !== id)) : null)
  const nomDuRole = (id: string | null) =>
    id === VILLAGEOIS ? "Villageois" : (partie.roles.find((r) => r.id === id)?.nom ?? "Pas encore de rôle")

  const liens = (j: Joueur) =>
    [
      maire === j.id && "Maire",
      lisa?.joueur === j.id && "Lisa",
      amoureux?.includes(j.id) && `Amoureux : ${autre(amoureux, j.id)}`,
      estEnnemi(partie, j.id) && `Pire ennemi : ${autre(ennemis, j.id)}`,
      estImmortel(partie, j.id) && "Immortel",
      ...(j.vies ?? []).map((v) => `Revenant, avant : ${nomDuRole(v.role)}${v.mort ? `, mort ${v.mort}` : ""}`),
    ]
      .filter(Boolean)
      .join(", ")

  const vivants = joueurs.filter((j) => j.vivant)
  const morts = joueurs.filter((j) => !j.vivant)
  // Les loups d'abord, puis les rôles dans l'ordre de l'onglet Rôles, les villageois et ceux qui n'ont rien.
  const ordre = ["loup", ...partie.roles.map((r) => r.id).filter((id) => id !== "loup"), VILLAGEOIS, null]
  const groupes = ordre.map((role) => ({ role, membres: vivants.filter((j) => j.role === role) })).filter((g) => g.membres.length > 0)

  const suiviDuDuel =
    duel?.type === "en-cours"
      ? `Assemblée ${duel.numero} sur ${TOURS_DE_DUEL}.`
      : duel?.type === "immortel"
        ? `${nom(duel.joueur)} a gagné et reste immortel pour l'instant.`
        : duel?.type === "marbella"
          ? "À Marbella : ils ne votent pas à cette assemblée."
          : "Le duel est terminé."

  if (joueurs.length === 0) return <p>Ajoute les prénoms dans l’onglet Joueurs.</p>
  return (
    <div className="etroit qui">
      <section>
        <h2>Vivants ({vivants.length})</h2>
        {groupes.map(({ role, membres }) => (
          <div key={role ?? "aucun"} className="groupe" data-role={role ?? undefined}>
            <h3>
              {nomDuRole(role)} ({membres.length})
            </h3>
            <ul>
              {membres.map((j) => (
                <li key={j.id}>
                  <b>{j.nom}</b> {liens(j)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>
      <div className="pile">
        <section>
          <h2>Liens</h2>
          <dl>
            <dt>Amoureux</dt>
            <dd>{amoureux ? amoureux.map(nom).join(" et ") : "Pas encore désignés"}</dd>
            <dt>Pires ennemis</dt>
            <dd>
              {ennemis ? ennemis.map(nom).join(" et ") : "Pas encore tirés au sort"}
              {ennemis && <small>{suiviDuDuel}</small>}
            </dd>
            <dt>Maire</dt>
            <dd>{nom(maire) || "Pas encore élu"}</dd>
            <dt>Lisa</dt>
            <dd>
              {nom(lisa?.joueur) || "Pas encore choisie"}
              {lisa && (
                <small>
                  Votes bloqués : {lisa.bloques.length} sur {BLOCAGES_DE_LISA}
                </small>
              )}
            </dd>
          </dl>
        </section>
        <section>
          <h2>Morts ({morts.length})</h2>
          {morts.length === 0 && <p>Personne pour l’instant.</p>}
          <ul>
            {morts.map((j) => (
              <li key={j.id}>
                <b>{j.nom}</b> {[nomDuRole(j.role), j.mort, liens(j)].filter(Boolean).join(", ")}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
