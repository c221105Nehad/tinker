# Tinker

Interactive repair and assembly guides, built step by step. Phase 0 is a DOM-only foundation; a 3D viewer (React Three Fiber) is planned for the next phases.

**Live:** https://YOUR-URL.vercel.app

## Features (Phase 0)

- Chair assembly guide with 5 steps
- Step list, Previous/Next controls, and arrow-key navigation
- Per-step tool list and "parts involved" list
- Responsive layout: three columns on desktop, single column with a scrolling step row on mobile
- Accessibility: skip link, visible focus styles, screen-reader step announcements, reduced-motion support

## Tech stack

React, TypeScript, Vite, Tailwind CSS 3, Zustand

## Run locally

```bash
npm install
npm run dev
```

Other commands: `npm run build`, `npm run preview`, `npm run lint`.

## Project structure

```
src/
  data/           # types.ts and guide data (guides/chair.ts)
  stores/         # viewerStore.ts, the shared Zustand store
  components/
    ui/           # Button, DifficultyBadge, StepList, StepControls, ToolList
    sections/     # GuideViewer
  styles/         # index.css
scripts/          # make-placeholders.mjs (generates placeholder step images)
```

## Design notes

The Zustand store holds the current step as an index, and the step is always derived from the guide. The DOM and (later) the 3D scene both read from this one store, so they can't drift out of sync.

## Roadmap

- [x] Phase 0: DOM-only foundation
- [ ] Phase 1: 3D fundamentals
- [ ] Phase 2: 3D viewer integration
- [ ] Phase 3: Part highlighting, per-step camera, exploded view
- [ ] Phase 4: More guides, search, categories
- [ ] Phase 5: Performance and launch
