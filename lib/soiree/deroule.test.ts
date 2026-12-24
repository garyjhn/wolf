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
    expect(suite(1)).toEqual(["quete", "nuit", "reveil"]);
    expect(suite(2)).toEqual(["quete", "assemblee", "vote", "nuit", "reveil"]);
    expect(Math.max(...ETAPES.map((e) => e.tour))).toBe(6);
  });

  it("ouvre chaque jour par un carton, l'annonce de la quête puis sa règle avec le chrono", () => {
    const [carton, annonce, regle] = plans({ phase: "quete", tour: 2 }, "tableaux");
    expect(carton).toMatchObject({ type: "carton", texte: "Jour 2" });
    expect(annonce).toMatchObject({ type: "scene", scene: "quete-tableaux", bas: "Les tableaux" });
    expect(regle).toMatchObject({ type: "regle", chrono: true, fond: "regle-tableaux" });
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
