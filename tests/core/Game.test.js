import { describe, it, expect, beforeEach } from "vitest";
import { Game } from "../../src/core/Game.js";
import { TEST_ROOMS } from "../fixtures.js";

describe("Game", () => {
  let game;
  beforeEach(() => {
    // random() = 0 always picks the first candidate, so the order is predictable.
    game = new Game(TEST_ROOMS, { random: () => 0 });
  });

  it("starts in a room with nothing found", () => {
    expect(game.roomIndex).toBe(0);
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
    const finishRoom = (g) => g.remainingItems().forEach((item) => g.find(item.id));

    it("can skip an unfinished room, which resets progress", () => {
      game.find("lamp");
      expect(game.canSkip).toBe(true);
      expect(game.nextRoom()).toBe("room");
      expect(game.roomIndex).toBe(1);
      expect(game.found.size).toBe(0);
      expect(game.completedCount).toBe(0);
      expect(game.selectAt(250, 250).item.id).toBe("mug");
    });

    it("counts a room as finished once all its items are found", () => {
      finishRoom(game);
      expect(game.completedCount).toBe(1);
      expect(game.isRoomDone(0)).toBe(true);
      expect(game.isRoomDone(1)).toBe(false);
    });

    it("only wins when every room is finished, not when rooms are skipped", () => {
      game.nextRoom(); // skip room A
      finishRoom(game); // finish room B
      expect(game.nextRoom()).toBe("room"); // back to the skipped room A
      expect(game.roomIndex).toBe(0);
      expect(game.won).toBe(false);
      finishRoom(game);
      expect(game.nextRoom()).toBe("won");
      expect(game.won).toBe(true);
    });

    it("stays put when the current room is the only unfinished one", () => {
      game.nextRoom();
      finishRoom(game);
      game.nextRoom(); // room A, the last unfinished room
      expect(game.canSkip).toBe(false);
      expect(game.nextRoom()).toBe("stay");
      expect(game.roomIndex).toBe(0);
    });

    it("picks the next room at random among unfinished ones", () => {
      const rooms = ["a", "b", "c", "d"].map((name) => ({ name, image: "x", items: [{ id: name, he: name, en: name, zones: [[0, 0, 100, 100]] }] }));
      const rolls = [0, 0.99, 0.4];
      const random = () => rolls.shift();
      const g = new Game(rooms, { random });
      expect(g.roomIndex).toBe(0); // start: 0 → first of [a,b,c,d]
      finishRoom(g);
      g.nextRoom(); // 0.99 → last of [b,c,d]
      expect(g.roomIndex).toBe(3);
      g.nextRoom(); // 0.4 → middle of [b,c] (d skipped, so it stays unfinished but is current)
      expect(g.roomIndex).toBe(1);
    });

    it("never repeats the current room or a finished one", () => {
      const rooms = ["a", "b", "c"].map((name) => ({ name, image: "x", items: [{ id: name, he: name, en: name, zones: [[0, 0, 100, 100]] }] }));
      const g = new Game(rooms); // real Math.random
      const seen = [g.roomIndex];
      finishRoom(g);
      while (g.nextRoom() === "room") {
        expect(seen).not.toContain(g.roomIndex);
        seen.push(g.roomIndex);
        finishRoom(g);
      }
      expect(seen.sort()).toEqual([0, 1, 2]);
      expect(g.won).toBe(true);
    });

    it("jumps to any room, including a finished one, and leaves the won state", () => {
      finishRoom(game);
      game.nextRoom();
      finishRoom(game);
      expect(game.nextRoom()).toBe("won");
      game.goToRoom(0);
      expect(game.won).toBe(false);
      expect(game.roomIndex).toBe(0);
      expect(game.found.size).toBe(0);
      expect(game.completedCount).toBe(2);
      expect(() => game.goToRoom(5)).toThrow(RangeError);
    });

    it("chooses the next room in advance and then goes there", () => {
      const rooms = ["a", "b", "c", "d"].map((name) => ({ name, image: name, items: [{ id: name, he: name, en: name, zones: [[0, 0, 100, 100]] }] }));
      const g = new Game(rooms);
      for (let i = 0; i < 3; i++) {
        const upcoming = g.upcomingRoom;
        expect(upcoming).not.toBe(g.room);
        g.nextRoom();
        expect(g.room).toBe(upcoming);
      }
    });

    it("has no upcoming room when nothing else is left", () => {
      game.nextRoom();
      finishRoom(game);
      game.nextRoom(); // back in A, the only unfinished room
      expect(game.upcomingRoom).toBeNull();
    });

    it("restart forgets finished rooms", () => {
      finishRoom(game);
      game.nextRoom();
      game.restart();
      expect(game.completedCount).toBe(0);
      expect(game.roomIndex).toBe(0);
      expect(game.won).toBe(false);
    });
  });
});
