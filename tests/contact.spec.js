const { test, expect, open, rest, jump } = require("./helpers");

const GOOD = { name: "Ana Cruz", email: "ana@example.com", message: "Hi & hello?\n50% of #1 = é" };
const fill = async (page, values = GOOD) => {
  for (const [k, v] of Object.entries(values)) await page.locator(`#f-${k}`).fill(v);
};
const openDrawer = async (page) => {
  await page.locator(".mast [data-open-drawer]").click();
  await expect(page.locator("#drawer")).toBeVisible();
};

/* No test may start an email app. The one line that would is swapped for one that writes the link down. */
async function catchMail(page) {
  await page.route("**/contact.js", async (route) => {
    const text = await (await route.fetch()).text();
    const line = "location.href = link;";
    expect(text.split(line), "the line that opens the email app").toHaveLength(2);
    await route.fulfill({ body: text.replace(line, "window.__mail = link;"), contentType: "text/javascript" });
  });
}
/* The real clipboard is never touched: it belongs to whoever runs the tests. */
const clipboard = (page, how) =>
  page.addInitScript((how) => {
    const writeText = async (t) => {
      if (how !== "works") throw new DOMException("no", "NotAllowedError");
      window.__copied = t;
    };
    Object.defineProperty(Navigator.prototype, "clipboard", { get: () => ({ writeText }), configurable: true });
    document.execCommand = () => {
      if (how === "blocked") return false;
      window.__copied = document.activeElement.value;
      return true;
    };
  }, how);

test("opens from the masthead and the contact section, and closes three ways", async ({ page, viewport }) => {
  await open(page);
  const drawer = page.locator("#drawer");
  await openDrawer(page);
  if (viewport.width > 500) await expect(page.locator("#f-name")).toBeFocused();
  else await expect(page.locator("#drawer-title")).toBeFocused(); // no keyboard thrown over the drawer
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();

  await jump(page, "contact");
  const door = page.locator("#contact [data-open-drawer]");
  await door.press("Enter");
  await expect(drawer).toBeVisible();
  await drawer.locator("[data-close]").click();
  await expect(drawer).toBeHidden();
  await expect(door).toBeFocused();

  await door.press("Enter");
  await expect(drawer).toHaveCSS("opacity", "1");
  await page.mouse.click(4, 4); // the backdrop
  await expect(drawer).toBeHidden();
});

test("a press that starts inside and ends on the backdrop keeps it open @desktop", async ({ page }) => {
  await open(page);
  await openDrawer(page);
  await expect(page.locator("#drawer")).toHaveCSS("translate", /^0px/);
  const box = await page.locator("#f-message").boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20);
  await page.mouse.down();
  await page.mouse.move(100, 400, { steps: 4 });
  await page.mouse.up();
  await rest(page);
  await expect(page.locator("#drawer")).toBeVisible();
});

test("an empty form names every problem and goes to the first", async ({ page }) => {
  await catchMail(page);
  await open(page);
  await openDrawer(page);
  await page.locator("#pane-message [type=submit]").click();
  await expect(page.locator("#e-name")).toHaveText("Enter your name.");
  await expect(page.locator("#e-email")).toHaveText("Enter your email address, so I can reply.");
  await expect(page.locator("#e-message")).toHaveText("Write a message.");
  await expect(page.locator("#f-name")).toBeFocused();
  await expect(page.locator("#f-name")).toHaveAttribute("aria-invalid", "true");
  await page.locator("#f-name").fill("Ana");
  await expect(page.locator("#e-name")).toBeHidden();
  await expect(page.locator("#f-name")).not.toHaveAttribute("aria-invalid");
  expect(await page.evaluate(() => window.__mail)).toBeUndefined();
});

for (const email of ["ana", "ana@", "ana@example", "ana cruz@example.com"])
  test(`"${email}" is not a full email address`, async ({ page }) => {
    await catchMail(page);
    await open(page);
    await openDrawer(page);
    await fill(page, { ...GOOD, email });
    await page.locator("#pane-message [type=submit]").click();
    await expect(page.locator("#e-email")).toHaveText("Enter a full email address, like name@example.com.");
    await expect(page.locator("#f-email")).toBeFocused();
    expect(await page.evaluate(() => window.__mail)).toBeUndefined();
  });

