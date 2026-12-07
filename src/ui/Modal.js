/**
 * A dialog overlay that holds keyboard focus while open: Tab cycles through its
 * buttons, Escape or a click on the backdrop closes it, and focus goes back to
 * whatever had it before.
 */
export class Modal {
  /** @param {{overlay:HTMLElement, close:HTMLButtonElement}} elements */
  constructor({ overlay, close }) {
    this.overlay = overlay;
    this.closeButton = close;
    this.returnFocusTo = null;

    close.addEventListener("click", () => this.close());
    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) this.close();
    });
    // Focus is inside the overlay while it's open, so its own keydown is enough.
    overlay.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        this.close();
      } else if (event.key === "Tab") {
        event.preventDefault();
        this.#cycleFocus(event.shiftKey ? -1 : 1);
      }
    });
  }

  get isOpen() {
    return this.overlay.style.display === "flex";
  }

  /** Shows the overlay and focuses `focus` (default: the Close button). */
  show(focus = this.closeButton) {
    if (!this.isOpen) this.returnFocusTo = this.overlay.ownerDocument.activeElement;
    this.overlay.style.display = "flex";
    focus.focus();
  }

  close() {
    if (!this.isOpen) return;
    this.overlay.style.display = "none";
    const target = this.returnFocusTo;
    this.returnFocusTo = null;
    if (target && typeof target.focus === "function" && target.isConnected) target.focus();
  }

  #cycleFocus(step) {
    const buttons = [...this.overlay.querySelectorAll("button:not([disabled])")];
    const current = buttons.indexOf(this.overlay.ownerDocument.activeElement);
    const next = current === -1 ? 0 : (current + step + buttons.length) % buttons.length;
    buttons[next].focus();
  }
}
