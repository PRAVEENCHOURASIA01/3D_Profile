# Cinematic edition verification

Local Vite production preview on an Apple M5 Mac with Chromium 161.0.8219.4, headless, ANGLE Metal. Standard rendering quality. No network or CPU throttle. The frame samples cover a transition into MiniGPT-X followed by time on that chapter.

| Device | CSS viewport | Drawing buffer | Samples | Mean FPS | Median | p95 | p99 |
|---|---|---|---:|---:|---:|---:|---:|
| Desktop | 1440 × 900 | 1440 × 900 | 180 | 60.0 | 16.7 ms | 16.7 ms | 16.8 ms |
| Touch emulation | 390 × 844 | 585 × 1266 | 160 | 60.0 | 16.7 ms | 16.8 ms | 16.8 ms |

These are requestAnimationFrame intervals measured on the same laptop. They can miss GPU presentation drops. The phone viewport emulates a 2× screen with the drawing buffer capped at 1.5×. An earlier desktop pass with a full-frame blur and denser geometry averaged 54.5 FPS with a 100 ms p99. The final run followed removal of that blur and a reduction in bevel subdivisions.

- Desktop LCP was 72 ms and CLS was zero through the sample. The longest reported qualifying Event Timing duration was 64 ms. These local lab observations do not establish field Core Web Vitals or full-session INP.
- Desktop initial resources totaled 558,998 encoded body bytes, including both reading images and the preview thumbnail. The lazy renderer added 247,544 bytes and the next chapter preload added 220,486 bytes. HTTP headers excluded. The browser generates the foreground geometry.
- Three six-chapter navigation passes at 1280 × 720 gave 237 event listeners and 231 DOM nodes after each collection. JS heaps were 7.925, 7.967 and 7.989 MB. This short sample does not measure long-term GPU memory.
- Verified all six phone chapters at 360 × 800 without horizontal or vertical overflow. Also checked 390 × 844, 844 × 390 landscape and a 200% text-size sample in the project index. Reviewed desktop and mobile stills, detail panels and a 27-second recording covering all six chapters.
- TypeScript, lint, three unit tests, build and browser suite passed. All 15 projects, five experience/education records and five award/credential entries are present. No unexpected console errors were collected in the main desktop or phone test. Build warnings cover the large lazy bundle and ignored Lucide module directives. React Three Fiber emits a Three.Clock deprecation warning in development.
- Exercised keyboard navigation, wheel bursts, direction setting, synthetic touch, skips, replay, sound toggle, filtering, deep links, Back, focus restoration, token and retrieval demos, résumé availability, email copying and mailto. The GitHub popup URL was verified with an intercepted response and the same final chapter remained open. Also tested JavaScript off, reduced motion, disabled WebGL, simulated context loss and delayed or missing renderer code.
- The unchanged public links retain the previous live check results. MiniGPT-X returned 404, LinkedIn returned 999 and LeetCode returned 403. The other 17 destinations responded 200. Recheck these links and résumé freshness before launch.
- Remaining checks include Safari, Firefox, physical phones and trackpads, screen readers, real networks, long background suspension and thermal behavior. The film combines stationary rendered backdrops and real-time 3D elements. It is a directed series of shots.
