import { describe, expect, it } from "vitest";
import { QUETES } from "../game/quetes";
import { ETAPES, ecran } from "./deroule";

const suite = (tour: number) => ETAPES.filter((e) => e.tour === tour).map((e) => e.phase);

describe("déroulé", () => {
  it("ouvre par l'arrivée, les règles, les cartes et les présentations", () => {
    expect(suite(0)).toEqual(["accueil", "regles", "cartes", "presentation"]);
  });

  it("n'a pas d'assemblée au tour 1, puis quête, assemblée, vote, nuit", () => {
    expect(suite(1)).toEqual(["quete", "nuit", "reveil"]);
    expect(suite(2)).toEqual(["quete", "assemblee", "vote", "nuit", "reveil"]);
    expect(Math.max(...ETAPES.map((e) => e.tour))).toBe(6);
  });

  it("tient en trois lignes par écran, quêtes comprises", () => {
    for (const q of QUETES) expect(ecran({ phase: "quete", tour: 1 }, q.id).lignes.length).toBeLessThanOrEqual(3);
    for (const e of ETAPES) expect(ecran(e, null).lignes.length).toBeLessThanOrEqual(3);
    expect(QUETES.length).toBeGreaterThanOrEqual(6);
  });
});
