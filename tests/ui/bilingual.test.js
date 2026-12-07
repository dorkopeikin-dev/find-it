// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { setBilingual } from "../../src/ui/bilingual.js";
import { MSG, instructionSteps } from "../../src/ui/messages.js";
import { ROOMS } from "../../src/data/rooms.js";

describe("setBilingual", () => {
  it("isolates each language so punctuation stays with it", () => {
    const el = document.createElement("div");
    setBilingual(el, "בהצלחה! | Good luck!");
    const [he, en] = el.querySelectorAll("bdi");
    expect(he.textContent).toBe("בהצלחה!");
    expect(en.textContent).toBe("Good luck!");
    expect(en.dir).toBe("ltr");
    expect(el.textContent).toBe("בהצלחה! | Good luck!");
  });

  it("splits only at the first separator", () => {
    const el = document.createElement("div");
    setBilingual(el, "א | B | C");
    expect(el.querySelector(".en").textContent).toBe("B | C");
  });

  it("sets plain text when there is no separator", () => {
    const el = document.createElement("div");
    setBilingual(el, "plain");
    expect(el.querySelector("bdi")).toBeNull();
    expect(el.textContent).toBe("plain");
  });

  it("never interprets text as HTML", () => {
    const el = document.createElement("div");
    setBilingual(el, "<b>x</b> | <img src=y>");
    expect(el.querySelector("b, img")).toBeNull();
  });
});

describe("bilingual text catalogue", () => {
  const hebrew = /[֐-׿]/;
  const latin = /[A-Za-z]/;
  const item = { he: "ספה", en: "Sofa" };
  const strings = {
    ...Object.fromEntries(Object.entries(MSG).filter(([, v]) => typeof v === "string")),
    found: MSG.found(item),
    wonMessage: MSG.wonMessage(19),
  };

  it.each(Object.entries(strings))("%s is 'Hebrew | English'", (_key, text) => {
    const [he, en] = text.split(" | ");
    expect(en, text).toBeDefined();
    expect(he).toMatch(hebrew);
    expect(en).toMatch(latin);
    expect(en).not.toMatch(hebrew);
  });

  it("every room name is 'Hebrew | English'", () => {
    for (const room of ROOMS) {
      const [he, en] = room.name.split(" | ");
      expect(he, room.name).toMatch(hebrew);
      expect(en, room.name).toMatch(latin);
    }
  });

  it("instruction steps pair Hebrew with English", () => {
    for (const [he, en] of instructionSteps(3)) {
      expect(he).toMatch(hebrew);
      expect(en).not.toMatch(hebrew);
    }
  });
});
