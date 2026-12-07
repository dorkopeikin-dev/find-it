import { describe, it, expect, beforeEach } from "vitest";
import { Game } from "../../src/core/Game.js";
import { TEST_ROOMS } from "../fixtures.js";

describe("Game", () => {
  let game;
  beforeEach(() => {
    game = new Game(TEST_ROOMS);
  });

  it("starts in the first room with nothing found", () => {
    expect(game.roomNumber).toBe(1);
    expect(game.roomCount).toBe(2);
    expect(game.found.size).toBe(0);
    expect(game.won).toBe(false);
  });

  it("rejects an empty room list", () => {
    expect(() => new Game([])).toThrow();
  });

  it("finds an item by clicking inside its zone", () => {
    const result = game.selectAt(50, 50);
    expect(result).toMatchObject({ type: "found", roomComplete: false });
    expect(result.item.id).toBe("lamp");
    expect(game.found.has("lamp")).toBe(true);
  });

  it("reports a miss without changing state", () => {
    expect(game.selectAt(990, 10)).toEqual({ type: "miss" });
    expect(game.found.size).toBe(0);
  });

  it("does not find the same item twice", () => {
    game.selectAt(50, 50);
    expect(game.selectAt(50, 50)).toEqual({ type: "miss" });
    expect(game.find("lamp")).toEqual({ type: "ignored" });
  });

  it("ignores ids that are not in the room", () => {
    expect(game.find("nope")).toEqual({ type: "ignored" });
  });

  it("marks the room complete when the last item is found", () => {
    game.find("lamp");
    const result = game.find("sofa");
    expect(result.roomComplete).toBe(true);
    expect(game.isRoomComplete()).toBe(true);
  });

  describe("hints", () => {
    it("cycles through unfound items", () => {
      expect(game.nextHint().id).toBe("lamp");
      expect(game.nextHint().id).toBe("sofa");
      expect(game.nextHint().id).toBe("lamp");
    });

    it("does not skip an item after one is found", () => {
      const threeItems = new Game([
        { name: "r", image: "x", items: ["a", "b", "c"].map((id, i) => ({ id, he: id, en: id, zones: [[i * 300, 0, 100, 100]] })) },
      ]);
      expect(threeItems.nextHint().id).toBe("a");
      threeItems.find("a");
      expect(threeItems.nextHint().id).toBe("b");
    });

    it("returns null when everything is found", () => {
      game.find("lamp");
      game.find("sofa");
      expect(game.nextHint()).toBeNull();
    });
  });

  describe("rooms", () => {
    it("moves to the next room and resets progress", () => {
      game.find("lamp");
      expect(game.nextRoom()).toBe("room");
      expect(game.roomNumber).toBe(2);
      expect(game.found.size).toBe(0);
      expect(game.selectAt(250, 250).item.id).toBe("mug");
    });

    it("wins after the last room", () => {
      game.nextRoom();
      expect(game.isLastRoom).toBe(true);
      expect(game.nextRoom()).toBe("won");
      expect(game.won).toBe(true);
    });

    it("restarts from the first room", () => {
      game.nextRoom();
      game.nextRoom();
      game.restart();
      expect(game.roomNumber).toBe(1);
      expect(game.won).toBe(false);
    });
  });
});
