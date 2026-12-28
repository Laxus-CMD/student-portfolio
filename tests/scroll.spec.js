/* scroll.js carries the page on once the next scene fills a set share of the screen. The tests stay
   clear of the exact share: about a tenth must stay put, about half must be carried. */
const { test, expect, SECTIONS, open, rest, topOf, jump, expectAt, swipe } = require("./helpers");

/** One turn of the wheel, over a part of the page that does not use it. A single event, so a slow
    machine cannot leave a gap in the middle of it. */
async function wheel(page, by) {
  await page.mouse.move(8, 500);
  const before = await page.evaluate(() => scrollY);
  // WebKit's test build now and then drops a wheel event, so one that moved nothing is sent again.
  await expect(async () => {
    await page.mouse.wheel(0, by);
    await page.waitForFunction((y) => scrollY !== y, before, { timeout: 2_000 });
  }).toPass({ timeout: 8_000 });
}
/** Crosses half the screen and, while scroll.js carries the page on, sends one input. The carry lasts
    a third of a second, too short to answer from outside, so the page sends that input to itself. */
async function during(page, type, init) {
  await page.evaluate(
    ([type, init]) => {
      const by = window.scrollBy;
      window.scrollBy = (...args) => {
        const from = scrollY;
        by.apply(window, args);
        window.scrollBy = by;
        const look = () => {
          if (scrollY < from + 30) return requestAnimationFrame(look);
          window.__met = scrollY;
          document.querySelector("#about").dispatchEvent(new (type === "wheel" ? WheelEvent : PointerEvent)(type, { bubbles: true, ...init }));
        };
        requestAnimationFrame(look);
      };
    },
    [type, init],
  );
  await wheel(page, 450);
  await page.waitForFunction(() => window.__met);
  const y = await rest(page, 900);
  const met = await page.evaluate(() => window.__met);
  expect(met, "the input came while the page was on its way").toBeLessThan(880);
  return { y, met };
}
/** Writes down every position the page passes. */
const record = (page) =>
  page.evaluate(() => {
    window.__path = [scrollY];
    addEventListener("scroll", () => window.__path.push(scrollY), { passive: true });
  });
const path = (page) => page.evaluate(() => window.__path);
const backwards = (ys) => ys.filter((y, i) => i && y < ys[i - 1] - 1);

test.describe("scene to scene @desktop", () => {
  test("a small scroll stays where it was left", async ({ page }) => {
    await open(page);
    await record(page);
    await wheel(page, 100);
    const y = await rest(page, 900);
    expect(y).toBe(100);
    expect(backwards(await path(page))).toEqual([]);
  });

  test("a clear crossing is carried on, down and up", async ({ page }) => {
    await open(page);
    await record(page);
    await wheel(page, 450);
    await expectAt(page, "about");
    expect(backwards(await path(page))).toEqual([]);
    await rest(page);
    await wheel(page, -450);
    await expectAt(page, "overview");
  });

  test("going up lands on the end of a tall section, not its start", async ({ page }) => {
    await open(page);
    await jump(page, "laxus");
    await wheel(page, -450);
    await expect.poll(() => page.evaluate(() => Math.round(document.getElementById("education").getBoundingClientRect().bottom - innerHeight) + 0)).toBe(0);
  });

  test("inside a tall section the page scrolls freely", async ({ page }) => {
    await open(page);
    await jump(page, "laxus", 200);
    await wheel(page, 150);
    await rest(page, 900);
    expect(await topOf(page, "laxus")).toBe(-350);
  });

  test("the wheel turned the other way takes over from the carry", async ({ page }) => {
    await open(page);
    const { y, met } = await during(page, "wheel", { deltaY: -100 });
    expect(y).toBeLessThanOrEqual(met + 1); // it stayed, or went back, but did not finish the old move
  });

  test("a press of the mouse stops the carry where it is", async ({ page }) => {
    await open(page);
    const { y, met } = await during(page, "pointerdown", { pointerType: "mouse" });
    expect(Math.abs(y - met)).toBeLessThanOrEqual(1);
  });

  test("more of the same way does not break the carry up", async ({ page }) => {
    await open(page);
    await record(page);
    const { y } = await during(page, "wheel", { deltaY: 20 });
    expect(y).toBe(900);
    expect(backwards(await path(page))).toEqual([]);
  });

  test("Page Down moves on and is never pulled back", async ({ page }) => {
    await open(page);
    await record(page);
    await page.keyboard.press("PageDown");
    await expectAt(page, "about");
    expect(backwards(await path(page))).toEqual([]);
  });

  test("a menu link is not carried past its section", async ({ page }) => {
    await open(page);
    await wheel(page, 100);
    await page.locator('.nav a[href="#experience"]').click();
    await expectAt(page, "experience");
    await rest(page, 900);
    await expectAt(page, "experience");
  });

  test("Control and wheel, which zooms, does not carry the page", async ({ page }) => {
    await open(page);
    await page.evaluate(() => {
      dispatchEvent(new WheelEvent("wheel", { deltaY: 100, ctrlKey: true }));
      scrollTo({ top: 400, behavior: "instant" });
    });
    expect(await rest(page, 900)).toBe(400);
  });
});

