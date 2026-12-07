/** Help / Instructions / Next / Play Again buttons. */
export class Controls {
  /**
   * @param {{help:HTMLButtonElement, instructions:HTMLButtonElement, next:HTMLButtonElement, restart:HTMLButtonElement}} buttons
   * @param {{onHelp:Function, onInstructions:Function, onNext:Function, onRestart:Function}} handlers
   */
  constructor(buttons, handlers) {
    this.buttons = buttons;
    buttons.help.addEventListener("click", () => handlers.onHelp());
    buttons.instructions.addEventListener("click", () => handlers.onInstructions());
    buttons.next.addEventListener("click", () => handlers.onNext());
    buttons.restart.addEventListener("click", () => handlers.onRestart());
  }

  showNext(label) {
    this.buttons.next.textContent = label;
    this.buttons.next.style.display = "block";
  }

  hideNext() {
    this.buttons.next.style.display = "none";
  }

  setRestartVisible(visible) {
    this.buttons.restart.style.display = visible ? "block" : "none";
  }
}
