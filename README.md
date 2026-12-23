# Inside the GPU

[Open the live portfolio](https://praveen-gpu.vercel.app/) · [Read portfolio](https://praveen-gpu.vercel.app/#read)

Praveen Chourasia’s AI engineering portfolio. The default experience follows a first-person path through an imagined graphics processor. The original illustrated portfolio and a searchable reading view remain directly accessible. All three use the same project data, résumé and photographs.

## Run

Use Node 22.13+ or a current LTS version with npm. Tested with Node 26.15.

```sh
npm ci
npm run dev
```

Open the local address Vite prints. If Vite reports an existing process for this project, use its address.

## Explore

- **3D journey** opens at `/` or `/#journey`. Scroll up, drag upwards or hold W or ↑ to move forward. Reverse with the opposite gesture, S or ↓. Move the pointer to look. Click or tap a nearby object or its label for details. Use ← and → or the footer controls for precise stops. The PC monogram returns to the start. The menu can reverse wheel direction.
- **View portfolio** opens the six original chapters at `/#station/landing`. Choose **3D journey** from the footer or menu to return to the beginning of the 3D path.
- **Read portfolio** opens `/#read`. Search project descriptions, tools and engineering notes, or jump to `/#work`, `/#experience` and `/#reach`. Reduced motion on first visit, WebGL failure and context loss lead to this view. A static version also works without JavaScript in production.

In the six-chapter portfolio, select **Explore my work** or the next chapter preview, swipe up, or use → or W to advance. Go back with ← or S. The first wheel gesture on the introduction chooses the forward direction. The menu lets you reverse that preference. Larger screens have a six-part timeline. On compact screens the chapter count opens the full list. The sound control is opt-in. Escape skips the opening or goes back one level in a panel.

Use the top navigation for immediate access to projects, résumé and contact. Direct addresses include `/#project/precedent`, `/#station/io`, `/#career` and `/#read`. The film chapter, wheel preference and opening state are session-local. Travel pauses in a panel. Switching experiences remounts the destination renderer.

## Check and build

```sh
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

The production build also runs TypeScript checks and writes the HTML reading edition to the root page. Test JavaScript-disabled access on the preview server. The dev server runs the interactive entry point only.

With the preview running on port 4173, use a second terminal for the following checks.

```sh
npx playwright install chromium
npm run browser
npm run capture:journey
npm run capture
```

The two browser suites save local screenshots under `.captures/journey/` and `.captures/film/`. It verifies the GitHub popup URL while substituting a local response for the external page. Use `node scripts/check-links.mjs` separately to check public destinations. The journey capture records `.captures/journey/walk.webm`. The original `capture` command records a silent WebM of all six chapters and updates the tracked `public/social.jpg`. Rebuild after replacing it.

Serve `dist/` at the root of a static HTTPS origin. No rewrites are needed for hash routes. HTTPS enables clipboard access outside localhost. Set `SITE_URL` at build time to set the canonical URL and absolute social preview URL after a host is chosen.

## Edit the portfolio

- Update personal information, metrics, links and categories in `src/profile.ts`. Keep IDs stable. Chapter titles, summaries, calls to action, grading accents and framing live in `src/route.ts`. The introduction and chapters have separate editorial summaries. Review both after changing project results.
- In `src/journey/`, edit the exhibit text and links in `Journey.tsx`, input and travel limits in `drive.ts`, and camera offsets, culling and pixel budgets in `Expedition.tsx`. Keep exhibit order in sync with `src/route.ts`. Mounted exhibits sit to the right of the travel lane at 16-unit intervals. The camera travels forward along negative Z. `hardware.ts` builds instanced hardware and the animated parts. `surfaces.ts` creates the textures and shaders. `lens.ts` adds depth-dependent defocus, bloom and grain. The lowest rendering tier skips that pass.
- `src/Content.tsx` provides the biography, index, experience, case studies and reading edition. `src/Story.tsx` contains the shared first frame and navigation. `src/director.ts` handles input in the six-chapter portfolio.
- `src/world/Stage.tsx` controls lens placement, transition timing and adaptive resolution. The rendered layers include metal fins, projected wire ribbons, depth-dependent dust and light shafts. The chapter backgrounds are stationary cinematic artwork. Hardware and light move in WebGL over those backgrounds.
- To replace a film background, run `node scripts/encode.mjs landing path/to/scene.png`, substituting the matching chapter ID. Use a wide 16:9 source. Align the subject with the chapter focus and update the light paths in `src/world/light.ts`. Check phone framing as well as desktop.
- See [credits](ASSETS.md) and [local test results](TESTING.md).
