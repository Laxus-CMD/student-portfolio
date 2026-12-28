const { defineConfig } = require("@playwright/test");

const PORT = Number(process.env.PORT || 8212);
const BROWSERS = {
  edge: { browserName: "chromium", channel: "msedge" },
  firefox: { browserName: "firefox" },
  webkit: { browserName: "webkit" },
};
// Every size runs the layout tests. The two extremes that matter most also run the behaviour tests.
const SIZES = [
  { width: 320, height: 640, touch: true, grep: /@layout/ },
  { width: 390, height: 844, touch: true, grepInvert: /@desktop/ },
  { width: 768, height: 1024, grep: /@layout/ },
  { width: 980, height: 800, grep: /@layout/ },
  { width: 1440, height: 900, grepInvert: /@phone/ },
];

module.exports = defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: true,
  workers: 3,
  retries: 0, // a flaky test is a failing test
  expect: { timeout: 8_000 },
  reporter: process.env.JSON_OUT ? [["dot"], ["json", { outputFile: process.env.JSON_OUT }]] : [["list"]],
  use: { baseURL: `http://127.0.0.1:${PORT}`, screenshot: "only-on-failure", trace: "retain-on-failure" },
  webServer: { command: "node tests/server.js", port: PORT, env: { PORT: String(PORT) }, reuseExistingServer: false },
  projects: Object.entries(BROWSERS).flatMap(([name, browser]) =>
    SIZES.map(({ width, height, touch, grep, grepInvert }) => ({
      name: `${name}-${width}`,
      // WebKit draws without the graphics card here, at a few frames a second.
      timeout: name === "webkit" ? 90_000 : 45_000,
      grep,
      // Finger gestures are driven through a Chromium-only interface.
      grepInvert: name === "edge" ? grepInvert : [grepInvert, /@cdp/].filter(Boolean),
      use: {
        ...browser,
        viewport: { width, height },
        hasTouch: Boolean(touch),
        // Firefox has no mobile emulation; there a phone is a narrow touch window.
        ...(touch && name !== "firefox" ? { isMobile: true } : {}),
      },
    })),
  ),
});
