import { describe, expect, it } from "vitest";
import { QUETES } from "../game/quetes";
import { ETAPES, plans } from "./deroule";
import { morceau } from "./musique";

const suite = (tour: number) => ETAPES.filter((e) => e.tour === tour).map((e) => e.phase);
const tousLesPlans = () => ETAPES.flatMap((e) => (e.phase === "quete" ? QUETES.flatMap((q) => plans(e, q.id)) : plans(e, null)));

describe("déroulé", () => {
  it("ouvre par l'arrivée, les règles, les cartes et les présentations", () => {
    expect(suite(0)).toEqual(["accueil", "regles", "cartes", "presentation"]);
  });

  it("n'a pas d'assemblée au tour 1, puis quête, assemblée, vote, nuit", () => {
    expect(suite(1)).toEqual(["quete", "election", "nuit", "reveil"]);
    expect(suite(2)).toEqual(["quete", "assemblee", "vote", "nuit", "reveil"]);
    expect(suite(3)).toEqual(["quete", "assemblee", "vote", "nuit", "reveil", "morts"]);
    expect(Math.max(...ETAPES.map((e) => e.tour))).toBe(6);
  });

  it("ouvre chaque jour par un carton puis l'annonce de la quête, sans règle à lire", () => {
    const [carton, annonce, ...reste] = plans({ phase: "quete", tour: 2 }, "tableaux");
    expect(carton).toMatchObject({ type: "carton", texte: "Jour 2" });
    expect(annonce).toMatchObject({ type: "scene", scene: "quete-tableaux", bas: "Les tableaux" });
    expect(reste).toEqual([]);
    for (const q of QUETES) {
      const suite = plans({ phase: "quete", tour: 1 }, q.id);
      expect(suite.map((p) => p.type)).not.toContain("regle");
      for (const regle of q.regles) expect(JSON.stringify(suite)).not.toContain(regle);
    }
  });

  it("tient en trois lignes par règle, et propose les 8 quêtes choisies", () => {
    for (const p of tousLesPlans()) if (p.type === "regle") expect(p.lignes.length).toBeLessThanOrEqual(3);
    expect(QUETES.map((q) => q.id)).toEqual(["amours", "tailles", "mime", "quiz-video", "enigme", "tableaux", "mot-mystere", "paniers"]);
  });

  it("se tait sur le carton noir et fait entendre les loups à leur conseil", () => {
    const [carton] = plans({ phase: "quete", tour: 1 }, "amours");
    const conseil = plans({ phase: "nuit", tour: 1 }, null).at(-1)!;
    expect(morceau("quete", carton, false, false)).toBe("");
    expect(morceau("nuit", conseil, false, false)).toBe("loups");
  });
});
