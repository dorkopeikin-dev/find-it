import { describe, it, expect } from "vitest";
import { Stopwatch, formatDuration } from "../../src/core/Stopwatch.js";

function clock(start = 1000) {
  const c = { t: start, now: () => c.t };
  return c;
}

describe("Stopwatch", () => {
  it("is zero and stopped before it starts", () => {
    const sw = new Stopwatch(clock().now);
    expect(sw.running).toBe(false);
    expect(sw.elapsed).toBe(0);
  });

  it("counts time while running and freezes it on stop", () => {
    const c = clock();
    const sw = new Stopwatch(c.now);
    sw.start();
    c.t += 5000;
    expect(sw.running).toBe(true);
    expect(sw.elapsed).toBe(5000);
    sw.stop();
    c.t += 9000;
    expect(sw.running).toBe(false);
    expect(sw.elapsed).toBe(5000);
  });

  it("keeps the first result when stopped twice", () => {
    const c = clock();
    const sw = new Stopwatch(c.now);
    sw.start();
    c.t += 3000;
    sw.stop();
    c.t += 3000;
    sw.stop();
    expect(sw.elapsed).toBe(3000);
  });

  it("start begins again from zero", () => {
    const c = clock();
    const sw = new Stopwatch(c.now);
    sw.start();
    c.t += 4000;
    sw.stop();
    sw.start();
    expect(sw.elapsed).toBe(0);
    c.t += 1000;
    expect(sw.elapsed).toBe(1000);
  });

  it("never goes below zero if the clock goes back", () => {
    const c = clock();
    const sw = new Stopwatch(c.now);
    sw.start();
    c.t -= 500;
    expect(sw.elapsed).toBe(0);
    sw.stop();
    expect(sw.elapsed).toBe(0);
  });

  it("uses Date.now by default", () => {
    const sw = new Stopwatch();
    sw.start();
    expect(sw.elapsed).toBeGreaterThanOrEqual(0);
    expect(sw.elapsed).toBeLessThan(1000);
  });
});

describe("formatDuration", () => {
  it.each([
    [0, "00:00"],
    [999, "00:00"],
    [1000, "00:01"],
    [65_000, "01:05"],
    [59 * 60_000 + 59_000, "59:59"],
    [3_600_000, "1:00:00"],
    [3_723_000, "1:02:03"],
    [-5, "00:00"],
    [NaN, "00:00"],
  ])("%s ms → %s", (ms, text) => {
    expect(formatDuration(ms)).toBe(text);
  });
});
