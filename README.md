# 🔎 FIND IT | מצא את החפצים

A bilingual (Hebrew / English) hidden-object game: find every listed object in 19 room photos.
Click or tap the objects; keyboard players move a crosshair with the arrow keys and press Enter.

## Play

**Play online:** https://dorkopeikin-dev.github.io/find-it/ (works on phones too)

| How | Command |
|---|---|
| While developing (auto-reloads) | `npm run dev` |
| A folder you can double-click or share | `npm run build`, then open `dist/find-it.html` (keep the `rooms/` photos folder next to it) |

The source `find-it.html` loads its code as JavaScript modules, which browsers block when a page is
opened straight from disk. Opened that way it shows a notice pointing here; use one of the options above.
It works as-is when served over http(s), e.g. GitHub Pages.

## Setup

Needs [Node.js](https://nodejs.org/) 20.19+ (LTS recommended).

```sh
npm install
```

## Test

```sh
npm test            # run once
npm run test:watch  # re-run on save
npm run test:e2e    # layout checks in a real browser (first time: npx playwright install chromium)
```

The suite covers the game rules, every room's zone data (zones inside the photo, every object
reachable, no ambiguous spots), each UI component, the whole page, and the single-file build.
The browser tests (`e2e/`) load the page at phone, small-phone, landscape, tablet and desktop
sizes and check that nothing scrolls sideways, the photo stays 3:2 on screen, buttons and the
message stay visible and finger-sized, every item can be seen, English lines up under Hebrew,
and the Next button appears on screen after a room is finished.
Both run on every push and pull request via GitHub Actions. Every push to `main` also rebuilds
the game and publishes it to GitHub Pages (`.github/workflows/pages.yml`).

## Layout

```
find-it.html            page markup
styles.css              styles
src/
  core/                 game rules, no DOM
    Game.js             rooms, found items, hints, winning
    HitTester.js        which object a point hits (smallest overlapping zone wins)
    geometry.js         hit-zone shrinking and point tests
    Stopwatch.js        game timer (injectable clock) and mm:ss formatting
  data/rooms.js         the rooms: photo URL + items with zones
  ui/                   components
    Scene.js            photo, click layer, hint highlights
    KeyboardCursor.js   arrow-key crosshair
    ItemList.js         checklist
    Controls.js         Help / Instructions / Next / Play Again
    MessageBar.js       status line
    TimerDisplay.js     the sidebar timer; stops on the win screen
    InstructionsDialog.js
    messages.js         all player-facing text
  app/App.js            wires the rules to the components
  main.js               entry point
build/singleFilePlugin.js   inlines JS/CSS into dist/find-it.html
tests/                  Vitest suites (jsdom for UI)
```

## Credits

The Rubik font in `fonts/` is © The Rubik Project Authors, used under the SIL Open Font License 1.1
(`fonts/OFL.txt`). It is embedded in the built game.

## Adding or editing a room

Rooms live in `src/data/rooms.js`. Photos live in `public/rooms/` as 3:2 WebP files in two widths,
`<name>-1600.webp` and `<name>-800.webp`; the room's `image` points at the 1600 one. Zones are
`[x, y, width, height]` in a 1000×667 space that the photo fills. Zones are shrunk to 80% around their centre (sides under 150 stay full size);
where zones overlap, the smaller one wins. On touch screens a tap up to 12 CSS px outside an
object still finds the nearest one (`Scene.TOUCH_TOLERANCE_PX`), so small objects stay tappable. Run `npm test` afterwards: the room-data tests will flag
zones outside the photo, objects that can't be clicked, or spots that match two objects.
