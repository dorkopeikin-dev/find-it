import { describe, it, expect } from "vitest";
import { ROOMS } from "../../src/data/rooms.js";
import { HitTester } from "../../src/core/HitTester.js";
import { SCENE_WIDTH, SCENE_HEIGHT } from "../../src/core/geometry.js";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const PUBLIC_DIR = join(process.env.FIND_IT_ROOT, "public");

/** Width/height from a WebP file header (lossy VP8, lossless VP8L or extended VP8X). */
function webpSize(buf) {
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") throw new Error("not a WebP file");
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  if (chunk === "VP8X") return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  throw new Error("unknown WebP chunk " + chunk);
}

describe("room data", () => {
  it("has rooms", () => {
    expect(ROOMS.length).toBeGreaterThan(0);
  });

  describe.each(ROOMS.map((room) => [room.name, room]))("%s", (_name, room) => {
    it("has a bilingual name and a photo shipped with the game", () => {
      expect(room.name).toMatch(/.+ \| .+/);
      // Photos live in public/rooms so a room can't break when another website changes.
      expect(room.image).toMatch(/^\.\/rooms\/[a-z0-9-]+-1600\.webp$/);
      for (const width of [1600, 800]) {
        const file = join(PUBLIC_DIR, room.image.replace("-1600.webp", `-${width}.webp`));
        expect(existsSync(file), file).toBe(true);
        // 3:2 like the scene, so the photo isn't stretched when it fills the stage.
        const size = webpSize(readFileSync(file));
        expect(size.width, file).toBe(width);
        expect(Math.abs(size.height - (width * SCENE_HEIGHT) / SCENE_WIDTH), file).toBeLessThanOrEqual(1);
      }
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
