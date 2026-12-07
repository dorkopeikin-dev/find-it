/** The status line under the item list. */
export class MessageBar {
  /** @param {HTMLElement} element */
  constructor(element) {
    this.element = element;
  }

  show(text) {
    this.element.textContent = text;
  }

  get text() {
    return this.element.textContent;
  }
}
