import { readFileSync } from "node:fs";
import { resolve } from "node:path";

// FIND_IT_ROOT is set by vite.config.js, so this works whatever folder Vitest is started from.
// (import.meta.url isn't a file: URL under jsdom, so it can't be used here.)
const root = process.env.FIND_IT_ROOT;
if (!root) throw new Error("FIND_IT_ROOT is not set: run the tests through vite.config.js (npm test)");
const html = readFileSync(resolve(root, "find-it.html"), "utf8");

/** Puts the real page body (without the module script) into the jsdom document. */
export function loadPageMarkup(doc = document) {
  const body = html.match(/<body>([\s\S]*)<\/body>/);
  if (!body) throw new Error("find-it.html has no <body>");
  doc.body.innerHTML = body[1];
  return doc;
}

export function key(target, keyName, init = {}) {
  const event = new KeyboardEvent("keydown", { key: keyName, bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(event);
  return event;
}
