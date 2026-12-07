import { instructionSteps } from "./messages.js";
import { Modal } from "./Modal.js";

/** The "how to play" overlay (focus handling comes from Modal). */
export class InstructionsDialog extends Modal {
  /**
   * @param {{overlay:HTMLElement, text:HTMLElement, close:HTMLButtonElement}} elements
   */
  constructor({ overlay, text, close }) {
    super({ overlay, close });
    this.text = text;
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
    this.show();
  }
}
