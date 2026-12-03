import * as THREE from "three";
import { rng } from "./lowpoly";

// Pixel-art "skin" for the character, painted on canvases at 2x detail
// (16 px per head side). Every face is drawn here; edit the colours or the
// little pixel maps to restyle the character.

export const PX = 0.032; // world units per skin pixel

const P = {
  skin: "#eaae88",
  skinShade: "#d8966f",
  skinDark: "#c98361",
  hair: ["#4a2e1b", "#5a3822", "#6b4429", "#7a5131"],
  brow: "#3e2617",
  beard: "#6a4630",
  stubble: "#b98466",
  mouth: "#8f5845",
  frame: "#1d1d1f",
  white: "#f2f2f2",
  iris: "#2e2a5a",
  irisLight: "#4f4a8f",
  shirt: ["#741d29", "#7a1f2b", "#7f222e", "#761e2a"],
  shirtDark: "#561320",
  logo: "#efe9e6",
  jeans: ["#26262a", "#29292e", "#2c2c31", "#242428"],
  seam: "#3a3a41",
  shoe: "#161616",
  sole: "#ece8e2",
};

const tmp = new THREE.Color();
function vary(hex, r, amount = 0.035) {
  tmp.set(hex).offsetHSL(0, 0, (r() - 0.5) * amount);
  return `#${tmp.getHexString()}`;
}

function canvasTex(w, h, paint) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  const put = (x, y, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, 1, 1);
  };
  paint(put, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return t;
}

const hairPix = r => vary(P.hair[Math.floor(r() * P.hair.length)], r, 0.04);
const fill = (put, w, h, fn) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) put(x, y, fn(x, y));
};

// ---------------------------------------------------------------------------
// Head (16 x 16 per face)
// ---------------------------------------------------------------------------
function headFront(blink) {
  return canvasTex(16, 16, (put, w, h) => {
    const r = rng(7);
    const hairline = [6, 5, 4, 4, 3, 4, 3, 3, 4, 3, 3, 4, 4, 4, 5, 6];
    fill(put, w, h, (x, y) => (y < hairline[x] ? hairPix(r) : vary(P.skin, r, 0.03)));
    // cheek / jaw shading
    for (let y = 10; y < 16; y++) {
      put(0, y, vary(P.skinShade, r));
      put(15, y, vary(P.skinShade, r));
    }
    // brows, one over each lens
    for (const x0 of [2, 10]) for (let x = x0; x < x0 + 4; x++) put(x, 5, P.brow);
    // glasses: two separate frames (cols 1-6 and 9-14), rows 6..9,
    // joined only by a bridge across the top so they read as two eyes.
    for (const x0 of [1, 9]) {
      for (let x = x0; x < x0 + 6; x++) {
        put(x, 6, P.frame);
        put(x, 9, P.frame);
      }
      put(x0, 7, P.frame);
      put(x0, 8, P.frame);
      put(x0 + 5, 7, P.frame);
      put(x0 + 5, 8, P.frame);
      // eye inside each lens: white, iris (2 px, centred), white
      const inner = [x0 + 1, x0 + 2, x0 + 3, x0 + 4];
      if (blink) {
        inner.forEach(x => {
          put(x, 7, vary(P.skin, r));
          put(x, 8, P.brow);
        });
      } else {
        inner.forEach((x, i) => {
          const isIris = i === 1 || i === 2;
          put(x, 7, isIris ? P.iris : P.white);
          put(x, 8, isIris ? P.irisLight : P.white);
        });
        put(x0 + 2, 7, "#1b1838"); // pupil
      }
    }
    put(7, 6, P.frame); // bridge
    put(8, 6, P.frame);
    put(0, 7, P.frame); // temples heading to the ears
    put(15, 7, P.frame);
    // nose
    put(7, 10, P.skinShade);
    put(8, 10, P.skinShade);
    put(7, 11, P.skinDark);
    put(8, 11, P.skinDark);
    // moustache
    for (let x = 5; x < 11; x++) put(x, 12, vary(P.beard, r, 0.05));
    put(4, 13, vary(P.beard, r));
    put(11, 13, vary(P.beard, r));
    // mouth
    for (let x = 6; x < 10; x++) put(x, 13, P.mouth);
    // goatee + stubble
    for (let y = 14; y < 16; y++) for (let x = 5; x < 11; x++) put(x, y, vary(P.beard, r, 0.06));
    for (let y = 11; y < 16; y++)
      for (let x = 1; x < 15; x++) {
        if (x >= 5 && x < 11 && y >= 12) continue;
        if ((y >= 13 || x < 4 || x > 11) && r() < 0.35) put(x, y, vary(P.stubble, r, 0.05));
      }
  });
}

