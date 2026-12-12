import { describe, it, expect } from "vitest";
import { toHitZone, containsPoint, distanceToRect, clamp, HIT_AREA_SCALE, MIN_SHRINK_SIZE } from "../../src/core/geometry.js";

describe("toHitZone", () => {
  it("shrinks large zones around their centre", () => {
    const hit = toHitZone([100, 200, 500, 300]);
    expect(hit.width).toBeCloseTo(500 * HIT_AREA_SCALE);
    expect(hit.height).toBeCloseTo(300 * HIT_AREA_SCALE);
    // centre stays put
    expect(hit.x + hit.width / 2).toBeCloseTo(350);
    expect(hit.y + hit.height / 2).toBeCloseTo(350);
  });

  it("keeps sides shorter than MIN_SHRINK_SIZE at full size", () => {
    expect(toHitZone([10, 20, MIN_SHRINK_SIZE - 1, 60])).toEqual({ x: 10, y: 20, width: MIN_SHRINK_SIZE - 1, height: 60 });
  });

  it("shrinks each side independently", () => {
    const hit = toHitZone([0, 0, 400, 100]);
    expect(hit.width).toBeCloseTo(320);
    expect(hit.height).toBe(100);
    expect(hit.x).toBeCloseTo(40);
    expect(hit.y).toBe(0);
  });

  it("accepts custom scale and threshold", () => {
    expect(toHitZone([0, 0, 100, 100], { scale: 0.5, minShrink: 0 })).toEqual({ x: 25, y: 25, width: 50, height: 50 });
  });
});

describe("containsPoint", () => {
  const rect = { x: 10, y: 10, width: 20, height: 20 };

  it("includes the edges", () => {
    expect(containsPoint(rect, 10, 10)).toBe(true);
    expect(containsPoint(rect, 30, 30)).toBe(true);
  });

  it("rejects points outside", () => {
    expect(containsPoint(rect, 9.9, 15)).toBe(false);
    expect(containsPoint(rect, 15, 30.1)).toBe(false);
  });
});

describe("distanceToRect", () => {
  const rect = { x: 10, y: 10, width: 20, height: 20 };
  it("is 0 inside or on the edge", () => {
    expect(distanceToRect(rect, 15, 15)).toBe(0);
    expect(distanceToRect(rect, 30, 10)).toBe(0);
  });
  it("measures straight out from a side, and diagonally from a corner", () => {
    expect(distanceToRect(rect, 5, 20)).toBe(5);
    expect(distanceToRect(rect, 20, 36)).toBe(6);
    expect(distanceToRect(rect, 33, 34)).toBe(5); // 3-4-5 from the corner (30,30)
  });
});

describe("clamp", () => {
  it("limits to the range", () => {
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(5, 0, 10)).toBe(5);
  });
});