test("a very short window is left alone @desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 450 });
  await open(page);
  await page.mouse.move(8, 300);
  await page.mouse.wheel(0, 200);
  await page.waitForFunction(() => scrollY > 100);
  const y = await rest(page, 900);
  expect(y).toBeLessThan(300);
});

test("the page bends while it moves and is straight at rest", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    window.__bent = 0;
    const bent = () => [...document.querySelectorAll("main *")].filter((e) => /translate3d.*rotate\(/.test(e.style.transform)).length;
    const look = () => ((window.__bent = Math.max(window.__bent, bent())), requestAnimationFrame(look));
    look();
    window.__bentNow = bent;
  });
  for (const id of ["about", "work", "education", "contact"]) {
    await page.evaluate((id) => document.getElementById(id).scrollIntoView(), id);
    await rest(page);
    await expect.poll(() => page.evaluate(() => window.__bentNow()), { message: `straight at ${id}` }).toBe(0);
  }
  expect(await page.evaluate(() => window.__bent)).toBeGreaterThan(2);
});

test("a finger swipe that clearly crosses is carried on @phone @cdp", async ({ page }) => {
  await open(page);
  await swipe(page, [190, 780], [190, 300]);
  await expectAt(page, "about");
  await rest(page);
  await swipe(page, [190, 200], [190, 680]);
  await expectAt(page, "overview");
});

/* Blocks that fit on the screen of the section a link lands on must be readable there:
   fully opaque and not tilted by the scene animation. */
for (const id of [...SECTIONS, "contact"])
  test(`everything on the screen is in place at rest in ${id} @layout`, async ({ page, viewport }) => {
    test.fixme(id === "education" && viewport.width === 320, "The scene starts to leave 76px early (styles.css). See docs/e2e.md, open bug 2.");
    test.fixme(id === "laxus" && viewport.width === 768, "A low block is on the screen but still arriving (styles.css). See docs/e2e.md, open bug 7.");
    await open(page);
    await jump(page, id);
    const poor = () =>
      page.evaluate((id) => {
        const out = [];
        for (const el of document.getElementById(id).children) {
          if (el.matches("link, .sr-only, canvas, [hidden]") || !el.offsetHeight) continue;
          // The layout position, before any transform.
          const top = el.offsetTop + el.offsetParent.getBoundingClientRect().top;
          if (top < -2 || top + el.offsetHeight > innerHeight + 2) continue;
          const s = getComputedStyle(el);
          const m = new DOMMatrix(s.transform);
          if (Number(s.opacity) < 0.99 || Math.abs(m.m22 - 1) > 0.01 || Math.abs(m.m43) > 2)
            out.push(`${el.className}: opacity ${Number(s.opacity).toFixed(2)}, depth ${Math.round(m.m43)}, top at ${Math.round((top / innerHeight) * 100)}%`);
        }
        return out;
      }, id);
    await expect.poll(poor).toEqual([]);
  });
