import { describe, expect, it } from "vitest"
import type { Phase } from "../soiree/deroule"
import { vainqueur } from "./consequences"
import { VILLAGEOIS } from "./contenu"
import { appelsDeNuit } from "./nuit"
import { appelEnCours, appliquer, nouvellePartie, rolesAGagner, type Action, type Partie } from "./partie"
import { cartesDesMorts, cupidonRejoue, lesMorts } from "./retour"
import { estEnnemi, estImmortel, etatDuel } from "./statuts"
import { vueEcran } from "./vues"

const jouer = (p: Partie, actions: Action[], hasard = 0) => actions.reduce((etat, a) => appliquer(etat, a, { maintenant: 0, hasard: () => hasard }), p)
const etape = (phase: Phase, tour: number): Action => ({ type: "etape", phase, tour })
const tuer = (joueur: string): Action[] => [{ type: "annoncer", joueur }, { type: "annonce-fermer" }, { type: "annonce-fermer" }]
const joueur = (p: Partie, id: string) => p.joueurs.find((j) => j.id === id)!
const revenir = (gagnant: string, carte: string | null = null, qui = gagnant): Action => ({ type: "revenir", gagnant, joueur: qui, carte })
const appels = (p: Partie, tour = 4) => appelsDeNuit(jouer(p, [etape("nuit", tour)]))

/** j1 à j3 loups, j4 Cupidon, j5 voyante, j6 sorcière, les autres villageois. Au réveil 3, j7, j6, j1 puis j5 sont morts. */
const ROLES = ["loup", "loup", "loup", "cupidon", "voyante", "sorciere"]
const depart = () =>
  jouer(nouvellePartie(), [
    { type: "joueurs", noms: Array.from({ length: 12 }, (_, i) => `Joueur ${i + 1}`) },
    ...Array.from({ length: 12 }, (_, i): Action => ({ type: "role-joueur", joueur: `j${i + 1}`, role: ROLES[i] ?? VILLAGEOIS })),
  ])
const quatreMorts = (p = depart()) =>
  jouer(p, [etape("reveil", 1), ...tuer("j7"), etape("reveil", 2), ...tuer("j6"), etape("vote", 3), ...tuer("j1"), etape("reveil", 3), ...tuer("j5"), etape("morts", 3)])

