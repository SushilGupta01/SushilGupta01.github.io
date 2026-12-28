# Portfolio of Sushil Kumar Gupta

**Live: <https://sushilgupta01.github.io>**

React, TypeScript, Vite, Tailwind CSS and Motion. Every page is prerendered to plain HTML, so it can be hosted anywhere that serves files.

## Run it

Needs Node 20.19 or newer.

```bash
npm install
npm run dev        # http://localhost:5173, reloads as you edit
npm run build      # type-checks, builds and prerenders into dist/
npm run preview    # serves dist/ at http://localhost:4173
```

## Change the words

Almost all text about you is in [`src/content.ts`](src/content.ts): intro, jobs, projects, links, skills, timeline, results. Search it for `EDIT` to find the things only you can fill in. The three case studies are written in `src/pages/`.

To replace a résumé, overwrite the PDF in `public/resume/` and keep its file name.

## Publishing

The site is live at <https://sushilgupta01.github.io>, hosted free on GitHub Pages. Every push to `main` rebuilds and publishes it through `.github/workflows/deploy.yml`, which takes a minute or two:

```bash
git add -A
git commit -m "Describe the change"
git push
```

To use your own domain, add it under Settings, Pages in the repository, and put the new address in `site.url` in `src/content.ts`. To host under a sub-path instead, build with `BASE_PATH=/name/ npm run build`.

## Where things are

```
src/content.ts            all editable copy
src/pages/                home, three case studies, 404
src/components/terrain/   the mountain range (WebGL2, no 3D library), night sky and audio
src/components/home/      the sections of the home page
src/components/captions/  the caption explorer
src/components/alumnihub/ the city whose windows are API routes, and the full route list
src/components/charts/    line charts used in the case studies
src/data/generated/       measured data, written by scripts/data/
scripts/prerender.mjs     turns the build into finished HTML
```

## The look

One night in the mountains, scrolled into sunrise. Colours and the type scale are at the top of `src/styles.css`. Everything is set in Mona Sans, a variable font: wide and heavy for headlines, normal width for reading. In the hero, the letters nearest the pointer widen.

`public/og.jpg` is a 1200 by 630 screenshot of the hero. Retake it if you change the headline.

## Where the data comes from

The charts, the sound and the captions all come from real data.

- The hills, the sound and the bearing charts come from the NASA IMS recordings and the results in the `bearing-health-monitoring` repository. Rebuild with `python scripts/data/build_signal.py <bearing-project> .` from that project's virtualenv.
- The caption, its confidence and its alternatives are the trained model's output for the portrait. Rebuild with `python scripts/data/build_captions.py <caption-project> <photo> src/data/generated/captions.json` from that project's virtualenv.
- The AlumniHub route map was read from the TypeScript version's route files and checked against a running server. The screenshots show its demo data.

## Accessibility

Keyboard reachable throughout. With reduced motion switched on, the opening scene stops being pinned and the hills and chart are simply stacked. Without WebGL2 or JavaScript, a drawn version of the range takes its place. Text and controls are real HTML; drawings carry descriptions.
