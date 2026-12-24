import { describe, expect, it } from "vitest"
import { appliquer, nouvellePartie, resteDuTimer, type Action, type Partie } from "./partie"
import { vueEcran } from "./vues"

const NOMS = Array.from({ length: 13 }, (_, i) => `Joueur ${i + 1}`)
const jouer = (p: Partie, actions: Action[], maintenant = 0) =>
  actions.reduce((etat, a) => appliquer(etat, a, { maintenant, hasard: Math.random }), p)
const a13 = () => jouer(nouvellePartie(), [{ type: "joueurs", noms: NOMS }])
const avancer: Action = { type: "carton-avancer" }

describe("déroulé", () => {
  it("enchaîne un tour complet, puis annonce le jour suivant", () => {
    let p = a13()
    const vues: string[] = []
    for (let i = 0; i < 6; i++) {
      p = jouer(p, [{ type: "suivant" }])
      vues.push(`${p.tour} ${p.phase}`)
    }
    expect(vues).toEqual(["1 libre", "1 nuit", "1 reveil", "1 quete", "1 assemblee", "2 libre"])
    expect(vueEcran(p).carton?.mot).toBe("Jour 2")
  })
})

describe("distribution", () => {
  it("donne 3 loups et 10 villageois à 13 joueurs", () => {
    const roles = jouer(a13(), [{ type: "distribuer" }]).joueurs.map((j) => j.role)
    expect(roles.filter((r) => r === "loup")).toHaveLength(3)
    expect(roles.filter((r) => r === "villageois")).toHaveLength(10)
  })

  it("refuse s'il y a plus de cartes que de joueurs", () => {
    expect(() => jouer(nouvellePartie(), [{ type: "joueurs", noms: ["A", "B"] }, { type: "distribuer" }])).toThrow(
      "3 cartes pour 2 joueurs",
    )
  })

  it("garde rôle et état des joueurs quand la liste change", () => {
    const p = jouer(a13(), [{ type: "distribuer" }, { type: "vivant", joueur: "j2", vivant: false }])
    const apres = jouer(p, [{ type: "joueurs", noms: [...NOMS.slice(1), "Nouveau"] }])
    expect(apres.joueurs[0]).toEqual(p.joueurs[1])
    expect(new Set(apres.joueurs.map((j) => j.id)).size).toBe(13)
  })
})

describe("écran projeté", () => {
  it("ne reçoit ni rôle, ni nom de la victime avant le dernier mot", () => {
    let p = jouer(a13(), [{ type: "distribuer" }, { type: "phase", phase: "reveil" }, { type: "annoncer", joueur: "j4" }])
    const json = JSON.stringify(vueEcran(p))
    expect(json).not.toMatch(/loup|villageois|role|mort/)
    expect(vueEcran(p).carton?.mot).toBe("Cette nuit")
    p = jouer(p, [avancer, avancer, avancer])
    expect(vueEcran(p).carton).toMatchObject({ mot: "Joueur 4", dernier: true })
    expect(p.joueurs[3]?.vivant).toBe(true)
    p = jouer(p, [avancer])
    expect(p.carton).toBeNull()
    expect(p.joueurs[3]?.vivant).toBe(false)
  })

  it("ne reçoit la quête que pendant la phase de quête", () => {
    const quete = { id: "q", nom: "Test", regle: ["Une ligne"], faite: false }
    const p = jouer(a13(), [{ type: "quete-enregistrer", quete }, { type: "quete-choisir", id: "q" }])
    expect(vueEcran(p).quete).toBeNull()
    expect(vueEcran(jouer(p, [{ type: "phase", phase: "quete" }])).quete?.nom).toBe("Test")
  })
})

it("met le timer en pause et ajoute du temps sans en perdre", () => {
  let p = jouer(a13(), [{ type: "timer-regler", secondes: 60 }, { type: "timer-lancer" }], 1000)
  expect(resteDuTimer(p.timer!, 21_000)).toBe(40_000)
  p = jouer(p, [{ type: "timer-pause" }], 21_000)
  expect(resteDuTimer(p.timer!, 99_000)).toBe(40_000)
  p = jouer(p, [{ type: "timer-ajouter", secondes: 30 }, { type: "timer-lancer" }], 100_000)
  expect(resteDuTimer(p.timer!, 110_000)).toBe(60_000)
})

it("recommence en gardant joueurs, rôles et quêtes", () => {
  const p = jouer(a13(), [{ type: "distribuer" }, { type: "vivant", joueur: "j1", vivant: false }, { type: "nouvelle-partie" }])
  expect(p.phase).toBe("ouverture")
  expect(p.joueurs).toHaveLength(13)
  expect(p.joueurs.every((j) => j.vivant && j.role === null)).toBe(true)
})
