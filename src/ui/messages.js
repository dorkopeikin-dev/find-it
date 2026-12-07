/** All player-facing text, Hebrew first then English. */
export const MSG = {
  goodLuck: "בהצלחה! Good luck!",
  miss: "לא כאן, נסו שוב | Not here, try again",
  ambiguous: "לחצו קרוב יותר למרכז החפץ | Tap closer to the object's center",
  found: (item) => "כל הכבוד! מצאתם: " + item.he + " | Great! You found: " + item.en,
  roomComplete: "🎉 מצאתם את כל החפצים! | You found everything!",
  allFoundAlready: "מצאתם את כולם! | You found them all!",
  hint: "רמז: הביטו בתמונה! | Hint: Look at the picture!",
  imageFailed: "התמונה לא נטענה – אפשר לדלג לחדר הבא | Image failed to load – you can skip to the next room",
  nextLabel: "החדר הבא | Next ➜",
  skipLabel: "התמונה לא נטענה – דלגו | Image failed – Skip ➜",
  roomTitle: (room, number, count) => room.name + " (" + number + "/" + count + ")",
  wonTitle: "ניצחתם! | You won!",
  wonMessage: (count) => "סיימתם את כל " + count + " החדרים! | You completed all " + count + " rooms!",
};

/** Instruction steps as [Hebrew, English] pairs. */
export function instructionSteps(roomCount) {
  return [
    ["1. לחצו על החפצים שבתמונה כדי למצוא אותם.", "Click the objects in the picture to find them."],
    ["2. כל חפץ שמצאתם יקבל סימן ✓ ירוק ברשימה.", "Each object you find gets a green check mark."],
    ["3. כל לחיצה מסמנת רק את החפץ המתאים.", "Each click marks only the matching object."],
    ["4. מצאו את כל החפצים כדי לעבור לחדר הבא.", "Find all objects to move to the next room."],
    ["5. אפשר לשחק גם בטלפון בעזרת נגיעה בחפצים.", "On a phone, tap the objects to find them."],
    ["6. במקלדת: חצים מזיזים את הסמן על התמונה, Enter בוחר.", "Keyboard: arrow keys move the cursor on the photo, Enter selects."],
    ["יש במשחק " + roomCount + " חדרים!", "There are " + roomCount + " rooms!"],
  ];
}
