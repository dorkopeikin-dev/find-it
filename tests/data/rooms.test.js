import { describe, it, expect } from "vitest";
import { ROOMS } from "../../src/data/rooms.js";
import { HitTester } from "../../src/core/HitTester.js";
import { SCENE_WIDTH, SCENE_HEIGHT } from "../../src/core/geometry.js";

describe("room data", () => {
  it("has rooms", () => {
    expect(ROOMS.length).toBeGreaterThan(0);
  });

  describe.each(ROOMS.map((room) => [room.name, room]))("%s", (_name, room) => {
    it("has a bilingual name and an https image", () => {
      expect(room.name).toMatch(/.+ \| .+/);
      expect(room.image).toMatch(/^https:\/\//);
    });

    it("has items with unique ids and both languages", () => {
      const ids = room.items.map((item) => item.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const item of room.items) {
        expect(item.he.trim(), item.id).not.toBe("");
        expect(item.en.trim(), item.id).not.toBe("");
        expect(item.zones.length, item.id).toBeGreaterThan(0);
      }
    });

    it("keeps every zone inside the photo", () => {
      for (const item of room.items) {
        for (const [x, y, w, h] of item.zones) {
          expect([x, y, w, h].every(Number.isFinite), item.id).toBe(true);
          expect(w > 0 && h > 0, item.id).toBe(true);
          expect(x >= 0 && y >= 0, item.id).toBe(true);
          expect(x + w, item.id).toBeLessThanOrEqual(SCENE_WIDTH);
          expect(y + h, item.id).toBeLessThanOrEqual(SCENE_HEIGHT);
        }
      }
    });

    it("lets every item be found somewhere, with no ambiguous spots", () => {
      const tester = new HitTester(room.items);
      const winningPoints = Object.fromEntries(room.items.map((item) => [item.id, 0]));
      let ambiguous = 0;

      for (let x = 0; x <= SCENE_WIDTH; x += 5) {
        for (let y = 0; y <= SCENE_HEIGHT; y += 5) {
          const result = tester.pick(x, y);
          if (result.type === "hit") winningPoints[result.id]++;
          if (result.type === "ambiguous") ambiguous++;
        }
      }

      expect(ambiguous).toBe(0);
      for (const [id, points] of Object.entries(winningPoints)) {
        // 20 grid points ≈ a 22x22 patch: big enough to tap.
        expect(points, id + " has almost no clickable area").toBeGreaterThanOrEqual(20);
      }
    });

    it("does not let any single item cover most of the photo", () => {
      const tester = new HitTester(room.items);
      for (const item of room.items) {
        const area = tester.zones.filter((z) => z.id === item.id).reduce((sum, z) => sum + z.area, 0);
        expect(area / (SCENE_WIDTH * SCENE_HEIGHT), item.id).toBeLessThan(0.5);
      }
    });
  });
});
