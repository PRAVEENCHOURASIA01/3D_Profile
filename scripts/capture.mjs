import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
const dir = ".captures/film";
mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({
  channel: "chromium",
  args:
    process.platform === "darwin" ? ["--enable-gpu", "--use-angle=metal"] : [],
});
const size = { width: 1440, height: 900 };
const p = await browser.newPage({ viewport: size, recordVideo: { dir, size } });
try {
  await p.goto("http://127.0.0.1:4173/#replay");
  await p.waitForSelector("canvas");
  await p.waitForTimeout(4600);
  for (const id of ["compute", "memory", "tools", "vision", "io"]) {
    await p.keyboard.press("ArrowRight");
    await p.waitForSelector(".caption." + id);
    await p.waitForTimeout(4200);
  }
  await p.close();
  await p.video().saveAs(dir + "/motion.webm");
  const card = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: "reduce",
  });
  await card.goto("http://127.0.0.1:4173/#station/landing");
  await card.waitForSelector(".landing h1");
  await card.evaluate(() => document.fonts.ready);
  await card.addStyleTag({
    content:
      "header,footer,.caption p,.actions{visibility:hidden;display:none}.film{justify-content:center}.landing h1{font-size:125px}.title{padding:0}",
  });
  await card.screenshot({ path: "public/social.jpg", quality: 93 });
} finally {
  await browser.close();
}
