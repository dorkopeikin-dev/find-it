import { Game } from "../core/Game.js";
import { ItemList } from "../ui/ItemList.js";
import { MessageBar } from "../ui/MessageBar.js";
import { Controls } from "../ui/Controls.js";
import { Scene } from "../ui/Scene.js";
import { InstructionsDialog } from "../ui/InstructionsDialog.js";
import { RoomMenu } from "../ui/RoomMenu.js";
import { MSG } from "../ui/messages.js";
import { setBilingual, isolateBilingualLabels } from "../ui/bilingual.js";
import { fitStage } from "../ui/fitStage.js";

/** Connects the Game rules to the page components. */
export class App {
  /**
   * @param {Document} doc a document containing the find-it.html markup
   * @param {Array} rooms
   * @param {{random?: () => number}} [options] passed to Game (tests fix the room order)
   */
  constructor(doc, rooms, options = {}) {
    const $ = (id) => {
      const el = doc.getElementById(id);
      if (!el) throw new Error("Missing element #" + id);
      return el;
    };

    this.game = new Game(rooms, options);
    isolateBilingualLabels(doc);
    fitStage($("photo").parentElement, $("photo").parentElement.parentElement);
    this.title = $("roomTitle");
    this.items = new ItemList($("items"));
    this.message = new MessageBar($("message"));
    this.dialog = new InstructionsDialog({ overlay: $("overlay"), text: $("dialogText"), close: $("closeDialog") });
    this.roomMenu = new RoomMenu(
      { overlay: $("roomMenu"), list: $("roomList"), close: $("closeRoomMenu") },
      { onPick: (index) => this.goToRoom(index) }
    );
    this.controls = new Controls(
      { help: $("helpBtn"), instructions: $("instructionsBtn"), rooms: $("roomsBtn"), next: $("next"), restart: $("restart") },
      {
        onHelp: () => this.showHint(),
        onInstructions: () => this.dialog.open(this.game.roomCount),
        onRooms: () => this.openRoomMenu(),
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
    this.renderTitle();
    this.message.show(MSG.goodLuck);
    this.controls.setRestartVisible(false);
    this.scene.setVisible(true);
    this.scene.setImage(game.room.image, game.room.name);
    this.refresh();
  }

  renderTitle() {
    const { game } = this;
    setBilingual(this.title, MSG.roomTitle(game.room, game.completedCount, game.roomCount));
  }

  /** Re-renders the checklist, the clickable zones and the Next/Skip button for the current state. */
  refresh() {
    this.items.render(this.game.room.items, this.game.found);
    this.scene.renderZones(this.game.hitTester.activeZones(this.game.found));
    this.updateNext();
  }

  /** Next when the room is finished, Skip while it isn't (if there's somewhere to go). */
  updateNext() {
    const { game } = this;
    if (game.won) this.controls.hideNext();
    else if (game.isRoomComplete()) this.controls.showNext(MSG.nextLabel, true);
    else if (game.canSkip) this.controls.showNext(MSG.skipLabel, false);
    else this.controls.hideNext();
  }

  selectAt(x, y) {
    if (this.game.won) return;
    const result = this.game.selectAt(x, y);

    if (result.type === "miss") {
      this.scene.showFeedback(x, y, "miss");
      return this.message.show(MSG.miss);
    }
    if (result.type === "ambiguous") {
      this.scene.showFeedback(x, y, "ambiguous");
      return this.message.show(MSG.ambiguous);
    }
    if (result.type !== "found") return;

    this.refresh();
    this.scene.showFeedback(x, y, "hit");
    if (result.roomComplete) {
      this.renderTitle();
      this.message.show(MSG.roomComplete);
    } else {
      this.message.show(MSG.found(result.item));
    }
  }

  showHint() {
    if (this.game.won) return;
    const item = this.game.nextHint();
    if (!item) return this.message.show(MSG.allFoundAlready);
    this.scene.showHint(item.id);
    this.message.show(MSG.hint);
  }

  onImageError() {
    if (this.game.won) return;
    this.scene.markImageFailed();
    if (this.game.isRoomComplete()) return;
    this.message.show(MSG.imageFailed);
  }

  openRoomMenu() {
    const { game } = this;
    this.roomMenu.open(game.rooms, {
      current: game.won ? null : game.roomIndex,
      isDone: (index) => game.isRoomDone(index),
    });
  }

  goToRoom(index) {
    this.scene.clearHint();
    this.game.goToRoom(index);
    this.renderRoom();
  }

  nextRoom() {
    this.scene.clearHint();
    const result = this.game.nextRoom();
    if (result === "room") return this.renderRoom();
    if (result === "stay") {
      this.updateNext();
      return this.message.show(MSG.lastRoomLeft);
    }

    setBilingual(this.title, MSG.wonTitle);
    this.scene.setVisible(false);
    this.items.clear();
    this.message.show(MSG.wonMessage(this.game.roomCount));
    this.controls.hideNext();
    this.controls.setRestartVisible(true);
  }

  restart() {
    this.scene.clearHint();
    this.game.restart();
    this.renderRoom();
  }
}
