import { describe, expect, it } from "vitest";
import { agir, creerPartie, rejoindre, voter } from "./regles";
import { vuePour } from "./vues";

function distribuee() {
  const p = creerPartie("TEST", "secret-hote");
  for (let i = 0; i < 13; i++) rejoindre(p, `Joueur ${i}`, `j${i}`, `secret-${i}`);
  agir(p, { type: "composer", loups: null, speciaux: [{ id: "voyante" }] });
  agir(p, { type: "distribuer" });
  return p;
}

describe("secrets", () => {
  it("chaque loup voit sa meute pendant la nuit, pas avant", () => {
    const p = distribuee();
    const meutes = () =>
      p.joueurs.map((moi) => {
        const vue = vuePour(p, moi.jeton);
        return vue.type === "joueur" ? vue.moi.meute.length : -1;
      });
    expect(meutes().every((n) => n === 0)).toBe(true);
    agir(p, { type: "phase", phase: "nuit" });
    expect(meutes()).toEqual(p.joueurs.map((j) => (j.role!.camp === "loups" ? 2 : 0)));
  });

  it("un téléphone ne reçoit ni les rôles des autres, ni les jetons, ni les bulletins", () => {
    const p = distribuee();
    agir(p, { type: "phase", phase: "vote" });
    voter(p, p.joueurs[1], "j2");
    for (const moi of p.joueurs) {
      const vue = vuePour(p, moi.jeton);
      if (vue.type !== "joueur") throw new Error("vue joueur attendue");
      expect(vue.moi.role).toEqual(moi.role);
      expect(vue.joueurs.every((j) => j.camp === null && j.role === null)).toBe(true);
      const texte = JSON.stringify(vue);
      expect(texte).not.toContain("secret-");
      expect(texte).not.toContain("bulletins");
      if (moi.role!.camp !== "loups") expect(texte).not.toContain("Loup-garou");
    }
  });

  it("la meute peut être coupée par le présentateur", () => {
    const p = distribuee();
    agir(p, { type: "meute", visible: false });
    agir(p, { type: "phase", phase: "nuit" });
    for (const moi of p.joueurs) {
      const vue = vuePour(p, moi.jeton);
      expect(vue.type === "joueur" && vue.moi.meute).toEqual([]);
    }
  });

  it("une grille cachée n'est envoyée qu'au présentateur", () => {
    const p = distribuee();
    agir(p, { type: "phase", phase: "quete" });
    expect(vuePour(p, null).quete!.grille).toHaveLength(12);
    agir(p, { type: "grille", cachee: true });
    expect(vuePour(p, null).quete!.grille).toBeNull();
    expect(vuePour(p, p.joueurs[0].jeton).quete!.grille).toBeNull();
    expect(vuePour(p, p.jetonAdmin).quete!.grille).toHaveLength(12);
  });

  it("l'écran public ne montre aucun rôle tant que la personne est en jeu", () => {
    const p = distribuee();
    const texte = JSON.stringify(vuePour(p, null));
    expect(texte).not.toContain("secret-");
    expect(texte).not.toContain("Loup-garou");
    expect(texte).not.toContain("moi");
  });

  it("révèle le camp d'une personne sortie, et tous les rôles à la fin", () => {
    const p = distribuee();
    const sortant = p.joueurs[0];
    agir(p, { type: "eliminer", joueurId: sortant.id });
    const vue = vuePour(p, "mauvais-jeton");
    expect(vue.type).toBe("public");
    expect(vue.joueurs[0].camp).toBe(sortant.role!.camp);
    expect(vue.joueurs[0].role).toBeNull();
    agir(p, { type: "terminer", vainqueur: "village" });
    expect(vuePour(p, null).joueurs.every((j) => j.role)).toBe(true);
  });
});
