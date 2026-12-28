const { test: base, expect } = require("@playwright/test");

const SECTIONS = ["about", "work", "experience", "capabilities", "education", "laxus"];

/* Every test fails if the page logs an error, throws, or misses a file. */
const test = base.extend({
  problems: [
    async ({ page }, use) => {
      const problems = [];
      page.on("pageerror", (e) => problems.push(`threw: ${e.message}`));
      page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
      page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()}: ${r.url()}`));
      page.on("requestfailed", (r) => {
        const why = r.failure()?.errorText ?? "";
        // Leaving or reloading the page cancels what was still loading. That is not a fault.
        if (!/abort|cancel/i.test(why)) problems.push(`failed: ${r.url()} ${why}`);
      });
      await use(problems);
      expect(problems, "errors on the page").toEqual([]);
    },
    { auto: true },
  ],
});

async function open(page, path = "/") {
  await page.goto(path);
  await page.evaluate(() => document.fonts.ready.then(() => true));
}

/** Resolves once the page has not scrolled for longer than scroll.js waits before it carries on,
    and everything that slides or fades into place has arrived. */
const rest = (page, quiet = 450, { scrollOnly = false } = {}) =>
  page.evaluate(
    ([quiet, scrollOnly]) =>
      new Promise((done) => {
        let y = scrollY, since = performance.now();
        const look = (now) => {
          if (scrollY !== y) (y = scrollY), (since = now);
          if (now - since > quiet && (scrollOnly || !document.getAnimations().some((a) => a instanceof CSSTransition && a.playState === "running"))) done(scrollY);
          else requestAnimationFrame(look);
        };
        requestAnimationFrame(look);
      }),
    [quiet, scrollOnly],
  );

/** Clicks something further down. It is brought just onto the screen first and left to rest, and the click goes
    in only where the target itself is on top. Playwright's own click scrolls again whenever the target
    moves, and on this page every scroll moves it. */
async function press(target) {
  const page = target.page();
  await target.waitFor();
  let at, tries = 0;
  // More than once: a picture that loads late can move it off the screen again, and near the bottom
  // edge its scene may still be arriving. Each try brings it a little higher, as a visitor would.
  await expect(async () => {
    await target.evaluate((e, room) => {
      if (e.closest("dialog")) return e.scrollIntoView({ block: "nearest", behavior: "instant" });
      const r = e.getBoundingClientRect();
      const by = r.top < 80 ? r.top - 80 : Math.max(0, r.bottom - innerHeight + room);
      if (by) scrollBy({ top: by, behavior: "instant" });
    }, 20 + 110 * (tries++ % 4));
    await rest(page);
    at = await target.evaluate((e) => {
      const r = e.getBoundingClientRect();
      const x = r.left + r.width / 2, y = r.top + r.height / 2;
      const top = document.elementFromPoint(x, y);
      return { x, y, hit: e.contains(top) ? "target" : `${top?.tagName}.${top?.className} at ${Math.round(x)}, ${Math.round(y)}` };
    });
    expect(at.hit, "what a click would meet").toBe("target");
  }).toPass({ timeout: 15_000 });
  await page.mouse.click(at.x, at.y);
}

const topOf = (page, id) => page.evaluate((id) => Math.round(document.getElementById(id).getBoundingClientRect().top), id);

/** Goes to a place without the smooth scroll. `add` is in pixels past the section's top. */
async function jump(page, id, add = 0) {
  await page.evaluate(
    ([id, add]) => scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY + add, behavior: "instant" }),
    [id, add],
  );
  await rest(page);
}

/** The section's top edge meets the top of the screen, or the page has ended. */
const expectAt = (page, id) =>
  expect
    .poll(
      () =>
        page.evaluate((id) => {
          const top = Math.round(document.getElementById(id).getBoundingClientRect().top);
          const ended = scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
          return Math.abs(top) <= 1 || (id === "contact" && ended && top < innerHeight * 0.4) ? "there" : `${top}px away`;
        }, id),
      { message: `lands on ${id}`, timeout: 12_000 },
    )
    .toBe("there");

/** Text of a decoding heading: the settled text, never the flicker. */
const ringTitle = (page) => page.locator("[data-ring-title] .scramble__hold");

/** The ring built, paused and resting on a project. */
async function stillRing(page) {
  await jump(page, "work");
  await expect(page.locator(".slot.is-center")).toHaveCount(1);
  const pause = page.locator('[data-ring="pause"]');
  if ((await pause.textContent()) === "Pause the ring") await press(pause);
  await expect(pause).toHaveText("Let the ring turn");
  await jump(page, "work"); // pressing Pause may have scrolled the ring away
  await ringRests(page);
}
/** Waits until the middle card faces the reader and stays put. */
const ringRests = (page) =>
  page.waitForFunction(() => {
    const now = [...document.querySelectorAll(".slot")].map((s) => s.style.transform).join();
    const same = now === window.__ring;
    window.__ringSame = same ? (window.__ringSame ?? 0) + 1 : 0;
    window.__ring = now;
    const middle = document.querySelector(".slot.is-center")?.style.transform.match(/rotateY\((-?[\d.e-]+)rad/);
    return window.__ringSame > 15 && Math.abs(Number(middle?.[1])) < 0.001;
  });

/** One finger, from one point to another, then lifted without a flick. Chromium only (tag the test @cdp). */
async function swipe(page, [x0, y0], [x1, y1]) {
  const cdp = await page.context().newCDPSession(page);
  const send = (type, touchPoints) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
  // A step every sixtieth of a second, whatever the screen's own rate.
  const frame = () => page.evaluate(() => new Promise((done) => setTimeout(done, 16)));
  await send("touchStart", [{ x: x0, y: y0 }]);
  for (let i = 1; i <= 15; i++) {
    await send("touchMove", [{ x: x0 + ((x1 - x0) * i) / 15, y: y0 + ((y1 - y0) * i) / 15 }]);
    await frame();
  }
  for (let i = 0; i < 8; i++) await frame(); // held still, so it is not a fling
  await send("touchEnd", []);
}

const caseIsOpen = async (page, title) => {
  await expect(page.locator("#project-modal")).toHaveJSProperty("open", true);
  if (title) await expect(page.locator("#modal-title")).toHaveText(title);
  await expect(page.locator(".cases__fly")).toHaveCount(0); // the picture has arrived
};
const caseIsClosed = async (page) => {
  await expect(page.locator("#project-modal")).toHaveJSProperty("open", false);
  await expect(page.locator(".cases__fly")).toHaveCount(0);
};

module.exports = { test, expect, SECTIONS, open, rest, press, topOf, jump, expectAt, ringTitle, stillRing, ringRests, swipe, caseIsOpen, caseIsClosed };