// frontAtLeft: whether the face's left edge is the front of the head.
function headSide(frontAtLeft) {
  return canvasTex(16, 16, (put, w, h) => {
    const r = rng(frontAtLeft ? 11 : 12);
    // hair depth per column, measured from the front of the head
    const depth = [9, 8, 7, 6, 7, 7, 7, 7, 8, 9, 10, 11, 12, 12, 13, 13];
    fill(put, w, h, (x, y) => {
      const c = frontAtLeft ? x : 15 - x;
      return y < depth[c] ? hairPix(r) : vary(P.skin, r, 0.03);
    });
    const at = c => (frontAtLeft ? c : 15 - c);
    // ear
    for (let y = 8; y < 11; y++) for (const c of [6, 7]) put(at(c), y, vary(P.skinShade, r));
    put(at(7), 9, P.skinDark);
    // glasses temple
    for (let c = 0; c < 6; c++) put(at(c), 7, P.frame);
    // stubble along the jaw
    for (let y = 12; y < 16; y++) for (let c = 0; c < 6; c++) if (r() < 0.4) put(at(c), y, vary(P.stubble, r));
  });
}

function headBack() {
  return canvasTex(16, 16, (put, w, h) => {
    const r = rng(13);
    const line = [12, 13, 13, 14, 13, 14, 14, 13, 14, 14, 13, 14, 13, 13, 13, 12];
    fill(put, w, h, (x, y) => (y < line[x] ? hairPix(r) : vary(P.skinShade, r, 0.03)));
  });
}

const headTop = () => canvasTex(16, 16, (put, w, h) => {
  const r = rng(14);
  fill(put, w, h, () => hairPix(r));
});
const headBottom = () => canvasTex(16, 16, (put, w, h) => {
  const r = rng(15);
  fill(put, w, h, () => vary(P.skinShade, r));
});

// ---------------------------------------------------------------------------
// Body (16 wide x 24 tall front/back, 8 deep)
// ---------------------------------------------------------------------------
const shirtPix = r => vary(P.shirt[Math.floor(r() * P.shirt.length)], r, 0.015);

function bodyFront() {
  return canvasTex(16, 24, (put, w, h) => {
    const r = rng(21);
    fill(put, w, h, () => shirtPix(r));
    // crew neck
    for (const [x, y] of [[6, 0], [7, 0], [8, 0], [9, 0], [7, 1], [8, 1]]) put(x, y, vary(P.skin, r));
    for (const [x, y] of [[5, 0], [10, 0], [6, 1], [9, 1], [7, 2], [8, 2]]) put(x, y, P.shirtDark);
    // chevron logo on the left chest (viewer's right)
    // a small diamond over two stacked chevrons
    const logo = [
      [11, 5],
      [9, 7], [10, 8], [11, 9], [12, 8], [13, 7],
      [9, 9], [10, 10], [11, 11], [12, 10], [13, 9],
    ];
    logo.forEach(([x, y]) => put(x, y, P.logo));
    // hem
    for (let x = 0; x < 16; x++) put(x, 23, P.shirtDark);
  });
}

function bodyPlain(seed, hem = true) {
  return (w, h) =>
    canvasTex(w, h, (put) => {
      const r = rng(seed);
      fill(put, w, h, () => shirtPix(r));
      if (hem) for (let x = 0; x < w; x++) put(x, h - 1, P.shirtDark);
    });
}

// ---------------------------------------------------------------------------
// Arms (8 wide x 24 tall each side): short sleeve, then skin.
// ---------------------------------------------------------------------------
function armSide(seed) {
  return canvasTex(8, 24, (put, w, h) => {
    const r = rng(seed);
    fill(put, w, h, (x, y) => {
      if (y < 8) return shirtPix(r);
      if (y === 8) return P.shirtDark;
      if (y > 19) return vary(P.skinShade, r, 0.03);
      return vary(P.skin, r, 0.03);
    });
  });
}
const armTop = () => canvasTex(8, 8, (put, w, h) => {
  const r = rng(31);
  fill(put, w, h, () => shirtPix(r));
});
const armBottom = () => canvasTex(8, 8, (put, w, h) => {
  const r = rng(32);
  fill(put, w, h, () => vary(P.skinShade, r));
});

