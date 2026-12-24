import { describe, expect, it } from "vitest";
import { ErreurRegle, agir, creerPartie, phaseSuivante, rejoindre, vainqueurProbable, voter } from "./regles";

function partie(n: number) {
  const p = creerPartie("TEST", "hote");
  for (let i = 0; i < n; i++) rejoindre(p, `Joueur ${i}`, `j${i}`, `jeton${i}`);
  return p;
}
const loups = (p: ReturnType<typeof partie>) => p.joueurs.filter((j) => j.role?.camp === "loups");
const village = (p: ReturnType<typeof partie>) => p.joueurs.filter((j) => j.role?.camp === "village");

describe("distribution", () => {
  it("donne 3 loups et 10 villageois à 13 joueurs", () => {
    const p = partie(13);
    agir(p, { type: "distribuer" });
    expect(loups(p)).toHaveLength(3);
    expect(village(p)).toHaveLength(10);
    expect(p.phase).toBe("cartes");
  });

  it("place les rôles cochés et les rôles inventés", () => {
    const p = partie(13);
    agir(p, { type: "composer", loups: null, speciaux: [{ id: "voyante" }, { nom: "Maire", pouvoir: "Vote double." }] });
    agir(p, { type: "distribuer" });
    const noms = p.joueurs.map((j) => j.role!.nom);
    expect(noms.filter((n) => n === "Voyante")).toHaveLength(1);
    expect(noms.filter((n) => n === "Maire")).toHaveLength(1);
    expect(noms.filter((n) => n === "Villageois")).toHaveLength(8);
  });

  it("refuse une partie trop petite ou trop de loups", () => {
    expect(() => agir(partie(3), { type: "distribuer" })).toThrow(ErreurRegle);
    const p = partie(6);
    agir(p, { type: "composer", loups: 3, speciaux: [] });
    expect(() => agir(p, { type: "distribuer" })).toThrow("Trop de loups");
  });
});

describe("places", () => {
  it("refuse un prénom déjà pris, puis le rend avec son rôle une fois libéré", () => {
    const p = partie(5);
    agir(p, { type: "distribuer" });
    const role = p.joueurs[0].role;
    expect(() => rejoindre(p, "joueur 0", "x", "neuf")).toThrow("déjà pris");
    agir(p, { type: "liberer", joueurId: "j0" });
    const revenu = rejoindre(p, "JOUEUR 0", "x", "neuf");
    expect(revenu.id).toBe("j0");
    expect(revenu.role).toEqual(role);
    expect(() => rejoindre(p, "Retardataire", "y", "z")).toThrow("commencé");
  });
});

