import { setBilingual } from "./bilingual.js";

/** The status line under the item list. */
export class MessageBar {
  /** @param {HTMLElement} element */
  constructor(element) {
    this.element = element;
  }

  /** @param {string} text "עברית | English" */
  show(text) {
    setBilingual(this.element, text);
  }

  get text() {
    return this.element.textContent;
  }
}
