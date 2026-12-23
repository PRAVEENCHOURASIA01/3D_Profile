import { chromium } from "playwright";
import { cpus } from "node:os";
import { mkdirSync } from "node:fs";
import assert from "node:assert/strict";
const base = "http://127.0.0.1:4173/";
const browser = await chromium.launch({
  channel: "chromium",
  args:
    process.platform === "darwin" ? ["--enable-gpu", "--use-angle=metal"] : [],
});
console.log(cpus()[0].model, browser.version());
mkdirSync(".captures", { recursive: true });
const viewport = { width: 1440, height: 900 };
const errors = [];
const monitor = (p) => {
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text().slice(0, 300));
  });
};
const shot = async (p, name) => {
  await p.waitForTimeout(180);
  await p.screenshot({ path: ".captures/" + name + ".jpg", quality: 93 });
};
const metrics = async (p, n) => {
  const data = await p.evaluate(async (n) => {
    const arr = [];
    let prev = 0;
    for (let j = 0; j <= n; j++) {
      const now = await new Promise(requestAnimationFrame);
      if (j) arr.push(now - prev);
      prev = now;
    }
    const canvas = document.querySelector("canvas");
    const gl = canvas.getContext("webgl2");
    arr.sort((a, b) => a - b);
    const at = (q) => +arr[Math.floor(n * q)].toFixed(1);
    return {
      renderer: gl.getParameter(
        gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
      ),
      resolution: [canvas.width, canvas.height],
      fps: +((1000 * n) / arr.reduce((a, b) => a + b)).toFixed(1),
      p50: at(0.5),
      p95: at(0.95),
      p99: at(0.99),
      max: at(0.999),
      ...window.report,
    };
  }, n);
  console.log("frames", n, data);
};
const init = async (p) => {
  await p.addInitScript(() => {
    window.report = { cls: 0, lcp: 0, interaction: 0 };
    for (const type of ["layout-shift", "largest-contentful-paint", "event"])
      new PerformanceObserver((items) => {
        for (const e of items.getEntries()) {
          if (type === "layout-shift" && !e.hadRecentInput)
            window.report.cls += e.value;
          if (type === "largest-contentful-paint")
            window.report.lcp = e.startTime;
          if (type === "event" && e.interactionId)
            window.report.interaction = Math.max(
              e.duration,
              window.report.interaction,
            );
        }
      }).observe({ type, buffered: true, durationThreshold: 16 });
  });
};
try {
  const p = await browser.newPage({
    viewport,
    permissions: ["clipboard-read", "clipboard-write"],
  });
  monitor(p);
  await init(p);
  const click = (selector) => p.locator(selector).first().click();
  const wait = (ms) => p.waitForTimeout(ms);
  const visible = (selector) =>
    p.locator(selector).first().waitFor({ state: "visible" });
  const progress = () =>
    p
      .locator(".trace")
      .evaluate((el) => parseFloat(el.style.getPropertyValue("--progress")));
  await p.goto(base);
  await visible(".skip");
  await shot(p, "first");
  await visible(".plaque a");
  await shot(p, "desktop");
  console.log(
    "resources",
    await p.evaluate(() =>
      [
        performance.getEntriesByType("navigation")[0],
        ...performance.getEntriesByType("resource"),
      ].map((e) => [e.name.split("/").pop(), e.encodedBodySize]),
    ),
  );
  await click(".plaque a");
  await visible("dialog .portrait");
  await p.keyboard.press("Escape");
  await wait(240);
  assert(
    await p
      .locator(".plaque a")
      .first()
      .evaluate((el) => el === document.activeElement),
    "restore focus",
  );
  await p.mouse.click(470, 620);
  await p.keyboard.down("w");
  await metrics(p, 210);
  await p.keyboard.up("w");
  await wait(280);
  const ahead = await progress();
  assert(ahead > 1);
  await p.keyboard.down("ArrowDown");
  await wait(680);
  await p.keyboard.up("ArrowDown");
  await wait(280);
  assert((await progress()) < ahead);
  const before = await progress();
  for (let j = 0; j < 12; j++) await p.mouse.wheel(0, -100);
  await wait(320);
  const after = await progress();
  assert(after > before);
  await wait(200);
  assert(Math.abs((await progress()) - after) < 0.004);
  await click('[href="#menu"]');
  await p.getByText("Sound · Off").click();
  await p.getByText("Sound · On").click();
  await p.getByText("Wheel forward", { exact: false }).click();
  await click("[aria-label=Close]");
  await wait(220);
  await p.mouse.wheel(0, 100);
  await wait(350);
  assert((await progress()) > after);
  await click('header [href="#projects"]');
  await visible("dialog .project");
  assert.equal(await p.locator("dialog .project").count(), 15);
  await shot(p, "index");
  await p.getByRole("button", { name: "RAG", exact: true }).click();
  await click('dialog [href="#project/precedent"]');
  await visible("dialog article");
  await shot(p, "precedent");
  await p.goBack();
  await visible("dialog .project");
  assert.equal(await p.locator("dialog .project").count(), 2);
  await p.keyboard.press("Escape");
  await wait(230);
  await click('header [href="#contact"]');
  await p.getByText("Copy email").click();
  assert.equal(
    await p.evaluate(() => navigator.clipboard.readText()),
    "pcodes007@gmail.com",
  );
  assert.equal(
    await p.locator("[href^=mailto]").first().getAttribute("href"),
    "mailto:pcodes007@gmail.com",
  );
  await click("[aria-label=Close]");
  await wait(150);
  assert((await p.request.get(base + "resume.pdf")).ok());
  await p.setViewportSize({ width: 1280, height: 720 });
  const stops = ["landing", "compute", "memory", "tools", "vision", "io"];
  const cdp = await p.context().newCDPSession(p);
  for (let j = 0; j < 3; j++) {
    for (const id of stops) {
      await click('.trace [href="#station/' + id + '"]');
      await visible(".plaque a");
      await wait(170);
      if (j === 0) await shot(p, id + "-final");
    }
    await cdp.send("HeapProfiler.collectGarbage");
    console.log(
      "pass",
      j + 1,
      await cdp.send("Memory.getDOMCounters"),
      (await cdp.send("Runtime.getHeapUsage")).usedSize,
    );
  }
  const gh = "https://github.com/PRAVEENCHOURASIA01";
  await p
    .context()
    .route(gh, (r) => r.fulfill({ body: "Profile destination test" }));
  const [popup] = await Promise.all([
    p.waitForEvent("popup"),
    click(".plaque .primary"),
  ]);
  await popup.waitForLoadState();
  assert.equal(popup.url(), gh);
  await popup.close();
  await p.bringToFront();
  assert.equal(await progress(), 100);
  await click('[href="#replay"]');
  await visible(".skip");
  await wait(2730);
  await p.keyboard.press("Escape");
  await visible(".plaque a");
  await click('[href="#menu"]');
  await click('dialog [href="#replay"]');
  await visible(".skip");
  await p.mouse.wheel(0, 100);
  await wait(420);
  assert((await progress()) > 0);
  await p.goto(base + "#project/precedent");
  await p.reload();
  await visible("dialog article");
  await click("[aria-label=Close]");
  await visible(".trace");
  await click('.trace [href="#station/compute"]');
  await wait(300);
  await click(".plaque a");
  await p.getByText("Next token", { exact: false }).click();
  await p.keyboard.press("Escape");
  await wait(200);
  await click('.trace [href="#station/memory"]');
  await wait(300);
  await click('.plaque [href="#project/rag-lens"]');
  await p.getByRole("button", { name: /Hybrid/ }).press("Enter");
  assert.equal(
    await p.locator("aside button[aria-pressed=true]").innerText(),
    "Hybrid + cross-encoder reranking",
  );
  await shot(p, "rag");
  await p.keyboard.press("Escape");
  await wait(300);
  await p.reload();
  await visible(".plaque a");
  assert(!(await p.locator(".skip").count()));
  await p.close();
  console.log("desktop checks passed");
  const phone = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
  });
  monitor(phone);
  await init(phone);
  await phone.goto(base + "#station/landing");
  await phone.waitForSelector(".plaque a");
  await shot(phone, "portrait");
  const session = await phone.context().newCDPSession(phone);
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart",
    touchPoints: [{ x: 120, y: 620 }],
  });
  for (let j = 1; j <= 14; j++) {
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove",
      touchPoints: [{ x: 120, y: 620 - j * 20 }],
    });
    await phone.waitForTimeout(16);
  }
  await session.send("Input.dispatchTouchEvent", {
    type: "touchEnd",
    touchPoints: [],
  });
  await phone.waitForTimeout(300);
  assert(
    await phone
      .locator(".trace")
      .evaluate(
        (el) => parseFloat(el.style.getPropertyValue("--progress")) > 0,
      ),
  );
  await phone.keyboard.down("w");
  await metrics(phone, 160);
  await phone.keyboard.up("w");
  for (const [width, height] of [
    [360, 800],
    [844, 390],
  ]) {
    await phone.setViewportSize({ width, height });
    await phone.locator(".brand").tap();
    await phone.waitForSelector("dialog .portrait");
    await shot(phone, "bio" + width);
    await phone.locator("dialog [aria-label=Close]").tap();
    await phone.waitForTimeout(300);
    await shot(phone, "play" + width);
  }
  await phone.setViewportSize({ width: 360, height: 800 });
  await phone.locator('.trace [href="#station/io"]').tap();
  await phone.waitForSelector(".plaque .primary");
  await shot(phone, "mobile-edge");
  await phone.locator('header [href="#projects"]').tap();
  await phone.waitForSelector("dialog .project");
  await phone.evaluate(
    () => (document.documentElement.style.fontSize = "200%"),
  );
  await shot(phone, "zoom");
  await phone.close();
  for (const mode of ["nojs", "reduced", "nogl", "lost", "slow", "missing"]) {
    const tab = await browser.newPage({
      viewport,
      javaScriptEnabled: mode !== "nojs",
      reducedMotion: mode === "reduced" ? "reduce" : "no-preference",
    });
    tab.setDefaultTimeout(8500);
    if (mode === "nogl")
      await tab.addInitScript(() => {
        HTMLCanvasElement.prototype.getContext = () => null;
      });
    if (mode === "missing") await tab.route("**/Stage-*.js", (r) => r.abort());
    if (mode === "slow")
      await tab.route("**/Stage-*.js", async (r) => {
        await new Promise((done) => setTimeout(done, 2500));
        await r.continue();
      });
    await tab.goto(base, { waitUntil: "domcontentloaded" });
    if (mode === "lost") {
      await tab.waitForSelector("canvas");
      await tab.evaluate(() =>
        document
          .querySelector("canvas")
          .getContext("webgl2")
          .getExtension("WEBGL_lose_context")
          .loseContext(),
      );
    }
    if (mode === "slow") {
      await tab.locator(".read").click();
    }
    await tab.waitForSelector(".reader");
    assert.equal(await tab.locator("article").count(), 15);
    assert.equal(
      await tab
        .locator('.reader a[target=_blank]:not([rel="noopener noreferrer"])')
        .count(),
      0,
    );
    if (mode === "reduced") {
      await shot(tab, "reading");
      await tab.locator("input").fill("Precedent");
      assert.equal(await tab.locator("article").count(), 1);
    }
    console.log(mode, "OK");
    await tab.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