describe("le retour d'un mort", () => {
  it("vient après le réveil 3, avant le jour 4, et peut se sauter", () => {
    const p = jouer(depart(), [etape("reveil", 3), { type: "suivant" }])
    expect(vueEcran(p).plan).toMatchObject({ type: "scene", scene: "quete-morts" })
    expect(jouer(p, [{ type: "suivant" }])).toMatchObject({ phase: "quete", tour: 4, v: 0 })
    expect(vueEcran(jouer(p, [{ type: "timer-lancer", secondes: 60 }])).timer).toBeTruthy()
  })

  it("range les morts dans l'ordre et tire parmi toutes leurs cartes", () => {
    const p = quatreMorts()
    expect(lesMorts(p).map((j) => j.id)).toEqual(["j7", "j6", "j1", "j5"])
    expect(cartesDesMorts(p).sort()).toEqual(["loup", "sorciere", VILLAGEOIS, "voyante"].sort())
    const tirees = [0, 0.26, 0.51, 0.76].map((h) => joueur(jouer(p, [revenir("j7")], h), "j7").role)
    expect(tirees.sort()).toEqual(["loup", "sorciere", VILLAGEOIS, "voyante"].sort())
  })

  it("montre seulement son prénom à l'écran, et rien de sa carte sur le réseau", () => {
    const p = jouer(quatreMorts(), [revenir("j7", "sorciere"), { type: "quete-noter", id: "morts", texte: "Un secret" }])
    expect(vueEcran(p).plan).toMatchObject({ scene: "quete-morts" })
    const montre = jouer(p, [{ type: "suivant" }])
    expect(vueEcran(montre).plan).toEqual({ type: "portrait", nom: "Joueur 7", rang: 6, retour: true })
    for (const q of [p, montre, jouer(p, [etape("nuit", 4), { type: "suivant" }, { type: "suivant" }])])
      expect(JSON.stringify(vueEcran(q))).not.toMatch(/sorciere|Sorcière|secret|vies|tiree|gagnant/)
  })

  it("refuse un ancien loup, qui choisit alors un autre mort", () => {
    const p = quatreMorts()
    expect(() => jouer(p, [revenir("j1")])).toThrow("loup")
    expect(() => jouer(p, [revenir("j7", null, "j5")])).toThrow("jamais été loup")
    expect(() => jouer(p, [revenir("j2")])).toThrow("mort")
    const q = jouer(p, [revenir("j1", "voyante", "j7")])
    expect(joueur(q, "j7")).toMatchObject({ vivant: true, role: "voyante" })
    expect(joueur(q, "j1").vivant).toBe(false)
    expect(() => jouer(q, [revenir("j5")])).toThrow("déjà revenu")
    // Revenu loup puis remort, il a été loup : il ne revient plus.
    const r = jouer(p, [revenir("j7", "loup"), etape("vote", 4), ...tuer("j7"), etape("morts", 3), { type: "revenir-annuler" }])
    expect(joueur(r, "j7")).toMatchObject({ vivant: false, role: VILLAGEOIS, mort: "nuit 1" })
  })

  it.each(["loup", "cupidon", "voyante", "sorciere", "petite-fille", VILLAGEOIS])("réveille le revenant en premier, puis sa carte à sa place : %s", (carte) => {
    const liste = appels(jouer(quatreMorts(), [revenir("j7", carte)]))
    // La même suite d'appels quelle que soit la carte : elle ne trahit rien.
    expect(liste.map((a) => a.id)).toEqual(["revenant", "voyante", "loup", "sorciere"])
    expect(liste[0]!.dire).toBe("Le revenant, ouvre les yeux. Voici ta nouvelle carte.")
    expect(liste[0]!.reveilles).toEqual(["Joueur 7"])
    for (const a of liste.slice(1)) {
      const attendus = [...(a.id === "loup" ? ["Joueur 2", "Joueur 3"] : []), ...(a.id === carte ? ["Joueur 7"] : [])]
      expect(a.reveilles).toEqual(attendus)
    }
    expect(liste[3]!.faire.includes("potions neuves")).toBe(carte === "sorciere")
    expect(liste[2]!.faire.includes("rejoint les loups")).toBe(carte === "loup")
  })

  it("garde les faux appels les nuits suivantes, sans le revenant", () => {
    const p = jouer(quatreMorts(), [revenir("j7", "voyante")])
    expect(appels(p, 5).map((a) => a.id)).toEqual(["voyante", "loup", "sorciere"])
    const remort = jouer(p, [etape("vote", 4), ...tuer("j7")])
    expect(appels(remort).map((a) => [a.id, a.reveilles!.length])).toEqual([["voyante", 0], ["loup", 2], ["sorciere", 0]])
    // Sans retour, rien ne change : seuls les rôles en vie sont appelés.
    expect(appels(quatreMorts()).map((a) => [a.id, a.reveilles])).toEqual([["loup", undefined]])
  })

  it("laisse Cupidon rejouer seulement si le premier couple est mort", () => {
    const couple: Action = { type: "amoureux", paire: ["j4", "j8"] }
    const vivant = jouer(quatreMorts(jouer(depart(), [couple])), [revenir("j7", "cupidon"), etape("nuit", 4)])
    expect(cupidonRejoue(vivant)).toBe(false)
    expect(appelsDeNuit(vivant)[0]!.faire).toContain("simple villageois")
    // Le couple meurt au vote du jour 4 : Cupidon rejoue la nuit même.
    let p = jouer(vivant, [etape("vote", 4), ...tuer("j4"), etape("nuit", 4)])
    expect(joueur(p, "j8").vivant).toBe(false)
    expect(cupidonRejoue(p)).toBe(true)
    p = jouer(p, [{ type: "amoureux", paire: ["j7", "j9"] }])
    expect(cupidonRejoue(p)).toBe(true)
    p = jouer(p, [etape("reveil", 4), { type: "annoncer", joueur: "j9" }])
    expect(joueur(p, "j7").vivant).toBe(false)
    expect(jouer(p, [{ type: "revenir-annuler" }]).amoureux).toEqual(["j4", "j8"])
  })

  it("oublie ses anciens liens, et l'annulation les rend tous", () => {
    const liens: Action[] = [
      { type: "amoureux", paire: ["j7", "j9"] },
      { type: "ennemis", paire: ["j7", "j8"] },
      { type: "maire", joueur: "j7" },
      { type: "lisa", joueur: "j7" },
    ]
    const avant = quatreMorts(jouer(depart(), liens))
    const p = jouer(avant, [revenir("j7", VILLAGEOIS)])
    expect(p).toMatchObject({ amoureux: null, duel: null, maire: null, lisa: null })
    const { retour: _, v: __, ...rendu } = jouer(p, [{ type: "suivant" }, { type: "revenir-annuler" }])
    const { retour: ___, v: ____, ...attendu } = avant
    expect(rendu).toEqual(attendu)
    // Ce qui a été décidé depuis reste.
    const plusTard = jouer(p, [{ type: "maire", joueur: "j9" }, { type: "revenir-annuler" }])
    expect(plusTard.maire).toBe("j9")
    expect(plusTard.amoureux).toEqual(["j7", "j9"])
  })

  it("laisse son immortalité à l'ennemi qui l'avait fait éliminer", () => {
    let p = jouer(depart(), [{ type: "ennemis", paire: ["j7", "j8"] }, etape("vote", 3), ...tuer("j7"), etape("morts", 3)])
    expect(estImmortel(p, "j8")).toBe(true)
    p = jouer(p, [revenir("j7", VILLAGEOIS)])
    expect(estImmortel(p, "j8")).toBe(true)
    expect(etatDuel(p)?.type).toBe("immortel")
    expect([estEnnemi(p, "j7"), estEnnemi(p, "j8")]).toEqual([false, true])
  })

  it("annonce sa nouvelle carte s'il remeurt, sans l'ajouter une seconde fois au tirage", () => {
    const p = jouer(quatreMorts(), [revenir("j7", "voyante"), etape("vote", 4), ...tuer("j7")])
    expect(joueur(p, "j7")).toMatchObject({ vivant: false, role: "voyante", mort: "vote du jour 4", vies: [{ role: VILLAGEOIS, mort: "nuit 1" }] })
    expect(cartesDesMorts(p).sort()).toEqual(["loup", "sorciere", VILLAGEOIS, "voyante"].sort())
  })

  it("compte le revenant dans la victoire et dans les rôles déjà gagnés", () => {
    const p = quatreMorts()
    expect(rolesAGagner(jouer(p, [revenir("j6", VILLAGEOIS)])).map((r) => r.id)).toEqual(["petite-fille"])
    const fin = jouer(p, [...tuer("j2"), ...tuer("j3")])
    expect(vainqueur(fin)).toBe("village")
    expect(vainqueur(jouer(fin, [revenir("j7", "loup")]))).toBeNull()
  })

  it("reste sur le bon appel si on annule en pleine nuit, et repart de zéro avec une nouvelle partie", () => {
    const p = jouer(quatreMorts(), [revenir("j7", "sorciere"), etape("nuit", 4), { type: "suivant" }, { type: "suivant" }, { type: "suivant" }, { type: "suivant" }])
    expect(appelEnCours(p)?.id).toBe("loup")
    expect(appelEnCours(jouer(p, [{ type: "revenir-annuler" }]))?.id).toBe("loup")
    const neuve = jouer(p, [{ type: "quete-noter", id: "morts", texte: "Notes" }, { type: "nouvelle-partie" }])
    expect(neuve.retour ?? null).toBeNull()
    expect(neuve.noteMorts).toBe("Notes")
    expect(neuve.joueurs.every((j) => j.vivant && !j.vies && !j.tiree)).toBe(true)
  })
})
