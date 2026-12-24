import { describe, expect, it } from "vitest"
import { apresAssemblee, apresNuit, estAMarbella, estImmortel, tirerEnnemis, type Duel } from "./ennemis"
import { tirerCarteDeRetour } from "./retours"
import { votants } from "./votants"

const joueurs = Array.from({ length: 13 }, (_, i) => `j${i + 1}`)
const sans = (...ids: string[]) => joueurs.filter((id) => !ids.includes(id))
const duel: Duel = { ennemis: ["j1", "j2"], issue: null }

describe("tirage des ennemis", () => {
  it("peut donner toutes les paires sauf le couple d'amoureux", () => {
    const nbPaires = 77
    const paires = new Set(
      Array.from({ length: nbPaires }, (_, i) =>
        tirerEnnemis(joueurs, ["j5", "j2"], () => (i + 0.5) / nbPaires).ennemis.join("-"),
      ),
    )
    expect(paires.size).toBe(nbPaires)
    expect(paires.has("j2-j5")).toBe(false)
    expect(paires.has("j2-j3")).toBe(true)
  })
})

describe("duel", () => {
  it("rend le gagnant immortel pendant 2 tours, pas plus", () => {
    const fini = apresAssemblee(duel, 3, "j2", sans("j2"))
    expect([3, 4, 5, 6].map((tour) => estImmortel(fini, "j1", tour))).toEqual([false, true, true, false])
    expect(estImmortel(fini, "j3", 4)).toBe(false)
  })

  it("envoie les deux ennemis à Marbella après 3 assemblées sans gagnant", () => {
    let d = duel
    for (const tour of [1, 2]) d = apresAssemblee(d, tour, null, joueurs)
    expect(d.issue).toBeNull()
    d = apresAssemblee(d, 3, "j9", sans("j9"))
    expect(estAMarbella(d, "j1", 4) && estAMarbella(d, "j2", 4)).toBe(true)
    expect(estAMarbella(d, "j1", 5)).toBe(false)
  })

  it("s'annule si un ennemi meurt la nuit", () => {
    const annule = apresNuit(duel, 2, sans("j2"))
    expect(annule.issue?.type).toBe("annule")
    expect(apresAssemblee(annule, 3, null, sans("j2")).issue?.type).toBe("annule")
  })

  it("ne fait pas de Chad si le gagnant meurt à la même assemblée", () => {
    expect(apresAssemblee(duel, 1, "j2", sans("j1", "j2")).issue?.type).toBe("annule")
  })
})

it("retire le vote à l'Idiot et aux ennemis partis à Marbella, pour une seule assemblée", () => {
  const marbella: Duel = { ennemis: ["j1", "j2"], issue: { type: "marbella", tour: 3 } }
  const idiots = [{ joueur: "j7", tour: 4 }]
  expect(votants(joueurs, 4, idiots, marbella)).toEqual(sans("j1", "j2", "j7"))
  expect(votants(joueurs, 5, idiots, marbella)).toEqual(joueurs)
})

it("remet la carte tirée : elle peut ressortir au retour suivant", () => {
  const cartes = ["Loup", "Villageois", "Cupidon"]
  expect(tirerCarteDeRetour(cartes, () => 0)).toBe("Loup")
  expect(tirerCarteDeRetour(cartes, () => 0)).toBe("Loup")
  expect(tirerCarteDeRetour(cartes, () => 0.99)).toBe("Cupidon")
  expect(() => tirerCarteDeRetour([])).toThrow()
})
