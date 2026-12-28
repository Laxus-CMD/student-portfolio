const { test, expect, open, rest, press, jump, ringTitle, stillRing, swipe, caseIsOpen, caseIsClosed } = require("./helpers");

const projects = (page) => page.evaluate(() => PROJECTS.map((p) => ({ id: p.id, title: p.title })));

/* Every way in. Each opens by the keyboard, so the focus has a place to return to in every browser. */
const DOORS = {
  "the ring": async (page) => {
    await stillRing(page);
    return page.locator('[data-ring="open"]');
  },
  "the overview": async (page) => {
    await jump(page, "work");
    await press(page.locator('[data-view-btn="grid"]'));
    return page.locator(".project__open").nth(1);
  },
  "the experience timeline": async (page) => {
    await jump(page, "experience");
    return page.locator("#journey [data-open]").first();
  },
  capabilities: async (page) => {
    await jump(page, "capabilities");
    // On a phone every skill starts closed or open by itself, so make sure one is open.
    const name = page.locator(".skill__name").first();
    if ((await name.getAttribute("aria-expanded")) !== "true") await press(name);
    return page.locator(".skill.is-on .work.is-on .work__open[data-open]").first();
  },
};
for (const [name, find] of Object.entries(DOORS))
  test(`a case study opens from ${name}, and closing gives the focus back`, async ({ page }) => {
    await open(page);
    const door = await find(page);
    await expect(door).toBeVisible();
    await door.press("Enter");
    await caseIsOpen(page);
    const y = await page.evaluate(() => scrollY);
    await expect(page.locator("#modal-title")).toBeFocused();
    await expect(page.locator(".case:not([inert])")).toHaveCount(1);
    await expect(page.locator(".case.is-current h3").first()).toBeVisible();
    await page.keyboard.press("Escape");
    await caseIsClosed(page);
    await expect(door).toBeFocused();
    expect(Math.abs((await page.evaluate(() => scrollY)) - y)).toBeLessThanOrEqual(1);
    // Nothing on the page stays hidden behind it.
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => e.style.opacity === "0" && !e.matches(".nav__marker, .slot")).length)).toBe(0);
  });

test("next and previous move by button and arrow key, around both ends", async ({ page }) => {
  await open(page);
  const all = await projects(page);
  await page.evaluate((id) => openProject(id), all[0].id);
  await caseIsOpen(page, all[0].title);
  const next = page.locator('#project-modal [data-step="1"]'), prev = page.locator('#project-modal [data-step="-1"]');
  const inFront = async (i) => {
    await expect(page.locator("#modal-title")).toHaveText(all[i].title);
    await expect(page.locator("[data-case-status]")).toHaveText(`${all[i].title}, project ${i + 1} of ${all.length}`);
    await expect(page.locator(`.case[data-case="${all[i].id}"]`)).not.toHaveAttribute("inert");
    await expect(page.locator(".case:not([inert])")).toHaveCount(1);
    // It rests in the middle of the screen.
    await expect
      .poll(() => page.locator(".case.is-current").evaluate((e) => Math.abs(Math.round(e.getBoundingClientRect().left + e.offsetWidth / 2 - innerWidth / 2)) < 12))
      .toBe(true);
  };
  await next.click();
  await inFront(1);
  await page.keyboard.press("ArrowRight");
  await inFront(2);
  await prev.click();
  await inFront(1);
  await page.keyboard.press("ArrowLeft");
  await inFront(0);
  await prev.click();
  await inFront(all.length - 1);
  await expect(page.locator("[data-next-name]")).toHaveText(all[0].title);
  await next.click();
  await inFront(0);
});

test("quick presses are all counted", async ({ page }) => {
  await open(page);
  const all = await projects(page);
  await page.evaluate((id) => openProject(id), all[0].id);
  await page.keyboard.press("ArrowRight"); // while it is still opening
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await caseIsOpen(page, all[3].title);
  await expect(page.locator(`.case[data-case="${all[3].id}"]`)).not.toHaveAttribute("inert");
});

