const { test, expect, open, rest, press, jump, ringTitle, stillRing, ringRests, swipe, caseIsOpen, caseIsClosed } = require("./helpers");

const VIEW_KEY = "lxs.view.v2";
const count = (page) => page.locator("[data-ring-index]").textContent();
/** How far, in radians, the middle card is turned. */
const turnOf = (page) => page.evaluate(() => Number(document.querySelector(".slot.is-center").style.transform.match(/rotateY\((-?[\d.e-]+)rad/)[1]));

test.describe("the ring", () => {
  test("is the default view and shows a project", async ({ page }) => {
    await open(page);
    await jump(page, "work");
    await expect(page.locator("#work")).toHaveAttribute("data-view", "ring");
    await expect(page.locator('[data-view-btn="ring"]')).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator(".ring__stage")).toBeVisible();
    await expect(page.locator(".overview")).toBeHidden();
    await expect(page.locator(".slot")).toHaveCount(13);
    await expect(page.locator(".slot.is-center .slot__color")).toBeVisible();
    await expect(ringTitle(page)).not.toHaveText("—");
    expect(await page.evaluate((k) => localStorage.getItem(k), VIEW_KEY)).toBeNull(); // only a choice is saved
  });

  test("turns by its buttons and loops past the first project", async ({ page }) => {
    await open(page);
    await stillRing(page);
    const titles = await page.evaluate(() => PROJECTS.map((p) => p.title));
    const at = titles.indexOf(await ringTitle(page).textContent());
    for (let i = 1; i <= titles.length; i++) {
      await press(page.locator('[data-ring="next"]'));
      await expect(ringTitle(page)).toHaveText(titles[(at + i) % titles.length]);
    }
    await press(page.locator('[data-ring="prev"]'));
    await expect(ringTitle(page)).toHaveText(titles[(at - 1 + titles.length) % titles.length]);
  });

  test("turns by the arrow keys, and Enter opens the project in the middle", async ({ page }) => {
    await open(page);
    await stillRing(page);
    const first = await ringTitle(page).textContent();
    const stage = page.locator(".ring__stage");
    await stage.press("ArrowRight");
    await expect(ringTitle(page)).not.toHaveText(first);
    await ringRests(page);
    await stage.press("ArrowLeft");
    await expect(ringTitle(page)).toHaveText(first);
    await ringRests(page);
    await stage.press("Enter");
    await caseIsOpen(page, first);
    await page.keyboard.press("Escape");
    await caseIsClosed(page);
    await expect(stage).toBeFocused();
  });

  test("turns by dragging and settles on a card", async ({ page }) => {
    await open(page);
    await stillRing(page);
    const before = await count(page);
    const box = await page.locator(".ring__stage").boundingBox();
    const card = await page.locator(".slot.is-center").evaluate((e) => e.offsetWidth);
    const x = box.x + box.width / 2 + card / 2, y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - card, y, { steps: 12 });
    await expect(page.locator(".ring__stage")).toHaveClass(/is-dragging/);
    await page.mouse.up();
    await ringRests(page);
    expect(await count(page)).not.toBe(before);
    await expect(page.locator("#project-modal")).toHaveJSProperty("open", false); // a drag is not a click
  });

  test("the card in the middle, under the arrow, is the largest", async ({ page }) => {
    await open(page);
    await stillRing(page);
    const [middle, others] = await page.evaluate(() => {
      const tall = (s) => s.querySelector(".slot__card").getBoundingClientRect().height;
      const seen = [...document.querySelectorAll(".slot")].filter((s) => s.style.visibility === "visible");
      return [tall(seen.find((s) => s.matches(".is-center"))), seen.filter((s) => !s.matches(".is-center")).map(tall)];
    });
    expect(others.length).toBeGreaterThan(0);
    expect(middle).toBeGreaterThan(Math.max(...others));
  });

  test("a click opens the middle card and turns a card at the side to the middle @desktop", async ({ page }) => {
    await open(page);
    await stillRing(page);
    const first = await ringTitle(page).textContent();
    const stage = await page.locator(".ring__stage").boundingBox();
    const y = stage.y + stage.height / 2;
    const beside = await page.evaluate(() => {
      const middle = document.querySelector(".slot.is-center").getBoundingClientRect().right;
      const lefts = [...document.querySelectorAll(".slot:not(.is-center)")].filter((s) => s.style.visibility === "visible").map((s) => s.getBoundingClientRect().left);
      const left = Math.min(...lefts.filter((x) => x > middle - 40));
      return Math.max(left, middle) + 60;
    });
    await page.mouse.click(beside, y);
    await expect(ringTitle(page)).not.toHaveText(first);
    await ringRests(page);
    const second = await ringTitle(page).textContent();
    await page.mouse.click(stage.x + stage.width / 2, y);
    await caseIsOpen(page, second);
  });

  test("the box beside the arrow says what to do and opens the middle card", async ({ page, viewport }) => {
    await open(page);
    await stillRing(page);
    const title = await ringTitle(page).textContent();
    const hint = page.locator(".ring__hint:visible");
    await expect(hint).toHaveCount(1);
    if (viewport.width > 700) await expect(hint).toContainText("click me");
    await expect(hint).toBeInViewport({ ratio: 1 });
    const box = await hint.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await caseIsOpen(page, title);
  });

  test("a sideways swipe turns it without moving the page @phone @cdp", async ({ page }) => {
    await open(page);
    await stillRing(page);
    const before = await count(page);
    const y0 = await page.evaluate(() => scrollY);
    const box = await page.locator(".ring__stage").boundingBox();
    await swipe(page, [350, box.y + box.height / 2], [90, box.y + box.height / 2]);
    await ringRests(page);
    expect(await count(page)).not.toBe(before);
    expect(await page.evaluate(() => scrollY)).toBe(y0);
  });

  test("the wheel over it still scrolls the page @desktop", async ({ page }) => {
    await open(page);
    await stillRing(page);
    const before = await page.evaluate(() => scrollY);
    await page.locator(".ring__stage").hover();
    await page.mouse.wheel(0, 100);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(before);
  });

  test("turns by itself, and Pause stops it until it is let go again", async ({ page }) => {
    await open(page);
    await jump(page, "work");
    await page.mouse.move(2, 2);
    await expect.poll(async () => Math.abs(await turnOf(page)), { timeout: 15_000 }).toBeGreaterThan(0.02);
    const pause = page.locator('[data-ring="pause"]');
    await press(pause);
    await expect(pause).toHaveText("Let the ring turn");
    await page.mouse.move(2, 2);
    await ringRests(page);
    // It would start again 1.8 s after the last input, so look for longer than that.
    const moved = await page.evaluate(
      () =>
        new Promise((done) => {
          const start = performance.now();
          const look = (now) => {
            const a = Number(document.querySelector(".slot.is-center").style.transform.match(/rotateY\((-?[\d.e-]+)rad/)[1]);
            if (Math.abs(a) > 0.002) done(a);
            else if (now - start > 3000) done(0);
            else requestAnimationFrame(look);
          };
          requestAnimationFrame(look);
        }),
    );
    expect(moved).toBe(0);
    await press(pause);
    await expect(pause).toHaveText("Pause the ring");
    await page.mouse.move(2, 2);
    await expect.poll(async () => Math.abs(await turnOf(page)), { timeout: 15_000 }).toBeGreaterThan(0.02);
  });

  test("stays paused after a case study is opened and closed", async ({ page }) => {
    await open(page);
    await stillRing(page);
    await page.locator('[data-ring="open"]').press("Enter");
    await caseIsOpen(page);
    await page.keyboard.press("Escape");
    await caseIsClosed(page);
    await expect(page.locator('[data-ring="pause"]')).toHaveText("Let the ring turn");
    await page.waitForFunction((t0) => performance.now() - t0 > 2600, await page.evaluate(() => performance.now()));
    expect(Math.abs(await turnOf(page))).toBeLessThan(0.001);
  });
});

