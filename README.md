# Tinker

Interactive repair and assembly guides with a 3D model you can rotate, explode, and inspect.

**Live demo:** https://YOUR-URL.vercel.app

![Home page](docs/home.png)
![A guide with the 3D viewer](docs/guide.png)

## What it does

- Browse guides and filter by category or search by guide, tool, or part
- Follow each guide step by step in a 3D viewer: the parts used in the current step light up, the rest fade, and the camera moves to the right angle
- Click a part in 3D, or in the parts list, and both stay in sync
- Explode the model to see how it fits together
- Switch to still images any time, and the choice is remembered

## Tech stack

React, TypeScript, Vite, Tailwind CSS 3, React Router, Zustand, Three.js with React Three Fiber and drei. Deployed on Vercel.

## Run it locally

```bash
npm install
npm run dev
```

The 3D experiments I built along the way live in a separate area that is not part of the production build: run the dev server and open `/labs.html`.

| Script | What it does |
|---|---|
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build locally |
| `node scripts/make-models.mjs` | Generate the placeholder 3D models |
| `node scripts/make-placeholders.mjs` | Generate the placeholder step images |
| `node scripts/inspect-glb.mjs <model> <guide>` | Check a model's part names against a guide |
| `node scripts/make-og-image.mjs` | Render the link-preview image |

## How it is built

- **Guides are data.** Each guide is one typed file: steps, parts, tools, camera positions, and explode offsets. The viewer is generic, so adding a guide needs no viewer code.
- **One store, two interfaces.** The 3D scene and the page both read and write the same Zustand store (current step, hovered part, selected part, explode mode), so they cannot drift apart.
- **Part names are the contract.** A model's mesh names must match the part names in the data. TypeScript checks the data, and an inspector script checks the 3D files, so a mismatch fails before it reaches a browser.
- **3D loads on demand.** The 3D engine is about 1 MB, so it is a separate file fetched only on guide pages, and warmed up when you hover a guide card.
- **It renders only when something changes**, so an idle scene costs no GPU.
- **Every failure has a fallback.**

| If this goes wrong | The visitor sees |
|---|---|
| WebGL is unavailable | The step's still image |
| The 3D code fails to download | The still image with a message |
| The model fails to load | The still image with a message |
| The graphics context is lost (for example when switching apps) | A message and a Reload button |
| Anything else crashes a page | An error screen with Reload and Home |

## Results

| | Before | After |
|---|---|---|
| JavaScript on the home page (gzipped) | 341 kB | [__ kB] |
| Lighthouse performance, mobile, home | [__] | [__] |
| Idle CPU while viewing a guide | [__] | [__] |

Lighthouse accessibility: [__] on home, [__] on a guide page.

## Accessibility

Skip link, visible focus styles, focus moves to the page content on navigation, one short screen-reader announcement per step change, reduced-motion support, and a still-image mode.

Known limitation: orbiting the 3D scene is not possible from the keyboard. The step list, the parts list, and the still-image mode cover the same information.

## Adding a guide

1. Add the part names to `PART_NAMES` in `src/data/types.ts`
2. Describe the model in `scripts/make-models.mjs` (or export a real model with matching mesh names) and run the script
3. Create `src/data/guides/<name>.ts` with the steps, camera positions, and explode offsets
4. Register it in `src/data/guides/index.ts`
5. Run `node scripts/inspect-glb.mjs public/models/<name>/<name>.glb src/data/guides/<name>.ts`
6. Add step images and run `npm run build`

## Roadmap

- Replace the generated placeholder models with real, optimised ones
- A backend for guides, accounts, and saved progress
- A per-guide preview image when links are shared

## Credits

[List any model or asset credits here. If the repository includes the Khronos sample chair used in the labs, credit it according to its licence, or remove the file before making the repository public.]