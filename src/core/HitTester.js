import { toHitZone, containsPoint, distanceToRect } from "./geometry.js";

/**
 * Decides which item, if any, a point in scene coordinates refers to.
 * Where zones overlap, the smallest one wins; two different items tied
 * for smallest make the click ambiguous.
 */
export class HitTester {
  /**
   * @param {Array<{id:string, zones:number[][]}>} items
   * @param {{hitZone?: (zone:number[]) => {x:number,y:number,width:number,height:number}}} [options]
   */
  constructor(items, { hitZone = toHitZone } = {}) {
    this.zones = items.flatMap((item) =>
      item.zones.map((zone) => {
        const rect = hitZone(zone);
        return { id: item.id, ...rect, area: rect.width * rect.height };
      })
    );
  }

  /** Hit rectangles for every item not in `excluded`. */
  activeZones(excluded = new Set()) {
    return this.zones.filter((zone) => !excluded.has(zone.id));
  }

  /**
   * @param {number} x
   * @param {number} y
   * @param {Set<string>} [excluded] ids to ignore (already found)
   * @param {number} [tolerance] for finger taps: a point this close (scene units) to a zone
   *   it isn't inside still counts, for the nearest zone. 0 for mouse and keyboard.
   * @returns {{type:"miss"} | {type:"ambiguous", ids:string[]} | {type:"hit", id:string}}
   */
  pick(x, y, excluded = new Set(), tolerance = 0) {
    const active = this.activeZones(excluded);
    const inside = active.filter((zone) => containsPoint(zone, x, y)).sort((a, b) => a.area - b.area);

    if (inside.length > 0) {
      const smallest = inside[0].area;
      return resultFor(inside.filter((z) => Math.abs(z.area - smallest) < 1));
    }
    if (!(tolerance > 0)) return { type: "miss" };

    const near = active
      .map((zone) => ({ zone, distance: distanceToRect(zone, x, y) }))
      .filter(({ distance }) => distance <= tolerance)
      .sort((a, b) => a.distance - b.distance);
    if (near.length === 0) return { type: "miss" };
    // Two different objects about equally close: don't guess.
    return resultFor(near.filter(({ distance }) => distance - near[0].distance < 1).map(({ zone }) => zone));
  }
}

function resultFor(zones) {
  const ids = [...new Set(zones.map((z) => z.id))];
  return ids.length > 1 ? { type: "ambiguous", ids } : { type: "hit", id: ids[0] };
}
