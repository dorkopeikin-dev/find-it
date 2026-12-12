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
  let clock; // the timer's clock, moved by hand

  beforeEach(() => {
    loadPageMarkup();
    clock = { t: 0 };
    // random 0 → rooms in list order
    app = new App(document, TEST_ROOMS, { random: () => 0, now: () => clock.t });
    app.start();
  });

  it("starts the timer at 00:00 and counts up", () => {
    expect($("timerValue").textContent).toBe("00:00");
    expect($("timer").getAttribute("role")).toBe("timer");
    expect($("timerLabel").querySelector(".en").textContent).toBe("Time");
    clock.t = 61_000;
    app.timer.render();
    expect($("timerValue").textContent).toBe("01:01");
  });

  it("renders the first room", () => {
    expect($("roomTitle").textContent).toBe("חדר א | Room A (✓ 0/2)");
    expect($("photo").getAttribute("src")).toBe("https://example.test/a.jpg");
    expect(document.querySelectorAll("#items .item")).toHaveLength(2);
    expect(document.querySelectorAll("#hotspots .hotspot")).toHaveLength(2);
    expect(message()).toBe(MSG.goodLuck);
    // Another room is unfinished, so the room can be skipped right away.
    expect(shown("next")).toBe(true);
    expect($("next").textContent).toBe(MSG.skipLabel);
    expect($("next").classList.contains("skip")).toBe(true);
  });

  it("says 'not here' on a miss and shows a red ring there", () => {
    app.selectAt(990, 10);
    expect(message()).toBe(MSG.miss);
    expect(document.querySelector("#hotspots .tap-feedback.miss").getAttribute("cx")).toBe("990");
  });

  it("shows a green ring where an item was found", () => {
    app.selectAt(50, 50);
    expect(document.querySelector("#hotspots .tap-feedback.hit")).not.toBeNull();
  });

  it("isolates Hebrew and English in the title and message (RTL punctuation)", () => {
    expect($("roomTitle").querySelector("bdi.en").textContent).toBe("Room A (✓ 0/2)");
    expect($("message").querySelector("bdi.en").textContent).toBe("Good luck!");
    expect($("message").querySelector("bdi.en").dir).toBe("ltr");
  });

  it("preloads the next room's photo after the current one loads", () => {
    expect(app.scene.preloaded).toBeUndefined(); // not while the current photo is still loading
    $("photo").dispatchEvent(new Event("load"));
    expect(app.scene.preloaded.getAttribute("src")).toBe("https://example.test/b.jpg");
    $("next").click();
    expect($("photo").getAttribute("src")).toBe("https://example.test/b.jpg");
  });

  it("keeps only one pending preload handler when photos never load", () => {
    const photo = $("photo");
    const add = vi.spyOn(photo, "addEventListener");
    const remove = vi.spyOn(photo, "removeEventListener");
    app.restart();
    app.restart();
    // Each restart removes the handler left by the previous room before adding its own.
    const added = add.mock.calls.filter(([type]) => type === "load");
    const removed = remove.mock.calls.filter(([type]) => type === "load");
    expect(added).toHaveLength(2);
    expect(removed).toHaveLength(2); // the handler from start(), then the first restart's
    expect(removed[1][1]).toBe(added[0][1]);
    expect(app.pendingPreload).toBe(added[1][1]); // only the latest is still waiting
  });

  it("describes the photo for screen readers", () => {
    expect($("photo").alt).toBe("חדר א | Room A");
  });

  it("isolates Hebrew and English on every button and the dialog title", () => {
    for (const id of ["helpBtn", "instructionsBtn", "roomsBtn", "next", "restart", "closeDialog", "dialogTitle", "roomMenuTitle", "closeRoomMenu"]) {
      const en = $(id).querySelector("bdi.en");
      expect(en, id).not.toBeNull();
      expect(en.dir, id).toBe("ltr");
    }
    expect($("next").querySelector("bdi.en").textContent).toBe("Skip room ➜");
  });

  it("keeps the Next/Skip label isolated when it changes", () => {
    app.selectAt(50, 50);
    app.selectAt(700, 450);
    expect($("next").querySelector("bdi.en").textContent).toBe("Next ➜");
    expect($("next").classList.contains("skip")).toBe(false);
  });

  it("can skip an unfinished room and come back to it", () => {
    app.selectAt(50, 50); // lamp found, sofa not
    $("next").click();
    expect($("roomTitle").textContent).toContain("Room B");
    app.selectAt(250, 250); // finish B
    expect($("next").textContent).toBe(MSG.nextLabel);
    $("next").click();
    expect($("roomTitle").textContent).toBe("חדר א | Room A (✓ 1/2)");
    expect(document.querySelectorAll("#items .item.done")).toHaveLength(0); // starts fresh
    // A is now the only unfinished room: nothing to skip to.
    expect(shown("next")).toBe(false);
  });

  it("says so when Next is pressed in the last unfinished room", () => {
    $("next").click(); // skip A
    app.selectAt(250, 250); // finish B
    $("next").click(); // back to A
    app.nextRoom();
    expect(message()).toBe(MSG.lastRoomLeft);
    expect($("roomTitle").textContent).toContain("Room A");
  });

  describe("room menu", () => {
    const choices = () => [...document.querySelectorAll("#roomList .room-choice")];

    it("lists every room, marks the current one and focuses it", () => {
      $("roomsBtn").click();
      expect($("roomMenu").style.display).toBe("flex");
      expect(choices().map((b) => b.querySelector("bdi.en").textContent)).toEqual(["Room A", "Room B"]);
      expect(choices()[0].getAttribute("aria-current")).toBe("true");
      expect(document.activeElement).toBe(choices()[0]);
    });

    it("ticks finished rooms", () => {
      app.selectAt(50, 50);
      app.selectAt(700, 450);
      $("roomsBtn").click();
      expect(choices()[0].classList.contains("done")).toBe(true);
      expect(choices()[0].querySelector(".check").textContent).toBe("✓");
      expect(choices()[1].classList.contains("done")).toBe(false);
    });

    it("jumps to the picked room and closes", () => {
      $("roomsBtn").focus();
      $("roomsBtn").click();
      choices()[1].click();
      expect($("roomMenu").style.display).toBe("none");
      expect($("roomTitle").textContent).toBe("חדר ב | Room B (✓ 0/2)");
      expect($("photo").getAttribute("src")).toBe("https://example.test/b.jpg");
      expect(document.activeElement).toBe($("roomsBtn"));
    });

    it("can replay a room after winning", () => {
      app.selectAt(50, 50);
      app.selectAt(700, 450);
      $("next").click();
      app.selectAt(250, 250);
      $("next").click();
      expect($("roomTitle").textContent).toBe(MSG.wonTitle);

      $("roomsBtn").click();
      expect(choices().some((b) => b.hasAttribute("aria-current"))).toBe(false);
      choices()[0].click();
      expect($("roomTitle").textContent).toBe("חדר א | Room A (✓ 2/2)");
      expect(shown("restart")).toBe(false);
      expect($("photo").style.display).toBe("block");
      expect($("winArt").hidden).toBe(true);

      // Replaying doesn't restart the clock: winning again shows the first finishing time
      const firstTime = $("timerValue").textContent;
      clock.t += 60_000;
      $("next").click();
      expect($("winArt").hidden).toBe(false);
      expect($("timerValue").textContent).toBe(firstTime);
      expect(message()).toBe(MSG.wonMessage(2, firstTime));
    });

    it("traps Tab inside the menu and closes on Escape", () => {
      $("roomsBtn").click();
      key($("roomMenu"), "Tab");
      expect(document.activeElement).toBe(choices()[1]);
      key($("roomMenu"), "Tab");
      expect(document.activeElement).toBe($("closeRoomMenu"));
      key($("roomMenu"), "Tab");
      expect(document.activeElement).toBe(choices()[0]);
      key($("roomMenu"), "Escape");
      expect($("roomMenu").style.display).toBe("none");
    });
  });

  it("hides a photo that failed to load instead of showing its alt text", () => {
    $("photo").dispatchEvent(new Event("error"));
    expect($("photo").style.visibility).toBe("hidden");
    expect($("photo").alt).toBe("");
    $("next").click();
    expect($("photo").style.visibility).toBe("visible");
    expect($("photo").alt).toBe("חדר ב | Room B");
  });

  it("shows a yellow ring when a tap matches two objects", () => {
    loadPageMarkup();
    const tied = [{ name: "א | A", image: "https://example.test/t.jpg", items: [
      { id: "l", he: "ש", en: "L", zones: [[0, 0, 100, 100]] },
      { id: "r", he: "י", en: "R", zones: [[50, 0, 100, 100]] },
    ] }];
    const tiedApp = new App(document, tied);
    tiedApp.start();
    tiedApp.selectAt(75, 50);
    expect(message()).toBe(MSG.ambiguous);
    expect(document.querySelector("#hotspots .tap-feedback.ambiguous")).not.toBeNull();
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
    expect($("roomTitle").textContent).toBe("חדר ב | Room B (✓ 1/2)");
    expect(shown("next")).toBe(false); // B is the only unfinished room left
    expect(document.querySelectorAll("#items .item.done")).toHaveLength(0);
  });

  it("wins once every room is finished and can restart", () => {
    app.selectAt(50, 50);
    app.selectAt(700, 450);
    $("next").click();
    app.selectAt(250, 250);
    clock.t = 125_000; // finished after 2 minutes 5 seconds
    $("next").click();

    expect($("roomTitle").textContent).toBe(MSG.wonTitle);
    expect(message()).toBe(MSG.wonMessage(2, "02:05"));
    expect($("photo").style.display).toBe("none");
    // The bilingual win picture takes the photo's place, with the final time
    expect($("winArt").hidden).toBe(false);
    expect($("winArt").querySelector("svg").getAttribute("aria-labelledby")).toBe("winHe winEn winTime");
    expect($("winTime").textContent).toBe("⏱️ 02:05");
    // The sidebar timer stopped at the same time
    clock.t = 999_000;
    app.timer.render();
    expect($("timerValue").textContent).toBe("02:05");
    expect($("winHe").textContent).toBe("ניצחתם!");
    expect($("winEn").textContent).toBe("You won!");
    expect($("winEn").getAttribute("lang")).toBe("en");
    expect(document.querySelectorAll("#items .item")).toHaveLength(0);
    expect(shown("restart")).toBe(true);
    expect(shown("next")).toBe(false);

    app.selectAt(250, 250); // clicks after winning do nothing
    expect(message()).toBe(MSG.wonMessage(2, "02:05"));

    $("restart").click();
    expect($("roomTitle").textContent).toBe("חדר א | Room A (✓ 0/2)");
    expect(shown("restart")).toBe(false);
    expect($("photo").style.display).toBe("block");
    expect($("winArt").hidden).toBe(true);
    // Play Again starts the clock from zero
    expect($("timerValue").textContent).toBe("00:00");
    clock.t += 7000;
    app.timer.render();
    expect($("timerValue").textContent).toBe("00:07");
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

    // Once the room is finished the button says Next, not Skip.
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
    expect($("dialogText").textContent).toContain("There are 2 rooms");
  });

  it("fails loudly if the page markup is missing an element", () => {
    document.body.innerHTML = "<div></div>";
    expect(() => new App(document, TEST_ROOMS)).toThrow(/Missing element/);
  });
});