test("the close button closes it, and closing while it opens works too", async ({ page }) => {
  await open(page);
  const all = await projects(page);
  await page.evaluate((id) => openProject(id), all[0].id);
  await caseIsOpen(page);
  await press(page.locator("[data-case-close]"));
  await caseIsClosed(page);
  await page.evaluate((id) => openProject(id), all[1].id);
  await page.keyboard.press("Escape");
  await caseIsClosed(page);
  await page.evaluate((id) => openProject(id), all[2].id);
  await caseIsOpen(page, all[2].title);
});

test("a press beside the panel moves on or closes, as it shows @desktop", async ({ page }) => {
  await open(page);
  const all = await projects(page);
  await page.evaluate((id) => openProject(id), all[1].id);
  await caseIsOpen(page, all[1].title);
  await page.mouse.click(1425, 600); // the edge of the next project
  await expect(page.locator("#modal-title")).toHaveText(all[2].title);
  await expect(page.locator(".case:not([inert])")).toHaveCount(1);
  await page.mouse.click(700, 8); // above the panel
  await caseIsClosed(page);
});

test("after moving on, it closes to the card of the project last read", async ({ page }) => {
  await open(page);
  await jump(page, "work");
  await press(page.locator('[data-view-btn="grid"]'));
  await expect(page.locator(".project__open").first()).toBeVisible();
  await page.locator(".project__open").first().press("Enter");
  await caseIsOpen(page);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-case-status]")).toContainText("project 2 of");
  await expect(page.locator(".case").nth(1)).not.toHaveAttribute("inert");
  await expect(page.locator(".case").first()).toHaveAttribute("inert");
  await page.keyboard.press("Escape");
  await caseIsClosed(page);
  await expect(page.locator(".project__open").nth(1)).toBeFocused();
  await expect(page.locator(".project__open").nth(1)).toBeInViewport();
});

test("the page behind does not scroll while a case study is open @desktop", async ({ page }) => {
  await open(page);
  await stillRing(page);
  await page.locator('[data-ring="open"]').press("Enter");
  await caseIsOpen(page);
  const y = await page.evaluate(() => scrollY);
  await page.mouse.move(700, 600);
  await page.mouse.wheel(0, 400);
  await expect.poll(() => page.locator(".case.is-current").evaluate((e) => e.scrollTop)).toBeGreaterThan(50);
  await rest(page);
  expect(await page.evaluate(() => scrollY)).toBe(y);
});

test("a swipe moves between projects @phone @cdp", async ({ page }) => {
  await open(page);
  const all = await projects(page);
  await page.evaluate((id) => openProject(id), all[0].id);
  await caseIsOpen(page, all[0].title);
  await swipe(page, [350, 600], [60, 600]);
  await expect(page.locator("#modal-title")).toHaveText(all[1].title);
  await expect(page.locator(".case").nth(1)).not.toHaveAttribute("inert");
});

test("every case study has its text, a loaded picture and safe links", async ({ page }) => {
  await open(page);
  const all = await projects(page);
  await page.evaluate((id) => openProject(id), all[0].id);
  await caseIsOpen(page);
  for (const [i, p] of all.entries()) {
    const el = page.locator(`.case[data-case="${p.id}"]`);
    await expect(el).not.toHaveAttribute("inert");
    await expect(el.locator("section")).toHaveCount(3);
    await expect.poll(() => el.locator("img").evaluate((e) => e.complete && e.naturalWidth > 0)).toBe(true);
    for (const a of await el.locator("a").all()) {
      await expect(a).toHaveAttribute("href", /^https:\/\//);
      await expect(a).toHaveAttribute("rel", /noopener/);
    }
    if (i < all.length - 1) await page.keyboard.press("ArrowRight");
  }
});
