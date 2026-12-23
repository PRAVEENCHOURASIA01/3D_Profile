export const metrics = async (p, n) => {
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
export const init = async (p) => {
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
