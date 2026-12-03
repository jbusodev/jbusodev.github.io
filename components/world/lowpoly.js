import * as THREE from "three";
import { mergeBufferGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Height of the walkable grass surface on every island.
export const GROUND = 0.6;

// Small deterministic PRNG so the world looks the same on every visit.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const range = (rand, a, b) => a + (b - a) * rand();
export const pick = (rand, arr) => arr[Math.floor(rand() * arr.length)];

// ---------------------------------------------------------------------------
// Materials: flat shaded everywhere for the faceted low-poly look.
// ---------------------------------------------------------------------------
const cache = new Map();

export function mat(color, opts = {}) {
  const key = color + "|" + JSON.stringify(opts);
  if (!cache.has(key)) cache.set(key, freshMat(color, opts));
  return cache.get(key);
}

export function freshMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    flatShading: true,
    roughness: 0.85,
    metalness: 0,
    ...opts,
  });
}

export function clearMaterialCache() {
  cache.forEach(m => m.dispose());
  cache.clear();
}

export function mesh(geo, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  return m;
}

export function box(w, h, d, color, x = 0, y = 0, z = 0) {
  return mesh(new THREE.BoxGeometry(w, h, d), mat(color), x, y, z);
}

// Push vertices around randomly. Vertices sharing a position get the same
// offset, so seams and caps never crack open.
export function jitter(geo, amount, rand, { lockTopY = false, yAmount = amount } = {}) {
  const pos = geo.attributes.position;
  const offsets = new Map();
  geo.computeBoundingBox();
  const maxY = geo.boundingBox.max.y;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const key = `${Math.round(x * 1000)}|${Math.round(y * 1000)}|${Math.round(z * 1000)}`;
    let o = offsets.get(key);
    if (!o) {
      o = [(rand() - 0.5) * 2 * amount, (rand() - 0.5) * 2 * yAmount, (rand() - 0.5) * 2 * amount];
      offsets.set(key, o);
    }
    const top = lockTopY && Math.abs(y - maxY) < 1e-4;
    pos.setXYZ(i, x + o[0], top ? y : y + o[1], z + o[2]);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
  return geo;
}

