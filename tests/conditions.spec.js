/* The site under conditions the visitor chooses or cannot help. */
const { test, expect, SECTIONS, open, rest, press, jump, expectAt, caseIsOpen, caseIsClosed } = require("./helpers");

test.describe("reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("nothing is hidden, bent or tilted anywhere on the page", async ({ page }) => {
    await open(page);
    for (const id of [...SECTIONS, "contact"]) {
      await jump(page, id);
      const poor = await page.evaluate(
        (id) => [...document.getElementById(id).querySelectorAll("[data-reveal], :scope > *")].filter((e) => !e.matches("link, .sr-only, canvas") && e.checkVisibility() && (getComputedStyle(e).opacity !== "1" || getComputedStyle(e).transform !== "none")).map((e) => e.className),
        id,
      );
      expect(poor, id).toEqual([]);
    }
    await expect(page.locator(".is-waiting, .is-running")).toHaveCount(0);
  });

  test("the page is never carried or bent @desktop", async ({ page }) => {
    await open(page);
    await page.mouse.move(8, 500);
    await page.mouse.wheel(0, 450);
    await page.waitForFunction(() => scrollY > 300);
    expect(await rest(page, 900)).toBe(450);
    expect(await page.evaluate(() => [...document.querySelectorAll("main *")].filter((e) => /rotate\(/.test(e.style.transform)).length)).toBe(0);
  });

  test("the ring waits, and still turns when asked", async ({ page }) => {
    await open(page);
    await jump(page, "work");
    await expect(page.locator('[data-ring="pause"]')).toBeHidden(); // nothing to pause
    const title = page.locator("[data-ring-title]");
    const first = await title.innerText();
    const at = await page.evaluate(() => performance.now());
    await page.waitForFunction((t) => performance.now() - t > 3000, at);
    expect(await page.evaluate(() => document.querySelector(".slot.is-center").style.transform)).toMatch(/rotateY\(-?0rad/);
    await press(page.locator('[data-ring="next"]'));
    await expect(title).not.toHaveText(first);
  });

  test("case studies, photos and the parade change at once", async ({ page }) => {
    await open(page);
    await jump(page, "work");
    await page.locator('[data-ring="open"]').press("Enter");
    await caseIsOpen(page);
    await page.keyboard.press("Escape");
    await caseIsClosed(page);
    await jump(page, "education");
    await press(page.locator(".edu-picks button", { hasText: "Night" }));
    await expect(page.locator(".edu-frame--night")).toHaveClass(/is-on/);
    await expect(page.locator(".edu-frame.is-arriving")).toHaveCount(0);
    await jump(page, "contact");
    await press(page.locator("[data-parade]"));
    await expect(page.locator(".parade__pip").filter({ visible: true }).last()).toBeInViewport();
    await expect(page.locator(".parade")).toHaveCount(0);
  });

  test("the penguin with the flag stands on the screen", async ({ page, viewport }) => {
    test.fixme(viewport.width < 700, "The line is 90px a penguin, so its leader stands past a phone's right edge (work.css). See docs/e2e.md, open bug 5.");
    await open(page);
    await jump(page, "contact");
    await press(page.locator("[data-parade]"));
    await expect(page.locator(".parade__pip").first()).toBeInViewport({ ratio: 0.9 });
  });
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("the text, pictures and links work", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".launch-logo")).toBeVisible();
    for (const id of SECTIONS) await expect(page.locator(`#${id}-title`)).toHaveCSS("opacity", "1");
    await expect(page.locator(".pf-lead").first()).toHaveCSS("opacity", "1");
    await expect(page.locator(".edu-grad__portrait")).toHaveCSS("opacity", "1");
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
    await page.locator(".launch-scroll").click(); // the page's own script cannot say when it rests
    await expect(page.locator("#about-title")).toBeInViewport();
  });

  test("the work section says something", async ({ page }) => {
    test.fixme(true, "The projects are drawn by script, so the section holds only dead controls (index.html). See docs/e2e.md, open bug 8.");
    await page.goto("/");
    await expect(page.locator("#work noscript, #work [data-no-script]").first()).toBeVisible();
  });
});

test("works when storage is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    for (const name of ["localStorage", "sessionStorage"])
      Object.defineProperty(window, name, { get() { throw new DOMException("denied", "SecurityError"); } });
  });
  await open(page);
  await jump(page, "work");
  await press(page.locator('[data-view-btn="grid"]'));
  await expect(page.locator(".project").first()).toBeVisible();
  await press(page.locator('[data-view-btn="ring"]'));
  await expect(page.locator(".slot.is-center .slot__color")).toBeVisible();
  await press(page.locator(".mast [data-open-drawer]"));
  await page.locator("#f-name").fill("Ana");
  await press(page.locator("[data-clear-draft]"));
  await expect(page.locator("#f-name")).toHaveValue("");
});

test("works without WebGL2", async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...rest) {
      return kind === "webgl2" ? null : get.call(this, kind, ...rest);
    };
  });
  await open(page);
  await expect(page.locator("#overview")).toHaveAttribute("data-rendering", "fallback");
  await expect(page.locator(".launch-fallback")).toBeVisible();
  await expect(page.locator(".launch-logo")).toBeVisible();
  await jump(page, "laxus");
  await expect(page.locator("#laxus-title")).toBeVisible();
});

test("the launch screen settles on the field or its fallback", async ({ page }) => {
  await open(page);
  await expect(page.locator("#overview")).toHaveAttribute("data-rendering", /^(running|still|fallback)$/);
});

/* Browser zoom shrinks the page's own size: 1440 x 900 at 200% is 720 x 450, at 400% 360 x 225. */
for (const [name, width, height] of [["200% zoom", 720, 450], ["400% zoom", 360, 225], ["a short window", 1280, 500]])
  test(`everything can be reached at ${name} @desktop`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await open(page);
    if (width <= 960) {
      await press(page.locator("[data-open-menu]"));
      await press(page.locator('.menu__links a[href="#contact"]')); // scrolls the menu when it has to
      await expectAt(page, "contact");
    }
    await press(page.locator(".mast [data-open-drawer]"));
    const send = page.locator("#pane-message [type=submit]");
    await send.scrollIntoViewIfNeeded();
    await expect(send).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Escape");
    await expect(page.locator("#drawer")).toBeHidden();
    await page.evaluate(() => openProject(PROJECTS[0].id));
    await caseIsOpen(page);
    await expect(page.locator("[data-case-close]")).toBeInViewport({ ratio: 1 });
    await expect(page.locator('#project-modal [data-step="1"]')).toBeInViewport({ ratio: 1 });
    const last = page.locator(".case.is-current .case__outcome");
    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeInViewport();
  });
