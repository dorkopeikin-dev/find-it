/** Sidebar checklist of the objects in the current room (rendered into a <ul>). */
export class ItemList {
  /** @param {HTMLUListElement} element */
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

        const row = doc.createElement("li");
        row.className = "item" + (done ? " done" : "");
        row.dataset.id = item.id;

        // The tick is decoration; the state is spoken by the hidden text below.
        const check = doc.createElement("span");
        check.className = "check";
        check.setAttribute("aria-hidden", "true");
        check.textContent = done ? "✓" : "";

        const text = doc.createElement("span");
        text.className = "item-text";

        const he = doc.createElement("span");
        he.textContent = item.he;

        const en = doc.createElement("span");
        en.className = "english";
        en.lang = "en";
        en.textContent = item.en;

        text.append(he, en);
        row.append(check, text);

        if (done) {
          const state = doc.createElement("span");
          state.className = "visually-hidden";
          // No " | " here: screen readers would say "vertical line".
          state.append(" – נמצא, ");
          const found = doc.createElement("span");
          found.lang = "en";
          found.textContent = "found";
          state.append(found);
          row.append(state);
        }
        return row;
      })
    );
  }

  clear() {
    this.element.replaceChildren();
  }
}