export function textTexture(draw, w = 512, h = 256) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = 4;
  return tex;
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// ---------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------
export function buildSky() {
  const geo = new THREE.SphereGeometry(450, 24, 12);
  const material = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new THREE.Color("#4f9fd6") },
      horizon: { value: new THREE.Color("#ffe3c4") },
      bottom: { value: new THREE.Color("#8fd0d8") },
    },
    vertexShader: `
      varying vec3 vP;
      void main() {
        vP = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform vec3 top; uniform vec3 horizon; uniform vec3 bottom;
      varying vec3 vP;
      void main() {
        float h = vP.y;
        vec3 c = h > 0.0
          ? mix(horizon, top, pow(smoothstep(0.0, 0.55, h), 0.7))
          : mix(horizon, bottom, smoothstep(0.0, -0.2, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  return new THREE.Mesh(geo, material);
}

export function buildOcean() {
  const geo = new THREE.PlaneGeometry(520, 520, 110, 110);
  geo.rotateX(-Math.PI / 2);
  const arr = geo.attributes.position.array;
  const base = Float32Array.from(arr);
  const material = new THREE.MeshStandardMaterial({
    color: "#3aa3c2",
    flatShading: true,
    roughness: 0.3,
    metalness: 0.05,
    transparent: true,
    opacity: 0.9,
  });
  const ocean = new THREE.Mesh(geo, material);
  ocean.receiveShadow = true;
  const update = t => {
    for (let i = 0; i < arr.length; i += 3) {
      const x = base[i];
      const z = base[i + 2];
      arr[i + 1] =
        Math.sin(x * 0.25 + t * 1.1) * 0.1 +
        Math.cos(z * 0.3 + t * 0.9) * 0.08 +
        Math.sin((x + z) * 0.15 + t * 0.6) * 0.06;
    }
    geo.attributes.position.needsUpdate = true;
  };
  update(0);
  return { mesh: ocean, update };
}

// Engineered sea platforms in the spirit of The Venus Project: a garden top,
// a rounded white rim, a white tiered body and a planted terrace at sea level.
export const WHITE = "#f1f3f5";
export const GLASS = "#7ee8fa";

export function buildIsland(radius, seed, palette) {
  const rand = rng(seed);
  const g = new THREE.Group();
  const seg = Math.max(18, Math.round(radius * 3.2));

  const grass = mesh(new THREE.CylinderGeometry(radius, radius, 0.3, seg, 1), mat(palette.grass), 0, GROUND - 0.15, 0);

  const rimGeo = new THREE.TorusGeometry(radius * 1.01, 0.14, 4, seg);
  rimGeo.rotateX(Math.PI / 2);
  const rim = mesh(rimGeo, mat(WHITE), 0, GROUND - 0.02, 0);

  const body = mesh(new THREE.CylinderGeometry(radius * 1.04, radius * 0.96, 1.2, seg, 1), mat("#e3e8ec"), 0, GROUND - 0.75, 0);

  const terrace = mesh(new THREE.CylinderGeometry(radius * 1.3, radius * 1.34, 0.36, seg + 4, 1), mat("#dfe5ea"), 0, 0.3 - 0.18, 0);
  const planterGeo = new THREE.RingGeometry(radius * 1.1, radius * 1.24, seg + 4, 1);
  planterGeo.rotateX(-Math.PI / 2);
  const planter = mesh(planterGeo, mat(palette.grass), 0, 0.31, 0);
  const stripGeo = new THREE.TorusGeometry(radius * 1.31, 0.035, 3, seg + 4);
  stripGeo.rotateX(Math.PI / 2);
  const strip = mesh(stripGeo, mat(GLASS, { emissive: GLASS, emissiveIntensity: 0.8 }), 0, 0.26, 0);
  strip.userData.noShadow = true;

  const underGeo = new THREE.ConeGeometry(radius * 1.3, radius * 0.8, seg, 1);
  underGeo.rotateX(Math.PI);
  const under = mesh(underGeo, mat("#9fb0bb"), 0, -0.06 - radius * 0.4, 0);

  // Round white pavers scattered across the garden.
  for (let i = 0; i < 6; i++) {
    const a = rand() * Math.PI * 2;
    const r = range(rand, radius * 0.2, radius * 0.85);
    const s = mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.04, 10), mat("#f8f9fa"), Math.sin(a) * r, GROUND + 0.01, Math.cos(a) * r);
    s.scale.setScalar(range(rand, 0.8, 1.4));
    g.add(s);
  }
  // Low planted shrubs along the terrace ring.
  for (let i = 0; i < Math.round(radius * 2); i++) {
    const a = (i / Math.round(radius * 2)) * Math.PI * 2 + range(rand, -0.1, 0.1);
    const geo = new THREE.IcosahedronGeometry(range(rand, 0.25, 0.4), 0);
    const b = mesh(geo, mat(pick(rand, ["#5fae4e", "#6cbf55", "#4f9a4a"])), Math.sin(a) * radius * 1.17, 0.42, Math.cos(a) * radius * 1.17);
    b.scale.y = 0.7;
    g.add(b);
  }

  // Foam ring around the platform.
  const foam = new THREE.Mesh(
    new THREE.RingGeometry(radius * 1.34, radius * 1.48, seg + 4, 1),
    new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.35, depthWrite: false })
  );
  foam.rotation.x = -Math.PI / 2;
  foam.position.y = 0.06;
  foam.userData.noShadow = true;

  g.add(grass, rim, body, terrace, planter, strip, under, foam);
  return { group: g, foam };
}

export const bridgeArc = t => Math.sin(Math.PI * Math.min(1, Math.max(0, t))) * 0.45;

// Sleek white walkway with glass balustrades and twin tied arches overhead.
export function buildBridge(a, b) {
  const g = new THREE.Group();
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz);
  g.position.set(a.x, 0, a.z);
  g.rotation.y = Math.atan2(dx, dz); // local +z runs along the bridge

  const n = Math.max(8, Math.round(len / 0.6));
  const segLen = len / n;
  const glass = mat(GLASS, { transparent: true, opacity: 0.32, roughness: 0.1, metalness: 0.1 });
  const glow = mat(GLASS, { emissive: GLASS, emissiveIntensity: 0.9 });
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const y = GROUND + bridgeArc(t);
    const tilt = -Math.atan((bridgeArc((i + 1) / n) - bridgeArc(i / n)) / segLen);
    const deck = box(1.8, 0.14, segLen + 0.02, WHITE, 0, y - 0.07, t * len);
    deck.rotation.x = tilt;
    g.add(deck);
    for (const side of [-1, 1]) {
      const pane = mesh(new THREE.BoxGeometry(0.04, 0.62, segLen), glass, side * 0.86, y + 0.33, t * len);
      pane.rotation.x = tilt;
      pane.userData.noShadow = true;
      g.add(pane);
      const edge = mesh(new THREE.BoxGeometry(0.05, 0.03, segLen + 0.02), glow, side * 0.7, y + 0.005, t * len);
      edge.rotation.x = tilt;
      edge.userData.noShadow = true;
      g.add(edge);
    }
  }
  for (const side of [-1, 1]) {
    const rail = [];
    const arch = [];
    for (let i = 0; i <= 16; i++) {
      const t = i / 16;
      rail.push(new THREE.Vector3(side * 0.86, GROUND + bridgeArc(t) + 0.66, t * len));
      arch.push(new THREE.Vector3(side * 0.98, GROUND + 0.2 + Math.sin(Math.PI * t) * 3.0, t * len));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rail), 24, 0.035, 4), mat(WHITE)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(arch), 32, 0.09, 6), mat(WHITE)));
    // Hangers from the arch down to the deck.
    for (let i = 2; i < 16; i += 2) {
      const t = i / 16;
      const top = GROUND + 0.2 + Math.sin(Math.PI * t) * 3.0;
      const bottom = GROUND + bridgeArc(t) + 0.66;
      if (top - bottom < 0.2) continue;
      g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, top - bottom, 3), mat("#ced4da"), side * 0.95, (top + bottom) / 2, t * len));
    }
  }
  return g;
}

// White dome dwelling with a glass window band and a skylight.
export function dome(rand, r = 1.2) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r * 1.08, r * 1.12, 0.18, 16), mat("#e3e8ec"), 0, 0.09, 0));
  g.add(mesh(new THREE.SphereGeometry(r, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(WHITE), 0, 0.18, 0));
  const band = mesh(
    new THREE.SphereGeometry(r * 1.015, 16, 2, 0, Math.PI * 2, Math.PI * 0.26, Math.PI * 0.12),
    mat(GLASS, { emissive: "#3aa6b9", emissiveIntensity: 0.35, roughness: 0.15, metalness: 0.2 }),
    0,
    0.18,
    0
  );
  g.add(band);
  g.add(mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.25, 0.12, 10), mat(GLASS, { emissive: GLASS, emissiveIntensity: 0.6 }), 0, 0.18 + r, 0));
  g.add(box(r * 0.5, r * 0.62, 0.12, "#9fb0bb", 0, 0.18 + r * 0.31, r * 0.97));
  g.rotation.y = rand() * Math.PI * 2;
  return g;
}

// Vertical-axis wind turbine: returns { group, rotor } so the rotor can spin.
export function windTurbine(h = 4.6) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.12, h, 6), mat(WHITE), 0, h / 2, 0));
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.38, 0.2, 10), mat("#e3e8ec"), 0, 0.1, 0));
  const rotor = new THREE.Group();
  rotor.position.y = h - 1.1;
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const blade = box(0.05, 1.7, 0.22, WHITE, Math.sin(a) * 0.48, 0, Math.cos(a) * 0.48);
    blade.rotation.y = a + Math.PI / 2;
    blade.rotation.z = 0.25;
    rotor.add(blade);
    const arm = box(0.04, 0.04, 0.48, "#ced4da", Math.sin(a) * 0.24, 0, Math.cos(a) * 0.24);
    arm.rotation.y = a;
    rotor.add(arm);
  }
  g.add(rotor);
  return { group: g, rotor };
}

// ---------------------------------------------------------------------------
// Nature props
// ---------------------------------------------------------------------------
const GREENS = ["#4f9a4a", "#5fae4e", "#3f8a48", "#6cbf55"];

export function pineTree(rand, s = 1) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.12, 0.18, 0.8, 5), mat("#7a4e2d"), 0, 0.4, 0));
  const green = pick(rand, GREENS);
  for (let i = 0; i < 3; i++) {
    const geo = new THREE.ConeGeometry(0.95 - i * 0.24, 1.1, 6);
    jitter(geo, 0.06, rand);
    const c = mesh(geo, mat(green), 0, 1.05 + i * 0.55, 0);
    c.rotation.y = rand() * Math.PI;
    g.add(c);
  }
  g.scale.setScalar(s);
  return g;
}

export function roundTree(rand, s = 1) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.1, 5), mat("#7a4e2d"), 0, 0.55, 0));
  const blossom = rand() < 0.25;
  const color = blossom ? pick(rand, ["#f4a6b8", "#f7c1cf"]) : pick(rand, GREENS);
  const geo = new THREE.IcosahedronGeometry(0.85, 0);
  jitter(geo, 0.12, rand);
  g.add(mesh(geo, mat(color), 0, 1.6, 0));
  const geo2 = new THREE.IcosahedronGeometry(0.5, 0);
  jitter(geo2, 0.08, rand);
  g.add(mesh(geo2, mat(color), 0.45, 1.25, 0.2));
  g.scale.setScalar(s);
  return g;
}

export function rock(rand, s = 1) {
  const geo = new THREE.DodecahedronGeometry(0.45, 0);
  jitter(geo, 0.1, rand);
  const m = mesh(geo, mat(pick(rand, ["#9aa1a6", "#8a9196", "#a9adb0"])));
  m.scale.set(s, s * range(rand, 0.5, 0.8), s);
  m.rotation.y = rand() * Math.PI;
  return m;
}

export function flower(rand) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 3), mat("#4f8f3a"), 0, 0.15, 0));
  g.add(mesh(new THREE.OctahedronGeometry(0.08, 0), mat(pick(rand, ["#ffd166", "#ef476f", "#ffffff", "#c77dff"])), 0, 0.32, 0));
  return g;
}

export function grassTuft(rand) {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const c = mesh(new THREE.ConeGeometry(0.06, 0.35, 3), mat("#6cbf55"), range(rand, -0.1, 0.1), 0.17, range(rand, -0.1, 0.1));
    c.rotation.z = range(rand, -0.3, 0.3);
    g.add(c);
  }
  return g;
}

export function cloud(rand) {
  const g = new THREE.Group();
  const m = mat("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.25 });
  const n = 3 + Math.floor(rand() * 3);
  for (let i = 0; i < n; i++) {
    const geo = new THREE.IcosahedronGeometry(range(rand, 1.2, 2.2), 0);
    const p = mesh(geo, m, (i - n / 2) * 1.6 + range(rand, -0.4, 0.4), range(rand, -0.3, 0.5), range(rand, -0.8, 0.8));
    p.scale.y = 0.7;
    g.add(p);
  }
  g.traverse(o => (o.userData.noShadow = true));
  return g;
}

export function bird() {
  const g = new THREE.Group();
  const body = mesh(new THREE.ConeGeometry(0.12, 0.6, 4), mat("#f8f9fa"));
  body.rotation.x = Math.PI / 2;
  g.add(body);
  const wings = [];
  for (const side of [-1, 1]) {
    const pivot = new THREE.Group();
    const wing = box(0.7, 0.03, 0.25, "#e9ecef", side * 0.35, 0, 0);
    pivot.add(wing);
    g.add(pivot);
    wings.push({ pivot, side });
  }
  g.userData.wings = wings;
  g.traverse(o => (o.userData.noShadow = true));
  return g;
}

export function makeArrow() {
  const g = new THREE.Group();
  const shaft = mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 4), mat("#c49a6c"), 0, 0, 0.45);
  shaft.rotation.x = Math.PI / 2;
  const tip = mesh(new THREE.ConeGeometry(0.04, 0.12, 4), mat("#9aa1a6", { metalness: 0.5, roughness: 0.4 }), 0, 0, 0.94);
  tip.rotation.x = Math.PI / 2;
  g.add(shaft, tip);
  g.add(box(0.12, 0.006, 0.14, "#e63946", 0, 0, 0.08));
  g.add(box(0.006, 0.12, 0.14, "#e63946", 0, 0, 0.08));
  return g;
}

export function disposeObject(root) {
  root.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach(m => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
}

// Collapse every mesh under `root` into one mesh per material. Big draw-call
// saver for static scenery (bridges, trees, rocks, island bases).
export function mergeStatic(root) {
  root.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
  const buckets = new Map();
  const meshes = [];
  root.traverse(o => {
    if (o.isMesh && !o.userData.keep) meshes.push(o);
  });
  for (const m of meshes) {
    const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
    for (const name of Object.keys(geo.attributes)) {
      if (!["position", "normal", "uv"].includes(name)) geo.deleteAttribute(name);
    }
    if (!geo.attributes.uv) {
      geo.setAttribute("uv", new THREE.Float32BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2));
    }
    geo.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
    const key = m.material.uuid + (m.userData.noShadow ? "|ns" : "");
    if (!buckets.has(key)) buckets.set(key, { material: m.material, noShadow: m.userData.noShadow, geos: [] });
    buckets.get(key).geos.push(geo);
    m.geometry.dispose();
    m.parent.remove(m);
  }
  const empties = [];
  root.traverse(o => o !== root && o.type === "Group" && o.children.length === 0 && empties.push(o));
  empties.forEach(o => o.parent && o.parent.remove(o));
  for (const b of buckets.values()) {
    const merged = mergeBufferGeometries(b.geos, false);
    b.geos.forEach(g => g.dispose());
    const mesh = new THREE.Mesh(merged, b.material);
    mesh.userData.noShadow = b.noShadow;
    root.add(mesh);
  }
  return root;
}
