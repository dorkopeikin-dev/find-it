import { Game } from "../core/Game.js";
import { ItemList } from "../ui/ItemList.js";
import { MessageBar } from "../ui/MessageBar.js";
import { Controls } from "../ui/Controls.js";
import { Scene } from "../ui/Scene.js";
import { InstructionsDialog } from "../ui/InstructionsDialog.js";
import { MSG } from "../ui/messages.js";

/** Connects the Game rules to the page components. */
export class App {
  /**
   * @param {Document} doc a document containing the find-it.html markup
   * @param {Array} rooms
   */
  constructor(doc, rooms) {
    const $ = (id) => {
      const el = doc.getElementById(id);
      if (!el) throw new Error("Missing element #" + id);
      return el;
    };

    this.game = new Game(rooms);
    this.title = $("roomTitle");
    this.items = new ItemList($("items"));
    this.message = new MessageBar($("message"));
    this.dialog = new InstructionsDialog({ overlay: $("overlay"), text: $("dialogText"), close: $("closeDialog") });
    this.controls = new Controls(
      { help: $("helpBtn"), instructions: $("instructionsBtn"), next: $("next"), restart: $("restart") },
      {
        onHelp: () => this.showHint(),
        onInstructions: () => this.dialog.open(this.game.roomCount),
        onNext: () => this.nextRoom(),
        onRestart: () => this.restart(),
      }
    );
    this.scene = new Scene(
      { photo: $("photo"), svg: $("hotspots") },
      {
        onSelect: (x, y) => this.selectAt(x, y),
        onImageError: () => this.onImageError(),
      }
    );
  }

  start() {
    this.renderRoom();
  }

  renderRoom() {
    const { game } = this;
    this.title.textContent = MSG.roomTitle(game.room, game.roomNumber, game.roomCount);
    this.message.show(MSG.goodLuck);
    this.controls.hideNext();
    this.controls.setRestartVisible(false);
    this.scene.setVisible(true);
    this.scene.setImage(game.room.image);
    this.refresh();
  }

  /** Re-renders the checklist and the clickable zones for the current state. */
  refresh() {
    this.items.render(this.game.room.items, this.game.found);
    this.scene.renderZones(this.game.hitTester.activeZones(this.game.found));
  }

  selectAt(x, y) {
    if (this.game.won) return;
    const result = this.game.selectAt(x, y);

    if (result.type === "miss") return this.message.show(MSG.miss);
    if (result.type === "ambiguous") return this.message.show(MSG.ambiguous);
    if (result.type !== "found") return;

    this.refresh();
    if (result.roomComplete) {
      this.message.show(MSG.roomComplete);
      this.controls.showNext(MSG.nextLabel);
    } else {
      this.message.show(MSG.found(result.item));
    }
  }

  showHint() {
    const item = this.game.nextHint();
    if (!item) return this.message.show(MSG.allFoundAlready);
    this.scene.showHint(item.id);
    this.message.show(MSG.hint);
  }

  onImageError() {
    if (this.game.won || this.game.isRoomComplete()) return;
    this.message.show(MSG.imageFailed);
    this.controls.showNext(MSG.skipLabel);
  }

  nextRoom() {
    if (this.game.nextRoom() === "room") return this.renderRoom();

    this.scene.clearHint();
    this.title.textContent = MSG.wonTitle;
    this.scene.setVisible(false);
    this.items.clear();
    this.message.show(MSG.wonMessage(this.game.roomCount));
    this.controls.hideNext();
    this.controls.setRestartVisible(true);
  }

  restart() {
    this.game.restart();
    this.renderRoom();
  }
}
