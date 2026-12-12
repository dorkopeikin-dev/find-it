// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Scene, srcsetFor } from "../../src/ui/Scene.js";
import { key } from "../helpers/dom.js";

const zones = [
  { id: "lamp", x: 0, y: 0, width: 100, height: 100 },
  { id: "sofa", x: 540, y: 330, width: 320, height: 240 },
  { id: "sofa", x: 10, y: 400, width: 50, height: 50 },
];

describe("Scene", () => {
  let photo, svg, onSelect, onImageError, scene;

  beforeEach(() => {
    vi.useFakeTimers();
    photo = document.createElement("img");
    svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    document.body.append(photo, svg);
    onSelect = vi.fn();
    onImageError = vi.fn();
    scene = new Scene({ photo, svg }, { onSelect, onImageError });
  });

  afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
  });

  it("draws one hotspot per zone, plus the keyboard cursor", () => {
    scene.renderZones(zones);
    const rects = svg.querySelectorAll(".hotspot");
    expect(rects).toHaveLength(3);
    expect(rects[1].getAttribute("x")).toBe("540");
    expect(rects[1].dataset.id).toBe("sofa");
    expect(svg.lastElementChild).toBe(scene.cursor.element);
  });

  it("does not expose item names to keyboard or screen-reader users", () => {
    scene.renderZones(zones);
    for (const rect of svg.querySelectorAll(".hotspot")) {
      expect(rect.hasAttribute("tabindex")).toBe(false);
      expect(rect.hasAttribute("aria-label")).toBe(false);
    }
  });

  it("highlights every zone of the hinted item, then clears it", () => {
    scene.renderZones(zones);
    scene.showHint("sofa");
    expect([...svg.querySelectorAll(".hint")].map((el) => el.dataset.id)).toEqual(["sofa", "sofa"]);

    vi.advanceTimersByTime(Scene.HINT_MS);
    expect(svg.querySelectorAll(".hint")).toHaveLength(0);
  });

  it("replaces an active hint with the new one", () => {
    scene.renderZones(zones);
    scene.showHint("sofa");
    scene.showHint("lamp");
    expect([...svg.querySelectorAll(".hint")].map((el) => el.dataset.id)).toEqual(["lamp"]);
  });

  it("re-rendering cancels a pending hint timer", () => {
    scene.renderZones(zones);
    scene.showHint("lamp");
    scene.renderZones(zones);
    expect(scene.hintTimer).toBeNull();
  });

  it("selects through the keyboard cursor", () => {
    scene.renderZones(zones);
    const enter = key(svg, "Enter");
    expect(onSelect).toHaveBeenCalledWith(500, 334);
    expect(enter.defaultPrevented).toBe(true);
  });

  it("leaves unrelated keys alone (e.g. Tab still moves focus)", () => {
    expect(key(svg, "Tab").defaultPrevented).toBe(false);
  });

  it("keeps the cursor position across re-renders", () => {
    scene.renderZones(zones);
    key(svg, "ArrowRight");
    scene.renderZones(zones.slice(0, 1));
    key(svg, "Enter");
    expect(onSelect).toHaveBeenCalledWith(525, 334);
  });

  it("reports image load failures", () => {
    photo.dispatchEvent(new Event("error"));
    expect(onImageError).toHaveBeenCalledOnce();
  });

  it("converts clicks using the SVG's screen transform", () => {
    svg.getScreenCTM = () => ({ inverse: () => "inv" });
    svg.createSVGPoint = () => ({ matrixTransform: (m) => (m === "inv" ? { x: 123, y: 45 } : null) });
    svg.dispatchEvent(new MouseEvent("click", { clientX: 1, clientY: 2, bubbles: true }));
    expect(onSelect).toHaveBeenCalledWith(123, 45, 0); // mouse: no tolerance
  });

  it("gives finger taps a fixed on-screen tolerance, converted to scene units", () => {
    svg.getScreenCTM = () => ({ inverse: () => "inv" });
    svg.createSVGPoint = () => ({ matrixTransform: () => ({ x: 10, y: 20 }) });
    svg.getBoundingClientRect = () => ({ width: 375 });
    const tap = (pointerType) => {
      const event = new MouseEvent("click", { bubbles: true });
      Object.defineProperty(event, "pointerType", { value: pointerType });
      svg.dispatchEvent(event);
    };
    tap("touch");
    expect(onSelect).toHaveBeenLastCalledWith(10, 20, (Scene.TOUCH_TOLERANCE_PX * 1000) / 375);
    tap("pen");
    expect(onSelect).toHaveBeenLastCalledWith(10, 20, 0);
  });

  it("keeps non-pointer clicks exact even on a touch device", () => {
    svg.getScreenCTM = () => ({ inverse: () => "inv" });
    svg.createSVGPoint = () => ({ matrixTransform: () => ({ x: 10, y: 20 }) });
    svg.getBoundingClientRect = () => ({ width: 375 });
    window.matchMedia = () => ({ matches: true }); // coarse pointer
    try {
      const keyboardClick = new MouseEvent("click", { bubbles: true });
      Object.defineProperty(keyboardClick, "pointerType", { value: "" });
      svg.dispatchEvent(keyboardClick);
      expect(onSelect).toHaveBeenLastCalledWith(10, 20, 0);

      svg.dispatchEvent(new MouseEvent("click", { bubbles: true })); // old browser: no pointerType at all
      expect(onSelect).toHaveBeenLastCalledWith(10, 20, (Scene.TOUCH_TOLERANCE_PX * 1000) / 375);
    } finally {
      delete window.matchMedia;
    }
  });

  it("ignores clicks when the SVG has no layout", () => {
    svg.getScreenCTM = () => null;
    svg.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("sets the photo's alt text", () => {
    scene.setImage("https://example.test/a.jpg", "הסלון | Living Room");
    expect(photo.alt).toBe("הסלון | Living Room");
    expect(photo.getAttribute("src")).toBe("https://example.test/a.jpg");
    expect(photo.hasAttribute("srcset")).toBe(false);
  });

  it("offers the small photo to phones via srcset", () => {
    expect(srcsetFor("./rooms/gym-1600.webp")).toBe("./rooms/gym-800.webp 800w, ./rooms/gym-1600.webp 1600w");
    expect(srcsetFor("https://example.test/a.jpg")).toBe("");
    scene.setImage("./rooms/gym-1600.webp");
    expect(photo.getAttribute("srcset")).toBe("./rooms/gym-800.webp 800w, ./rooms/gym-1600.webp 1600w");
    scene.setImage("https://example.test/a.jpg"); // a stale srcset would win over src
    expect(photo.hasAttribute("srcset")).toBe(false);
  });

  it("hides the previous photo until the new one has loaded", () => {
    Object.defineProperty(photo, "complete", { configurable: true, get: () => false });
    scene.setImage("./rooms/gym-1600.webp");
    expect(photo.classList.contains("loading")).toBe(true);
    photo.dispatchEvent(new Event("load"));
    expect(photo.classList.contains("loading")).toBe(false);

    scene.setImage("./rooms/cafe-1600.webp");
    photo.dispatchEvent(new Event("error"));
    expect(photo.classList.contains("loading")).toBe(false);
    expect(onImageError).toHaveBeenCalled();

    Object.defineProperty(photo, "complete", { configurable: true, get: () => true }); // cached
    scene.setImage("./rooms/gym-1600.webp");
    expect(photo.classList.contains("loading")).toBe(false);
  });

  it("preloads a photo once, with the same sizes as the visible one", () => {
    photo.sizes = "100vw";
    scene.preload("./rooms/cafe-1600.webp");
    const first = scene.preloaded;
    expect(first.getAttribute("srcset")).toContain("cafe-800.webp 800w");
    expect(first.sizes).toBe("100vw");
    scene.preload("./rooms/cafe-1600.webp");
    expect(scene.preloaded).toBe(first);
    scene.preload("./rooms/gym-1600.webp");
    expect(scene.preloaded).not.toBe(first);
  });

  it("shows a short-lived feedback ring under the keyboard cursor", () => {
    scene.renderZones(zones);
    const ring = scene.showFeedback(120, 80, "miss");
    expect(ring.getAttribute("class")).toBe("tap-feedback miss");
    expect([ring.getAttribute("cx"), ring.getAttribute("cy")]).toEqual(["120", "80"]);
    expect(ring.nextSibling).toBe(scene.cursor.element);

    vi.advanceTimersByTime(Scene.FEEDBACK_MS);
    expect(svg.querySelector(".tap-feedback")).toBeNull();
  });

  it("shows and hides the photo layer", () => {
    scene.setVisible(false);
    expect(photo.style.display).toBe("none");
    expect(svg.style.display).toBe("none");
    scene.setVisible(true);
    expect(photo.style.display).toBe("block");
  });
});
