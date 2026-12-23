# Local verification

Production Vite preview, macOS on Apple M5, Playwright Chromium 161.0.8219.4 headless with ANGLE Metal. No deployment, bandwidth throttle or CPU throttle. Times use requestAnimationFrame timestamps in the active page. They measure browser scheduling and can miss dropped GPU presentations.

| Walk | Viewport | Buffer | Seconds | FPS | Median / p95 / p99 (ms) | Listeners | Post-GC JS heap |
|---|---|---|---:|---:|---|---:|---:|
| Forward | 1440 × 900 | 1440 × 900 | 50.58 | 60.0 | 16.7 / 16.7 / 16.8 | 207 | 10.47 MB |
| Reverse | 1440 × 900 | 1440 × 900 | 50.60 | 60.0 | 16.7 / 16.7 / 16.8 | 207 | 10.57 MB |
| Forward | 1440 × 900 | 1440 × 900 | 50.61 | 60.0 | 16.7 / 16.7 / 16.8 | 207 | 10.62 MB |
| Touch emulation, 160 frames | 390 × 844 | 526 × 1139 | 2.67 | 60.0 | 16.7 / 16.7 / 16.8 | — | — |

Standard quality. The touch viewport used the same Mac with emulated 2× device scale, capped at 1.35×. Three walks are a short stability sample. Native GPU memory and thermal behavior were not measured. These are local lab observations, not field Core Web Vitals.

The desktop run reported LCP 64 ms and CLS 0.00035 through the first walking sample. The longest qualifying Event Timing duration in that sample was 48 ms. This is not a full-session INP measurement. The desktop navigation and initial resources totaled 433,061 encoded body bytes including the biography portrait and two icon entries. The lazy renderer added 254,044 encoded bytes. Geometry and material maps are generated on the client. HTTP headers are excluded.

## Coverage

- TypeScript, ESLint, three unit tests, static build and served Chromium suite passed. Build warnings concern the size of the lazy Three.js bundle and ignored Lucide client directives. The renderer dependency emits a Three.Clock deprecation warning in development.
- Checked the 15 projects, five experience/education records and five awards/credentials. Confirmed byte equality of all four personal files with the source checkout.
- Reviewed the bench, shrink, leap, impact and gait frame sequences, six stations with UI shown and hidden, portrait and landscape controls, project details, index, reading view, contact and final sign. Checked 1440 × 900, 1280 × 720, 390 × 844, 360 × 800 and 844 × 390. Sampled 200% text size in the phone index.
- Exercised wheel bursts, direction switch, keyboard holds and reversals, synthetic touch, sound toggle, skipping and replaying, resizing, focus return, filtered index history, direct project reload, token and retrieval controls, PDF availability, copy email and mailto. Checked the GitHub sign opens a new tab at the supplied URL with the route still at 100% on return. The popup response was stubbed. A separate live link check returned 200 for the profile.
- Tested reduced motion, JavaScript off, missing WebGL, simulated context loss and delayed/failed renderer chunk. There are no separate model requests. No unexpected errors were collected in the main desktop or touch interaction runs.
- Of 20 live destinations, 17 responded 200. MiniGPT-X returned 404 and was not resolved by authenticated lookup. LinkedIn returned 999 and LeetCode 403. Keep these three links under review. All URLs retain their supplied spelling.
- Still to check before launch: current résumé and dates, real phone performance, physical trackpad response, Safari, Firefox, screen reader behavior, sustained background tab suspension, real network and field metrics. The motion is procedurally authored and may show some boot slip and imperfect wrist or hand contact. See README for the rig upgrade path.
