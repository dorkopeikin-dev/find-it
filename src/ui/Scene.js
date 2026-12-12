import { KeyboardCursor } from "./KeyboardCursor.js";
import { SCENE_WIDTH } from "../core/geometry.js";

const SVG_NS = "http://www.w3.org/2000/svg";

/**
 * "<name>-1600.webp" photos also ship as "<name>-800.webp"; offer both so phones
 * download the small one. Other URLs are used as they are.
 */
export function srcsetFor(url) {
  const match = /^(.*)-1600\.webp$/.exec(url);
  return match ? `${match[1]}-800.webp 800w, ${url} 1600w` : "";
}

function applySources(img, url) {
  // srcset before src, so the browser never starts fetching the wrong size.
  const srcset = srcsetFor(url);
  if (srcset) img.srcset = srcset;
  else img.removeAttribute("srcset");
  img.src = url;
}

/**
 * The room photo plus the invisible SVG layer that receives clicks,
 * shows hint highlights and hosts the keyboard cursor.
 */
export class Scene {
  static HINT_MS = 1800;
  static FEEDBACK_MS = 650;
  /** A fingertip covers ~10mm; a tap this many CSS px off an object still finds it. */
  static TOUCH_TOLERANCE_PX = 12;

  /**
   * @param {{photo:HTMLImageElement, svg:SVGSVGElement}} elements
   * @param {{onSelect:(x:number, y:number) => void, onImageError:() => void}} handlers
   */
  constructor({ photo, svg }, { onSelect, onImageError }) {
    this.photo = photo;
    this.svg = svg;
    this.hintTimer = null;
    this.cursor = new KeyboardCursor(svg.ownerDocument, onSelect);

    photo.addEventListener("load", () => photo.classList.remove("loading"));
    photo.addEventListener("error", () => {
      photo.classList.remove("loading");
      onImageError();
    });

    svg.addEventListener("click", (event) => {
      const point = this.clientToScene(event.clientX, event.clientY);
      if (point) onSelect(point.x, point.y, this.touchTolerance(event));
    });

    svg.addEventListener("keydown", (event) => {
      if (this.cursor.handleKey(event)) event.preventDefault();
    });
  }

  /** @param {string} url @param {string} [alt] description for screen readers */
  setImage(url, alt = "") {
    this.photo.alt = alt;
    this.photo.style.visibility = "visible";
    applySources(this.photo, url);
    // Until the new photo arrives, hide the old one: its objects don't match the new list.
    this.photo.classList.toggle("loading", !this.photo.complete);
  }

  /**
   * Starts downloading a photo that will be needed soon (the next room), at the same
   * size the visible photo would pick, so switching rooms shows it straight away.
   */
  preload(url) {
    if (!url || this.preloaded?.dataset.url === url) return;
    const img = this.photo.ownerDocument.createElement("img");
    img.decoding = "async";
    img.sizes = this.photo.sizes;
    img.dataset.url = url;
    applySources(img, url);
    this.preloaded = img; // keep a reference so the download isn't dropped
  }

  /** Hides a photo that failed to load, so the browser doesn't draw a broken-image icon and alt text. */
  markImageFailed() {
    this.photo.alt = "";
    this.photo.style.visibility = "hidden";
  }

  /**
   * Brief ring at the selected point: green when something was found, red on a miss,
   * yellow when the tap matched two objects. Players on phones look at the photo, not the message line.
   * @param {"hit"|"miss"|"ambiguous"} kind
   */
  showFeedback(x, y, kind) {
    const ring = this.svg.ownerDocument.createElementNS(SVG_NS, "circle");
    ring.setAttribute("cx", x);
    ring.setAttribute("cy", y);
    ring.setAttribute("r", "28");
    ring.setAttribute("class", "tap-feedback " + kind);
    ring.setAttribute("aria-hidden", "true");
    this.svg.insertBefore(ring, this.cursor.element);
    setTimeout(() => ring.remove(), Scene.FEEDBACK_MS);
    return ring;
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

  /**
   * How far (scene units) a finger tap may land outside an object and still count:
   * TOUCH_TOLERANCE_PX on screen, whatever the photo's size. 0 for mouse and pen.
   */
  touchTolerance(event) {
    // pointerType is on click events in current browsers; older ones fall back to the device's main pointer.
    // A click with pointerType "" wasn't made by a pointer (keyboard, assistive tech): exact.
    const touch = "pointerType" in event
      ? event.pointerType === "touch"
      : !!this.svg.ownerDocument.defaultView?.matchMedia?.("(pointer: coarse)").matches;
    if (!touch) return 0;
    const width = this.svg.getBoundingClientRect().width;
    return width > 0 ? (Scene.TOUCH_TOLERANCE_PX * SCENE_WIDTH) / width : 0;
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
