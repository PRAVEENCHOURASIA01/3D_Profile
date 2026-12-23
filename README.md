# Inside the GPU

Praveen Chourasia’s interactive portfolio. The six-stop GPU is an artistic interpretation. All content and graphics run locally in the browser.

## Run

Use Node 22.13+ or a current LTS release and npm. Tested with Node 26.15.

```sh
npm ci
npm run dev
```

Wheel up, swipe up or hold W / ↑ to advance. Reverse with wheel down or S / ↓. Change wheel direction, turn on sound or replay the intro in Menu. Escape closes a panel or skips the intro. Use the six stops to jump directly. Try `/#project/precedent`, `/#station/io` and `/#read`. Session storage remembers travel and wheel direction. Audio requires a new user gesture on each page load.

## Check and build

```sh
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

The build type-checks and embeds the reading edition. Test that feature on the preview server, since Vite development mode only serves the React entry point. In another terminal, with Chromium installed via `npx playwright install chromium`, run the following commands separately.

```sh
npm run browser
npm run walk
node scripts/capture.mjs
```

The preview tests use port 4173. The first exercises controls, links, mobile layouts and fallback behavior. The second takes about three minutes to measure three continuous walks. The last saves a WebM. Screenshots and recordings stay in the ignored `.captures/` directory. The browser suite intercepts the external GitHub popup to verify its URL without requiring a live connection. Run `node scripts/check-links.mjs` separately for unauthenticated network checks of supplied destinations.

Serve the contents of `dist/` at the root of any static origin with HTTPS for clipboard access. Hash navigation needs no rewrite rules. Set `SITE_URL` to the eventual public HTTPS origin at build time to emit a canonical URL and absolute social image URL. No site has been deployed by this project.

## Edit

- Update `src/profile.ts` and replace matching files in `public/`. Check the résumé date and source links before publishing. Keep project IDs stable.
- `src/route.ts` holds station positions, actions, related projects and movement integration. `src/director.ts` owns travel, damping inputs, session persistence and turns. Keep stride length aligned with the stance excursion in `src/world/engineer.ts`.
- `src/world/Stage.tsx` controls framing, shadow cadence and pixel ratio. `intro.ts`, `route.ts` and `exhibits.ts` contain the bench, path and individual rooms. The geometry is generated locally and grouped by distance. The renderer retains the small shared scene in memory and culls sectors instead of fetching model files during a walk.
- With the dev server at port 5173, `npm run posters` refreshes both WebP posters and writes review frames in `.captures/`. Update `public/social.jpg` from the identity frame after changing the hero. See [asset credits](ASSETS.md).

## Animation handoff

The original engineer uses procedural skinning, rigid armour, a distance-based gait and analytic two-link leg poses. This is a stylized real-time suit, with limited hand articulation and simulated contact shadows. The die cut uses a short shutter. There is no motion-capture library, physical cloth simulation or cinematic depth-of-field pass.

For another animation pass, supply a redistribution-cleared human skeleton with a fitted graphite suit and gloves, 1.82 m tall, Y up, facing −Z, boots at the origin. Export a GLB with in-place Idle, Brace, Walk, FastWalk, Backstep, Turn, Jump, Fall and Land clips. Replace the factory in `src/world/engineer.ts` behind its root/pose interface, drive a Three.js AnimationMixer from the existing phase and intro clocks and calibrate foot markers against the current 1.56 m stride. Preserve the helmet, coil pack, left lamp, shadow anchors and current material palette. Check wrist contact during shrink and boot slip on short reversals.
