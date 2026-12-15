import { chromium } from "playwright";
import assert from "node:assert/strict";
import { start } from "./server.ts";
const server = await start();
try {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_BIN,
    args: [
      "--use-fake-device-for-media-stream",
      "--use-fake-ui-for-media-stream",
    ],
  });
  try {
    for (const width of [390, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.type());
      });
      await page.goto(server.origin);
      await page.getByText("Built with Fish Audio").waitFor();
      await page.getByRole("button").click();
      await page
        .getByText(/Tone played/)
        .waitFor({ timeout: 8000 })
        .catch(async (err) => {
          console.log(await page.locator("output").innerText(), errors);
          throw err;
        });
      assert.match(await page.locator("#calls").innerText(), /St. Petersburg/);
      assert.match(
        await page.locator("#talk").innerText(),
        /ninety-five dollars/,
      );
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.getByRole("button").click();
      assert.deepEqual(errors, []);
      await page.close();
      console.log(width, "PASS");
    }
  } finally {
    await browser.close();
  }
} finally {
  server.close();
}
