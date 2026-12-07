import { instructionSteps } from "./messages.js";

/**
 * The "how to play" overlay. While open it holds keyboard focus (Tab stays on
 * its Close button, Escape closes it) and gives focus back when it closes.
 */
export class InstructionsDialog {
  /**
   * @param {{overlay:HTMLElement, text:HTMLElement, close:HTMLButtonElement}} elements
   */
  constructor({ overlay, text, close }) {
    this.overlay = overlay;
    this.text = text;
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
        // Close is the only control in the dialog: keep focus on it.
        event.preventDefault();
        this.closeButton.focus();
      }
    });
  }

  get isOpen() {
    return this.overlay.style.display === "flex";
  }

  open(roomCount) {
    const doc = this.text.ownerDocument;
    this.text.replaceChildren(
      ...instructionSteps(roomCount).map(([he, en]) => {
        const p = doc.createElement("p");
        const heLine = doc.createElement("span");
        heLine.textContent = he;
        const enLine = doc.createElement("span");
        enLine.dir = "ltr"; // keeps English punctuation at the end inside the RTL dialog
        enLine.textContent = en;
        p.append(heLine, doc.createElement("br"), enLine);
        return p;
      })
    );

    if (!this.isOpen) this.returnFocusTo = doc.activeElement;
    this.overlay.style.display = "flex";
    this.closeButton.focus();
  }

  close() {
    if (!this.isOpen) return;
    this.overlay.style.display = "none";
    const target = this.returnFocusTo;
    this.returnFocusTo = null;
    if (target && typeof target.focus === "function" && target.isConnected) target.focus();
  }
}
