/** Sidebar checklist of the objects in the current room. */
export class ItemList {
  /** @param {HTMLElement} element */
  constructor(element) {
    this.element = element;
  }

  /**
   * @param {Array<{id:string, he:string, en:string}>} items
   * @param {Set<string>} found
   */
  render(items, found) {
    const doc = this.element.ownerDocument;
    this.element.replaceChildren(
      ...items.map((item) => {
        const done = found.has(item.id);

        const row = doc.createElement("div");
        row.className = "item" + (done ? " done" : "");
        row.dataset.id = item.id;

        const check = doc.createElement("span");
        check.className = "check";
        check.textContent = done ? "✓" : "";

        const text = doc.createElement("span");
        text.className = "item-text";

        const he = doc.createElement("span");
        he.textContent = item.he;

        const en = doc.createElement("span");
        en.className = "english";
        en.textContent = item.en;

        text.append(he, en);
        row.append(check, text);
        return row;
      })
    );
  }

  clear() {
    this.element.replaceChildren();
  }
}
