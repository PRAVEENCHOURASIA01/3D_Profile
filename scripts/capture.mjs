import { chromium } from "playwright";
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-gpu", "--use-angle=metal"],
});
const size = { width: 1280, height: 720 };
const page = await browser.newPage({
  viewport: size,
  recordVideo: { dir: ".captures", size },
});
try {
  await page.goto("http://127.0.0.1:4173/");
  await page.waitForSelector(".plaque a");
  await page.waitForTimeout(640);
  for (const [key, ms] of [
    ["w", 3330],
    ["s", 1950],
    ["w", 1170],
  ]) {
    await page.keyboard.down(key);
    await page.waitForTimeout(ms);
    await page.keyboard.up(key);
    await page.waitForTimeout(380);
  }
  await page.close();
  await page.video().saveAs(".captures/motion.webm");
} finally {
  await browser.close();
}
