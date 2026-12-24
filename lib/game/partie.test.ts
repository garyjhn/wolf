import { describe, expect, it } from "vitest"
import { appliquer, nouvellePartie, resteDuTimer, rolesAGagner, type Action, type Partie } from "./partie"
import { estImmortel, etatDuel, sansVote } from "./statuts"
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
  it("donne 3 loups, Cupidon et 9 villageois à 13 joueurs, sans les rôles de quête", () => {
    const roles = jouer(a13(), [{ type: "distribuer" }]).joueurs.map((j) => j.role)
    expect(roles.filter((r) => r === "loup")).toHaveLength(3)
    expect(roles.filter((r) => r === "cupidon")).toHaveLength(1)
    expect(roles.filter((r) => r === "villageois")).toHaveLength(9)
  })

  it("refuse s'il y a plus de cartes que de joueurs", () => {
    expect(() => jouer(nouvellePartie(), [{ type: "joueurs", noms: ["A", "B"] }, { type: "distribuer" }])).toThrow(
      "4 cartes pour 2 joueurs",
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
    let p = jouer(a13(), [
      { type: "distribuer" },
      { type: "maire", joueur: "j1" },
      { type: "lisa", joueur: "j2" },
      { type: "ennemis", paire: ["j5", "j6"] },
      { type: "amoureux", paire: ["j7", "j8"] },
      { type: "phase", phase: "reveil" },
      { type: "annoncer", joueur: "j4" },
    ])
    const json = JSON.stringify(vueEcran(p))
    expect(json).not.toMatch(/loup|villageois|cupidon|role|mort|lisa|duel|ennemis|amoureux/)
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

describe("rôles gagnés en quête", () => {
  it("donne le rôle à un simple villageois en vie, une seule fois", () => {
    let p = jouer(a13(), [{ type: "distribuer" }])
    const villageois = p.joueurs.filter((j) => j.role === "villageois").map((j) => j.id)
    p = jouer(p, [{ type: "gagner-role", role: "voyante", joueur: null }])
    const voyante = p.joueurs.filter((j) => j.role === "voyante")
    expect(voyante).toHaveLength(1)
    expect(villageois).toContain(voyante[0]!.id)
    expect(rolesAGagner(p).map((r) => r.id)).toEqual(["sorciere", "petite-fille"])
    expect(() => jouer(p, [{ type: "gagner-role", role: "voyante", joueur: null }])).toThrow("plus à gagner")
  })

  it("n'écrase pas la carte d'un loup", () => {
    const p = jouer(a13(), [{ type: "distribuer" }])
    const loup = p.joueurs.find((j) => j.role === "loup")!.id
    expect(() => jouer(p, [{ type: "gagner-role", role: "voyante", joueur: loup }])).toThrow("simple villageois")
  })
})

describe("pires ennemis", () => {
  const auTour = (p: Partie, tour: number): Partie => ({ ...p, tour, phase: "assemblee" })
  const tuer = (id: string): Action[] => [{ type: "annoncer", joueur: id }, avancer, avancer, avancer, avancer]
  const duel = () => jouer(a13(), [{ type: "ennemis", paire: ["j1", "j2"] }])

  it("rend le gagnant immortel pendant 2 tours, pas plus", () => {
    const p = jouer(auTour(duel(), 3), tuer("j2"))
    expect([3, 4, 5, 6].map((t) => estImmortel(auTour(p, t), "j1"))).toEqual([false, true, true, false])
  })

  it("envoie les deux à Marbella au tour 4, pour une seule assemblée", () => {
    expect([1, 2, 3, 4, 5].map((t) => sansVote(auTour(duel(), t)).length)).toEqual([0, 0, 0, 2, 0])
  })

  it("ne fait pas de gagnant si l'ennemi meurt la nuit", () => {
    const p = jouer({ ...duel(), phase: "reveil" }, tuer("j2"))
    expect(p.duel?.gagnant).toBeNull()
    expect(etatDuel(p)).toEqual({ type: "fini" })
  })

  it("annule la victoire si on ranime l'ennemi éliminé par erreur", () => {
    const p = jouer(auTour(duel(), 1), [...tuer("j2"), { type: "vivant", joueur: "j2", vivant: true }])
    expect(etatDuel(p)).toEqual({ type: "en-cours", numero: 1 })
  })

  it("tire deux joueurs différents", () => {
    for (let i = 0; i < 200; i++) {
      const [a, b] = jouer(a13(), [{ type: "ennemis", paire: "hasard" }]).duel!.ennemis
      expect(a).not.toBe(b)
    }
  })
})

it("laisse Lisa bloquer un vote à 2 assemblées, et changer d'avis avant le vote", () => {
  let p = jouer(a13(), [{ type: "lisa", joueur: "j3" }, { type: "lisa-bloquer", joueur: "j4" }, { type: "lisa-bloquer", joueur: "j5" }])
  expect(sansVote(p).map((s) => s.joueur)).toEqual(["j5"])
  p = jouer({ ...p, tour: 2 }, [{ type: "lisa-bloquer", joueur: "j6" }])
  expect(() => jouer({ ...p, tour: 3 }, [{ type: "lisa-bloquer", joueur: "j7" }])).toThrow("plus de pouvoir")
})
