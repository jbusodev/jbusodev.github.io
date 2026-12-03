# Jonathan Buso · Low-poly portfolio

A 3D portfolio built as a small circular sea city inspired by The Venus Project. A box-built character walks between island platforms that each show a project area or interest: web projects, archery, video games, music production and writing.

Everything in the scene is generated in code with [Three.js](https://threejs.org/). No 3D model files are loaded.

## Run it

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Where things live

- `components/world/content.js`: all text, links, projects, the book and the SoundCloud profile. Each project becomes a floating screen on the Workshop island.
- `components/world/World.js`: scene setup, camera, walking and routing, the monorail.
- `components/world/props.js`: what stands on each island (city core, archery range, studio, library, workshop, game den).
- `components/world/lowpoly.js`: shared builders for platforms, bridges, domes, turbines and trees.
- `components/world/character.js`: the character and its poses.
- `components/Portfolio.js` and `pages/index.css`: the page UI around the 3D view.

## Controls

Click an island, a label or a button to walk there. Drag to orbit, scroll to zoom, and use WASD or the arrow keys to roam.
