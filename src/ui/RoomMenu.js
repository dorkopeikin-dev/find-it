import { Modal } from "./Modal.js";
import { setBilingual } from "./bilingual.js";

/**
 * "Choose a room" overlay: one button per room, finished rooms ticked,
 * the current room marked. Picking a room closes the menu.
 */
export class RoomMenu extends Modal {
  /**
   * @param {{overlay:HTMLElement, list:HTMLElement, close:HTMLButtonElement}} elements
   * @param {{onPick:(index:number) => void}} handlers
   */
  constructor({ overlay, list, close }, { onPick }) {
    super({ overlay, close });
    this.list = list;
    list.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-index]");
      if (!button) return;
      this.close();
      onPick(Number(button.dataset.index));
    });
  }

  /**
   * @param {Array<{name:string}>} rooms
   * @param {{current:number|null, isDone:(index:number) => boolean}} state current is null after winning
   */
  open(rooms, { current, isDone }) {
    const doc = this.list.ownerDocument;
    let currentButton = null;
    this.list.replaceChildren(
      ...rooms.map((room, index) => {
        const button = doc.createElement("button");
        button.type = "button";
        button.className = "room-choice" + (isDone(index) ? " done" : "");
        button.dataset.index = String(index);

        const mark = doc.createElement("span");
        mark.className = "check";
        mark.textContent = isDone(index) ? "✓" : String(index + 1);
        mark.setAttribute("aria-hidden", "true");
        const name = doc.createElement("span");
        name.className = "room-choice-name";
        setBilingual(name, room.name);
        button.append(mark, name);

        if (isDone(index)) button.setAttribute("aria-description", "הושלם | Finished");
        if (index === current) {
          button.setAttribute("aria-current", "true");
          currentButton = button;
        }
        return button;
      })
    );
    this.show(currentButton || this.list.querySelector("button") || this.closeButton);
    if (currentButton && currentButton.scrollIntoView) currentButton.scrollIntoView({ block: "nearest" });
  }
}
