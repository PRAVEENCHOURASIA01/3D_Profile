import { writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { cpus } from "node:os";
mkdirSync(".captures", { recursive: true });
const browser = await chromium.launch({
  channel: "chromium",
  args: ["--enable-gpu", "--use-angle=metal"],
});
console.log(cpus()[0].model, browser.version());
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
console.log(
  await page.evaluate(() => {
    const gl = document.createElement("canvas").getContext("webgl2");
    return gl?.getParameter(
      gl.getExtension("WEBGL_debug_renderer_info").UNMASKED_RENDERER_WEBGL,
    );
  }),
);
page.on("pageerror", (e) => console.error(e));
page.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning")
    console.log(m.text().slice(0, 350));
});
const wait = (ms) => page.waitForTimeout(ms);
const shot = async (name) => {
  await wait(140);
  await page.screenshot({ path: ".captures/" + name + ".jpg", quality: 93 });
};
await page.goto("http://127.0.0.1:5173");
await page.waitForSelector("canvas", { timeout: 8000 });
await wait(500);
await page.evaluate(async () => {
  window.dir = await import("/src/director.ts");
});
const freeze = async (t) =>
  page.evaluate((t) => {
    const s = window.dir.state;
    s.intro = t;
    s.notify();
    s.dirty = true;
    s.paused = true;
    requestAnimationFrame(() => (s.paused = true));
  }, t);
for (const t of [0, 1.44, 2.15, 2.83, 3.21, 3.75, 5]) {
  await freeze(t);
  await shot("t" + t);
}
await freeze(0);
await wait(300);
async function poster(name) {
  const data = await page.evaluate(
    () =>
      new Promise((resolve) => {
        const canvas = document.querySelector("canvas");
        const gl = canvas.getContext("webgl2");
        const original = gl.drawElements.bind(gl);
        gl.drawElements = (...args) => {
          original(...args);
          queueMicrotask(() => {
            gl.drawElements = original;
            resolve(canvas.toDataURL("image/webp", 0.91));
          });
        };
      }),
  );
  writeFileSync(
    "public/" + name + ".webp",
    Buffer.from(data.split(",")[1], "base64"),
  );
}
await poster("bench");
await page.setViewportSize({ width: 390, height: 844 });
await wait(350);
await freeze(0);
await wait(600);
await shot("openingMobile");
await poster("mobile");
await page.setViewportSize({ width: 1440, height: 900 });
await wait(300);
await page.evaluate(() => {
  window.dir.state.paused = false;
  window.dir.jump(0);
});
await shot("landing");
await page.setViewportSize({ width: 390, height: 844 });
await shot("phone");
await page.setViewportSize({ width: 1280, height: 720 });
for (let i = 0; i < 6; i++) {
  await page.evaluate((i) => window.dir.jump(i), i);
  await shot("room" + i);
  await page.locator(".play").evaluate((e) => e.classList.add("clean"));
  await shot("clean" + i);
  await page.locator(".play").evaluate((e) => e.classList.remove("clean"));
}
await page.setViewportSize({ width: 1440, height: 900 });
await wait(300);
for (const d of [5, 10, 21, 29, 41, 49, 62, 75, 80, 84]) {
  await page.evaluate((d) => (window.dir.state.distance = d), d);
  await shot("walk" + d);
}
await browser.close();
