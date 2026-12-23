# Local production checks

Vite production preview on an Apple M5 Mac, Chromium 161.0.8219.4, headless ANGLE Metal. No simulated CPU or network slowdown. Desktop sampled 180 animation intervals on the way to MiniGPT-X. The emulated phone sampled 160 intervals, moving to Precedent in the 3D journey and MiniGPT-X in the original portfolio. Both used the full quality tier.

| Experience | Viewport | Drawing buffer | Mean FPS | Median | p95 | p99 | LCP | CLS |
|---|---|---|---:|---:|---:|---:|---:|---:|
| 3D journey | 1440 × 900 | 1440 × 900 | 60.0 | 16.7 ms | 16.8 ms | 16.8 ms | 96 ms | 0.0064 |
| 3D journey, emulated touch | 390 × 844 | 682 × 1477 | 60.0 | 16.7 ms | 16.7 ms | 16.8 ms | 64 ms | 0 |
| Six chapters | 1440 × 900 | 1440 × 900 | 60.0 | 16.7 ms | 16.7 ms | 16.8 ms | 140 ms | 0 |
| Six chapters, emulated touch | 390 × 844 | 585 × 1266 | 60.0 | 16.7 ms | 16.7 ms | 16.8 ms | 80 ms | 0 |

These are requestAnimationFrame intervals from one laptop. They can miss GPU presentation drops. Phone emulation used a 2× screen. The largest qualifying Event Timing durations through the 3D samples were 32 ms on desktop and 40 ms in touch emulation. Local lab observations cannot establish field Core Web Vitals or full-session INP.

- Initial desktop page resources totaled 545,487 encoded body bytes, including poster, fonts, fallback content images and two icon requests. The lazy journey added 198,905 bytes, including Three.js. HTTP headers excluded. The browser generates geometry and surface maps locally.
- Three complete 3D passes produced 206 DOM nodes and 209 event listeners after each forced collection. JS heaps were 12.076, 12.081 and 12.165 MB. Three passes of the six illustrated chapters produced 236 nodes and 237 listeners each. JS heaps were 7.976, 8.007 and 8.020 MB. This short exercise cannot establish long-term GPU memory use.
- TypeScript, lint, six unit tests, build and both Playwright suites passed. Build warnings cover the shared Three.js bundle size and Lucide module directives. React Three Fiber emits a Three.Clock deprecation warning for the six chapters. No unexpected browser console errors were collected in the main journeys.
- The 3D checks cover wheel travel and reversal, keyboard movement, geometry clicks at all six stops, a 720 px sheet at 1440 px, camera pause through scrolling, Escape and close, filtered history, switching experiences, search and empty search results. Synthetic touch includes a chip tap and an upward swipe starting on a button. Tested 390 × 844 and 360 × 800 portrait and 844 × 390 landscape. Reviewed a silent 31-second recording including approach, inspection and return.
- The original chapter checks include wheel bursts and direction setting, replay, sound, synthetic swipes, 1280 × 720 desktop, 200% text size in the project index, direct URLs, focus restoration, token and retrieval demos, résumé response, clipboard and mailto. The GitHub popup target was checked with an intercepted response. Verified 15 projects, five experience and education records, and five awards and credentials.
- Verified JavaScript-disabled HTML, reduced motion, WebGL unavailable, simulated context loss and delayed or unavailable renderer chunks. Reading mode keeps project details and contact information accessible.
- The supplied public links retain the previous live check results. MiniGPT-X returned 404, LinkedIn returned 999 and LeetCode returned 403. The other 17 destinations responded 200. Recheck those links and résumé freshness before launch.
- Remaining device checks include Safari, Firefox, physical phones and trackpads, assistive technology, real networks, background suspension and thermal behavior. The first-person path is guided. Reflections, shadows, atmospheric depth and bloom are approximations. The separate six-chapter mode uses the original artwork with WebGL transitions.
