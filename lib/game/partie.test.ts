import { describe, expect, it } from "vitest"
import { appelEnCours, appliquer, nouvellePartie, resteDuTimer, rolesAGagner, type Action, type Partie } from "./partie"
import type { Phase } from "../soiree/deroule"
import { maireMort, vainqueur } from "./consequences"
import { bilan, djamalDuTour } from "./djamal"
import { appelsDeNuit } from "./nuit"
import { QUETES, QUETES_EN_RESERVE, renommer } from "./quetes"
import { estImmortel, etatDuel, sansVote } from "./statuts"
import { vueEcran } from "./vues"

const NOMS = Array.from({ length: 13 }, (_, i) => `Joueur ${i + 1}`)
const jouer = (p: Partie, actions: Action[], maintenant = 0) =>
  actions.reduce((etat, a) => appliquer(etat, a, { maintenant, hasard: Math.random }), p)
const a13 = () => jouer(nouvellePartie(), [{ type: "joueurs", noms: NOMS }])
const etape = (phase: Phase, tour: number): Action => ({ type: "etape", phase, tour })

describe("déroulé", () => {
  it("suit les étapes de lib/soiree/deroule.ts, plan par plan, et revient en arrière", () => {
    let p = a13()
    const vues = [`${p.tour} ${p.phase}`]
    while (p.tour < 2) {
      p = jouer(p, [{ type: "suivant" }])
      const ici = `${p.tour} ${p.phase}`
      if (vues.at(-1) !== ici) vues.push(ici)
    }
    expect(vues).toEqual(["0 accueil", "0 regles", "0 cartes", "0 presentation", "1 quete", "1 nuit", "1 reveil", "2 quete"])
    expect(vueEcran(p).plan).toEqual({ type: "carton", texte: "Jour 2" })
    p = jouer(p, [{ type: "precedent" }])
    expect(p.phase).toBe("reveil")
  })

  it("présente chaque joueur, dans l'ordre de la liste, avant le jour 1", () => {
    let p = jouer(a13(), [etape("presentation", 0)])
    const noms: string[] = []
    for (p = jouer(p, [{ type: "suivant" }]); p.phase === "presentation"; p = jouer(p, [{ type: "suivant" }])) {
      const { plan } = vueEcran(p)
      if (plan.type === "portrait") noms.push(plan.nom)
    }
    expect(noms).toEqual(NOMS)
    expect(vueEcran(p).plan).toEqual({ type: "carton", texte: "Jour 1" })
  })

  it("renomme Les Amours dans une partie déjà commencée, sans écraser un texte réécrit", () => {
    const vieille = { id: "amours", nom: "Les Amours", regles: ["3 joueurs s'isolent.", "Ils choisissent un nom en réponse à une question.", "Devinez lequel."], note: "x" }
    expect(renommer([vieille])[0]).toMatchObject({ id: "amours", nom: "Les Djamal", note: QUETES[0]!.note, regles: QUETES[0]!.regles })
    expect(renommer([{ ...vieille, regles: ["À moi."] }])[0]).toMatchObject({ nom: "Les Djamal", regles: ["À moi."] })
    expect(QUETES[0]!.regles).toHaveLength(2)
    const tailles = { id: "tailles", nom: "Le classement par taille", regles: ["Restez assis."] }
    expect(renommer([tailles])[0]).toEqual({ ...tailles, nom: "Les pyramides de Kellogg's" })
    expect(renommer([{ ...tailles, nom: "À moi" }])[0]!.nom).toBe("À moi")
  })

  it("montre l'image de la quête du jour, ou l'image commune pour une quête ajoutée", () => {
    const image = (p: Partie) => {
      const { plan } = vueEcran({ ...p, v: 1 })
      return plan.type === "scene" ? plan.scene : null
    }
    const p = jouer(a13(), [etape("quete", 1), { type: "quete-choisir", id: "tailles" }])
    expect(image(p)).toBe("quete-tailles")
    const ajoutee = jouer(p, [{ type: "quete-enregistrer", quete: { id: "neuve", nom: "Neuve", regles: ["Jouez."] } }, { type: "quete-choisir", id: "neuve" }])
    expect(image(ajoutee)).toBe("quete")
  })

  it("propose une quête différente chaque jour", () => {
    const p = jouer(a13(), [etape("quete", 1), etape("quete", 2), etape("quete", 3)])
    expect(new Set(Object.values(p.quetesDuTour)).size).toBe(3)
  })
})

