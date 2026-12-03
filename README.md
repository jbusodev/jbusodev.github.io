# Jonathan Buso · 3D portfolio

A 3D portfolio built as a small circular sea city inspired by The Venus Project. A pixel-art character walks between island platforms that each show a project area or interest: web projects, archery, video games, music production and writing.

Everything in the scene is generated in code with [Three.js](https://threejs.org/). No 3D model files are loaded. The site is available in English, French, German and Spanish.

Live at **https://jbusodev.github.io/**.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # static export to out/
npm start        # serve out/ locally
```

Node 18.18 or newer.

## Deploy

Pushing to `master` runs `.github/workflows/pages.yml`, which builds the static export and publishes it to GitHub Pages. In the repo settings, Pages → Source must be set to **GitHub Actions**.

## Languages

- English is served at `/`, the others at `/fr/`, `/de/` and `/es/`, each pre-rendered with its own `lang`, canonical URL and hreflang links.
- On a first visit to `/`, `public/lang-redirect.js` sends French, German and Spanish browsers to their page. A language picked in the header switcher is saved and always wins.
- To add a language: copy `i18n/en.js`, translate it, register it in `i18n/index.js` (`LOCALES`, `LOCALE_NAMES`, `LOCALE_TAGS`), add it to `public/lang-redirect.js` and `public/sitemap.xml`.

## Where things live

- `i18n/base.js`: language-neutral data (colours, island positions, links, project stacks).
- `i18n/en.js`, `fr.js`, `de.js`, `es.js`: every visible string, per language.
- `components/world/World.js`: scene setup, camera, walking and routing, the monorail.
- `components/world/props.js`: what stands on each island (city core, archery range, studio, library, workshop, game den).
- `components/world/lowpoly.js`: shared builders for platforms, bridges, domes, turbines and trees.
- `components/world/character.js` and `skin.js`: the character, its poses and its pixel-art skin.
- `components/Portfolio.js`, `components/Page.js`, `pages/index.css`: the page UI, head tags and styles.
- `pages/_document.js`: `lang` attribute, Content-Security-Policy and icons.

## Controls

The menu buttons and floating labels beam the character straight to an island (instant with reduced motion). Clicking an island in the scene walks there across the bridges; trips are sped up to take at most about 3 seconds. Drag to orbit, scroll to zoom, and use WASD or the arrow keys to roam. A skip link opens a text-only version of the whole portfolio.
