import { HitTester } from "./HitTester.js";

/**
 * Game rules and state, with no DOM access.
 * Tracks the current room, which items were found, which rooms are finished,
 * hint rotation and winning. Rooms come up in random order; the player can
 * skip a room or jump to any room, and wins once every room is finished.
 */
export class Game {
  /**
   * @param {Array<{name:string, image:string, items:Array<{id:string, he:string, en:string, zones:number[][]}>}>} rooms
   * @param {{random?: () => number}} [options] random source in [0, 1); tests pass a fixed one
   */
  constructor(rooms, { random = Math.random } = {}) {
    if (!rooms.length) throw new Error("Game needs at least one room");
    this.rooms = rooms;
    this.random = random;
    this.restart();
  }

  get room() {
    return this.rooms[this.roomIndex];
  }

  get roomCount() {
    return this.rooms.length;
  }

  /** How many rooms have been finished (all items found at least once). */
  get completedCount() {
    return this.completed.size;
  }

  isRoomDone(index) {
    return this.completed.has(index);
  }

  /** Starts over: forgets finished rooms and enters a random room. */
  restart() {
    this.completed = new Set();
    this.won = false;
    this.#enter(this.#pick(this.rooms.map((_, i) => i)));
  }

  remainingItems() {
    return this.room.items.filter((item) => !this.found.has(item.id));
  }

  isRoomComplete() {
    return this.found.size === this.room.items.length;
  }

  /**
   * Handles a click/selection at scene coordinates.
   * @param {number} [tolerance] scene units a finger tap may miss an object by (see HitTester.pick)
   * @returns {{type:"miss"} | {type:"ambiguous", ids:string[]} | {type:"found", item:object, roomComplete:boolean}}
   */
  selectAt(x, y, tolerance = 0) {
    const result = this.hitTester.pick(x, y, this.found, tolerance);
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
    const roomComplete = this.isRoomComplete();
    if (roomComplete) this.completed.add(this.roomIndex);
    return { type: "found", item, roomComplete };
  }

  /** Next unfound item to hint at, cycling through them; null when the room is done. */
  nextHint() {
    const remaining = this.remainingItems();
    if (!remaining.length) return null;
    const item = remaining[this.hintPosition % remaining.length];
    this.hintPosition++;
    return item;
  }

  /** Unfinished rooms other than the current one: where Next/Skip can go. */
  #otherUnfinishedRooms() {
    return this.rooms.map((_, i) => i).filter((i) => i !== this.roomIndex && !this.completed.has(i));
  }

  /** True when there is another unfinished room to skip to. */
  get canSkip() {
    return !this.won && !this.isRoomComplete() && this.#otherUnfinishedRooms().length > 0;
  }

  /**
   * Moves to a random unfinished room (finished or not, the current room can be left),
   * or marks the game as won when every room is finished.
   * @returns {"room" | "won" | "stay"} "stay" when the current room is the only unfinished one
   */
  nextRoom() {
    const choices = this.#otherUnfinishedRooms();
    if (choices.length) {
      this.#enter(choices.includes(this.upcomingIndex) ? this.upcomingIndex : this.#pick(choices));
      return "room";
    }
    if (this.completed.size === this.rooms.length) {
      this.won = true;
      return "won";
    }
    return "stay";
  }

  /** Jumps to a specific room (it starts fresh, even if it was finished before). */
  goToRoom(index) {
    if (!Number.isInteger(index) || index < 0 || index >= this.rooms.length) {
      throw new RangeError("No room " + index);
    }
    this.won = false;
    this.#enter(index);
  }

  /**
   * The room Next/Skip will go to, chosen in advance so its photo can be preloaded;
   * null when there's no other unfinished room.
   */
  get upcomingRoom() {
    return this.upcomingIndex === null ? null : this.rooms[this.upcomingIndex];
  }

  #pick(indices) {
    const i = Math.floor(this.random() * indices.length);
    return indices[Number.isFinite(i) ? Math.min(Math.max(i, 0), indices.length - 1) : 0];
  }

  #enter(index) {
    this.roomIndex = index;
    this.found = new Set();
    this.hintPosition = 0;
    this.hitTester = new HitTester(this.room.items);
    const choices = this.#otherUnfinishedRooms();
    this.upcomingIndex = choices.length ? this.#pick(choices) : null;
  }
}
