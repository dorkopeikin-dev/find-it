// @vitest-environment jsdom
import { describe, it, expect, beforeEach, vi } from "vitest";
import { App } from "../../src/app/App.js";
import { MSG } from "../../src/ui/messages.js";
import { TEST_ROOMS } from "../fixtures.js";
import { loadPageMarkup, key } from "../helpers/dom.js";

const $ = (id) => document.getElementById(id);
const message = () => $("message").textContent;
const shown = (id) => $(id).style.display === "block";

describe("App (whole page)", () => {
  let app;

  beforeEach(() => {
    loadPageMarkup();
    app = new App(document, TEST_ROOMS);
    app.start();
  });

  it("renders the first room", () => {
    expect($("roomTitle").textContent).toBe("חדר א | Room A (1/2)");
    expect($("photo").getAttribute("src")).toBe("https://example.test/a.jpg");
    expect(document.querySelectorAll("#items .item")).toHaveLength(2);
    expect(document.querySelectorAll("#hotspots .hotspot")).toHaveLength(2);
    expect(message()).toBe(MSG.goodLuck);
    expect(shown("next")).toBe(false);
  });

  it("says 'not here' on a miss", () => {
    app.selectAt(990, 10);
    expect(message()).toBe(MSG.miss);
  });

  it("finds an item, ticks it off and removes its hotspot", () => {
    app.selectAt(50, 50);
    expect(message()).toBe("כל הכבוד! מצאתם: מנורה | Great! You found: Lamp");
    expect(document.querySelector('#items [data-id="lamp"]').classList.contains("done")).toBe(true);
    expect([...document.querySelectorAll("#hotspots .hotspot")].map((r) => r.dataset.id)).toEqual(["sofa"]);
  });

  it("finds items with the keyboard cursor", () => {
    // Cursor starts at (500,334); the sofa hit zone starts at x=540.
    key($("hotspots"), "ArrowRight");
    key($("hotspots"), "ArrowRight");
    key($("hotspots"), "Enter");
    expect(message()).toContain("Sofa");
  });

  it("shows Next once the room is complete, then moves on", () => {
    app.selectAt(50, 50);
    app.selectAt(700, 450);
    expect(message()).toBe(MSG.roomComplete);
    expect(shown("next")).toBe(true);
    expect($("next").textContent).toBe(MSG.nextLabel);

    $("next").click();
    expect($("roomTitle").textContent).toBe("חדר ב | Room B (2/2)");
    expect(shown("next")).toBe(false);
    expect(document.querySelectorAll("#items .item.done")).toHaveLength(0);
  });

  it("wins after the last room and can restart", () => {
    $("next").style.display = "block";
    app.nextRoom();
    app.selectAt(250, 250);
    $("next").click();

    expect($("roomTitle").textContent).toBe(MSG.wonTitle);
    expect(message()).toBe(MSG.wonMessage(2));
    expect($("photo").style.display).toBe("none");
    expect(document.querySelectorAll("#items .item")).toHaveLength(0);
    expect(shown("restart")).toBe(true);
    expect(shown("next")).toBe(false);

    app.selectAt(250, 250); // clicks after winning do nothing
    expect(message()).toBe(MSG.wonMessage(2));

    $("restart").click();
    expect($("roomTitle").textContent).toBe("חדר א | Room A (1/2)");
    expect(shown("restart")).toBe(false);
    expect($("photo").style.display).toBe("block");
  });

  it("Help highlights the next unfound item", () => {
    vi.useFakeTimers();
    try {
      $("helpBtn").click();
      expect(message()).toBe(MSG.hint);
      expect([...document.querySelectorAll("#hotspots .hint")].map((r) => r.dataset.id)).toEqual(["lamp"]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("Help says everything is found when the room is done", () => {
    app.selectAt(50, 50);
    app.selectAt(700, 450);
    $("helpBtn").click();
    expect(message()).toBe(MSG.allFoundAlready);
  });

  it("offers a Skip button when the photo fails to load", () => {
    $("photo").dispatchEvent(new Event("error"));
    expect(message()).toBe(MSG.imageFailed);
    expect(shown("next")).toBe(true);
    expect($("next").textContent).toBe(MSG.skipLabel);

    $("next").click();
    expect($("roomTitle").textContent).toContain("Room B");
    expect(shown("next")).toBe(false);

    // When the button comes back for a finished room it says Next, not Skip.
    app.selectAt(250, 250);
    expect(shown("next")).toBe(true);
    expect($("next").textContent).toBe(MSG.nextLabel);
  });

  it("does not show Skip once the room is already complete", () => {
    app.selectAt(50, 50);
    app.selectAt(700, 450);
    $("photo").dispatchEvent(new Event("error"));
    expect($("next").textContent).toBe(MSG.nextLabel);
  });

  it("opens the instructions with the real room count", () => {
    $("instructionsBtn").click();
    expect($("overlay").style.display).toBe("flex");
    expect($("dialogText").textContent).toContain("There are 2 rooms!");
  });

  it("fails loudly if the page markup is missing an element", () => {
    document.body.innerHTML = "<div></div>";
    expect(() => new App(document, TEST_ROOMS)).toThrow(/Missing element/);
  });
});
