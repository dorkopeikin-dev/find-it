// @vitest-environment jsdom
import { describe, it, expect, vi } from "vitest";
import { fitAspect, fitStage } from "../../src/ui/fitStage.js";

describe("fitAspect", () => {
  it("is limited by width in a tall area", () => {
    const box = fitAspect(375, 600);
    expect(box.width).toBe(375);
    expect(box.height).toBeCloseTo(250.1, 1);
  });

  it("is limited by height in a wide area", () => {
    const box = fitAspect(1000, 333.5);
    expect(box.height).toBeCloseTo(333.5);
    expect(box.width).toBeCloseTo(500);
  });
});

describe("fitStage", () => {
  const setup = (supportsCq, resizeObserver) => {
    const area = document.createElement("div");
    const stage = document.createElement("div");
    Object.defineProperty(area, "clientWidth", { value: 375 });
    Object.defineProperty(area, "clientHeight", { value: 600 });
    const observe = vi.fn();
    const win = {
      CSS: { supports: () => supportsCq },
      ResizeObserver: resizeObserver ? class { constructor(cb) { this.cb = cb; } observe(el) { observe(el); } } : undefined,
      addEventListener: vi.fn(),
    };
    return { area, stage, win, observe };
  };

  it("leaves sizing to CSS when container units are supported", () => {
    const { area, stage, win } = setup(true, true);
    expect(fitStage(stage, area, win)).toBeNull();
    expect(stage.style.width).toBe("");
  });

  it("sizes the stage to 3:2 and tracks resizes when they aren't", () => {
    const { area, stage, win, observe } = setup(false, true);
    expect(fitStage(stage, area, win)).toBeTypeOf("function");
    expect(stage.style.width).toBe("375px");
    expect(parseFloat(stage.style.height)).toBeCloseTo(250.1, 1);
    expect(observe).toHaveBeenCalledWith(area);
  });

  it("falls back to window resize without ResizeObserver", () => {
    const { area, stage, win } = setup(false, false);
    fitStage(stage, area, win);
    expect(win.addEventListener).toHaveBeenCalledWith("resize", expect.any(Function));
  });
});
