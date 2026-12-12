/** Separator between the Hebrew and English halves of every bilingual string. */
export const SEPARATOR = " | ";

/**
 * Renders "עברית | English" into an element with each half bidi-isolated,
 * so punctuation stays with its own language instead of jumping to the other end
 * (e.g. "Good luck!" showing as "!Good luck" inside the RTL page).
 * Text without a separator is set as-is. textContent is unchanged ("he | en").
 */
export function setBilingual(element, text) {
  const index = text.indexOf(SEPARATOR);
  if (index === -1) {
    element.textContent = text;
    return;
  }
  const doc = element.ownerDocument;

  const he = doc.createElement("bdi");
  he.className = "he";
  he.textContent = text.slice(0, index);

  const en = doc.createElement("bdi");
  en.className = "en";
  en.dir = "ltr";
  en.lang = "en"; // screen readers switch to an English voice for this half
  en.textContent = text.slice(index + SEPARATOR.length);

  element.replaceChildren(he, SEPARATOR, en);
}

/** Applies setBilingual to every [data-bilingual] element's current text (static labels in the HTML). */
export function isolateBilingualLabels(root) {
  root.querySelectorAll("[data-bilingual]").forEach((el) => setBilingual(el, el.textContent.trim()));
}
