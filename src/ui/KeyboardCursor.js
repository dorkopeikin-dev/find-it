import { SCENE_WIDTH, SCENE_HEIGHT, clamp } from "../core/geometry.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * Crosshair that keyboard players move over the photo with the arrow keys.
 * Enter or Space selects the point under it. It reveals nothing about where items are.
 */
export class KeyboardCursor {
  static STEP = 25;
  static FINE_STEP = 5;

  /**
   * @param {Document} doc
   * @param {(x:number, y:number) => void} onSelect
   */
  constructor(doc, onSelect) {
    this.onSelect = onSelect;
    this.x = SCENE_WIDTH / 2;
    this.y = Math.round(SCENE_HEIGHT / 2);

    this.element = doc.createElementNS(SVG_NS, "g");
    this.element.setAttribute("id", "kbdCursor");
    this.element.innerHTML =
      // Colours come from styles.css tokens (a dark halo keeps the sky-blue ring visible on light photos).
      '<circle class="kbd-halo" r="22" fill="none" stroke-width="7"/>' +
      '<circle class="kbd-ring" r="22" fill="none" stroke-width="4"/>' +
      '<path class="kbd-ring" d="M-34 0H-12M12 0H34M0 -34V-12M0 12V34" stroke-width="4"/>';
    this.#place();
  }

  moveBy(dx, dy) {
    this.x = clamp(this.x + dx, 0, SCENE_WIDTH);
    this.y = clamp(this.y + dy, 0, SCENE_HEIGHT);
    this.#place();
  }

  /**
   * Handles a keydown. Returns true when the key was used (caller should preventDefault).
   * @param {KeyboardEvent} event
   */
  handleKey(event) {
    const step = event.shiftKey ? KeyboardCursor.FINE_STEP : KeyboardCursor.STEP;
    const moves = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };

    if (moves[event.key]) {
      this.moveBy(...moves[event.key]);
      return true;
    }
    if (event.key === "Enter" || event.key === " ") {
      this.onSelect(this.x, this.y);
      return true;
    }
    return false;
  }

  #place() {
    this.element.setAttribute("transform", "translate(" + this.x + " " + this.y + ")");
  }
}
