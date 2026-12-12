---
name: FIND IT
description: A bilingual Hebrew/English hidden-object game in real room photos.
colors:
  night: "#111827"
  night-raised: "#1f2937"
  stage: "#111111"
  scrim: "#000000bb"
  white: "#ffffff"
  paper: "#f8fafc"
  paper-sunken: "#e2e8f0"
  paper-line: "#cbd5e1"
  slate: "#94a3b8"
  ink: "#172033"
  ink-muted: "#475569"
  leaf: "#22c55e"
  leaf-soft: "#dcfce7"
  leaf-ink: "#166534"
  leaf-dark: "#14532d"
  leaf-deep: "#052e16"
  sun: "#facc15"
  sun-wash: "#facc1530"
  sun-ink: "#422006"
  sky: "#38bdf8"
  sky-ink: "#082f49"
  indigo: "#4338ca"
  indigo-soft: "#e0e7ff"
  violet: "#7c3aed"
  alarm: "#ef4444"
  focus: "#2563eb"
typography:
  headline:
    fontFamily: "Rubik, Arial, sans-serif"
    fontSize: "24px"
    fontWeight: 700
  title:
    fontFamily: "Rubik, Arial, sans-serif"
    fontSize: "20px"
    fontWeight: 700
  body:
    fontFamily: "Rubik, Arial, sans-serif"
    fontSize: "15px"
    fontWeight: 400
  label:
    fontFamily: "Rubik, Arial, sans-serif"
    fontSize: "16px"
    fontWeight: 700
  caption:
    fontFamily: "Rubik, Arial, sans-serif"
    fontSize: "12px"
    fontWeight: 400
rounded:
  control: "9px"
  message: "8px"
  panel: "16px"
  pill: "50%"
spacing:
  tight: "5px"
  row: "7px"
  panel: "10px"
  dialog: "24px"
components:
  button-help:
    backgroundColor: "{colors.sun}"
    textColor: "{colors.sun-ink}"
    rounded: "{rounded.control}"
    padding: "12px"
    height: "44px"
  button-instructions:
    backgroundColor: "{colors.sky}"
    textColor: "{colors.sky-ink}"
    rounded: "{rounded.control}"
    padding: "12px"
    height: "44px"
  button-rooms:
    backgroundColor: "{colors.paper-sunken}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "12px"
    height: "44px"
  button-next:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.leaf-deep}"
    rounded: "{rounded.control}"
    padding: "12px"
    height: "44px"
  button-skip:
    backgroundColor: "{colors.white}"
    textColor: "{colors.leaf-dark}"
    rounded: "{rounded.control}"
    padding: "12px"
    height: "44px"
  button-restart:
    backgroundColor: "{colors.violet}"
    textColor: "{colors.white}"
    rounded: "{rounded.control}"
    padding: "12px"
    height: "44px"
  item-row:
    backgroundColor: "{colors.paper-sunken}"
    textColor: "{colors.ink}"
    rounded: "{rounded.control}"
    padding: "10px"
  item-row-found:
    backgroundColor: "{colors.leaf-soft}"
    textColor: "{colors.leaf-ink}"
    rounded: "{rounded.control}"
    padding: "10px"
  message-bar:
    backgroundColor: "{colors.indigo-soft}"
    textColor: "{colors.ink}"
    rounded: "{rounded.message}"
    padding: "9px"
  dialog:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "24px"
---

# Design System: FIND IT

## Overview

**Creative North Star: "The Treasure Hunt"**

FIND IT is a search game for families: the room photo is the playing field and everything else is the
treasure map beside it. The interface stays out of the photo. It sits in a pale paper sidebar on the
reading side (right, for Hebrew), with chunky, colour-coded buttons that a child can tell apart without
reading. Every find is celebrated in three places at once: a green ring where you tapped, a green tick
on the list, and a line in the message bar.

Every label is bilingual, Hebrew first. The two halves are kept apart so neither language's punctuation
or arrows flip into the other. The frame is dark ("night") so the photo glows. The sidebar is light
("paper") so the checklist reads like a printed list.

**Key Characteristics:**
- Photo first: kept at exactly 3:2, never covered by controls.
- One colour per action, the same everywhere (sun = Help, sky = Instructions, leaf = Next/found).
- Hebrew/English pairs, Hebrew on the reading start, English lined up under or after it.
- Flat surfaces. Depth comes from the dark frame against light paper, not from shadows.
- Touch-sized: every control is at least 44px tall (40px on short landscape phones).

## Colors

A dark night frame and pale paper panel, with a small set of saturated, toy-like action colours.

### Primary
- **Leaf Green** (leaf): success and forward motion: found items, the hit ring, Next, the Skip outline.
- **Sunflower** (sun): help and attention: the Help button, the hint glow, the "tap closer" ring. Its translucent wash (sun-wash) fills a hinted object.
- **Sky Blue** (sky): information and the keyboard cursor: the Instructions button and photo focus ring.

### Secondary
- **Classroom Indigo** (indigo): dialog actions and the current room's outline in the room menu; its soft tint (indigo-soft) is the message bar.
- **Grape** (violet): Play Again, shown only after winning.
- **Alarm Red** (alarm): the miss ring, and nothing else.

