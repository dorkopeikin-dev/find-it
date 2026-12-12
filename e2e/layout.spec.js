// Layout checks in a real browser at phone, tablet and desktop sizes.
// jsdom can't do layout, so these guard the responsive CSS and RTL alignment.
import { test, expect } from "@playwright/test";

const VIEWPORTS = [
  { name: "phone", width: 375, height: 812, layout: "stacked" },
  { name: "small phone", width: 320, height: 568, layout: "stacked" },
  { name: "phone landscape", width: 812, height: 375, layout: "side" },
  { name: "tablet", width: 768, height: 1024, layout: "stacked" },
  { name: "desktop", width: 1280, height: 800, layout: "side" },
];

// A local 3:2 placeholder instead of the real (remote) photos: fast, offline, deterministic.
const PLACEHOLDER =
  '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="667"><rect width="1000" height="667" fill="#94a3b8"/></svg>';

test.beforeEach(async ({ page }) => {
  await page.route(
    (url) => url.hostname !== "localhost",
    (route) => route.fulfill({ status: 200, contentType: "image/svg+xml", body: PLACEHOLDER })
  );
  await page.goto("/find-it.html");
  // The first room is random; wait until one has rendered.
  await expect(page.locator("#items .item").first()).toBeVisible();
});

const box = async (locator) => {
  const b = await locator.boundingBox();
  expect(b, "element should be rendered").not.toBeNull();
  return b;
};

test.describe("photo downloads", () => {
  test.use({ viewport: { width: 375, height: 812 }, deviceScaleFactor: 2 });

  test("a phone gets the small photo and the next room is fetched ahead", async ({ page }) => {
    const photos = [];
    page.on("request", (req) => {
      if (req.url().includes("/rooms/")) photos.push(req.url().split("/").pop());
    });
    await page.goto("/find-it.html");
    await expect.poll(() => page.locator("#photo").evaluate((img) => img.complete && img.currentSrc)).toMatch(/-800\.webp$/);
    await expect.poll(() => photos.length).toBe(2); // current + next room
    expect(photos.every((name) => name.endsWith("-800.webp"))).toBe(true);

    await page.locator("#next").click();
    const shown = await page.locator("#photo").evaluate((img) => img.currentSrc.split("/").pop());
    expect(shown).toBe(photos[1]);
  });
});

test.describe("touch", () => {
  test.use({ viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });

  test("a finger tap just beside a small object still finds it; a mouse click there doesn't", async ({ page }) => {
    await page.goto("/find-it.html");
    await page.locator("#roomsBtn").tap();
    await page.locator("#roomList .room-choice", { hasText: "Dining Room" }).tap();
    const vase = await box(page.locator('#hotspots .hotspot[data-id="vase"]'));
    const beside = { x: vase.x - 6, y: vase.y + vase.height / 2 }; // 6px left of the vase

    await page.mouse.click(beside.x, beside.y);
    await expect(page.locator("#message bdi.en")).not.toContainText("Vase");

    await page.touchscreen.tap(beside.x, beside.y);
    await expect(page.locator("#message bdi.en")).toContainText("Vase");
  });
});

for (const vp of VIEWPORTS) {
  test.describe(`${vp.name} ${vp.width}×${vp.height}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });

    test("fits the screen with no sideways scrolling", async ({ page }) => {
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("shows the photo at 3:2, fully on screen", async ({ page }) => {
      const stage = await box(page.locator(".stage"));
      expect(stage.width / stage.height).toBeCloseTo(1000 / 667, 1);
      expect(stage.x).toBeGreaterThanOrEqual(-1);
      expect(stage.y + stage.height).toBeLessThanOrEqual(vp.height + 1);
      await expect(page.locator("#photo")).toBeVisible();
    });

    test("keeps the message and every button on screen and finger-sized", async ({ page }) => {
      await expect(page.locator("#message")).toBeInViewport({ ratio: 1 });
      for (const id of ["#helpBtn", "#instructionsBtn", "#roomsBtn", "#next"]) {
        const button = page.locator(id);
        await expect(button).toBeInViewport({ ratio: 1 });
        expect((await box(button)).height, id).toBeGreaterThanOrEqual(40);
      }
    });

    test("lets every item in the list be seen", async ({ page }) => {
      const items = page.locator("#items .item");
      expect(await items.count()).toBeGreaterThan(0);
      for (const item of await items.all()) {
        await item.scrollIntoViewIfNeeded();
        await expect(item).toBeInViewport({ ratio: 1 });
      }
    });

    test("aligns English under Hebrew on the right edge of each item", async ({ page }) => {
      for (const item of await page.locator("#items .item").all()) {
        const he = await box(item.locator(".item-text > span").first());
        const en = await box(item.locator(".english"));
        expect(Math.abs(he.x + he.width - (en.x + en.width))).toBeLessThanOrEqual(2);
      }
    });

    test("places the sidebar for right-to-left reading", async ({ page }) => {
      const sidebar = await box(page.locator(".sidebar"));
      const stage = await box(page.locator(".stage"));
      if (vp.layout === "side") {
        expect(sidebar.x, "sidebar should be on the right").toBeGreaterThan(stage.x);
      } else {
        expect(stage.y, "photo should be above the sidebar").toBeLessThan(sidebar.y);
      }
    });

    test("room menu fits the screen and jumps to the picked room", async ({ page }) => {
      await page.locator("#roomsBtn").click();
      const choices = page.locator("#roomList .room-choice");
      await expect(choices).toHaveCount(19);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      await expect(page.locator(".room-dialog")).toBeInViewport({ ratio: 1 });
      for (const choice of await choices.all()) {
        expect((await box(choice)).height).toBeGreaterThanOrEqual(40);
      }

      const last = choices.last();
      await last.scrollIntoViewIfNeeded();
      // 0.99: the menu scrolls, and its edge can clip a fraction of a pixel.
      await expect(last).toBeInViewport({ ratio: 0.99 });
      const name = await last.locator("bdi.en").textContent();
      await last.click();
      await expect(page.locator("#roomMenu")).toBeHidden();
      await expect(page.locator("#roomTitle bdi.en")).toContainText(name);
    });

    test("Skip moves to a different room before the current one is finished", async ({ page }) => {
      const before = await page.locator("#roomTitle bdi.en").textContent();
      await expect(page.locator("#next")).toHaveClass(/skip/);
      await page.locator("#next").click();
      await expect(page.locator("#roomTitle bdi.en")).not.toHaveText(before);
    });

    test("shows Next on screen with its arrow after the English word", async ({ page }) => {
      // Find everything by clicking the centre of a remaining hotspot until none are left.
      for (let i = 0; i < 20 && (await page.locator("#hotspots .hotspot").count()) > 0; i++) {
        const target = await box(page.locator("#hotspots .hotspot").first());
        await page.mouse.click(target.x + target.width / 2, target.y + target.height / 2);
      }
      await expect(page.locator("#hotspots .hotspot")).toHaveCount(0);

      const next = page.locator("#next");
      await expect(next).toBeInViewport({ ratio: 1 });
      const english = next.locator("bdi.en");
      await expect(english).toHaveText("Next ➜");
      await expect(english).toHaveAttribute("dir", "ltr");
    });
  });
}
