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
import { Stopwatch } from "../core/Stopwatch.js";
import { TimerDisplay } from "../ui/TimerDisplay.js";

/** Connects the Game rules to the page components. */
export class App {
  /**
   * @param {Document} doc a document containing the find-it.html markup
   * @param {Array} rooms
   * @param {{random?: () => number, now?: () => number}} [options] random goes to Game (tests fix the
   *   room order); now is the timer's clock in milliseconds (tests move it by hand)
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
    this.winArt = $("winArt");
    this.winTime = $("winTime");
    this.timer = new TimerDisplay($("timerValue"), new Stopwatch(options.now));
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
        onSelect: (x, y, tolerance) => this.selectAt(x, y, tolerance),
        onImageError: () => this.onImageError(),
      }
    );
  }

  start() {
    this.timer.start();
    this.renderRoom();
  }

  renderRoom() {
    const { game } = this;
    this.renderTitle();
    this.message.show(MSG.goodLuck);
    this.controls.setRestartVisible(false);
    this.winArt.hidden = true;
    this.scene.setVisible(true);
    this.scene.setImage(game.room.image, game.room.name);
    this.refresh();
    this.preloadUpcoming();
  }

  /** Fetches the next room's photo once the current one is on screen, so it doesn't compete with it. */
  preloadUpcoming() {
    const photo = this.scene.photo;
    // Only one pending handler: one left from a photo that never loaded must not pile up.
    if (this.pendingPreload) photo.removeEventListener("load", this.pendingPreload);
    this.pendingPreload = null;

    const upcoming = this.game.upcomingRoom;
    if (!upcoming) return;
    if (photo.complete && photo.naturalWidth) return this.scene.preload(upcoming.image);
    this.pendingPreload = () => {
      this.pendingPreload = null;
      if (this.game.upcomingRoom === upcoming) this.scene.preload(upcoming.image);
    };
    photo.addEventListener("load", this.pendingPreload, { once: true });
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

  selectAt(x, y, tolerance = 0) {
    if (this.game.won) return;
    const result = this.game.selectAt(x, y, tolerance);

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

    // Replaying a room after winning doesn't restart the clock, so the first finishing time stays.
    const time = this.timer.stop();
    setBilingual(this.title, MSG.wonTitle);
    this.scene.setVisible(false);
    this.winTime.textContent = "⏱️ " + time;
    this.winArt.hidden = false;
    this.items.clear();
    this.message.show(MSG.wonMessage(this.game.roomCount, time));
    this.controls.hideNext();
    this.controls.setRestartVisible(true);
  }

  restart() {
    this.scene.clearHint();
    this.game.restart();
    this.timer.start();
    this.renderRoom();
  }
}
