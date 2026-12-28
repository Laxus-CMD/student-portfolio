const { test, expect, open, rest, press, jump, caseIsOpen, caseIsClosed } = require("./helpers");

test("the campus switch wipes to each photo", async ({ page }) => {
  await open(page);
  await jump(page, "education");
  for (const name of ["Dusk", "Night", "Courtyard"]) {
    const pick = page.locator(".edu-picks button", { hasText: name });
    await press(pick);
    await expect(pick).toHaveAttribute("aria-pressed", "true");
    await expect(page.locator('.edu-picks [aria-pressed="true"]')).toHaveCount(1);
    await expect(page.locator(`.edu-frame--${name.toLowerCase()}`)).toHaveClass(/is-on/);
    await expect(page.locator(".edu-frame.is-on")).toHaveCount(1);
    await expect(page.locator(".edu-frame.is-arriving")).toHaveCount(0);
    expect(await page.locator(`.edu-frame--${name.toLowerCase()} .edu-frame__photo`).evaluate((e) => e.complete && e.naturalWidth > 0)).toBe(true);
  }
});

test("the campus switch ends on the last photo picked in a hurry", async ({ page }) => {
  await open(page);
  await jump(page, "education");
  await page.evaluate(() => {
    const [courtyard, dusk, night] = document.querySelectorAll(".edu-picks button");
    for (const b of [dusk, night, courtyard, dusk, courtyard, night]) b.click();
  });
  await expect(page.locator(".edu-frame--night")).toHaveClass(/is-on/);
  await expect(page.locator(".edu-frame.is-arriving")).toHaveCount(0);
  await expect(page.locator('.edu-picks [aria-pressed="true"]')).toHaveText("Night");
});

const PANELS = ["products", "council", "ecosystem", "method"];
const showing = async (page, name) => {
  await expect(page.locator(`#lx-show-${name}`)).toHaveAttribute("aria-selected", "true");
  await expect(page.locator('.lx-tabs [aria-selected="true"]')).toHaveCount(1);
  for (const p of PANELS) await expect(page.locator(`#lx-panel-${p}`)).toBeVisible({ visible: p === name });
};

test("the LAXUS tabs change by click", async ({ page }) => {
  await open(page);
  await jump(page, "laxus");
  for (const name of [...PANELS.slice(1), "products"]) {
    await press(page.locator(`#lx-show-${name}`));
    await showing(page, name);
  }
});

test("the LAXUS tabs change by arrow keys, Home and End, and wrap", async ({ page }) => {
  await open(page);
  await jump(page, "laxus");
  await page.locator("#lx-show-products").focus();
  for (const [key, name] of [["ArrowRight", "council"], ["ArrowRight", "ecosystem"], ["End", "method"], ["ArrowRight", "products"], ["ArrowLeft", "method"], ["Home", "products"]]) {
    await page.keyboard.press(key);
    await showing(page, name);
    await expect(page.locator(`#lx-show-${name}`)).toBeFocused();
    await expect(page.locator('.lx-tabs [tabindex="0"], .lx-tabs [role=tab]:not([tabindex])')).toHaveCount(1);
  }
});

test("each LAXUS product and council agent shows its own panel", async ({ page }) => {
  await open(page);
  await jump(page, "laxus");
  const products = page.locator("[data-lx-products] [role=tab]");
  for (let i = 0; i < (await products.count()); i++) {
    await press(products.nth(i));
    await expect(page.locator(".lx-product:visible")).toHaveCount(1);
    await expect(page.locator(".lx-product:visible")).toHaveAttribute("id", await products.nth(i).getAttribute("aria-controls"));
  }
  await press(page.locator("#lx-show-council"));
  const agents = page.locator("[data-lx-council] [role=tab]");
  for (let i = 0; i < (await agents.count()); i++) {
    await press(agents.nth(i));
    await expect(page.locator("#lx-agent")).toHaveAttribute("aria-labelledby", await agents.nth(i).getAttribute("id"));
    await expect(page.locator("#lx-agent .lx-agent__duties li").first()).toBeVisible();
  }
});

test("council agents picked in a hurry end on the last one without an error", async ({ page }) => {
  test.fixme(true, "laxus.js leaves the promise of a cut-short view transition unhandled. See docs/e2e.md, open bug 4.");
  await open(page);
  await jump(page, "laxus");
  await press(page.locator("#lx-show-council"));
  await page.evaluate(() => document.querySelectorAll("[data-lx-council] [role=tab]").forEach((b) => b.click()));
  await rest(page);
  await expect(page.locator("#lx-agent")).toHaveAttribute("aria-labelledby", await page.locator("[data-lx-council] [role=tab]").last().getAttribute("id"));
});

test("a LAXUS product opens its case study and gets the focus back", async ({ page }) => {
  await open(page);
  await jump(page, "laxus");
  const tab = await page.evaluate(() => document.querySelector("[data-lx-case]").closest("[role=tabpanel]").getAttribute("aria-labelledby"));
  await press(page.locator(`#${tab}`));
  const door = page.locator("[data-lx-case]:visible");
  await door.press("Enter");
  await caseIsOpen(page);
  await page.keyboard.press("Escape");
  await caseIsClosed(page);
  await expect(door).toBeFocused();
});

test("capabilities show the work behind each skill", async ({ page, viewport }) => {
  await open(page);
  await jump(page, "capabilities");
  const names = page.locator(".skill__name");
  const wide = viewport.width > 860;
  for (let i = 0; i < (await names.count()); i++) {
    if ((await names.nth(i).getAttribute("aria-expanded")) !== "true") await press(names.nth(i));
    await expect(names.nth(i)).toHaveAttribute("aria-expanded", "true");
    await expect(page.locator(`#skill-${i} .stage__desc`)).toBeVisible();
    if (wide) await expect(page.locator('.skill__name[aria-expanded="true"]')).toHaveCount(1);
  }
  const reel = page.locator(".skill.is-on .reel").first();
  await press(reel.locator(".reel__pick").nth(1));
  await expect(reel.locator(".reel__pick").nth(1)).toHaveAttribute("aria-pressed", "true");
  await expect(reel.locator("xpath=..").locator(".work.is-on")).toHaveAttribute("data-work", "1");
});

test("headings settle to their real text and are drawn once in place", async ({ page }) => {
  await open(page);
  for (const id of ["about", "work", "experience", "capabilities", "laxus"]) {
    await jump(page, id);
    const heads = page.locator(`#${id} h2.scramble, #${id} h2 .scramble`);
    expect(await heads.count()).toBeGreaterThan(0);
    for (const h of await heads.all()) {
      await expect(h).not.toHaveClass(/is-waiting|is-running/);
      await expect(h.locator(".scramble__hold")).toBeVisible();
      await expect(h.locator(".scramble__live")).toBeEmpty();
    }
  }
});

test("the clocks show the time in Manila", async ({ page }) => {
  await open(page);
  const [shown, now] = await page.evaluate(() => {
    const now = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false });
    const [h, m] = document.querySelector(".pf-clock time").dateTime.split(":").map(Number);
    const [nh, nm] = now.format(new Date()).split(":").map(Number);
    return [h * 60 + m, nh * 60 + nm];
  });
  expect(Math.min((now - shown + 1440) % 1440, (shown - now + 1440) % 1440)).toBeLessThanOrEqual(1);
});
