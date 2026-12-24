import { describe, expect, it } from "vitest"
import type { Phase } from "../soiree/deroule"
import { appliquer, nouvellePartie, position, type Action, type Partie } from "./partie"
import { vueEcran, vueTelephone } from "./vues"

const NOMS = ["Ana", "Bo", "Cy", "Dee"]
const A = "telephone-de-ana"
const B = "telephone-de-bo"
const jouer = (p: Partie, ...actions: Action[]) => actions.reduce((etat, a) => appliquer(etat, a, { maintenant: 0, hasard: Math.random }), p)
const etape = (phase: Phase, tour = 0): Action => ({ type: "etape", phase, tour })
const salle = () => {
  const p = jouer(nouvellePartie(), { type: "joueurs", noms: NOMS }, etape("cartes"))
  return { ...p, joueurs: p.joueurs.map((j, i) => ({ ...j, role: i === 0 ? "loup" : "villageois" })) }
}
const [ana, bo, cy] = salle().joueurs.map((j) => j.id) as [string, string, string]
const assis = () => jouer(salle(), { type: "siege-prendre", joueur: ana, jeton: A }, { type: "siege-pret", jeton: A, pret: true }, { type: "siege-prendre", joueur: bo, jeton: B })

describe("téléphones", () => {
  it("donne un prénom à un seul téléphone, qui peut se corriger avant la révélation", () => {
    const p = assis()
    expect(() => jouer(p, { type: "siege-prendre", joueur: ana, jeton: B })).toThrow("déjà pris")
    const change = jouer(p, { type: "siege-prendre", joueur: cy, jeton: B })
    expect(vueTelephone(change, B).moi?.nom).toBe("Cy")
    expect(change.sieges![bo]).toBeUndefined()
    expect(vueTelephone(jouer(p, { type: "siege-lacher", jeton: B }), B).moi).toBeNull()
  })

  it("ne montre à l'écran que qui est prêt, jamais un rôle ni un jeton", () => {
    const vue = vueEcran(assis())
    expect(vue.plan.type).toBe("salle")
    expect(vue.joueurs.map((j) => [j.pris, j.pret])).toEqual([[true, true], [true, false], [false, false], [false, false]])
    expect(JSON.stringify(vue)).not.toContain("telephone-de")
    expect(JSON.stringify(vue)).not.toContain("loup")
  })

  it("n'envoie la carte qu'après l'appel, un joueur à la fois, et jamais celle d'un autre", () => {
    let p = jouer(assis(), { type: "suivant" })
    expect(p.phase).toBe("presentation")
    expect(vueTelephone(p, A).moi).toMatchObject({ tour: "attente", carte: null })
    p = jouer(p, { type: "suivant" })
    expect(vueEcran(p).plan).toMatchObject({ type: "portrait", nom: "Ana" })
    expect(vueTelephone(p, A).moi).toMatchObject({ tour: "maintenant", carte: { id: "loup" } })
    expect(vueTelephone(p, B).moi).toMatchObject({ tour: "attente", carte: null })
    expect(JSON.stringify(vueTelephone(p, B))).not.toContain("loup")
    expect(vueTelephone(p, "inconnu-inconnu").moi).toBeNull()
    p = jouer(p, { type: "suivant" })
    expect(vueTelephone(p, A).moi?.tour).toBe("passe")
    expect(vueTelephone(p, B).moi).toMatchObject({ tour: "maintenant", carte: { id: "villageois" } })
    // Revenir en arrière referme la carte de celui qui n'a plus été appelé.
    expect(vueTelephone(jouer(p, { type: "precedent" }), B).moi?.carte).toBeNull()
    expect(vueTelephone(jouer(p, etape("quete", 1)), B).moi?.carte?.id).toBe("villageois")
  })

  it("ferme les choix une fois la révélation lancée, sauf pour un prénom ouvert par les maîtres du jeu", () => {
    const p = jouer(assis(), etape("quete", 1))
    expect(() => jouer(p, { type: "siege-prendre", joueur: cy, jeton: A })).toThrow("maîtres du jeu")
    expect(() => jouer(p, { type: "siege-prendre", joueur: cy, jeton: "un-autre-onglet" })).toThrow("maîtres du jeu")
    expect(() => jouer(p, { type: "siege-lacher", jeton: A })).toThrow("maîtres du jeu")
    const ouvert = jouer(p, { type: "siege-liberer", joueur: cy })
    expect(() => jouer(ouvert, { type: "siege-prendre", joueur: cy, jeton: A })).toThrow("maîtres du jeu")
    expect(vueTelephone(jouer(ouvert, { type: "siege-prendre", joueur: cy, jeton: "telephone-de-cy" }), "telephone-de-cy").moi?.carte?.id).toBe("villageois")
    const libere = jouer(p, { type: "siege-liberer", joueur: ana })
    expect(vueTelephone(libere, A).moi).toBeNull()
    expect(vueTelephone(jouer(libere, { type: "siege-prendre", joueur: ana, jeton: "nouveau-telephone" }), "nouveau-telephone").moi?.carte?.id).toBe("loup")
  })

  it("oublie les téléphones à la nouvelle partie et pour un prénom retiré", () => {
    expect(jouer(assis(), { type: "nouvelle-partie" }).sieges).toBeUndefined()
    expect(Object.keys(jouer(assis(), { type: "joueurs", noms: ["Bo", "Cy"] }).sieges!)).toEqual([bo])
  })
})

describe("deux maîtres du jeu", () => {
  it("n'avance qu'une fois quand les deux touchent « Suivant » sur la même image", () => {
    const p = jouer(assis(), { type: "suivant" }, { type: "suivant" })
    const de = position(p)
    const apres = jouer(p, { type: "suivant", de }, { type: "suivant", de })
    expect(apres.v).toBe(p.v + 1)
    expect(jouer(apres, { type: "precedent", de })).toBe(apres)
  })
})
