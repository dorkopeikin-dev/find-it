// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { InstructionsDialog } from "../../src/ui/InstructionsDialog.js";
import { loadPageMarkup, key } from "../helpers/dom.js";

describe("InstructionsDialog", () => {
  let dialog, overlay, closeButton, opener;

  beforeEach(() => {
    loadPageMarkup();
    overlay = document.getElementById("overlay");
    closeButton = document.getElementById("closeDialog");
    opener = document.getElementById("instructionsBtn");
    dialog = new InstructionsDialog({ overlay, text: document.getElementById("dialogText"), close: closeButton });
    opener.focus();
  });

  it("opens with the steps and the room count", () => {
    dialog.open(7);
    expect(dialog.isOpen).toBe(true);
    const text = document.getElementById("dialogText").textContent;
    expect(text).toContain("Click the objects in the picture");
    expect(text).toContain("There are 7 rooms!");
    expect(text).toContain("יש במשחק 7 חדרים!");
  });

  it("marks English lines left-to-right so punctuation isn't flipped", () => {
    dialog.open(1);
    const english = [...document.querySelectorAll("#dialogText span")].filter((s) => /^[A-Z]/.test(s.textContent));
    expect(english.length).toBeGreaterThan(0);
    english.forEach((span) => expect(span.dir).toBe("ltr"));
  });

  it("moves focus into the dialog when it opens", () => {
    dialog.open(1);
    expect(document.activeElement).toBe(closeButton);
  });

  it("keeps Tab and Shift+Tab inside the dialog", () => {
    dialog.open(1);
    expect(key(closeButton, "Tab").defaultPrevented).toBe(true);
    expect(key(closeButton, "Tab", { shiftKey: true }).defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(closeButton);
  });

  it("closes with the Close button and returns focus to the opener", () => {
    dialog.open(1);
    closeButton.click();
    expect(dialog.isOpen).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it("closes with Escape", () => {
    dialog.open(1);
    key(closeButton, "Escape");
    expect(dialog.isOpen).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it("closes when clicking the backdrop but not the dialog box", () => {
    dialog.open(1);
    overlay.querySelector(".dialog").click();
    expect(dialog.isOpen).toBe(true);
    overlay.click();
    expect(dialog.isOpen).toBe(false);
  });

  it("does not listen on the whole document", () => {
    const spy = vi.spyOn(document, "addEventListener");
    new InstructionsDialog({ overlay, text: document.getElementById("dialogText"), close: closeButton });
    expect(spy).not.toHaveBeenCalled();
    spy.mockRestore();
  });

  it("re-opening while open keeps the original focus target", () => {
    dialog.open(1);
    dialog.open(2);
    dialog.close();
    expect(document.activeElement).toBe(opener);
  });
});
