/**
 * Two small rooms with known geometry.
 * lamp: 100x100, under MIN_SHRINK_SIZE so its hit zone is the full box.
 * sofa: 400x300 at (500,300), hit zone shrinks to x 540–860, y 330–570.
 * mug:  100x100 at (200,200).
 */
export const TEST_ROOMS = [
  {
    name: "חדר א | Room A",
    image: "https://example.test/a.jpg",
    items: [
      { id: "lamp", he: "מנורה", en: "Lamp", zones: [[0, 0, 100, 100]] },
      { id: "sofa", he: "ספה", en: "Sofa", zones: [[500, 300, 400, 300]] },
    ],
  },
  {
    name: "חדר ב | Room B",
    image: "https://example.test/b.jpg",
    items: [{ id: "mug", he: "ספל", en: "Mug", zones: [[200, 200, 100, 100]] }],
  },
];
