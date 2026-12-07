import { KeyboardCursor } from "./KeyboardCursor.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * The room photo plus the invisible SVG layer that receives clicks,
 * shows hint highlights and hosts the keyboard cursor.
 */
export class Scene {
  static HINT_MS = 1800;

  /**
   * @param {{photo:HTMLImageElement, svg:SVGSVGElement}} elements
   * @param {{onSelect:(x:number, y:number) => void, onImageError:() => void}} handlers
   */
  constructor({ photo, svg }, { onSelect, onImageError }) {
    this.photo = photo;
    this.svg = svg;
    this.hintTimer = null;
    this.cursor = new KeyboardCursor(svg.ownerDocument, onSelect);

    photo.addEventListener("error", () => onImageError());

    svg.addEventListener("click", (event) => {
      const point = this.clientToScene(event.clientX, event.clientY);
      if (point) onSelect(point.x, point.y);
    });

    svg.addEventListener("keydown", (event) => {
      if (this.cursor.handleKey(event)) event.preventDefault();
    });
  }

  setImage(url) {
    this.photo.src = url;
  }

  setVisible(visible) {
    const display = visible ? "block" : "none";
    this.photo.style.display = display;
    this.svg.style.display = display;
  }

  /**
   * Draws one transparent rect per hit zone (for the pointer cursor and hint highlights).
   * @param {Array<{id:string, x:number, y:number, width:number, height:number}>} zones
   */
  renderZones(zones) {
    this.clearHint();
    const doc = this.svg.ownerDocument;
    const rects = zones.map((zone) => {
      const rect = doc.createElementNS(SVG_NS, "rect");
      rect.setAttribute("x", zone.x);
      rect.setAttribute("y", zone.y);
      rect.setAttribute("width", zone.width);
      rect.setAttribute("height", zone.height);
      rect.setAttribute("rx", "2");
      rect.setAttribute("class", "hotspot");
      rect.dataset.id = zone.id;
      return rect;
    });
    this.svg.replaceChildren(...rects, this.cursor.element);
  }

  /** Highlights every zone of one item for HINT_MS. */
  showHint(id) {
    this.clearHint();
    const targets = [...this.svg.querySelectorAll(".hotspot")].filter((el) => el.dataset.id === id);
    targets.forEach((el) => el.classList.add("hint"));
    this.hintTimer = setTimeout(() => this.clearHint(), Scene.HINT_MS);
  }

  clearHint() {
    clearTimeout(this.hintTimer);
    this.hintTimer = null;
    this.svg.querySelectorAll(".hint").forEach((el) => el.classList.remove("hint"));
  }

  /** Converts a mouse position to scene coordinates; null if the SVG has no layout. */
  clientToScene(clientX, clientY) {
    const matrix = this.svg.getScreenCTM?.();
    if (!matrix) return null;
    const point = this.svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const p = point.matrixTransform(matrix.inverse());
    return { x: p.x, y: p.y };
  }
}
