// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { TimerDisplay } from "../../src/ui/TimerDisplay.js";
import { Stopwatch } from "../../src/core/Stopwatch.js";

describe("TimerDisplay", () => {
  let el, clock, display;

  beforeEach(() => {
    vi.useFakeTimers();
    el = document.createElement("span");
    clock = { t: 0 };
    display = new TimerDisplay(el, new Stopwatch(() => clock.t));
  });
  afterEach(() => vi.useRealTimers());

  it("shows 00:00 on start and updates while running", () => {
    display.start();
    expect(el.textContent).toBe("00:00");
    clock.t = 65_000;
    vi.advanceTimersByTime(TimerDisplay.TICK_MS);
    expect(el.textContent).toBe("01:05");
  });

  it("stop returns the final time and stops updating", () => {
    display.start();
    clock.t = 12_000;
    expect(display.stop()).toBe("00:12");
    clock.t = 99_000;
    vi.advanceTimersByTime(TimerDisplay.TICK_MS * 4);
    expect(el.textContent).toBe("00:12");
    expect(vi.getTimerCount()).toBe(0);
  });

  it("starting again resets to zero and keeps a single ticker", () => {
    display.start();
    clock.t = 30_000;
    display.start();
    expect(el.textContent).toBe("00:00");
    expect(vi.getTimerCount()).toBe(1);
  });
});
