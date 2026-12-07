import { HitTester } from "./HitTester.js";

/**
 * Game rules and state, with no DOM access.
 * Tracks the current room, which items were found, hint rotation and winning.
 */
export class Game {
  /** @param {Array<{name:string, image:string, items:Array<{id:string, he:string, en:string, zones:number[][]}>}>} rooms */
  constructor(rooms) {
    if (!rooms.length) throw new Error("Game needs at least one room");
    this.rooms = rooms;
    this.restart();
  }

  get room() {
    return this.rooms[this.roomIndex];
  }

  get roomNumber() {
    return this.roomIndex + 1;
  }

  get roomCount() {
    return this.rooms.length;
  }

  get isLastRoom() {
    return this.roomIndex === this.rooms.length - 1;
  }

  restart() {
    this.roomIndex = 0;
    this.won = false;
    this.#enterRoom();
  }

  remainingItems() {
    return this.room.items.filter((item) => !this.found.has(item.id));
  }

  isRoomComplete() {
    return this.found.size === this.room.items.length;
  }

  /**
   * Handles a click/selection at scene coordinates.
   * @returns {{type:"miss"} | {type:"ambiguous", ids:string[]} | {type:"found", item:object, roomComplete:boolean}}
   */
  selectAt(x, y) {
    const result = this.hitTester.pick(x, y, this.found);
    if (result.type !== "hit") return result;
    return this.find(result.id);
  }

  /**
   * Marks an item as found.
   * @returns {{type:"found", item:object, roomComplete:boolean} | {type:"ignored"}}
   */
  find(id) {
    const item = this.room.items.find((x) => x.id === id);
    if (!item || this.found.has(id)) return { type: "ignored" };

    this.found.add(id);
    this.hintPosition = 0;
    return { type: "found", item, roomComplete: this.isRoomComplete() };
  }

  /** Next unfound item to hint at, cycling through them; null when the room is done. */
  nextHint() {
    const remaining = this.remainingItems();
    if (!remaining.length) return null;
    const item = remaining[this.hintPosition % remaining.length];
    this.hintPosition++;
    return item;
  }

  /**
   * Moves to the next room, or marks the game as won after the last one.
   * @returns {"room" | "won"}
   */
  nextRoom() {
    if (this.isLastRoom) {
      this.won = true;
      return "won";
    }
    this.roomIndex++;
    this.#enterRoom();
    return "room";
  }

  #enterRoom() {
    this.found = new Set();
    this.hintPosition = 0;
    this.hitTester = new HitTester(this.room.items);
  }
}
