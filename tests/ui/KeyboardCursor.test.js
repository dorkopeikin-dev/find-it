// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach } from "vitest";
import { KeyboardCursor } from "../../src/ui/KeyboardCursor.js";

const press = (cursor, key, init = {}) => cursor.handleKey(new KeyboardEvent("keydown", { key, ...init }));

describe("KeyboardCursor", () => {
  let onSelect, cursor;
  beforeEach(() => {
    onSelect = vi.fn();
    cursor = new KeyboardCursor(document, onSelect);
  });

  it("starts in the middle of the photo", () => {
    expect([cursor.x, cursor.y]).toEqual([500, 334]);
    expect(cursor.element.getAttribute("transform")).toBe("translate(500 334)");
  });

  it("moves with the arrow keys", () => {
    expect(press(cursor, "ArrowRight")).toBe(true);
    press(cursor, "ArrowDown");
    expect([cursor.x, cursor.y]).toEqual([500 + KeyboardCursor.STEP, 334 + KeyboardCursor.STEP]);
    expect(cursor.element.getAttribute("transform")).toBe("translate(525 359)");
  });

  it("moves in fine steps with Shift", () => {
    press(cursor, "ArrowLeft", { shiftKey: true });
    expect(cursor.x).toBe(500 - KeyboardCursor.FINE_STEP);
  });

  it("stays inside the photo", () => {
    for (let i = 0; i < 100; i++) press(cursor, "ArrowUp");
    for (let i = 0; i < 100; i++) press(cursor, "ArrowRight");
    expect([cursor.x, cursor.y]).toEqual([1000, 0]);
  });

  it.each(["Enter", " "])("selects the current point with %j", (k) => {
    press(cursor, "ArrowLeft");
    expect(press(cursor, k)).toBe(true);
    expect(onSelect).toHaveBeenCalledWith(475, 334);
  });

  it("ignores other keys", () => {
    expect(press(cursor, "a")).toBe(false);
    expect(press(cursor, "Tab")).toBe(false);
    expect(onSelect).not.toHaveBeenCalled();
  });
});
