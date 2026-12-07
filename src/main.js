import { App } from "./app/App.js";
import { ROOMS } from "./data/rooms.js";

new App(document, ROOMS).start();

// Tells the startup check in find-it.html that the game is running.
window.__findItStarted = true;