it("garde pour /mj l'aide-mémoire de la quête, même après une modification", () => {
  const p = jouer(a13(), [etape("quete", 1), { type: "suivant" }, { type: "suivant" }])
  const quete = p.quetes[0]!
  expect(quete.note).toBeTruthy()
  expect(JSON.stringify(vueEcran(p))).not.toContain(quete.regles[0])
  expect(JSON.stringify(vueEcran(p))).not.toContain(quete.note)
  const { note: _, ...saisie } = quete
  expect(jouer(p, [{ type: "quete-enregistrer", quete: saisie }]).quetes[0]?.note).toBe(quete.note)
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
  it("ne reçoit aucun rôle, ni le camp du mort avant qu'il soit révélé", () => {
    let p = jouer(a13(), [
      { type: "distribuer" },
      { type: "maire", joueur: "j1" },
      { type: "lisa", joueur: "j2" },
      { type: "ennemis", paire: ["j5", "j6"] },
      { type: "amoureux", paire: ["j7", "j8"] },
      etape("reveil", 2),
      { type: "annoncer", joueur: "j4" },
    ])
    expect(JSON.stringify(vueEcran(p))).not.toMatch(/loup|villageois|cupidon|role|maire|lisa|duel|ennemis|amoureux/)
    expect(vueEcran(p).annonce).toEqual({ nom: "Joueur 4", quand: "Cette nuit", camp: null })
    expect(p.joueurs[3]?.vivant).toBe(false)
    p = jouer(p, [{ type: "reveler", camp: "loups" }])
    expect(vueEcran(p).annonce?.camp).toBe("loups")
  })

  it("ne reçoit plus les objets une fois cachés", () => {
    let p = jouer({ ...a13(), quetes: QUETES_EN_RESERVE }, [etape("quete", 1), { type: "quete-choisir", id: "objets" }])
    for (let i = 0; i < 5 && vueEcran(p).plan.type !== "grille"; i++) p = jouer(p, [{ type: "suivant" }])
    expect(vueEcran(p).grille).toContain("Bougie")
    expect(vueEcran(jouer(p, [{ type: "grille", cachee: true }])).grille.join("")).toBe("")
  })
})

it("met le chrono en pause et ajoute du temps sans en perdre", () => {
  let p = jouer(a13(), [etape("quete", 1), { type: "timer-lancer", secondes: 60 }], 1000)
  expect(vueEcran(p).plan).toMatchObject({ type: "scene", haut: "Quête du jour" })
  expect(resteDuTimer(p.timer!, 21_000)).toBe(40_000)
  p = jouer(p, [{ type: "timer-pause" }], 21_000)
  expect(resteDuTimer(p.timer!, 99_000)).toBe(40_000)
  p = jouer(p, [{ type: "timer-ajouter", secondes: 30 }, { type: "timer-reprendre" }], 100_000)
  expect(resteDuTimer(p.timer!, 110_000)).toBe(60_000)
})

it("recommence en gardant joueurs, rôles et quêtes", () => {
  const p = jouer(a13(), [{ type: "distribuer" }, { type: "vivant", joueur: "j1", vivant: false }, { type: "nouvelle-partie" }])
  expect(p.phase).toBe("accueil")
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

  it("demande de distribuer d'abord, au lieu de dire qu'il n'y a plus de villageois", () => {
    for (const joueur of [null, "j1"])
      expect(() => jouer(a13(), [{ type: "gagner-role", role: "voyante", joueur }])).toThrow("pas encore distribués")
  })

  it("n'écrase pas la carte d'un loup", () => {
    const p = jouer(a13(), [{ type: "distribuer" }])
    const loup = p.joueurs.find((j) => j.role === "loup")!.id
    expect(() => jouer(p, [{ type: "gagner-role", role: "voyante", joueur: loup }])).toThrow("déjà un rôle")
  })
})