// ---------------------------------------------------------------------------
// Legs (8 x 24): black jeans and black sneakers with white soles.
// ---------------------------------------------------------------------------
const jeansPix = r => vary(P.jeans[Math.floor(r() * P.jeans.length)], r, 0.015);

function legSide(seed, front, seamAt) {
  return canvasTex(8, 24, (put, w, h) => {
    const r = rng(seed);
    fill(put, w, h, (x, y) => {
      if (y === 23) return P.sole;
      if (y >= 20) return vary(P.shoe, r, 0.02);
      if (y === 19) return vary("#1b1b1e", r, 0.02); // rolled cuff
      return jeansPix(r);
    });
    if (seamAt !== undefined) for (let y = 0; y < 19; y++) put(seamAt, y, P.seam);
    if (front) {
      // white toe cap and laces
      for (let x = 1; x < 7; x++) put(x, 22, P.sole);
      put(3, 20, P.sole);
      put(4, 21, P.sole);
    }
  });
}
const legTop = () => canvasTex(8, 8, (put, w, h) => {
  const r = rng(41);
  fill(put, w, h, () => jeansPix(r));
});
const legBottom = () => canvasTex(8, 8, (put, w, h) => {
  fill(put, w, h, () => P.sole);
});

// ---------------------------------------------------------------------------
// Box helper: BoxGeometry face order is +x, -x, +y, -y, +z (front), -z (back).
// ---------------------------------------------------------------------------
function texturedBox(wPx, hPx, dPx, faces) {
  const mats = faces.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
  return new THREE.Mesh(new THREE.BoxGeometry(wPx * PX, hPx * PX, dPx * PX), mats);
}

export function makeHead() {
  const open = headFront(false);
  const closed = headFront(true);
  // +x is the character's left side; its front (+z) is the texture's left edge.
  const mesh = texturedBox(16, 16, 16, [headSide(true), headSide(false), headTop(), headBottom(), open, headBack()]);
  const frontMat = mesh.material[4];
  return {
    mesh,
    setBlink(v) {
      frontMat.map = v ? closed : open;
    },
  };
}

export function makeBody() {
  const side = bodyPlain(22);
  const top = bodyPlain(23, false);
  return texturedBox(16, 24, 8, [side(8, 24), side(8, 24), top(16, 8), legTop(), bodyFront(), bodyPlain(24)(16, 24)]);
}

export function makeArm(seed) {
  return texturedBox(8, 24, 8, [armSide(seed), armSide(seed + 1), armTop(), armBottom(), armSide(seed + 2), armSide(seed + 3)]);
}

export function makeLeg(seed, inner) {
  // inner: which x face points to the other leg (gets a seam).
  return texturedBox(8, 24, 8, [
    legSide(seed, false, inner > 0 ? undefined : 4),
    legSide(seed + 1, false, inner < 0 ? undefined : 4),
    legTop(),
    legBottom(),
    legSide(seed + 2, true),
    legSide(seed + 3, false, 4),
  ]);
}

// A few loose voxel tufts give the hair its messy, swept-up volume.
export function makeHairTufts() {
  const g = new THREE.Group();
  const r = rng(99);
  const tufts = [
    // [x, z, width, depth, height] in skin pixels from the head-top centre;
    // taller at the front so the hair sweeps up like a messy quiff.
    [-5, 6, 3, 2, 3],
    [-2, 6, 3, 3, 4],
    [1, 6, 3, 2, 3],
    [4, 6, 3, 3, 2],
    [-6, 3, 3, 3, 2],
    [-3, 3, 4, 3, 3],
    [1, 3, 3, 4, 2],
    [5, 2, 3, 3, 1],
    [-4, -1, 4, 3, 1],
    [0, -1, 4, 4, 2],
    [4, -2, 3, 3, 1],
    [-2, -5, 5, 3, 1],
    [3, -5, 3, 3, 1],
  ];
  tufts.forEach(([x, z, sw, sd, hgt]) => {
    const m = new THREE.Mesh(
      new THREE.BoxGeometry(sw * PX, hgt * PX, sd * PX),
      new THREE.MeshStandardMaterial({ color: P.hair[Math.floor(r() * P.hair.length)], roughness: 0.95 })
    );
    m.position.set(x * PX, (hgt / 2) * PX, z * PX);
    g.add(m);
  });
  return g;
}
