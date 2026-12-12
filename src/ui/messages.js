/** All player-facing text as "עברית | English" (see bilingual.js). */
export const MSG = {
  goodLuck: "בהצלחה! | Good luck!",
  miss: "לא כאן, נסו שוב | Not here, try again",
  ambiguous: "לחצו קרוב יותר למרכז החפץ | Tap closer to the object's center",
  found: (item) => "כל הכבוד! מצאתם: " + item.he + " | Great! You found: " + item.en,
  roomComplete: "🎉 מצאתם את כל החפצים! | You found everything!",
  allFoundAlready: "מצאתם את כולם! | You found them all!",
  hint: "רמז: הביטו בתמונה! | Hint: Look at the picture!",
  imageFailed: "התמונה לא נטענה – אפשר לעבור לחדר אחר | Image failed to load – you can move to another room",
  nextLabel: "החדר הבא | Next ➜",
  skipLabel: "דלגו לחדר אחר | Skip room ➜",
  lastRoomLeft: "זה החדר האחרון שנשאר – מצאו את כל החפצים! | This is the last room left – find everything!",
  /** Room name plus how many rooms are finished so far. */
  roomTitle: (room, finished, count) => room.name + " (✓ " + finished + "/" + count + ")",
  wonTitle: "ניצחתם! | You won!",
  /** @param {string} time e.g. "12:34" */
  wonMessage: (count, time) =>
    "סיימתם את כל " + count + " החדרים בזמן " + time + "! | You completed all " + count + " rooms in " + time + "!",
};

/** Instruction steps as [Hebrew, English] pairs. */
export function instructionSteps(roomCount) {
  return [
    ["1. לחצו על החפצים שבתמונה כדי למצוא אותם.", "Click the objects in the picture to find them."],
    ["2. כל חפץ שמצאתם יקבל סימן ✓ ירוק ברשימה.", "Each object you find gets a green check mark."],
    ["3. כל לחיצה מסמנת רק את החפץ המתאים.", "Each click marks only the matching object."],
    ["4. החדרים מגיעים בסדר אקראי. קשה? אפשר לדלג ולחזור אחר כך.", "Rooms come in random order. Stuck? Skip and come back later."],
    ["5. בכפתור 🗺️ חדרים בוחרים חדר מסוים.", "Use 🗺️ Rooms to pick a specific room."],
    ["6. אפשר לשחק גם בטלפון בעזרת נגיעה בחפצים.", "On a phone, tap the objects to find them."],
    ["7. במקלדת: חצים מזיזים את הסמן על התמונה, Enter בוחר.", "Keyboard: arrow keys move the cursor on the photo, Enter selects."],
    ["8. הטיימר סופר כמה זמן לוקח לכם לסיים את כל החדרים.", "The timer counts how long you take to finish every room."],
    ["יש במשחק " + roomCount + " חדרים – סיימו את כולם כדי לנצח!", "There are " + roomCount + " rooms – finish them all to win!"],
  ];
}
