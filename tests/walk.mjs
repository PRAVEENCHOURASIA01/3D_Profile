import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chromium",
  args:
    process.platform === "darwin" ? ["--enable-gpu", "--use-angle=metal"] : [],
});
try {
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  p.on("pageerror", (e) => console.error(e));
  await p.goto("http://127.0.0.1:4173/#station/landing");
  await p.waitForSelector(".plaque a");
  const cdp = await p.context().newCDPSession(p);
  const listeners = [];
  for (const key of ["w", "s", "w"]) {
    await p.keyboard.down(key);
    const results = await p.evaluate(async (key) => {
      const arr = [],
        trace = document.querySelector(".trace"),
        stations = new Set();
      const start = performance.now();
      let prev = start;
      while (performance.now() - start < 84000) {
        const now = await new Promise(requestAnimationFrame);
        arr.push(now - prev);
        prev = now;
        stations.add(document.querySelector("[aria-current=step]").title);
        if (
          parseFloat(trace.style.getPropertyValue("--progress")) ===
          (key === "w" ? 100 : 0)
        )
          break;
      }
      const seconds = (prev - start) / 1000;
      arr.sort((a, b) => a - b);
      return {
        seconds,
        stations: stations.size,
        fps: arr.length / seconds,
        p50: arr[Math.floor(arr.length * 0.5)],
        p95: arr[Math.floor(arr.length * 0.95)],
        p99: arr[Math.floor(arr.length * 0.99)],
        worst: arr.at(-1),
        canvasWidth: document.querySelector("canvas").width,
      };
    }, key);
    await p.keyboard.up(key);
    await cdp.send("HeapProfiler.collectGarbage");
    const counters = await cdp.send("Memory.getDOMCounters");
    listeners.push(counters.jsEventListeners);
    console.log(
      key,
      results,
      counters,
      (await cdp.send("Runtime.getHeapUsage")).usedSize,
    );
    assert.equal(results.stations, 6);
  }
  assert(listeners[2] <= listeners[0] + 2);
} finally {
  await browser.close();
}