### Neutral
- **Night** (night) / **Night Raised** (night-raised): page frame, header and startup notice.
- **Stage Black** (stage): behind the photo, and what shows while the next photo loads.
- **Paper** (paper), **Paper Sunken** (paper-sunken), **Paper Line** (paper-line), **Slate** (slate): sidebar, rows and quiet buttons, check circles, quiet borders.
- **Ink** (ink) / **Ink Muted** (ink-muted): body text / English secondary lines.

### Named Rules
**The One Colour Per Action Rule.** Each action keeps its colour everywhere it appears. Yellow never means "next", and green never means "help".

**The Red Is Only Wrong Rule.** Alarm red appears only as the miss ring. Never use it for buttons or decoration.

**The Tinted Ink Rule.** Text on a coloured surface uses that hue's own dark ink (sun-ink on sun, leaf-ink on leaf-soft), never grey. Every pair meets WCAG AA (4.5:1); most are above 6:1.

## Typography

**Body Font:** Rubik (self-hosted variable font, 400–700, from `fonts/`; Arial fallback). One family covers Hebrew and Latin.

**Character:** Rounded and friendly, like a children's game, but still very legible. Hierarchy comes from weight and size, not from a second face. Sizes are set in rem so the player's browser text size is respected.

### Hierarchy
- **Headline** (700, 24px; 18px on phones): the FIND IT bar.
- **Title** (700, 20px; 14–16px on phones): room name and progress.
- **Body** (400, 15px; at least 13px on phones): item names and messages.
- **Label** (700, 16px; at least 13px on phones): every button.
- **Caption** (400, 12px everywhere, never smaller): the English line under each Hebrew item name.

### Named Rules
**The 12px Floor Rule.** No text is ever smaller than 12px (0.75rem), even on the smallest phone.

**The Hebrew Leads Rule.** In every pair, Hebrew comes first and English follows, isolated in its own LTR span marked `lang="en"`.

## Layout

The page is a fixed, non-scrolling frame: a header, then the game. Only the item list scrolls.
- **Wide screens:** the sidebar (260px) sits on the right, with the photo centred in the remaining space at 3:2.
- **Upright phones and tablets:** the photo spans the full width on top (at most 60% of the height). Below it, items sit in a 2-column grid (3 columns from 600px), and controls form a 2×2 grid (one row on tablets).
- **Short landscape phones (height ≤ 520px):** a compact 230px sidebar with smaller type.
- Safe-area insets pad the frame. Gaps are tight inside groups (5–9px) and a little wider around the panel (10px).

## Elevation & Depth

Flat. There are no box shadows. Depth comes from the dark frame against light paper, a dimming scrim under dialogs, and the single glow on a hinted object.

### Named Rules
**The Flat Paper Rule.** Panels never cast shadows. If something needs to stand forward, it gets a scrim behind it or a coloured border.

## Shapes

Soft, friendly corners: 9px on every control and item row, 8px on the message bar, 16px on dialogs.
Check marks sit in full circles. Borders are 2px and used only for state (found, current room, Skip, Rooms).

## Components

### Buttons
- **Shape:** gently rounded (9px), at least 44px tall, bold label.
- **Colour per action:** Help is sunflower, Instructions is sky, Rooms is sunken paper with a slate border, Next is leaf, Skip is white with a leaf border and dark-leaf text, Play Again is grape.
- **Focus:** a 3px focus-blue outline with a 2px offset.

### Item list
- **Rows:** sunken-paper rows with a circle check on the reading side.
- **Found:** a found row turns leaf-soft with a leaf border, a white tick in a leaf circle, and hidden "found" text for screen readers.

### Timer
- **Style:** a quiet centred line under the room title: a muted bilingual "⏱️ זמן | Time" label and bold ink digits in tabular figures, so they don't jitter as they tick.
- **Behaviour:** starts with the game, stops when the last room is finished, and starts again from zero on Play Again. Replaying a room after winning keeps the first finishing time.

### Message bar
- **Style:** an indigo-soft strip with centred text. It is a polite live region, so every change is announced.

### Dialogs (Instructions, Rooms)
- **Style:** white panels with 16px corners on a dark scrim. Focus is trapped inside, and Escape or a click on the backdrop closes them.
- **Rooms menu:** a grid of room buttons. Finished rooms are leaf-soft with a tick, and the current room has an indigo outline.

### Photo stage (signature)
- **Photo:** 3:2, with an invisible SVG layer of hit zones on top.
- **Tap rings:** 28-unit rings: leaf for a hit, alarm for a miss, sun for an ambiguous tap. They fade in 600ms, and reduced motion holds them still instead.
- **Keyboard cursor:** a sky-blue crosshair with a night halo.
- **Win picture:** once every room is finished, a drawn sunflower trophy with a soft sun-wash glow and leaf, sky, sun and grape confetti replaces the photo. Below it are "ניצחתם!" in white, "You won!" in sun, and the final time. The trophy pops in once (scale 0.8 to 1), and stays still with reduced motion.

## Do's and Don'ts

### Do:
- **Do** define new colours as tokens in the `:root` block of `styles.css` and use `var(--token)`.
- **Do** keep every control at least 44px tall (40px on short landscape phones).
- **Do** write new text as `"עברית | English"` and render it with `setBilingual`.
- **Do** keep room photos at exactly 3:2 (1600×1067 and 800×534 WebP).

### Don't:
- **Don't** put controls or text over the photo.
- **Don't** add shadows to panels or buttons (The Flat Paper Rule).
- **Don't** reuse an action colour for a different action (The One Colour Per Action Rule).
- **Don't** use grey text on a coloured surface (The Tinted Ink Rule).