describe("pires ennemis", () => {
  const duel = () => jouer(a13(), [{ type: "ennemis", paire: ["j1", "j2"] }])
  const a = (p: Partie, phase: Phase, tour: number) => jouer(p, [etape(phase, tour)])
  const tuer: Action = { type: "annoncer", joueur: "j2" }

  it("rend le gagnant immortel pour deux nuits et deux votes", () => {
    const p = jouer(a(duel(), "vote", 3), [tuer])
    const moments = [["nuit", 3], ["vote", 4], ["nuit", 4], ["vote", 5], ["nuit", 5]] as const
    expect(moments.map(([phase, tour]) => estImmortel(a(p, phase, tour), "j1"))).toEqual([true, true, true, true, false])
  })

  it("laisse trois assemblées, puis envoie les deux à Marbella pour une seule", () => {
    expect([2, 3, 4, 5, 6].map((t) => sansVote(a(duel(), "vote", t)).length)).toEqual([0, 0, 0, 2, 0])
  })

  it("ne fait pas de gagnant si l'ennemi meurt la nuit", () => {
    const p = jouer(a(duel(), "reveil", 2), [tuer])
    expect(p.duel?.gagnant).toBeNull()
    expect(etatDuel(p)).toEqual({ type: "fini" })
  })

  it("annule la victoire si on ranime l'ennemi éliminé par erreur", () => {
    const p = jouer(a(duel(), "vote", 2), [tuer, { type: "vivant", joueur: "j2", vivant: true }])
    expect(etatDuel(p)).toEqual({ type: "en-cours", numero: 1 })
    expect(p.annonce).toBeNull()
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

describe("appels de la nuit", () => {
  const ROLES = ["loup", "loup", "loup", "cupidon"]
  const partie = (tour: number, gagnes: string[] = []) => {
    const cartes = [...ROLES, ...gagnes]
    const p = a13()
    return jouer({ ...p, joueurs: p.joueurs.map((j, i) => ({ ...j, role: cartes[i] ?? "villageois" })) }, [etape("nuit", tour)])
  }
  const ids = (p: Partie) => appelsDeNuit(p).map((a) => a.id)

  it("suit l'ordre classique et n'appelle que les rôles obtenus", () => {
    expect(ids(partie(1))).toEqual(["cupidon", "amoureux", "ennemis", "loup"])
    expect(ids(partie(1, ["sorciere", "voyante"]))).toEqual(["cupidon", "amoureux", "ennemis", "voyante", "loup", "sorciere"])
    expect(ids(partie(2, ["sorciere", "petite-fille"]))).toEqual(["loup", "sorciere"])
  })

  it("n'appelle plus un mort", () => {
    expect(ids(jouer(partie(2, ["voyante"]), [{ type: "vivant", joueur: "j5", vivant: false }]))).toEqual(["loup"])
  })

  it("avance appel par appel, et l'écran ne change que pour les loups", () => {
    let p = partie(1, ["voyante", "sorciere"])
    const suite: [string | undefined, string][] = []
    for (; p.phase === "nuit"; p = jouer(p, [{ type: "suivant" }])) {
      const { plan } = vueEcran(p)
      suite.push([appelEnCours(p)?.id, plan.type === "scene" ? plan.scene : plan.type])
    }
    expect(suite).toEqual([
      [undefined, "regle"], [undefined, "nuit"], ["cupidon", "nuit"], ["amoureux", "nuit"], ["ennemis", "nuit"],
      ["voyante", "nuit"], ["loup", "conseil"], ["sorciere", "nuit"],
    ])
    expect(p.phase).toBe("reveil")
  })

  it("reste au bon endroit si quelqu'un sort pendant la nuit", () => {
    const suivant: Action = { type: "suivant" }
    const auxLoups = jouer(partie(2, ["voyante", "sorciere"]), [suivant, suivant, suivant])
    expect(appelEnCours(auxLoups)?.id).toBe("loup")
    expect(appelEnCours(jouer(auxLoups, [{ type: "vivant", joueur: "j5", vivant: false }]))?.id).toBe("loup")
    const aLaVoyante = jouer(partie(2, ["voyante", "sorciere"]), [suivant, suivant])
    const apres = jouer(aLaVoyante, [{ type: "vivant", joueur: "j5", vivant: false }, suivant])
    expect(appelEnCours(apres)?.id).toBe("loup")
  })

  it("ne tire jamais le couple d'amoureux comme pires ennemis", () => {
    const trois = jouer(nouvellePartie(), [{ type: "joueurs", noms: ["A", "B", "C"] }, { type: "amoureux", paire: ["j1", "j2"] }])
    for (let i = 0; i < 100; i++) expect(jouer(trois, [{ type: "ennemis", paire: "hasard" }]).duel!.ennemis).toContain("j3")
  })
})

describe("conséquences d'une mort", () => {
  const camps = (...roles: string[]) => {
    const p = jouer(nouvellePartie(), [{ type: "joueurs", noms: NOMS.slice(0, roles.length) }, etape("reveil", 2)])
    return { ...p, joueurs: p.joueurs.map((j, i) => ({ ...j, role: roles[i]! })) }
  }
  const V = "villageois"
  const couple = () => jouer(camps("loup", V, V, V, V, V), [{ type: "amoureux", paire: ["j2", "j3"] }])
  const vivant = (p: Partie, id: string) => p.joueurs.find((j) => j.id === id)!.vivant
  const tuer = (joueur: string): Action => ({ type: "annoncer", joueur })
  const fermer: Action = { type: "annonce-fermer" }

  it("emporte l'autre amoureux, annoncé juste après sans que l'écran le sache avant", () => {
    let p = jouer(couple(), [tuer("j2")])
    expect([vivant(p, "j2"), vivant(p, "j3")]).toEqual([false, false])
    expect(vueEcran(p).annonce).toEqual({ nom: "Joueur 2", quand: "Cette nuit", camp: null })
    expect(vueEcran(p).joueurs[2]!.vivant).toBe(true)
    p = jouer(p, [{ type: "reveler", camp: "village" }, fermer])
    expect(vueEcran(p).annonce).toEqual({
      nom: "Joueur 3", quand: "Mort de chagrin", camp: null, couple: { noms: ["Joueur 2", "Joueur 3"], rangs: [1, 2] },
    })
    expect(vueEcran(p).joueurs[2]!.vivant).toBe(false)
    expect(jouer(p, [fermer]).annonce).toBeNull()
  })

  it("retient quand chacun est mort, pour /mj seulement", () => {
    const p = jouer(couple(), [tuer("j2"), fermer, fermer, etape("vote", 3), tuer("j4")])
    expect(p.joueurs.map((j) => j.mort)).toEqual([undefined, "nuit 2", "chagrin, nuit 2", "vote du jour 3", undefined, undefined])
    expect(JSON.stringify(vueEcran(p))).not.toMatch(/nuit 2|vote du jour/)
    expect(jouer(p, [{ type: "vivant", joueur: "j4", vivant: true }]).joueurs[3]!.mort).toBeUndefined()
  })

  it("ramène les deux amoureux si la mort était une erreur", () => {
    for (const suite of [[tuer("j2")], [tuer("j2"), fermer]])
      for (const id of ["j2", "j3"]) {
        const p = jouer(couple(), [...suite, { type: "vivant", joueur: id, vivant: true }])
        expect(p.joueurs.every((j) => j.vivant)).toBe(true)
        expect(p.annonce).toBeNull()
      }
  })

  it("laisse vivre un amoureux immortel", () => {
    const p = jouer(couple(), [{ type: "ennemis", paire: ["j3", "j4"] }, etape("vote", 2), tuer("j4"), tuer("j2")])
    expect(vivant(p, "j3")).toBe(true)
    expect(p.annonce?.chagrin).toBeUndefined()
  })

  it("ne fait pas gagner le duel par un chagrin", () => {
    const p = jouer(couple(), [{ type: "ennemis", paire: ["j3", "j4"] }, etape("vote", 2), tuer("j2")])
    expect(etatDuel(p)).toEqual({ type: "fini" })
  })

  it("reconnaît la victoire de chaque camp", () => {
    expect(vainqueur(camps("loup", V, V))).toBeNull()
    expect(vainqueur(jouer(camps("loup", V, V), [tuer("j1")]))).toBe("village")
    expect(vainqueur(jouer(camps("loup", V, V), [tuer("j2")]))).toBe("loups")
    const mixtes = jouer(camps("loup", V, V), [{ type: "amoureux", paire: ["j1", "j2"] }])
    expect(vainqueur(jouer(mixtes, [tuer("j3")]))).toBe("amoureux")
    expect(vainqueur(jouer(a13(), [etape("reveil", 1)]))).toBeNull()
  })

  it("demande un successeur quand le Maire meurt", () => {
    const p = jouer(couple(), [{ type: "maire", joueur: "j5" }, tuer("j5")])
    expect(maireMort(p)?.id).toBe("j5")
    expect(maireMort(jouer(p, [{ type: "maire", joueur: "j6" }]))).toBeUndefined()
  })
})

describe("les Djamal", () => {
  const a12 = () => jouer(nouvellePartie(), [{ type: "joueurs", noms: NOMS.slice(0, 12) }, etape("quete", 1), { type: "quete-choisir", id: "amours" }])
  const repondre = (juste: boolean): Action => ({ type: "djamal-repondre", juste })
  const etat = (p: Partie) => bilan(djamalDuTour(p))

  it("commence à 3 contre 9, et gagne avec 2 erreurs sur 5", () => {
    let p = a12()
    expect(etat(p)).toEqual({ isoles: 3, restants: 9, question: 1, issue: null })
    p = jouer(p, [repondre(true), repondre(false), repondre(true), repondre(false)])
    expect(etat(p)).toEqual({ isoles: 9, restants: 3, question: 5, issue: null })
    expect(vueEcran(p).plan).toMatchObject({ type: "djamal", suivi: { reponses: [true, false, true, false] } })
    expect(etat(jouer(p, [repondre(true)])).issue).toBe("gagnee")
  })

  it("s'arrête à 3 bonnes réponses : le village ne peut plus perdre", () => {
    expect(etat(jouer(a12(), [repondre(true), repondre(true)])).issue).toBeNull()
    expect(etat(jouer(a12(), [repondre(true), repondre(true), repondre(true)])).issue).toBe("gagnee")
    expect(etat(jouer(a12(), [repondre(true), repondre(false), repondre(true)])).issue).toBeNull()
  })

  it("perd à la 3e erreur, et sait annuler", () => {
    const p = jouer(a12(), [repondre(false), repondre(false), repondre(false)])
    expect(etat(p)).toMatchObject({ isoles: 12, restants: 0, issue: "perdue" })
    expect(() => jouer(p, [repondre(true)])).toThrow("finie")
    expect(etat(jouer(p, [{ type: "djamal-annuler" }]))).toMatchObject({ restants: 3, issue: null })
  })

  it("garde les réponses quand on change les chiffres ou d'écran, et repart de zéro un autre jour", () => {
    const p = jouer(a12(), [repondre(false), { type: "djamal-regler", isoles: 3, village: 9, questions: 5, passent: 2 }, { type: "precedent" }, { type: "suivant" }])
    expect(etat(p)).toMatchObject({ isoles: 5, restants: 7, question: 2 })
    expect(djamalDuTour(jouer(p, [etape("quete", 2)])).reponses).toEqual([])
  })
})

it("garde les notes privées d'une quête, sans jamais les envoyer à l'écran", () => {
  let p = jouer(a13(), [etape("quete", 1), { type: "quete-choisir", id: "amours" }, { type: "quete-noter", id: "amours", texte: " Un secret ?\nUn autre ? " }])
  const quete = () => p.quetes.find((q) => q.id === "amours")!
  expect(quete().privee).toBe("Un secret ?\nUn autre ?")
  const { privee: _, ...saisie } = quete()
  p = jouer(p, [{ type: "quete-enregistrer", quete: saisie }])
  expect(quete().privee).toContain("Un secret")
  for (const v of [0, 1, 2, 3, 4]) expect(JSON.stringify(vueEcran({ ...p, v }))).not.toContain("secret")
  expect(renommer(p.quetes).find((q) => q.id === "amours")!.privee).toContain("Un secret")
  expect(() => jouer(p, [{ type: "quete-noter", id: "absente", texte: "x" }])).toThrow()
})
