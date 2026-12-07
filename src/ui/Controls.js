import { setBilingual } from "./bilingual.js";

/** Help / Instructions / Rooms / Next / Play Again buttons. */
export class Controls {
  /**
   * @param {{help:HTMLButtonElement, instructions:HTMLButtonElement, rooms:HTMLButtonElement, next:HTMLButtonElement, restart:HTMLButtonElement}} buttons
   * @param {{onHelp:Function, onInstructions:Function, onRooms:Function, onNext:Function, onRestart:Function}} handlers
   */
  constructor(buttons, handlers) {
    this.buttons = buttons;
    buttons.help.addEventListener("click", () => handlers.onHelp());
    buttons.instructions.addEventListener("click", () => handlers.onInstructions());
    buttons.rooms.addEventListener("click", () => handlers.onRooms());
    buttons.next.addEventListener("click", () => handlers.onNext());
    buttons.restart.addEventListener("click", () => handlers.onRestart());
  }

  /**
   * @param {string} label "עברית | English"
   * @param {boolean} [primary] true when the room is finished: Next is the main action
   */
  showNext(label, primary = true) {
    setBilingual(this.buttons.next, label);
    this.buttons.next.classList.toggle("skip", !primary);
    this.buttons.next.style.display = "block";
  }

  hideNext() {
    this.buttons.next.style.display = "none";
  }

  setRestartVisible(visible) {
    this.buttons.restart.style.display = visible ? "block" : "none";
  }
}