test("a full form builds the right email and does not claim it was sent", async ({ page }) => {
  await catchMail(page);
  await open(page);
  await openDrawer(page);
  await fill(page);
  await page.locator("#pane-message [type=submit]").click();
  const link = await page.evaluate(() => window.__mail);
  const to = await page.evaluate(() => CONTACT_EMAIL);
  const [head, query] = link.split("?");
  expect(head).toBe(`mailto:${to}`);
  expect(link).not.toMatch(/[\s+]/); // some apps show a plus sign as a plus sign
  const parts = Object.fromEntries(query.split("&").map((p) => p.split("=").map(decodeURIComponent)));
  expect(parts).toEqual({ subject: "Portfolio message from Ana Cruz", body: "Hi & hello?\n50% of #1 = é\n\nAna Cruz (ana@example.com)" });
  await expect(page.locator("#form-status")).toContainText("It is not sent until you send it there");
});

test("a message too long for a link is not handed over", async ({ page }) => {
  await catchMail(page);
  await open(page);
  await openDrawer(page);
  await fill(page, { ...GOOD, message: "long ".repeat(500) });
  await page.locator("#pane-message [type=submit]").click();
  await expect(page.locator("#form-status")).toContainText("too long");
  expect(await page.evaluate(() => window.__mail)).toBeUndefined();
});

test("the draft survives closing and a reload, and Clear draft removes it", async ({ page }) => {
  await open(page);
  await openDrawer(page);
  await expect(page.locator("[data-clear-draft]")).toBeHidden();
  await fill(page);
  await page.keyboard.press("Escape");
  await page.reload();
  await openDrawer(page);
  for (const [k, v] of Object.entries(GOOD)) await expect(page.locator(`#f-${k}`)).toHaveValue(v);
  await page.locator("[data-clear-draft]").click();
  await expect(page.locator("#f-name")).toBeFocused();
  await expect(page.locator("#form-status")).toHaveText("Draft cleared.");
  await page.reload();
  await openDrawer(page);
  for (const k of Object.keys(GOOD)) await expect(page.locator(`#f-${k}`)).toHaveValue("");
});

for (const [how, says] of [["works", "Copied."], ["old", "Copied."], ["blocked", "This browser blocked copying."]])
  test(`Copy message, when the clipboard ${how === "works" ? "works" : how === "old" ? "needs the older way" : "is blocked"}`, async ({ page }) => {
    await clipboard(page, how);
    await open(page);
    await openDrawer(page);
    await fill(page);
    await page.locator("[data-copy-message]").click();
    await expect(page.locator("#form-status")).toContainText(says);
    const to = await page.evaluate(() => CONTACT_EMAIL);
    if (how !== "blocked")
      expect(await page.evaluate(() => window.__copied)).toBe(`To: ${to}\nSubject: Portfolio message from Ana Cruz\n\n${GOOD.message}\n\nAna Cruz (ana@example.com)`);
    await expect(page.locator("#drawer textarea")).toHaveCount(1);
  });

test("Copy email address copies it and says so", async ({ page }) => {
  await clipboard(page, "works");
  await open(page);
  await jump(page, "contact");
  await page.locator("[data-copy-email]").click();
  await expect(page.locator("#toast")).toHaveText("Email address copied");
  await expect(page.locator("#toast")).toHaveClass(/is-visible/);
  const to = await page.evaluate(() => CONTACT_EMAIL);
  expect(await page.evaluate(() => window.__copied)).toBe(to);
  await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute("href", `mailto:${to}`);
});

test("the FAQ tab opens by click and arrow key, and its answers open", async ({ page }) => {
  await open(page);
  await openDrawer(page);
  const message = page.locator("#tab-message"), faq = page.locator("#tab-faq");
  await faq.click();
  await expect(page.locator("#pane-faq")).toBeVisible();
  await expect(page.locator("#pane-message")).toBeHidden();
  await expect(faq).toHaveAttribute("aria-selected", "true");
  const items = page.locator("#pane-faq details");
  await expect(items).toHaveCount(await page.evaluate(() => FAQ.length));
  await items.nth(1).locator("summary").click();
  await expect(items.nth(1).locator("p")).toBeVisible();
  await faq.press("ArrowRight");
  await expect(message).toBeFocused();
  await expect(page.locator("#pane-message")).toBeVisible();
  await message.press("End");
  await expect(page.locator("#pane-faq")).toBeVisible();
});
