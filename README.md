# Inside the GPU

Praveen Chourasia’s AI engineering portfolio. The introduction and five more chapters combine first-person camera moves with a searchable HTML portfolio. The six cinematic settings are artistic interpretations. The project views contain the real data, résumé and project photographs.

## Run

Use Node 22.13+ or a current LTS version with npm. Tested with Node 26.15.

```sh
npm ci
npm run dev
```

Select **Explore my work** or the next chapter preview, swipe up, or use → or W to advance. Go back with ← or S. The first wheel gesture on the introduction chooses the forward direction. The menu lets you reverse that preference. Larger screens have a six-part timeline. On compact screens the chapter count opens the full list. The sound control is opt-in. Escape skips the opening or goes back one level in a panel.

Use the top navigation for immediate access to projects, résumé and contact. Direct addresses include `/#project/precedent`, `/#station/io`, `/#career` and `/#read`. The chapter, wheel preference and opening state are session-local. Reduced motion opens reading mode by default.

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
npm run capture
```

The browser suite saves local screenshots under `.captures/film/`. It verifies the GitHub popup URL while substituting a local response for the external page. Use `node scripts/check-links.mjs` separately to check public destinations. The capture command records a silent WebM of all six chapters and updates the tracked `public/social.jpg`. Rebuild after replacing it.

Serve `dist/` at the root of a static HTTPS origin. No rewrites are needed for hash routes. HTTPS enables clipboard access outside localhost. Set `SITE_URL` at build time to set the canonical URL and absolute social preview URL after a host is chosen.

## Edit the portfolio

- Update personal information, metrics, links and categories in `src/profile.ts`. Keep IDs stable. Chapter titles, summaries, calls to action, grading accents and framing live in `src/route.ts`. The introduction and chapters have separate editorial summaries. Review both after changing project results.
- `src/Content.tsx` provides the biography, index, experience, case studies and reading edition. `src/Story.tsx` contains the shared first frame and navigation. `src/director.ts` handles input.
- `src/world/Stage.tsx` controls lens placement, transition timing and adaptive resolution. The rendered layers include metal fins, projected wire ribbons, depth-dependent dust and light shafts. The chapter backgrounds are stationary cinematic artwork. Hardware and light move in WebGL over those backgrounds.
- To replace a film background, run `node scripts/encode.mjs landing path/to/scene.png`, substituting the matching chapter ID. Use a wide 16:9 source. Align the subject with the chapter focus and update the light paths in `src/world/light.ts`. Check phone framing as well as desktop.
- See [credits](ASSETS.md) and [local test results](TESTING.md).