test("the caption keeps its height, so nothing below moves as the ring turns @layout", async ({ page, viewport }) => {
  await open(page);
  await stillRing(page);
  const heights = new Set();
  const n = await page.evaluate(() => PROJECTS.length);
  for (let i = 0; i < n; i++) {
    const title = await ringTitle(page).textContent();
    heights.add(await page.locator("#ring").evaluate((e) => e.offsetHeight));
    await press(page.locator('[data-ring="next"]'));
    await expect(ringTitle(page)).not.toHaveText(title);
  }
  expect([...heights]).toHaveLength(1);
});

test("building the ring does not move what is below it @layout", async ({ page }) => {
  // Tall windows build it as the page loads, so the observer that starts it is held back.
  await page.addInitScript(() => {
    const Real = IntersectionObserver;
    window.IntersectionObserver = class extends Real {
      constructor(heard, options) {
        super(options?.rootMargin === "150% 0px" ? (...args) => window.__near.then(() => heard(...args)) : heard, options);
      }
    };
    window.__near = new Promise((go) => (window.__go = go));
  });
  await open(page);
  const height = () => page.locator("#work").evaluate((e) => e.offsetHeight);
  const before = await height();
  await expect(page.locator(".slot")).toHaveCount(0);
  await jump(page, "work");
  await page.evaluate(() => window.__go());
  await expect(page.locator(".slot")).toHaveCount(13);
  expect(await height()).toBe(before);
});

