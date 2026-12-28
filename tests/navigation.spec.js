const { test, expect, SECTIONS, open, rest, jump, expectAt } = require("./helpers");

test("the page loads clean, with every picture and font", async ({ page, problems }) => {
  await open(page);
  // Pass every section, so everything that loads late is asked for.
  for (const id of [...SECTIONS, "contact"]) await jump(page, id);
  await page.waitForLoadState("networkidle");
  const broken = await page.evaluate(() => [...document.images].filter((i) => i.complete && i.currentSrc && !i.naturalWidth).map((i) => i.currentSrc));
  expect(broken).toEqual([]);
  expect(await page.evaluate(() => [...document.fonts].filter((f) => f.status === "error").length)).toBe(0);
  expect(problems).toEqual([]);
});

test("every id is used once and every link inside the page has a target", async ({ page }) => {
  await open(page);
  const wrong = await page.evaluate(() => {
    const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
    return {
      twice: ids.filter((id, i) => ids.indexOf(id) !== i),
      nowhere: [...document.querySelectorAll('a[href^="#"]')].filter((a) => !document.getElementById(a.hash.slice(1))).map((a) => a.hash),
    };
  });
  expect(wrong).toEqual({ twice: [], nowhere: [] });
});

for (const id of SECTIONS)
  test(`the menu bar goes to ${id} and marks it @desktop`, async ({ page }) => {
    await open(page);
    await page.locator(`.nav a[href="#${id}"]`).click();
    await expectAt(page, id);
    await expect(page.locator(".nav a[aria-current]")).toHaveCount(1);
    await expect(page.locator(".nav a[aria-current]")).toHaveAttribute("href", `#${id}`);
    await expect(page.locator(".mast")).toHaveAttribute("data-over", "page");
  });

for (const id of [...SECTIONS, "contact"])
  test(`the phone menu goes to ${id} and marks it @phone`, async ({ page }) => {
    await open(page);
    await page.locator("[data-open-menu]").click();
    await page.locator(`.menu__links a[href="#${id}"]`).click();
    await expect(page.locator("#menu")).toBeHidden();
    await expectAt(page, id);
    await page.locator("[data-open-menu]").click();
    await expect(page.locator(".menu__links a[aria-current]")).toHaveCount(1);
    await expect(page.locator(".menu__links a[aria-current]")).toHaveAttribute("href", `#${id}`);
  });

test("the phone menu closes by its button and by Escape @phone", async ({ page }) => {
  await open(page);
  const button = page.locator("[data-open-menu]");
  await button.press("Enter");
  await expect(page.locator("#menu")).toBeVisible();
  await page.locator("#menu [data-close]").click();
  await expect(page.locator("#menu")).toBeHidden();
  await button.press("Enter");
  await expect(page.locator("#menu")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#menu")).toBeHidden();
  await expect(button).toBeFocused();
});

test("the phone menu closes when the window grows @phone", async ({ page }) => {
  await open(page);
  await page.locator("[data-open-menu]").click();
  await expect(page.locator("#menu")).toBeVisible();
  await page.setViewportSize({ width: 1200, height: 800 });
  await expect(page.locator("#menu")).toBeHidden();
  await expect(page.locator(".nav")).toBeVisible();
});

test("Enter on the launch screen goes to the work @desktop", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Enter");
  await expectAt(page, "work");
});

test("Enter further down the page does nothing @desktop", async ({ page }) => {
  await open(page);
  await jump(page, "about");
  await page.keyboard.press("Enter");
  await rest(page);
  await expectAt(page, "about");
});

test("Enter on a focused control acts on that control only @desktop", async ({ page }) => {
  await open(page);
  await page.locator(".mast [data-open-drawer]").press("Enter");
  await expect(page.locator("#drawer")).toBeVisible();
  expect(await rest(page)).toBe(0);
});

test("the launch links, the brand and Back to top land where they say", async ({ page }) => {
  await open(page);
  await page.locator(".launch-scroll").click();
  await expectAt(page, "about");
  await page.locator(".brand").click();
  await expectAt(page, "overview");
  await page.locator("[data-launch-action]").click();
  await expectAt(page, "work");
  await jump(page, "contact");
  await page.locator(".footer__top").click();
  await expectAt(page, "overview");
});

test("the skip link is first in the tab order and moves the focus to the content @desktop", async ({ page, browserName }) => {
  await open(page);
  // Safari leaves links out of the tab order unless the visitor changes a setting.
  if (browserName === "webkit") await page.locator(".skip-link").focus();
  else await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

for (const id of ["about", "work", "experience", "education", "laxus", "contact"])
  test(`a link from elsewhere straight to ${id} lands there`, async ({ page }) => {
    await open(page, `/#${id}`);
    await rest(page);
    await expectAt(page, id);
  });

test.describe("when the fonts are slow", () => {
  /** Holds the fonts back until the test lets them go. */
  async function holdFonts(page) {
    let go;
    const gone = new Promise((done) => (go = done));
    await page.route("**/*.woff2", async (route) => {
      await gone;
      await route.continue();
    });
    return go;
  }
  // The page's own load event waits for the fonts, so the tests go by what is on the screen.
  const arrive = (page, id) => page.waitForFunction((id) => document.getElementById(id)?.getBoundingClientRect().top < innerHeight && window.LxsCase, id);

  for (const id of ["experience", "laxus", "contact"])
    test(`a link straight to ${id} still lands there`, async ({ page }) => {
      const go = await holdFonts(page);
      await page.goto(`/#${id}`, { waitUntil: "commit" });
      await arrive(page, id);
      go();
      await page.evaluate(() => document.fonts.ready.then(() => true));
      await rest(page);
      await expectAt(page, id);
    });

  test("a visitor who has moved on is not pulled back @desktop", async ({ page }) => {
    const go = await holdFonts(page);
    await page.goto("/#experience", { waitUntil: "commit" });
    await arrive(page, "experience");
    await rest(page);
    await page.mouse.move(8, 500);
    await page.mouse.wheel(0, 200);
    await page.waitForFunction(() => document.getElementById("experience").getBoundingClientRect().top < -100);
    go();
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await rest(page);
    expect(await page.evaluate(() => document.getElementById("experience").getBoundingClientRect().top)).toBeLessThan(-100);
  });
});

test("back and forward return to each section @desktop", async ({ page }) => {
  await open(page);
  for (const id of ["about", "experience", "laxus"]) {
    await page.locator(`.nav a[href="#${id}"]`).click();
    await expectAt(page, id);
  }
  await page.goBack();
  await expectAt(page, "experience");
  await page.goBack();
  await expectAt(page, "about");
  await expect(page.locator(".nav a[aria-current]")).toHaveAttribute("href", "#about");
  await page.goForward();
  await expectAt(page, "experience");
  await expect(page.locator(".nav a[aria-current]")).toHaveAttribute("href", "#experience");
});
