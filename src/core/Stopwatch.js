/**
 * Measures how long the player takes to finish the game. No DOM and no timers:
 * time comes from the injected clock, so tests can move it by hand.
 */
export class Stopwatch {
  /** @param {() => number} [now] milliseconds; defaults to Date.now */
  constructor(now = () => Date.now()) {
    this.now = now;
    this.startedAt = null;
    this.stoppedMs = 0;
  }

  /** Starts from zero (also when already running). */
  start() {
    this.stoppedMs = 0;
    this.startedAt = this.now();
  }

  /** Freezes the time; stopping again keeps the first result. */
  stop() {
    if (!this.running) return;
    this.stoppedMs = Math.max(0, this.now() - this.startedAt);
    this.startedAt = null;
  }

  get running() {
    return this.startedAt !== null;
  }

  /** Milliseconds so far, or the frozen time once stopped. */
  get elapsed() {
    return this.running ? Math.max(0, this.now() - this.startedAt) : this.stoppedMs;
  }
}

const pad = (n) => String(n).padStart(2, "0");

/** 65_000 → "01:05"; an hour or more → "1:02:03". */
export function formatDuration(ms) {
  const total = Math.floor(Math.max(0, Number(ms) || 0) / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(seconds)}` : `${pad(minutes)}:${pad(seconds)}`;
}
