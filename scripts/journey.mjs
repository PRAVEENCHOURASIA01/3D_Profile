import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const dir = ".captures/journey";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chromium",
  args:
    process.platform === "darwin" ? ["--enable-gpu", "--use-angle=metal"] : [],
});
const size = { width: 1440, height: 900 };
const p = await browser.newPage({ viewport: size, recordVideo: { dir, size } });
try {
  const wait = (t) => p.waitForTimeout(t);
  await p.goto("http://127.0.0.1:4173/");
  await p.waitForSelector("canvas.live");
  await wait(3300);
  await p.mouse.move(997, 422, { steps: 18 });
  await wait(450);
  await p.mouse.click(997, 422);
  await p.waitForSelector("dialog[open]");
  await wait(1900);
  await p.keyboard.press("Escape");
  await wait(720);
  await p.mouse.move(720, 450, { steps: 16 });
  for (let i = 1; i <= 5; i++) {
    await p.keyboard.press("ArrowRight");
    await p.waitForSelector(".scene" + i, { timeout: 6500 });
    await wait(2550);
    if (i === 2) {
      await p.mouse.click(1010, 388);
      await p.waitForSelector("dialog[open]");
      await wait(2150);
      await p.keyboard.press("Escape");
      await wait(700);
    }
  }
  await p.close();
  await p.video().saveAs(dir + "/walk.webm");
} finally {
  await browser.close();
}
