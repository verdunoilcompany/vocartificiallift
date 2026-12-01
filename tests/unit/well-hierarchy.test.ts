import { describe, expect, it } from "vitest";
import {
  AREAS,
  UNPLACED_WELLS,
  WELL_HIERARCHY,
  locateWell,
  matchesHierarchy,
  routesFor,
  wellsFor,
} from "@/lib/dynocard/well-hierarchy";
import { isListedWell, listedName, WELL_LIST } from "@/lib/dynocard/well-list";

describe("dynocard well list", () => {
  it("has the 116 wells supplied by the business, no duplicates", () => {
    expect(WELL_LIST).toHaveLength(116);
    expect(new Set(WELL_LIST.map((w) => listedName(w))).size).toBe(116);
  });

  it("matches NodeIDs loosely and leaves out unlisted wells", () => {
    expect(isListedWell("mak martin sa 24h")).toBe(true);
    expect(isListedWell("Siegele 105H")).toBe(true); // listed as "SIegele 105H"
    expect(listedName(" Martin Ranch A  43H ")).toBe("Martin Ranch A #43H");
    expect(isListedWell("Saylee South 1H")).toBe(false);
    expect(isListedWell("Brown D 01H")).toBe(false);
  });
});

describe("well hierarchy", () => {
  it("keeps only listed wells and offers the unplaced ones under All", () => {
    expect(WELL_HIERARCHY).toHaveLength(114);
    expect(UNPLACED_WELLS.sort()).toEqual(["Frio Tex 107H", "Krawetz A Unit A1H"]);
    expect(wellsFor(null, null)).toHaveLength(116);
    expect(wellsFor("Eagle Ford", null)).not.toContain("Frio Tex 107H");
    expect(AREAS).toEqual(["Eagle Ford", "Verdun 1"]);
    expect(routesFor("Verdun 1")).toContain("Martin Ranch");
    expect(routesFor("Verdun 1")).toContain("Miller/Kokel/Hornsby");
    expect(wellsFor("Verdun 1", "Miller/Kokel/Hornsby")).toEqual(["Hornsby 11H"]);
    expect(wellsFor("Eagle Ford", "Route 2")).toEqual([
      "Cenizo 1H",
      "Cenizo 3H",
      "Cenizo 4H",
      "Cenizo B2",
    ]);
  });

  it("matches NodeIDs loosely (case, #, spaces, trailing blanks)", () => {
    expect(locateWell("Cenizo 3H")?.route).toBe("Route 2");
    expect(locateWell("siegele 105h")?.area).toBe("Verdun 1");
    expect(locateWell("MAK Martin SA 24H")?.route).toBe("Martin Ranch");
    expect(locateWell("Unknown 1H")).toBeUndefined();
    expect(locateWell("Brown D 01H")).toBeUndefined(); // on the old list, not the 116
  });

  it("filters by area, route and well", () => {
    const none = { area: null, route: null, well: null };
    expect(matchesHierarchy("Unknown 1H", none)).toBe(false);
    expect(matchesHierarchy("Newman 01H", none)).toBe(true);
    expect(matchesHierarchy("Krawetz A Unit A1H", none)).toBe(true);
    expect(
      matchesHierarchy("Krawetz A Unit A1H", { ...none, well: "Krawetz A Unit A1H" }),
    ).toBe(true);
    expect(
      matchesHierarchy("Krawetz A Unit A1H", { ...none, area: "Eagle Ford" }),
    ).toBe(false);
    expect(matchesHierarchy("St Reed 11H", { ...none, route: "Route 6" })).toBe(
      true,
    );
    expect(
      matchesHierarchy("St Reed 11H", {
        area: "Eagle Ford",
        route: "Route 5",
        well: null,
      }),
    ).toBe(false);
    expect(
      matchesHierarchy("Newman 01H", { ...none, well: "Newman 01H" }),
    ).toBe(true);
    expect(
      matchesHierarchy("Newman 03H", { ...none, well: "Newman 01H" }),
    ).toBe(false);
  });
});
