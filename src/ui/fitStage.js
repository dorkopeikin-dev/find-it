import { SCENE_WIDTH, SCENE_HEIGHT } from "../core/geometry.js";

/** Largest 3:2 box that fits inside width × height. */
export function fitAspect(width, height) {
  const fittedWidth = Math.min(width, (height * SCENE_WIDTH) / SCENE_HEIGHT);
  return { width: fittedWidth, height: (fittedWidth * SCENE_HEIGHT) / SCENE_WIDTH };
}

/**
 * Fallback for browsers without container-query units (e.g. iOS Safari 15):
 * sizes the stage to the largest 3:2 box in the scene area from JS, so the photo
 * isn't stretched and tap rings stay round. Does nothing where CSS already handles it.
 *
 * @param {HTMLElement} stage
 * @param {HTMLElement} area
 * @returns {(() => void) | null} a re-fit function when the fallback is active, else null
 */
export function fitStage(stage, area, win = stage.ownerDocument.defaultView) {
  if (win?.CSS?.supports?.("width", "1cqw")) return null;

  const fit = () => {
    const { width, height } = fitAspect(area.clientWidth, area.clientHeight);
    stage.style.width = width + "px";
    stage.style.height = height + "px";
  };

  fit();
  if (win?.ResizeObserver) new win.ResizeObserver(fit).observe(area);
  else win?.addEventListener("resize", fit);
  return fit;
}
