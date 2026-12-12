import { describe, it, expect } from "vitest";
import { HitTester } from "../../src/core/HitTester.js";

// Identity hit zones keep the numbers in these tests easy to follow.
const raw = ([x, y, width, height]) => ({ x, y, width, height });

describe("HitTester", () => {
  it("reports a miss outside every zone", () => {
    const tester = new HitTester([{ id: "a", zones: [[0, 0, 10, 10]] }], { hitZone: raw });
    expect(tester.pick(50, 50)).toEqual({ type: "miss" });
  });

  it("hits an item through any of its zones", () => {
    const tester = new HitTester([{ id: "a", zones: [[0, 0, 10, 10], [100, 100, 10, 10]] }], { hitZone: raw });
    expect(tester.pick(5, 5)).toEqual({ type: "hit", id: "a" });
    expect(tester.pick(105, 105)).toEqual({ type: "hit", id: "a" });
  });

  it("prefers the smallest zone where zones overlap", () => {
    const tester = new HitTester(
      [
        { id: "table", zones: [[0, 0, 400, 200]] },
        { id: "cup", zones: [[100, 50, 40, 40]] },
      ],
      { hitZone: raw }
    );
    expect(tester.pick(120, 70)).toEqual({ type: "hit", id: "cup" });
    expect(tester.pick(300, 150)).toEqual({ type: "hit", id: "table" });
  });

  it("is ambiguous when two different items tie for smallest", () => {
    const tester = new HitTester(
      [
        { id: "left", zones: [[0, 0, 100, 100]] },
        { id: "right", zones: [[50, 0, 100, 100]] },
      ],
      { hitZone: raw }
    );
    expect(tester.pick(75, 50)).toEqual({ type: "ambiguous", ids: ["left", "right"] });
  });

  it("is not ambiguous when one item's own zones overlap", () => {
    const tester = new HitTester([{ id: "a", zones: [[0, 0, 100, 100], [50, 0, 100, 100]] }], { hitZone: raw });
    expect(tester.pick(75, 50)).toEqual({ type: "hit", id: "a" });
  });

  it("ignores excluded (already found) items", () => {
    const tester = new HitTester(
      [
        { id: "table", zones: [[0, 0, 400, 200]] },
        { id: "cup", zones: [[100, 50, 40, 40]] },
      ],
      { hitZone: raw }
    );
    expect(tester.pick(120, 70, new Set(["cup"]))).toEqual({ type: "hit", id: "table" });
    expect(tester.activeZones(new Set(["cup"])).map((z) => z.id)).toEqual(["table"]);
  });

  describe("touch tolerance", () => {
    const items = [
      { id: "vase", zones: [[100, 100, 20, 40]] },
      { id: "lamp", zones: [[200, 100, 20, 40]] },
    ];
    const tester = new HitTester(items, { hitZone: raw });

    it("snaps a near miss to the closest object", () => {
      expect(tester.pick(95, 120)).toEqual({ type: "miss" }); // mouse: exact
      expect(tester.pick(95, 120, new Set(), 10)).toEqual({ type: "hit", id: "vase" });
      expect(tester.pick(185, 120, new Set(), 20)).toEqual({ type: "hit", id: "lamp" }); // 15 from lamp, 65 from vase
    });

    it("still misses beyond the tolerance", () => {
      expect(tester.pick(60, 120, new Set(), 10)).toEqual({ type: "miss" });
    });

    it("does not guess between two equally close objects", () => {
      expect(tester.pick(160, 120, new Set(), 50)).toEqual({ type: "ambiguous", ids: ["vase", "lamp"] });
    });

    it("ignores found objects and prefers a real hit over a near one", () => {
      expect(tester.pick(95, 120, new Set(["vase"]), 10)).toEqual({ type: "miss" });
      const nested = new HitTester([{ id: "table", zones: [[0, 0, 400, 200]] }, ...items], { hitZone: raw });
      expect(nested.pick(95, 120, new Set(), 10)).toEqual({ type: "hit", id: "table" }); // inside the table
    });
  });

  it("uses the shrunken hit zones by default", () => {
    const tester = new HitTester([{ id: "sofa", zones: [[0, 0, 500, 500]] }]);
    expect(tester.pick(10, 10)).toEqual({ type: "miss" }); // edge falls outside the 80% zone
    expect(tester.pick(250, 250)).toEqual({ type: "hit", id: "sofa" });
  });
});
