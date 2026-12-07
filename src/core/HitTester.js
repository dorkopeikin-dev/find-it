import { toHitZone, containsPoint } from "./geometry.js";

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
   * @returns {{type:"miss"} | {type:"ambiguous", ids:string[]} | {type:"hit", id:string}}
   */
  pick(x, y, excluded = new Set()) {
    const candidates = this.activeZones(excluded)
      .filter((zone) => containsPoint(zone, x, y))
      .sort((a, b) => a.area - b.area);

    if (candidates.length === 0) return { type: "miss" };

    const smallest = candidates[0].area;
    const ids = [...new Set(candidates.filter((z) => Math.abs(z.area - smallest) < 1).map((z) => z.id))];

    return ids.length > 1 ? { type: "ambiguous", ids } : { type: "hit", id: ids[0] };
  }
}
