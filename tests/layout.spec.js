/* Nothing may stick out sideways, at any width. The page clips its overflow, so scrollWidth alone
   would miss a cut-off button: every piece of text and every control is measured, with reduced motion,
   which keeps the scene animations out of the measurements. */
const { test, expect, SECTIONS, open, jump, caseIsOpen } = require("./helpers");

/* With motion on, the scenes below are tilted and pushed back, and must not widen the page. */
test("the page is no wider than the window while scenes are tilted @layout", async ({ page, browserName }) => {
  test.fixme(browserName === "webkit", "WebKit counts the tilted scenes, so the page can be moved sideways (styles.css). See docs/e2e.md, open bug 1.");
  await open(page);
  for (const id of ["overview", "work", "laxus"]) {
    await jump(page, id);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), id).toBeLessThanOrEqual(0);
  }
});

const cutOff = (page, root) =>
  page.evaluate((root) => {
    const wide = document.documentElement.clientWidth;
    const out = [];
    if (document.documentElement.scrollWidth > wide) out.push(`the page is ${document.documentElement.scrollWidth}px wide`);
    for (const el of document.querySelectorAll(`${root} :is(h1, h2, h3, h4, p, a, button, img, input, textarea, li, dt, dd, summary, .btn, .segmented, pre)`)) {
      // These run past the edge on purpose, or scroll inside their own box.
      if (el.closest(".ring__stage, .ring__floor, .edu-frame, .sr-only, .skip-link, .parade, [inert], [aria-hidden=true]") || !el.checkVisibility({ visibilityProperty: true })) continue;
      const r = el.getBoundingClientRect();
      if (!r.width || !r.height) continue;
      if (r.left < -1 || r.right > wide + 1) out.push(`${el.tagName.toLowerCase()}.${el.className || el.textContent.trim().slice(0, 20)}: ${Math.round(r.left)} to ${Math.round(r.right)} of ${wide}`);
    }
    return out;
  }, root);

test.describe("measured without motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("no section sticks out @layout", async ({ page }) => {
    await open(page);
    for (const id of ["overview", ...SECTIONS, "contact"]) {
      await jump(page, id);
      expect(await cutOff(page, `#${id}`), id).toEqual([]);
    }
    expect(await cutOff(page, ".mast")).toEqual([]);
    expect(await cutOff(page, ".footer")).toEqual([]);
  });

  test("the overview and every LAXUS panel fit @layout", async ({ page }) => {
    await open(page);
    await page.evaluate(() => document.querySelector('[data-view-btn="grid"]').click());
    await jump(page, "work");
    expect(await cutOff(page, "#work"), "overview").toEqual([]);
    await jump(page, "laxus");
    for (const name of ["council", "ecosystem", "method"]) {
      await page.locator(`#lx-show-${name}`).click();
      expect(await cutOff(page, "#laxus"), name).toEqual([]);
    }
  });

  test("the masthead shows its controls without overlap @layout", async ({ page, viewport }) => {
    await open(page);
    await jump(page, "about");
    const boxes = [];
    for (const sel of [".brand", ".nav", ".mast [data-open-drawer]", "[data-open-menu]"]) {
      const el = page.locator(sel);
      if (await el.isVisible()) boxes.push([sel, await el.boundingBox()]);
    }
    expect(boxes.map(([s]) => s)).toEqual(viewport.width > 960 ? [".brand", ".nav", ".mast [data-open-drawer]"] : [".brand", ".mast [data-open-drawer]", "[data-open-menu]"]);
    for (let i = 1; i < boxes.length; i++) expect(boxes[i][1].x, `${boxes[i][0]} after ${boxes[i - 1][0]}`).toBeGreaterThanOrEqual(boxes[i - 1][1].x + boxes[i - 1][1].width);
  });

  test("the drawer, the FAQ and every case study fit @layout", async ({ page }) => {
    await open(page);
    await page.locator(".mast [data-open-drawer]").click();
    await page.locator("#pane-message [type=submit]").click(); // with its error lines showing
    expect(await cutOff(page, "#drawer"), "message").toEqual([]);
    await page.locator("#tab-faq").click();
    expect(await cutOff(page, "#drawer"), "faq").toEqual([]);
    await page.keyboard.press("Escape");
    await expect(page.locator("#drawer")).toBeHidden();
    const n = await page.evaluate(() => (openProject(PROJECTS[0].id), PROJECTS.length));
    await caseIsOpen(page);
    for (let i = 1; i <= n; i++) {
      await expect(page.locator("[data-case-status]")).toContainText(`project ${i} of`);
      await expect.poll(() => cutOff(page, "#project-modal .is-current")).toEqual([]);
      await page.keyboard.press("ArrowRight");
    }
  });

  test("the project name and its button are on the first screen of the work @layout", async ({ page, viewport }) => {
    test.fixme(viewport.width <= 390 || viewport.width === 980, "The ring and what is above it push them below the fold (work.css). See docs/e2e.md, open bug 6.");
    await open(page);
    await jump(page, "work");
    await expect(page.locator("[data-ring-title]")).toBeInViewport({ ratio: 1 });
    await expect(page.locator('[data-ring="open"]')).toBeInViewport({ ratio: 1 });
  });
});
