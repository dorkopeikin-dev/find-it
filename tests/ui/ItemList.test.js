// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from "vitest";
import { ItemList } from "../../src/ui/ItemList.js";

const items = [
  { id: "lamp", he: "מנורה", en: "Lamp" },
  { id: "sofa", he: "ספה", en: "Sofa" },
];

describe("ItemList", () => {
  let el, list;
  beforeEach(() => {
    el = document.createElement("div");
    list = new ItemList(el);
  });

  it("renders one row per item with both languages", () => {
    list.render(items, new Set());
    const rows = el.querySelectorAll(".item");
    expect(rows).toHaveLength(2);
    expect(rows[0].textContent).toContain("מנורה");
    expect(rows[0].querySelector(".english").textContent).toBe("Lamp");
  });

  it("marks found items with a check", () => {
    list.render(items, new Set(["sofa"]));
    const sofa = el.querySelector('[data-id="sofa"]');
    const lamp = el.querySelector('[data-id="lamp"]');
    expect(sofa.classList.contains("done")).toBe(true);
    expect(sofa.querySelector(".check").textContent).toBe("✓");
    expect(lamp.classList.contains("done")).toBe(false);
    expect(lamp.querySelector(".check").textContent).toBe("");
  });

  it("replaces the previous rows on re-render", () => {
    list.render(items, new Set());
    list.render(items.slice(0, 1), new Set());
    expect(el.querySelectorAll(".item")).toHaveLength(1);
  });

  it("does not interpret item text as HTML", () => {
    list.render([{ id: "x", he: "<b>bold</b>", en: "<img src=x>" }], new Set());
    expect(el.querySelector("b")).toBeNull();
    expect(el.querySelector("img")).toBeNull();
  });

  it("clears", () => {
    list.render(items, new Set());
    list.clear();
    expect(el.children).toHaveLength(0);
  });
});