test("the chosen view is remembered", async ({ page }) => {
  await open(page);
  await jump(page, "work");
  await press(page.locator('[data-view-btn="grid"]'));
  await expect(page.locator("#work")).toHaveAttribute("data-view", "grid");
  await expect(page.locator(".project").first()).toBeVisible();
  await page.reload();
  await expect(page.locator("#work")).toHaveAttribute("data-view", "grid");
  await expect(page.locator('[data-view-btn="grid"]')).toHaveAttribute("aria-pressed", "true");
  await jump(page, "work");
  await press(page.locator('[data-view-btn="ring"]'));
  await expect(page.locator(".slot.is-center .slot__color")).toBeVisible();
  await page.reload();
  await expect(page.locator("#work")).toHaveAttribute("data-view", "ring");
});

test("switching views quickly ends on the last choice", async ({ page }) => {
  await open(page);
  await jump(page, "work");
  await page.evaluate(() => {
    for (const view of ["grid", "ring", "grid", "ring", "grid"]) document.querySelector(`[data-view-btn="${view}"]`).click();
  });
  await expect(page.locator("#work")).toHaveAttribute("data-view", "grid");
  await expect(page.locator(".project").first()).toHaveCSS("opacity", "1");
});

test("the overview shows every project, on a phone after Show all", async ({ page, viewport }) => {
  await open(page);
  await jump(page, "work");
  await press(page.locator('[data-view-btn="grid"]'));
  const titles = await page.evaluate(() => PROJECTS.map((p) => p.title));
  await expect(page.locator(".project h3")).toHaveText(titles);
  await expect(page.locator(".project").first()).toBeVisible();
  if (viewport.width <= 640) {
    await expect(page.locator(".project:visible")).toHaveCount(4);
    await page.locator("#projects-more").press("Enter");
    await expect(page.locator(".project__open").nth(4)).toBeFocused();
  }
  await expect(page.locator(".project:visible")).toHaveCount(titles.length);
});

test.describe("Pengwy", () => {
  test("says a line when clicked", async ({ page }) => {
    await open(page);
    await stillRing(page);
    await page.locator(".pip__body").press("Enter"); // it walks about, so the keyboard is the steady way in
    await expect(page.locator(".pip__bubble")).toHaveText("hi. i'm pengwy, the intern.");
    await expect(page.locator(".pip__bubble")).toHaveClass(/is-on/);
    await expect(page.locator(".pip__art")).toContainText("(");
  });

  test("the parade walks past once and leaves", async ({ page }) => {
    await open(page);
    await jump(page, "contact");
    const button = page.locator("[data-parade]");
    await press(button);
    await press(button); // a second press does not double it
    await expect(page.locator(".parade")).toHaveCount(1);
    await expect(page.locator(".parade__pip")).toHaveCount(7);
    await expect(page.locator(".parade__pip").first()).toContainText("[make it happen]");
    await expect(page.locator(".parade")).toHaveCount(0, { timeout: 12_000 });
  });

  test("P starts the parade from the ring or the footer button, and nowhere else @desktop", async ({ page }) => {
    await open(page);
    await page.keyboard.press("p");
    await rest(page);
    await expect(page.locator(".parade")).toHaveCount(0);
    await stillRing(page);
    await page.locator(".ring__stage").press("p");
    await expect(page.locator(".parade")).toHaveCount(1);
  });
});
