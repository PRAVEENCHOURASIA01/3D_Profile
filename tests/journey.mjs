import { chromium } from "playwright";
import { cpus } from "node:os";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
import { init, metrics } from "./timing.mjs";
const base = "http://127.0.0.1:4173/";
const dir = ".captures/journey";
mkdirSync(dir, { recursive: true });
const b = await chromium.launch({
  channel: "chromium",
  args:
    process.platform === "darwin" ? ["--enable-gpu", "--use-angle=metal"] : [],
});
console.log(cpus()[0].model, b.version());
const errors = [];
const viewport = { width: 1440, height: 900 };
async function page(opts = {}) {
  const p = await b.newPage({ viewport, ...opts });
  p.setDefaultTimeout(10000);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
  await init(p);
  await p.goto(base);
  await p.waitForSelector("canvas.live");
  await p.waitForTimeout(2700);
  return p;
}
const shot = async (p, file) => {
  await p.screenshot({ path: dir + "/" + file + ".jpg", quality: 94 });
};
const ids = [
  "about",
  "project/minigpt-x",
  "project/precedent",
  "project/devops-mcp",
  "career",
  "contact",
];
const names = ["landing", "compute", "memory", "tools", "vision", "io"];
async function checkFrame(p, i) {
  await p.waitForSelector(".scene" + i);
  await p.waitForSelector('.inspect[href="#' + ids[i] + '"]:visible');
  const box = await p.locator(".inspect").boundingBox();
  const rect = await p.locator(".sceneText").boundingBox();
  assert(box.x >= 0 && box.x + box.width <= p.viewportSize().width);
  assert(
    box.y + box.height < rect.y || box.x >= rect.x + rect.width,
    "Marker overlaps text " + i + " " + JSON.stringify({ box, rect }),
  );
  assert(
    await p
      .locator("main")
      .evaluate(
        (el) =>
          el.scrollHeight === el.clientHeight &&
          el.scrollWidth === el.clientWidth,
      ),
    "Overflow " + i,
  );
}
try {
  const p = await page();
  const wait = (ms) => p.waitForTimeout(ms);
  const click = (s) => p.locator(s).first().click();
  await checkFrame(p, 0);
  await shot(p, "landing");
  console.log(
    "resources",
    await p.evaluate(() =>
      [
        performance.getEntriesByType("navigation")[0],
        ...performance.getEntriesByType("resource"),
      ].map((e) => [e.name.split("/").pop(), e.encodedBodySize]),
    ),
  );
  // Exercise the GPU path, including the lead-in and the next sector.
  await p.keyboard.press("ArrowRight");
  await metrics(p, 180);
  await checkFrame(p, 1);
  await p.keyboard.press("ArrowLeft");
  await wait(2200);
  await p.mouse.move(665, 455);
  await wait(400);
  const plaque = p.locator(".inspect");
  const baseline = await plaque.boundingBox();
  await p.mouse.wheel(0, -102);
  await wait(300);
  const near = await plaque.boundingBox();
  assert(near.y > baseline.y + 20);
  await p.mouse.wheel(0, 102);
  await wait(350);
  assert(Math.abs((await plaque.boundingBox()).y - baseline.y) < 9);
  await p.keyboard.down("w");
  await wait(440);
  await p.keyboard.up("w");
  await wait(320);
  assert(!(await plaque.isVisible()));
  await p.keyboard.press("Home");
  await wait(1100);
  const cdp = await p.context().newCDPSession(p);
  for (let pass = 0; pass < 3; pass++) {
    if (pass > 0) {
      await p.evaluate(() => document.activeElement.blur());
      await p.keyboard.press("Home");
      await wait(4600);
    }
    for (let i = 0; i < 6; i++) {
      if (i) {
        await p.locator(".track nav button").nth(i).click();
        await wait(2250);
      }
      await checkFrame(p, i);
      if (pass) continue;
      await shot(p, names[i]);
      // Click opaque geometry independently of the text plaque.
      const box = await plaque.boundingBox();
      const x = box.x + box.width / 2 - 42,
        y = box.y - 218;
      await p.mouse.move(x, y);
      await wait(520);
      await p.mouse.click(x, y);
      await p.waitForSelector("dialog[open]");
      assert.equal(new URL(p.url()).hash, "#" + ids[i]);
      const width = (await p.locator("dialog").boundingBox()).width;
      assert(Math.abs(width - 720) < 0.01);
      await wait(450);
      const frozen = await plaque.getAttribute("style");
      await shot(p, "panel-" + names[i]);
      await p.mouse.wheel(0, -700);
      await wait(225);
      assert.equal(await plaque.getAttribute("style"), frozen);
      if (i % 2 === 0) await p.keyboard.press("Escape");
      else await click(".close");
      await wait(210);
      await checkFrame(p, i);
      console.log("inspected", ids[i]);
    }
    await cdp.send("HeapProfiler.collectGarbage");
    console.log(
      "pass",
      pass + 1,
      await cdp.send("Memory.getDOMCounters"),
      (await cdp.send("Runtime.getHeapUsage")).usedSize,
    );
  }
  await click('header [href="#projects"]');
  await wait(500);
  await shot(p, "projects");
  await p.getByRole("button", { name: "RAG", exact: true }).click();
  await click('dialog [href="#project/precedent"]');
  await p.goBack();
  await p.waitForSelector("dialog .project");
  assert.equal(await p.locator("dialog .project").count(), 2);
  await click(".close");
  await wait(300);
  await checkFrame(p, 5);
  await click(".journey header .outline");
  await p.waitForSelector(".caption.landing");
  await wait(1300);
  await shot(p, "portfolio");
  await click(".returnJourney");
  await p.waitForSelector(".journey canvas.live");
  await click('footer [href="#read"]');
  await p.waitForSelector(".reader");
  await wait(800);
  await shot(p, "reading");
  await click('nav [href="#work"]');
  await wait(900);
  await shot(p, "reading-projects");
  await p.locator("input").fill("unmatched-X-X-X");
  assert.equal(await p.locator(".reader article").count(), 0);
  await p.getByRole("button", { name: /Clear search/ }).click();
  assert.equal(await p.locator(".reader article").count(), 15);
  await p.close();
  console.log("desktop passed");
  const phone = await page({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
  });
  await checkFrame(phone, 0);
  await shot(phone, "phone");
  await phone.touchscreen.tap(195, 250);
  await phone.waitForSelector("dialog .biography");
  await phone.waitForTimeout(420);
  await shot(phone, "phone-about");
  await phone.locator(".close").tap();
  await phone.waitForTimeout(350);
  const session = await phone.context().newCDPSession(phone);
  const touch = (type, y) =>
    session.send("Input.dispatchTouchEvent", {
      type,
      touchPoints: y ? [{ x: 120, y }] : [],
    });
  await touch("touchStart", 730);
  for (let j = 1; j <= 27; j++) {
    await touch("touchMove", 730 - 20 * j);
    await phone.waitForTimeout(25);
  }
  await touch("touchEnd");
  await phone.waitForTimeout(310);
  await checkFrame(phone, 1);
  await phone.locator('button[aria-label="Next stop"]').tap();
  await metrics(phone, 160);
  await checkFrame(phone, 2);
  await shot(phone, "phone-memory");
  await phone.setViewportSize({ width: 360, height: 800 });
  await phone.waitForTimeout(640);
  for (let i = 2; i < 6; i++) {
    if (i !== 2) {
      await phone.locator('button[aria-label="Next stop"]').tap();
      await phone.waitForTimeout(2300);
    }
    await checkFrame(phone, i);
    await shot(phone, "compact-" + names[i]);
  }
  await phone.setViewportSize({ width: 844, height: 390 });
  await phone.waitForTimeout(700);
  await checkFrame(phone, 5);
  await shot(phone, "landscape");
  await phone.setViewportSize({ width: 360, height: 800 });
  await phone.locator('footer [href="#read"]').tap();
  await phone.waitForTimeout(850);
  await shot(phone, "phone-read");
  assert(
    await phone
      .locator("main")
      .evaluate((n) => n.scrollWidth === n.clientWidth),
  );
  await phone.close();
  console.log("touch passed");
  for (const mode of ["slow", "missing", "loss"]) {
    const tab = await b.newPage({ viewport });
    tab.setDefaultTimeout(10000);
    if (mode === "slow")
      await tab.route("**/Expedition-*.js", async (r) => {
        await new Promise((resolve) => setTimeout(resolve, 2300));
        await r.continue();
      });
    if (mode === "missing")
      await tab.route("**/Expedition-*.js", (r) => r.abort());
    await tab.goto(base, { waitUntil: "domcontentloaded" });
    if (mode === "slow") await tab.locator('footer [href="#read"]').click();
    if (mode === "loss") {
      await tab.waitForSelector("canvas.live");
      await tab.evaluate(() =>
        document
          .querySelector("canvas")
          .getContext("webgl2")
          .getExtension("WEBGL_lose_context")
          .loseContext(),
      );
    }
    await tab.waitForSelector(".reader");
    assert.equal(await tab.locator("article").count(), 15);
    console.log(mode, "passed");
    await tab.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await b.close();
}
