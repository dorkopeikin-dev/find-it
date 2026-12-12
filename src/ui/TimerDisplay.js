import { formatDuration } from "../core/Stopwatch.js";

/** Shows a Stopwatch's time in an element, refreshed while it runs. */
export class TimerDisplay {
  static TICK_MS = 250;

  /**
   * @param {HTMLElement} element receives the text, e.g. "03:25"
   * @param {import("../core/Stopwatch.js").Stopwatch} stopwatch
   */
  constructor(element, stopwatch) {
    this.element = element;
    this.stopwatch = stopwatch;
    this.ticker = null;
  }

  /** Starts (or restarts) counting from zero. */
  start() {
    this.stopwatch.start();
    clearInterval(this.ticker);
    this.ticker = setInterval(() => this.render(), TimerDisplay.TICK_MS);
    this.render();
  }

  /** Stops counting and leaves the final time on screen. @returns {string} the final time, formatted */
  stop() {
    this.stopwatch.stop();
    clearInterval(this.ticker);
    this.ticker = null;
    return this.render();
  }

  render() {
    const text = formatDuration(this.stopwatch.elapsed);
    if (this.element.textContent !== text) this.element.textContent = text;
    return text;
  }
}