describe("vote et victoire", () => {
  it("n'accepte que les votes d'un vivant contre un autre vivant", () => {
    const p = partie(6);
    agir(p, { type: "distribuer" });
    const [a, b, c] = p.joueurs;
    expect(() => voter(p, a, b.id)).toThrow("fermé");
    agir(p, { type: "phase", phase: "vote" });
    expect(() => voter(p, a, a.id)).toThrow("contre toi");
    voter(p, a, b.id);
    voter(p, a, c.id);
    expect(p.votes).toEqual({ [a.id]: c.id });
    agir(p, { type: "verdict", joueurId: c.id });
    expect(c.vivant).toBe(false);
    expect(p.phase).toBe("resultat");
    expect(() => agir(p, { type: "verdict", joueurId: b.id })).toThrow(ErreurRegle);
  });

  it("annule le verdict sur « personne »", () => {
    const p = partie(6);
    agir(p, { type: "distribuer" });
    agir(p, { type: "phase", phase: "vote" });
    agir(p, { type: "verdict", joueurId: null });
    expect(p.joueurs.every((j) => j.vivant)).toBe(true);
  });

  it("donne le village gagnant sans loup, les loups à égalité", () => {
    const p = partie(13);
    agir(p, { type: "distribuer" });
    expect(vainqueurProbable(p)).toBeNull();
    village(p).slice(0, 7).forEach((j) => (j.vivant = false));
    expect(vainqueurProbable(p)).toBe("loups");
    loups(p).forEach((j) => (j.vivant = false));
    expect(vainqueurProbable(p)).toBe("village");
  });

  it("jour 1 sans assemblée, puis quête, assemblée, loups", () => {
    const p = partie(13);
    const suivre = () => {
      const suite = phaseSuivante(p);
      if (suite === "resultat") agir(p, { type: "verdict", joueurId: null });
      else if (suite === "reveil") agir(p, { type: "reveil", victimeId: null });
      else agir(p, { type: "phase", phase: suite });
      return `${p.phase} ${p.tour}`;
    };
    agir(p, { type: "distribuer" });
    expect(Array.from({ length: 10 }, suivre)).toEqual([
      "presentation 1",
      "quete 1",
      "nuit 1",
      "reveil 1",
      "quete 2",
      "assemblee 2",
      "vote 2",
      "resultat 2",
      "nuit 2",
      "reveil 2",
    ]);
    agir(p, { type: "rejouer" });
    expect(p.joueurs).toHaveLength(13);
    expect(p.joueurs.every((j) => j.role === null && j.vivant)).toBe(true);
  });

  /** Simule une partie à 13 dont les votes ratés sont donnés d'avance. */
  function jouer(votesRates: number) {
    const p = partie(13);
    agir(p, { type: "distribuer" });
    let rates = votesRates;
    for (let jour = 1; ; jour++) {
      if (jour > 1) {
        agir(p, { type: "phase", phase: "vote" });
        const rate = rates-- > 0;
        agir(p, { type: "verdict", joueurId: (rate ? village(p) : loups(p)).find((j) => j.vivant)!.id });
        if (vainqueurProbable(p)) return [jour, vainqueurProbable(p)];
      }
      agir(p, { type: "phase", phase: "nuit" });
      agir(p, { type: "reveil", victimeId: village(p).find((j) => j.vivant)!.id });
      if (vainqueurProbable(p)) return [jour, vainqueurProbable(p)];
    }
  }

  it("dure de 4 à 6 jours à 13 joueurs, et le 3e vote raté perd le village", () => {
    expect(jouer(0)).toEqual([4, "village"]);
    expect(jouer(2)).toEqual([6, "village"]);
    expect(jouer(3)).toEqual([4, "loups"]);
  });
});

describe("chrono, règles et quêtes", () => {
  const enQuete = () => {
    const p = partie(6);
    agir(p, { type: "distribuer" });
    agir(p, { type: "phase", phase: "quete" });
    return p;
  };
  const chrono = (p: ReturnType<typeof partie>, commande: "lancer" | "pause" | "reprendre" | "ajouter", t: number, secondes?: number) =>
    agir(p, { type: "timer", commande, secondes }, undefined, t);

  it("garde le temps restant à travers pause, reprise et ajout", () => {
    const p = enQuete();
    chrono(p, "lancer", 1_000, 120);
    expect(p.timer).toEqual({ finA: 121_000, resteMs: 120_000 });
    chrono(p, "pause", 51_000);
    expect(p.timer).toEqual({ finA: null, resteMs: 70_000 });
    chrono(p, "ajouter", 60_000);
    chrono(p, "reprendre", 200_000);
    expect(p.timer).toEqual({ finA: 300_000, resteMs: 100_000 });
    agir(p, { type: "phase", phase: "nuit" });
    expect(p.timer).toBeNull();
    expect(() => chrono(p, "lancer", 0, 60)).toThrow("quêtes");
  });

  it("montre les règles en entrant dans une étape, et une quête différente à chaque tour", () => {
    const p = enQuete();
    expect(p.regles).toBe(true);
    const premiere = p.quete!.id;
    agir(p, { type: "phase", phase: "nuit" });
    agir(p, { type: "reveil", victimeId: null });
    agir(p, { type: "phase", phase: "quete" });
    expect(p.tour).toBe(2);
    expect(p.quete!.id).not.toBe(premiere);
  });
});
