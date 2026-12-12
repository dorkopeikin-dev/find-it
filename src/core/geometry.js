/** Size of the coordinate space every room photo is mapped onto. */
export const SCENE_WIDTH = 1000;
export const SCENE_HEIGHT = 667;

/** Zones are shrunk towards their centre so clicks have to land near the object… */
export const HIT_AREA_SCALE = 0.8;
/** …except sides shorter than this, which stay full size so they remain tappable on phones. */
export const MIN_SHRINK_SIZE = 150;

/**
 * Turns a raw zone [x, y, width, height] into the rectangle that actually accepts clicks.
 * @returns {{x:number, y:number, width:number, height:number}}
 */
export function toHitZone([x, y, width, height], { scale = HIT_AREA_SCALE, minShrink = MIN_SHRINK_SIZE } = {}) {
  const newWidth = width < minShrink ? width : width * scale;
  const newHeight = height < minShrink ? height : height * scale;
  return {
    x: x + (width - newWidth) / 2,
    y: y + (height - newHeight) / 2,
    width: newWidth,
    height: newHeight,
  };
}

/** Inclusive point-in-rectangle test. */
export function containsPoint(rect, px, py) {
  return px >= rect.x && px <= rect.x + rect.width && py >= rect.y && py <= rect.y + rect.height;
}

/** Distance from a point to the nearest edge of a rectangle; 0 when the point is inside. */
export function distanceToRect(rect, px, py) {
  const dx = Math.max(rect.x - px, 0, px - (rect.x + rect.width));
  const dy = Math.max(rect.y - py, 0, py - (rect.y + rect.height));
  return Math.hypot(dx, dy);
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}
