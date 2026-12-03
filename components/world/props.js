import * as THREE from "three";
import { GROUND, WHITE, GLASS, dome, mergeStatic, mat, freshMat, box, mesh, rng, range, pick, jitter, textTexture, roundRect, makeArrow } from "./lowpoly";

// Every builder works in the island's local frame: +z points back toward the
// hub, so the character stands near +z and faces the props at -z.
// Each returns { group, colliders, stand, update(ctx) }.

const Y = GROUND;

// ---------------------------------------------------------------------------
// Home: a circular city core in the spirit of The Venus Project. A central
// tower with saucer decks rises from a garden ring; a circular walkway links
// every bridge; dome dwellings sit between the spokes.
// ---------------------------------------------------------------------------
export const HUB_RING = 4.2;

export function buildHub({ destinations }) {
  const g = new THREE.Group();
  const colliders = [];
  const polar = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r, Math.cos((deg * Math.PI) / 180) * r];

  // Circular walkway
  const walkGeo = new THREE.RingGeometry(HUB_RING - 0.7, HUB_RING + 0.7, 48, 1);
  walkGeo.rotateX(-Math.PI / 2);
  g.add(mesh(walkGeo, mat("#f8f9fa"), 0, Y + 0.012, 0));
  for (const r of [HUB_RING - 0.7, HUB_RING + 0.7]) {
    const edgeGeo = new THREE.TorusGeometry(r, 0.03, 3, 64);
    edgeGeo.rotateX(Math.PI / 2);
    const edge = mesh(edgeGeo, mat(GLASS, { emissive: GLASS, emissiveIntensity: 0.9 }), 0, Y + 0.03, 0);
    edge.userData.noShadow = true;
    g.add(edge);
  }

  // Central tower
  const tower = new THREE.Group();
  tower.position.y = Y;
  tower.add(mesh(new THREE.CylinderGeometry(2.4, 2.6, 0.35, 24), mat("#e3e8ec"), 0, 0.17, 0));
  const gardenGeo = new THREE.TorusGeometry(2.05, 0.32, 4, 24);
  gardenGeo.rotateX(Math.PI / 2);
  tower.add(mesh(gardenGeo, mat("#5fae4e"), 0, 0.42, 0));
  tower.add(mesh(new THREE.SphereGeometry(1.6, 16, 6, 0, Math.PI * 2, 0, Math.PI / 2), mat(WHITE), 0, 0.35, 0));
  tower.add(mesh(new THREE.CylinderGeometry(0.45, 0.75, 9.5, 12), mat(WHITE), 0, 4.9, 0));
  const decks = [
    [3.4, 2.0],
    [6.0, 1.6],
    [8.3, 1.15],
  ];
  decks.forEach(([h, r]) => {
    tower.add(mesh(new THREE.CylinderGeometry(r, r * 0.35, 0.45, 20), mat(WHITE), 0, h, 0));
    tower.add(mesh(new THREE.CylinderGeometry(r * 0.98, r * 0.98, 0.18, 20), mat(GLASS, { emissive: "#3aa6b9", emissiveIntensity: 0.5, roughness: 0.15 }), 0, h + 0.3, 0));
    tower.add(mesh(new THREE.CylinderGeometry(r * 0.9, r, 0.08, 20), mat("#e3e8ec"), 0, h + 0.43, 0));
  });
  tower.add(mesh(new THREE.SphereGeometry(0.5, 12, 6), mat(WHITE), 0, 9.8, 0));
  tower.add(mesh(new THREE.CylinderGeometry(0.03, 0.05, 1.6, 4), mat("#ced4da"), 0, 10.9, 0));
  g.add(mergeStatic(tower));
  const beacon = mesh(new THREE.OctahedronGeometry(0.16, 0), freshMat(GLASS, { emissive: GLASS, emissiveIntensity: 1 }), 0, Y + 11.8, 0);
  beacon.userData.noShadow = true;
  g.add(beacon);
  colliders.push({ x: 0, z: 0, r: 2.6 });

  // Glowing light rings that drift up and down the tower.
  const halos = [];
  for (let i = 0; i < 3; i++) {
    const haloGeo = new THREE.TorusGeometry(0.85, 0.04, 3, 24);
    haloGeo.rotateX(Math.PI / 2);
    const halo = mesh(haloGeo, freshMat(GLASS, { emissive: GLASS, emissiveIntensity: 1, transparent: true, opacity: 0.8 }), 0, Y + 1, 0);
    halo.userData.noShadow = true;
    halo.userData.phase = i / 3;
    g.add(halo);
    halos.push(halo);
  }

  // Dome dwellings between the bridges (skipping the camera side).
  const rand = rng(11);
  const bridgeAngles = destinations.map(d => (Math.atan2(d.pos.x, d.pos.z) * 180) / Math.PI);
  const sorted = [...bridgeAngles].map(a => (a + 360) % 360).sort((a, b) => a - b);
  sorted.forEach((a, i) => {
    const next = sorted[(i + 1) % sorted.length] + (i === sorted.length - 1 ? 360 : 0);
    const mid = (a + next) / 2;
    const m = ((mid % 360) + 360) % 360;
    if (m < 20 || m > 340) return; // keep the view from the camera open
    const [x, z] = polar(mid, 6.1);
    const d = dome(rand, 0.95);
    d.position.set(x, Y, z);
    d.rotation.y = (mid * Math.PI) / 180 + Math.PI;
    g.add(mergeStatic(d));
    colliders.push({ x, z, r: 1.15 });
  });

  // Reflecting pool with a fountain on the camera side of the ring.
  const [px, pz] = polar(0, 6.2);
  g.add(mesh(new THREE.CylinderGeometry(1.0, 1.05, 0.2, 20), mat(WHITE), px, Y + 0.1, pz));
  g.add(mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.05, 20), mat("#5fc4dc", { roughness: 0.1, metalness: 0.2 }), px, Y + 0.19, pz));
  const jet = mesh(new THREE.ConeGeometry(0.12, 0.9, 6), freshMat("#dff7fd", { transparent: true, opacity: 0.75, emissive: "#9ae6f5", emissiveIntensity: 0.4 }), px, Y + 0.6, pz);
  jet.userData.noShadow = true;
  g.add(jet);
  colliders.push({ x: px, z: pz, r: 1.0 });

  const update = ({ t }) => {
    halos.forEach(h => {
      const k = (t * 0.12 + h.userData.phase) % 1;
      h.position.y = Y + 1 + k * 8.5;
      const s = 1 + Math.sin(k * Math.PI) * 0.4;
      h.scale.set(s, 1, s);
      h.material.opacity = Math.sin(k * Math.PI) * 0.85;
    });
    beacon.rotation.y = t * 1.5;
    beacon.material.emissiveIntensity = 0.6 + Math.sin(t * 3) * 0.4;
    jet.scale.set(1, 0.85 + Math.sin(t * 6) * 0.12, 1);
  };

  return { group: g, colliders, stand: { x: 0, z: HUB_RING }, standYaw: 0, update };
}

// ---------------------------------------------------------------------------
// Archery range
// ---------------------------------------------------------------------------
function target() {
  const t = new THREE.Group();
  for (const side of [-1, 1]) {
    const leg = box(0.1, 2.2, 0.1, "#7f5539", side * 0.5, 1.0, -0.25);
    leg.rotation.z = side * 0.18;
    leg.rotation.x = 0.15;
    t.add(leg);
  }
  const back = box(0.08, 1.8, 0.08, "#7f5539", 0, 0.9, -0.6);
  back.rotation.x = -0.35;
  t.add(back);
  const rings = [
    [0.92, "#d9b26f", 0.25],
    [0.85, "#f8f9fa", 0.28],
    [0.68, "#222222", 0.3],
    [0.5, "#3a86ff", 0.32],
    [0.33, "#e63946", 0.34],
    [0.16, "#ffbe0b", 0.36],
  ];
  rings.forEach(([r, c, depth]) => {
    const geo = new THREE.CylinderGeometry(r, r, depth, 12);
    geo.rotateX(Math.PI / 2);
    t.add(mesh(geo, mat(c), 0, 1.4, 0));
  });
  return t;
}

export function buildArchery() {
  const g = new THREE.Group();
  const colliders = [];

  const main = target();
  main.position.set(0, Y, -4);
  g.add(mergeStatic(main));
  colliders.push({ x: 0, z: -4, r: 0.9 });
  const targetCenterLocal = new THREE.Vector3(0, Y + 1.4, -4 + 0.19);

  const side = target();
  side.position.set(3.1, Y, -2.4);
  side.rotation.y = -0.7;
  side.scale.setScalar(0.85);
  g.add(mergeStatic(side));
  colliders.push({ x: 3.1, z: -2.4, r: 0.8 });

  // Hay bales
  const hayRand = rng(5);
  [
    [-2.6, -3.2],
    [-3.3, -2.2],
    [-2.9, -2.7, 1],
  ].forEach(([x, z, top]) => {
    const h = box(1.1, 0.6, 0.7, "#e9c46a", x, Y + 0.3 + (top ? 0.6 : 0), z);
    h.rotation.y = range(hayRand, -0.4, 0.4);
    g.add(h);
  });
  colliders.push({ x: -2.9, z: -2.7, r: 1.1 });

  // Arrow barrel
  const barrel = new THREE.Group();
  barrel.position.set(-1.7, Y, 0.9);
  barrel.add(mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.8, 8), mat("#8d5a3b"), 0, 0.4, 0));
  barrel.add(mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.06, 8), mat("#495057"), 0, 0.6, 0));
  for (let i = 0; i < 5; i++) {
    const a = makeArrow();
    a.position.set(Math.sin(i * 1.3) * 0.12, 0.3, Math.cos(i * 1.3) * 0.12);
    a.rotation.x = -Math.PI / 2 + range(hayRand, -0.2, 0.2);
    a.rotation.y = range(hayRand, -0.2, 0.2);
    barrel.add(a);
  }
  g.add(mergeStatic(barrel));
  colliders.push({ x: -1.7, z: 0.9, r: 0.4 });

  // Wind flag
  const flagPole = mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 5), mat("#dee2e6"), 2.4, Y + 1.7, 1.4);
  g.add(flagPole);
  const flagGeo = new THREE.ConeGeometry(0.3, 1.1, 3);
  flagGeo.rotateZ(-Math.PI / 2);
  flagGeo.translate(0.55, 0, 0);
  const flag = mesh(flagGeo, mat("#e63946"), 2.4, Y + 3.1, 1.4);
  flag.scale.z = 0.15;
  g.add(flag);
  colliders.push({ x: 2.4, z: 1.4, r: 0.2 });

  // Shooting line
  g.add(box(2.4, 0.03, 0.12, "#f8f9fa", 0, Y + 0.015, 0.7));

  const flying = [];
  const stuck = [];
  let cycle = 0;
  let released = false;
  const tmpA = new THREE.Vector3();
  const tmpB = new THREE.Vector3();
  const tmpDir = new THREE.Vector3();

  const update = ({ t, dt, active, character, scene }) => {
    flag.rotation.y = Math.sin(t * 1.7) * 0.35 + 0.3;
    flag.scale.y = 1 + Math.sin(t * 6) * 0.08;

    if (active) {
      cycle += dt;
      const T = 2.6;
      if (cycle > T) {
        cycle = 0;
        released = false;
      }
      if (cycle < 0.35) character.draw = 0;
      else if (cycle < 1.3) character.draw = 1 - Math.pow(1 - (cycle - 0.35) / 0.95, 3);
      else if (cycle < 1.8) character.draw = 1;
      else character.draw = Math.max(0, character.draw - dt * 12);
      character.setArrowVisible(cycle < 1.8);

      if (cycle >= 1.8 && !released) {
        released = true;
        const from = character.getNockWorld(new THREE.Vector3());
        const centre = g.localToWorld(targetCenterLocal.clone());
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()) * 0.45;
        const right = new THREE.Vector3(1, 0, 0).applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
        const hit = centre.add(right.multiplyScalar(Math.cos(a) * r)).add(new THREE.Vector3(0, Math.sin(a) * r, 0));
        const dir = hit.clone().sub(from).normalize();
        const end = hit.clone().addScaledVector(dir, -0.85);
        const arrow = makeArrow();
        arrow.position.copy(from);
        scene.add(arrow);
        flying.push({ arrow, from, end, dir, k: 0 });
      }
    } else {
      cycle = 0;
      released = false;
    }

    for (let i = flying.length - 1; i >= 0; i--) {
      const f = flying[i];
      f.k = Math.min(1, f.k + dt / 0.32);
      const arc = Math.sin(f.k * Math.PI) * 0.25;
      tmpA.copy(f.from).lerp(f.end, f.k);
      tmpA.y += arc;
      const k2 = Math.min(1, f.k + 0.02);
      tmpB.copy(f.from).lerp(f.end, k2);
      tmpB.y += Math.sin(k2 * Math.PI) * 0.25;
      tmpDir.copy(tmpB).sub(tmpA);
      f.arrow.position.copy(tmpA);
      if (f.k < 1) f.arrow.lookAt(tmpA.clone().add(tmpDir.lengthSq() > 1e-8 ? tmpDir : f.dir));
      else f.arrow.lookAt(f.arrow.position.clone().add(f.dir));
      if (f.k >= 1) {
        flying.splice(i, 1);
        stuck.push(f.arrow);
        f.arrow.userData.wobble = 0.35;
        if (stuck.length > 6) {
          const old = stuck.shift();
          scene.remove(old);
        }
      }
    }
    stuck.forEach(a => {
      if (a.userData.wobble > 0) {
        a.userData.wobble -= dt;
        a.rotation.z += Math.sin(t * 60) * a.userData.wobble * 0.05;
      }
    });
  };


  return { group: g, colliders, stand: { x: 0, z: 1.5 }, update };
}

// ---------------------------------------------------------------------------
// Music studio
// ---------------------------------------------------------------------------
function noteMesh(material) {
  const n = new THREE.Group();
  const head = mesh(new THREE.IcosahedronGeometry(0.13, 0), material);
  head.scale.set(1.2, 0.85, 0.7);
  const stem = mesh(new THREE.BoxGeometry(0.035, 0.45, 0.035), material, 0.13, 0.22, 0);
  const flagM = mesh(new THREE.BoxGeometry(0.16, 0.05, 0.035), material, 0.2, 0.42, 0);
  flagM.rotation.z = -0.5;
  n.add(head, stem, flagM);
  n.traverse(o => (o.userData.noShadow = true));
  return n;
}

export function buildMusic() {
  const g = new THREE.Group();
  const colliders = [];

  // Synth on an X stand
  const synth = new THREE.Group();
  synth.position.set(0, Y, 0.8);
  for (const s of [-1, 1]) {
    const leg = box(0.06, 1.15, 0.06, "#343a40", s * 0.55, 0.48, 0);
    leg.rotation.x = s * 0.5;
    synth.add(leg);
  }
  synth.add(box(1.7, 0.12, 0.5, "#2b2d42", 0, 0.98, 0));
  synth.add(box(1.7, 0.1, 0.12, "#3d405b", 0, 1.06, -0.2));
  for (let i = 0; i < 14; i++) synth.add(box(0.1, 0.04, 0.28, "#f8f9fa", -0.68 + i * 0.105, 1.05, 0.08));
  [0, 1, 3, 4, 5, 7, 8, 10, 11, 12].forEach(i => synth.add(box(0.06, 0.05, 0.16, "#111111", -0.63 + i * 0.105, 1.08, 0.02)));
  const knobCols = ["#f72585", "#4cc9f0", "#ffd166", "#7209b7"];
  for (let i = 0; i < 6; i++) {
    synth.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.06, 6), mat(knobCols[i % 4]), -0.65 + i * 0.12, 1.13, -0.2));
  }
  const screenMat = mat("#4cc9f0", { emissive: "#4cc9f0", emissiveIntensity: 0.8 });
  synth.add(mesh(new THREE.BoxGeometry(0.4, 0.02, 0.08), screenMat, 0.5, 1.12, -0.2));
  g.add(mergeStatic(synth));
  colliders.push({ x: 0, z: 0.75, r: 0.35 });

  // Speakers
  const woofers = [];
  for (const s of [-1, 1]) {
    const sp = new THREE.Group();
    sp.position.set(s * 2.1, Y, 0.1);
    sp.rotation.y = -s * 0.35;
    sp.add(box(0.95, 1.7, 0.8, "#212529", 0, 0.85, 0));
    const wGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.08, 10);
    wGeo.rotateX(Math.PI / 2);
    const woofer = mesh(wGeo, mat("#495057"), 0, 0.6, 0.41);
    const capGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.06, 8);
    capGeo.rotateX(Math.PI / 2);
    woofer.add(mesh(capGeo, mat("#adb5bd"), 0, 0, 0.04));
    sp.add(woofer);
    const tGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.06, 8);
    tGeo.rotateX(Math.PI / 2);
    sp.add(mesh(tGeo, mat("#6c757d"), 0, 1.3, 0.41));
    woofers.push(woofer);
    g.add(sp);
    colliders.push({ x: s * 2.1, z: 0.1, r: 0.65 });
  }

  // Equaliser wall
  const bars = [];
  const barCols = ["#f72585", "#b5179e", "#7209b7", "#560bad", "#480ca8", "#3a0ca3", "#3f37c9", "#4361ee", "#4895ef", "#4cc9f0"];
  barCols.forEach((c, i) => {
    const b = mesh(new THREE.BoxGeometry(0.32, 1, 0.32), mat(c, { emissive: c, emissiveIntensity: 0.45 }), -2.25 + i * 0.5, Y, -2.8);
    b.geometry.translate(0, 0.5, 0);
    g.add(b);
    bars.push(b);
  });
  colliders.push({ x: 0, z: -2.8, r: 0.4 }, { x: -1.5, z: -2.8, r: 0.4 }, { x: 1.5, z: -2.8, r: 0.4 });

  // Giant spinning vinyl
  const vinyl = new THREE.Group();
  vinyl.position.set(0, Y + 4.2, -3.2);
  const discGeo = new THREE.CylinderGeometry(1.3, 1.3, 0.06, 18);
  discGeo.rotateX(Math.PI / 2);
  vinyl.add(mesh(discGeo, mat("#151515", { roughness: 0.3 })));
  const grooveGeo = new THREE.CylinderGeometry(0.95, 0.95, 0.07, 18);
  grooveGeo.rotateX(Math.PI / 2);
  vinyl.add(mesh(grooveGeo, mat("#2b2b2b", { roughness: 0.3 })));
  const labelGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.08, 12);
  labelGeo.rotateX(Math.PI / 2);
  vinyl.add(mesh(labelGeo, mat("#b5179e", { emissive: "#b5179e", emissiveIntensity: 0.3 })));
  g.add(vinyl);

  // Headphones on a stool
  const hp = new THREE.Group();
  hp.position.set(-1.6, Y, 1.9);
  hp.add(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.6, 6), mat("#8d5a3b"), 0, 0.3, 0));
  const bandGeo = new THREE.TorusGeometry(0.2, 0.03, 4, 8, Math.PI);
  hp.add(mesh(bandGeo, mat("#212529"), 0, 0.68, 0));
  for (const s of [-1, 1]) hp.add(box(0.08, 0.16, 0.14, "#f72585", s * 0.2, 0.66, 0));
  g.add(hp);
  colliders.push({ x: -1.6, z: 1.9, r: 0.3 });

  // Floating notes pool
  const notes = [];
  for (let i = 0; i < 14; i++) {
    const m = freshMat(pick(rng(i + 3), ["#f72585", "#4cc9f0", "#ffd166", "#ffffff"]), { transparent: true, opacity: 0, emissiveIntensity: 0.4 });
    m.emissive = m.color.clone();
    const n = noteMesh(m);
    n.visible = false;
    n.userData = { life: 0, material: m, vel: new THREE.Vector3() };
    g.add(n);
    notes.push(n);
  }
  let spawnTimer = 0;
  let lastBeat = 0;

  const update = ({ t, dt, active, beat, playing }) => {
    vinyl.rotation.z = -t * (playing ? 3 : 0.8);
    vinyl.position.y = Y + 4.2 + Math.sin(t * 1.2) * 0.15;
    const kick = Math.pow(1 - beat, 4);
    woofers.forEach(w => w.scale.setScalar(1 + kick * (playing ? 0.3 : 0.08)));
    bars.forEach((b, i) => {
      const energy = playing ? 2.2 : active ? 1.1 : 0.5;
      const h = 0.25 + (Math.sin(t * (3 + i * 0.7) + i * 1.3) * 0.5 + 0.5) * energy * (0.6 + kick * 0.6);
      b.scale.y += (h - b.scale.y) * Math.min(1, dt * 12);
    });
    screenMat.emissiveIntensity = 0.5 + kick * 0.6;

    spawnTimer -= dt;
    const wantSpawn = (active || playing) && (spawnTimer <= 0 || (playing && beat < lastBeat));
    lastBeat = beat;
    if (wantSpawn) {
      spawnTimer = playing ? 0.45 : 0.7;
      const n = notes.find(x => !x.visible);
      if (n) {
        n.visible = true;
        n.userData.life = 0;
        n.position.set(range(Math.random, -0.6, 0.6), Y + 1.3, 0.8);
        n.userData.vel.set(range(Math.random, -0.4, 0.4), range(Math.random, 0.9, 1.4), range(Math.random, -0.5, 0.1));
        n.scale.setScalar(range(Math.random, 0.8, 1.3));
      }
    }
    notes.forEach(n => {
      if (!n.visible) return;
      const u = n.userData;
      u.life += dt;
      n.position.addScaledVector(u.vel, dt);
      n.rotation.z = Math.sin(u.life * 4) * 0.3;
      n.rotation.y = u.life;
      const life = u.life / 3;
      u.material.opacity = Math.min(1, u.life * 4) * Math.max(0, 1 - life);
      if (life >= 1) n.visible = false;
    });
  };

  return { group: g, colliders, stand: { x: 0, z: 1.45 }, update };
}

// ---------------------------------------------------------------------------
// Library / writing
// ---------------------------------------------------------------------------
export function buildWriting({ book } = {}) {
  const g = new THREE.Group();
  const colliders = [];
  const rand = rng(77);

  // Stool + desk
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.25, 0.42, 7), mat("#8d5a3b"), 0, Y + 0.21, 1.35));
  const desk = new THREE.Group();
  desk.position.set(0, Y, 0.45);
  desk.add(box(1.9, 0.08, 0.85, "#a26b45", 0, 0.78, 0));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) desk.add(box(0.08, 0.76, 0.08, "#7f5539", sx * 0.85, 0.38, sz * 0.36));
  // open book
  desk.add(box(0.74, 0.03, 0.5, "#6d2e46", 0, 0.835, 0.1));
  for (const s of [-1, 1]) {
    const page = box(0.34, 0.03, 0.46, "#fdf6e3", s * 0.175, 0.86, 0.1);
    page.rotation.z = -s * 0.07;
    desk.add(page);
  }
  // inkwell
  desk.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.1, 6), mat("#1d3557"), 0.62, 0.87, 0.15));
  // stacked books
  ["#e63946", "#2a9d8f", "#e9c46a"].forEach((c, i) => {
    const b = box(0.42, 0.09, 0.3, c, -0.6, 0.865 + i * 0.09, -0.15);
    b.rotation.y = range(rand, -0.3, 0.3);
    desk.add(b);
  });
  // candle
  desk.add(mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.22, 6), mat("#fdf6e3"), 0.7, 0.93, -0.2));
  const flame = mesh(new THREE.ConeGeometry(0.035, 0.12, 5), mat("#ffb703", { emissive: "#ffb703", emissiveIntensity: 1 }), 0.7, 1.11, -0.2);
  flame.userData.noShadow = true;
  desk.add(flame);
  const candleLight = new THREE.PointLight("#ffcf8a", 0.8, 6, 2);
  candleLight.position.set(0.7, 1.3, -0.2);
  desk.add(candleLight);
  g.add(desk);
  colliders.push({ x: 0, z: 0.45, r: 0.5 });

  // Giant inkwell + quill landmark
  const ink = new THREE.Group();
  ink.position.set(-2.4, Y, -2.3);
  ink.add(mesh(new THREE.CylinderGeometry(0.9, 1.0, 1.1, 8), mat("#1d3557"), 0, 0.55, 0));
  ink.add(mesh(new THREE.CylinderGeometry(0.45, 0.6, 0.35, 8), mat("#1d3557"), 0, 1.25, 0));
  ink.add(mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 8), mat("#0b132b"), 0, 1.43, 0));
  const bigQuill = new THREE.Group();
  bigQuill.position.set(0.1, 1.35, 0);
  bigQuill.rotation.z = -0.35;
  bigQuill.rotation.x = 0.1;
  const fGeo = new THREE.OctahedronGeometry(1, 0);
  jitter(fGeo, 0.06, rand);
  const feather = mesh(fGeo, mat("#fdf6e3"), 0, 2.0, 0);
  feather.scale.set(0.14, 1.9, 0.55);
  bigQuill.add(feather);
  bigQuill.add(mesh(new THREE.CylinderGeometry(0.03, 0.05, 3.6, 5), mat("#e9d8a6"), 0, 1.6, 0));
  ink.add(bigQuill);
  g.add(mergeStatic(ink));
  colliders.push({ x: -2.4, z: -2.3, r: 1.05 });

  // Bookshelf
  const shelf = new THREE.Group();
  shelf.position.set(2.3, Y, -1.8);
  shelf.rotation.y = -0.6;
  shelf.add(box(1.6, 2.2, 0.06, "#7f5539", 0, 1.1, -0.2));
  for (const s of [-1, 1]) shelf.add(box(0.06, 2.2, 0.45, "#7f5539", s * 0.8, 1.1, 0));
  const bookCols = ["#e63946", "#457b9d", "#2a9d8f", "#e9c46a", "#f4a261", "#6d597a", "#1d3557", "#bc4749"];
  for (let row = 0; row < 4; row++) {
    const y = 0.05 + row * 0.55;
    shelf.add(box(1.6, 0.05, 0.45, "#7f5539", 0, y, 0));
    let x = -0.72;
    while (x < 0.68) {
      const w = range(rand, 0.07, 0.13);
      const h = range(rand, 0.3, 0.45);
      const b = box(w, h, 0.32, pick(rand, bookCols), x + w / 2, y + 0.025 + h / 2, 0);
      if (rand() < 0.1) b.rotation.z = 0.15;
      shelf.add(b);
      x += w + 0.01;
    }
  }
  g.add(mergeStatic(shelf));
  colliders.push({ x: 2.3, z: -1.8, r: 0.95 });

  // Lamp post
  const lamp = new THREE.Group();
  lamp.position.set(1.6, Y, 3.4);
  lamp.add(mesh(new THREE.CylinderGeometry(0.06, 0.09, 2.6, 5), mat("#343a40"), 0, 1.3, 0));
  lamp.add(mesh(new THREE.OctahedronGeometry(0.22, 0), mat("#ffe8a3", { emissive: "#ffd166", emissiveIntensity: 0.9 }), 0, 2.75, 0));
  lamp.add(mesh(new THREE.ConeGeometry(0.28, 0.2, 4), mat("#343a40"), 0, 3.0, 0));
  g.add(lamp);
  colliders.push({ x: 1.6, z: 3.4, r: 0.2 });

  // The published book, standing tall on a plinth with its cover facing the path.
  let bigBook = null;
  if (book) {
    bigBook = new THREE.Group();
    bigBook.position.set(0.7, Y, -3.5);
    bigBook.rotation.y = -0.55;
    bigBook.add(box(1.9, 0.3, 0.9, "#b08968", 0, 0.15, 0));
    const W = 1.4;
    const H = 2.0;
    const T = 0.32;
    const cover = textTexture(
      (ctx, w, h) => {
        const grd = ctx.createLinearGradient(0, 0, w, h);
        grd.addColorStop(0, "#1d3557");
        grd.addColorStop(1, "#457b9d");
        ctx.fillStyle = grd;
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = "rgba(0,0,0,0.25)";
        ctx.fillRect(0, 0, 26, h);
        ctx.strokeStyle = "#e9c46a";
        ctx.lineWidth = 6;
        ctx.strokeRect(50, 40, w - 90, h - 80);
        ctx.fillStyle = "#f1e3c6";
        ctx.textAlign = "center";
        ctx.font = "bold 40px Georgia, serif";
        const words = book.title.toUpperCase().split(" ");
        let y = 170;
        words.forEach(word => {
          ctx.fillText(word, w / 2 + 12, y);
          y += 52;
        });
        if (book.subtitle) {
          ctx.font = "italic 21px Georgia, serif";
          ctx.fillStyle = "#e9c46a";
          ctx.fillText(book.subtitle, w / 2 + 12, y + 20);
        }
        ctx.fillStyle = "#f1e3c6";
        ctx.font = "28px Georgia, serif";
        ctx.fillText("Jonathan Buso", w / 2 + 12, h - 80);
      },
      360,
      512
    );
    const coverMat = new THREE.MeshStandardMaterial({ map: cover, roughness: 0.7 });
    const plain = mat("#1d3557");
    const pageMat = mat("#fdf6e3");
    // Box faces: +x, -x, +y, -y, +z (cover), -z (back)
    const body = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), [pageMat, plain, pageMat, pageMat, coverMat, plain]);
    body.position.y = 0.3 + H / 2;
    body.rotation.x = -0.05;
    body.userData.keep = true;
    bigBook.add(body);
    g.add(bigBook);
    colliders.push({ x: 0.7, z: -3.5, r: 1.0 });
  }

  // Floating pages
  const pages = [];
  const pageMat = new THREE.MeshStandardMaterial({ color: "#fdf6e3", side: THREE.DoubleSide, flatShading: true });
  for (let i = 0; i < 8; i++) {
    const geo = new THREE.PlaneGeometry(0.36, 0.48, 1, 2);
    const p = mesh(geo, pageMat);
    p.userData = { a: (i / 8) * Math.PI * 2, h: range(rand, -0.4, 0.4), r: range(rand, 1.4, 2.0), s: range(rand, 0.3, 0.6) };
    g.add(p);
    pages.push(p);
  }
  const pageCentre = new THREE.Vector3(0, Y + 3.0, -1.2);

  const update = ({ t, dt, active }) => {
    const f = 1 + Math.sin(t * 17) * 0.15 + Math.sin(t * 5) * 0.08;
    flame.scale.set(f, f * 1.1, f);
    candleLight.intensity = 0.7 + (f - 1) * 0.8;
    pages.forEach((p, i) => {
      const u = p.userData;
      u.a += dt * u.s * (active ? 1.6 : 0.6);
      p.position.set(pageCentre.x + Math.cos(u.a) * u.r, pageCentre.y + u.h + Math.sin(t * 1.3 + i) * 0.2, pageCentre.z + Math.sin(u.a) * u.r);
      p.rotation.set(Math.sin(t * 2 + i) * 0.5, -u.a, Math.cos(t * 1.7 + i) * 0.4);
    });
  };

  return { group: g, colliders, stand: { x: 0, z: 1.35 }, update };
}

// ---------------------------------------------------------------------------
// Projects workshop
// ---------------------------------------------------------------------------
function projectTexture(p, color) {
  return textTexture(
    (ctx, w, h) => {
      const grd = ctx.createLinearGradient(0, 0, w, h);
      grd.addColorStop(0, "#0b1d33");
      grd.addColorStop(1, "#16324f");
      ctx.fillStyle = grd;
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = color;
      ctx.lineWidth = 6;
      roundRect(ctx, 10, 10, w - 20, h - 20, 18);
      ctx.stroke();
      ctx.fillStyle = color;
      ctx.font = "600 26px system-ui, sans-serif";
      ctx.fillText(p.tag.toUpperCase(), 36, 62);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 52px system-ui, sans-serif";
      ctx.fillText(p.title, 36, 128);
      ctx.font = "26px system-ui, sans-serif";
      ctx.fillStyle = "#c8d6e5";
      // Wrap the description.
      const words = p.description.split(" ");
      let line = "";
      let y = 176;
      for (const word of words) {
        const test = line + word + " ";
        if (ctx.measureText(test).width > w - 72 && line) {
          ctx.fillText(line, 36, y);
          line = word + " ";
          y += 34;
          if (y > h - 70) break;
        } else line = test;
      }
      if (y <= h - 70) ctx.fillText(line, 36, y);
      let x = 36;
      (p.stack || []).forEach(s => {
        ctx.font = "600 22px system-ui, sans-serif";
        const tw = ctx.measureText(s).width + 24;
        ctx.fillStyle = "rgba(76,201,240,0.18)";
        roundRect(ctx, x, h - 58, tw, 34, 17);
        ctx.fill();
        ctx.fillStyle = color;
        ctx.fillText(s, x + 12, h - 34);
        x += tw + 10;
      });
    },
    640,
    400
  );
}

export function buildProjects({ projects, color }) {
  const g = new THREE.Group();
  const colliders = [];
  const pickables = [];

  // Standing desk + laptop
  const desk = new THREE.Group();
  desk.position.set(0, Y, 0.8);
  desk.add(box(1.5, 0.07, 0.65, "#adb5bd", 0, 0.98, 0));
  for (const s of [-1, 1]) desk.add(box(0.08, 0.96, 0.5, "#495057", s * 0.65, 0.48, 0));
  desk.add(box(0.62, 0.03, 0.42, "#ced4da", 0, 1.03, 0.02));
  const codeTex = textTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#0b1d33";
      ctx.fillRect(0, 0, w, h);
      const cols = ["#4cc9f0", "#f72585", "#ffd166", "#80ed99", "#c8d6e5"];
      const r = rng(3);
      for (let y = 8; y < h; y += 16) {
        let x = 8 + Math.floor(r() * 4) * 16;
        const n = 1 + Math.floor(r() * 4);
        for (let i = 0; i < n; i++) {
          const len = 16 + r() * 70;
          ctx.fillStyle = pick(r, cols);
          ctx.fillRect(x, y, len, 7);
          x += len + 8;
        }
      }
    },
    256,
    512
  );
  codeTex.wrapS = codeTex.wrapT = THREE.RepeatWrapping;
  codeTex.repeat.set(1, 0.5);
  const screen = new THREE.Group();
  screen.position.set(0, 1.045, -0.19);
  screen.rotation.x = -0.25;
  screen.add(box(0.62, 0.42, 0.02, "#ced4da", 0, 0.21, 0));
  const scr = mesh(new THREE.PlaneGeometry(0.56, 0.36), new THREE.MeshBasicMaterial({ map: codeTex }), 0, 0.21, 0.012);
  scr.userData.noShadow = true;
  screen.add(scr);
  desk.add(screen);
  g.add(desk);
  colliders.push({ x: 0, z: 0.8, r: 0.35 });

  // Floating project screens in an arc in front of the desk
  const panels = [];
  const standZ = 1.45;
  const perRow = Math.min(5, Math.max(1, Math.ceil(projects.length / 2)));
  projects.forEach((p, i) => {
    const row = Math.floor(i / perRow);
    const inRow = Math.min(perRow, projects.length - row * perRow);
    const a = (i - row * perRow - (inRow - 1) / 2) * 0.5;
    const radius = 4.2 + row * 0.4;
    const panel = new THREE.Group();
    panel.position.set(Math.sin(a) * radius, Y + 2.6 + row * 1.5, standZ - Math.cos(a) * radius - 0.3);
    panel.rotation.y = -a;
    const frame = box(2.0, 1.3, 0.08, "#1b263b", 0, 0, -0.05);
    const face = mesh(new THREE.PlaneGeometry(1.9, 1.19), new THREE.MeshBasicMaterial({ map: projectTexture(p, color) }), 0, 0, 0.0);
    face.userData.noShadow = true;
    panel.add(frame, face);
    const glow = mesh(new THREE.BoxGeometry(2.05, 0.05, 0.1), mat(color, { emissive: color, emissiveIntensity: 0.9 }), 0, -0.7, -0.05);
    panel.add(glow);
    panel.userData.project = i;
    panel.userData.baseY = panel.position.y;
    g.add(panel);
    pickables.push(panel);
    panels.push(panel);
  });

  // Server rack with blinking LEDs
  const rack = new THREE.Group();
  rack.position.set(-1.6, Y, -4.6);
  rack.rotation.y = 0.3;
  rack.add(box(0.8, 1.9, 0.7, "#212529", 0, 0.95, 0));
  const leds = [];
  for (let r = 0; r < 6; r++) {
    rack.add(box(0.7, 0.02, 0.02, "#495057", 0, 0.3 + r * 0.27, 0.36));
    for (let c = 0; c < 3; c++) {
      const col = pick(rng(r * 7 + c), ["#80ed99", "#4cc9f0", "#ffd166"]);
      const led = mesh(new THREE.BoxGeometry(0.05, 0.05, 0.02), freshMat(col, { emissive: col, emissiveIntensity: 1 }), -0.25 + c * 0.1, 0.4 + r * 0.27, 0.36);
      led.userData.noShadow = true;
      rack.add(led);
      leds.push(led);
    }
  }
  g.add(rack);
  colliders.push({ x: -1.6, z: -4.6, r: 0.6 });

  // Crystal on a pedestal
  const ped = new THREE.Group();
  ped.position.set(1.8, Y, -4.6);
  ped.add(mesh(new THREE.CylinderGeometry(0.4, 0.55, 0.9, 6), mat("#dee2e6"), 0, 0.45, 0));
  const crystal = mesh(new THREE.OctahedronGeometry(0.55, 0), mat(color, { emissive: color, emissiveIntensity: 0.6, roughness: 0.2, metalness: 0.2 }), 0, 2.0, 0);
  crystal.scale.y = 1.5;
  ped.add(crystal);
  const ring = mesh(new THREE.TorusGeometry(0.9, 0.04, 4, 16), mat("#ffffff", { emissive: color, emissiveIntensity: 0.5 }), 0, 2.0, 0);
  ped.add(ring);
  const crystalLight = new THREE.PointLight(color, 0.7, 7, 2);
  crystalLight.position.y = 2;
  ped.add(crystalLight);
  g.add(ped);
  colliders.push({ x: 1.8, z: -4.6, r: 0.55 });

  let highlighted = -1;
  const update = ({ t, dt, active }) => {
    codeTex.offset.y -= dt * (active ? 0.12 : 0.02);
    panels.forEach((p, i) => {
      p.position.y = p.userData.baseY + Math.sin(t * 1.1 + i * 1.7) * 0.12;
      const s = i === highlighted ? 1.15 : 1;
      p.scale.setScalar(p.scale.x + (s - p.scale.x) * Math.min(1, dt * 8));
    });
    leds.forEach((l, i) => (l.material.emissiveIntensity = Math.sin(t * (3 + (i % 5)) + i * 2.1) > 0.2 ? 1.2 : 0.1));
    crystal.rotation.y = t * 0.8;
    crystal.position.y = 2.0 + Math.sin(t * 1.5) * 0.15;
    ring.rotation.set(Math.PI / 2 + Math.sin(t) * 0.3, t * 0.6, 0);
    ring.position.y = crystal.position.y;
  };

  return {
    group: g,
    colliders,
    stand: { x: 0, z: standZ },
    update,
    pickables,
    setHighlight: i => (highlighted = i),
  };
}

// ---------------------------------------------------------------------------
// Game den: a battle station, an MMO-style watchtower and a three-lane arena
// ---------------------------------------------------------------------------
function screenTexture(kind) {
  return textTexture(
    (ctx, w, h) => {
      ctx.fillStyle = "#0b1d33";
      ctx.fillRect(0, 0, w, h);
      if (kind === "party") {
        // Party frames + chat: the "community" screen.
        const names = ["Tank", "Healer", "You", "Mage", "Hunter"];
        names.forEach((n, i) => {
          const y = 20 + i * 44;
          ctx.fillStyle = "#1b263b";
          ctx.fillRect(16, y, 170, 36);
          ctx.fillStyle = "#80ed99";
          ctx.fillRect(16, y, 170 * (0.55 + ((i * 37) % 45) / 100), 22);
          ctx.fillStyle = "#4cc9f0";
          ctx.fillRect(16, y + 24, 170 * (0.4 + ((i * 53) % 55) / 100), 12);
          ctx.fillStyle = "#ffffff";
          ctx.font = "bold 16px system-ui, sans-serif";
          ctx.fillText(n, 22, y + 17);
        });
        ctx.fillStyle = "rgba(255,255,255,0.08)";
        ctx.fillRect(206, 150, 290, 92);
        const lines = [
          ["#ffd166", "[Guild] gg everyone!"],
          ["#80ed99", "[Party] ready check?"],
          ["#c8d6e5", "[Guild] same time tomorrow"],
          ["#f72585", "[Party] let's go again"],
        ];
        ctx.font = "15px system-ui, sans-serif";
        lines.forEach(([c, t], i) => {
          ctx.fillStyle = c;
          ctx.fillText(t, 214, 172 + i * 20);
        });
        ctx.fillStyle = "#e63946";
        ctx.fillRect(206, 20, 290, 26);
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 15px system-ui, sans-serif";
        ctx.fillText("Raid boss  ·  37%", 214, 38);
        ctx.fillStyle = "#3a0d12";
        ctx.fillRect(206, 50, 290, 10);
        ctx.fillStyle = "#e63946";
        ctx.fillRect(206, 50, 290 * 0.37, 10);
      } else {
        // Three-lane minimap: the "improvement" screen.
        const m = 20;
        const s = h - 2 * m;
        ctx.fillStyle = "#1f5130";
        ctx.fillRect(m, m, s, s);
        ctx.strokeStyle = "#c9b48a";
        ctx.lineWidth = 9;
        ctx.beginPath();
        ctx.moveTo(m + 18, m + s - 18);
        ctx.lineTo(m + 18, m + 18);
        ctx.lineTo(m + s - 18, m + 18);
        ctx.moveTo(m + 18, m + s - 18);
        ctx.lineTo(m + s - 18, m + s - 18);
        ctx.lineTo(m + s - 18, m + 18);
        ctx.moveTo(m + 18, m + s - 18);
        ctx.lineTo(m + s - 18, m + 18);
        ctx.stroke();
        ctx.strokeStyle = "#3a86ff";
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(m + 8, m + 8);
        ctx.lineTo(m + s - 8, m + s - 8);
        ctx.stroke();
        ctx.fillStyle = "#4cc9f0";
        ctx.beginPath();
        ctx.arc(m + 22, m + s - 22, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#e63946";
        ctx.beginPath();
        ctx.arc(m + s - 22, m + 22, 14, 0, Math.PI * 2);
        ctx.fill();
        const x0 = m + s + 20;
        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 18px system-ui, sans-serif";
        ctx.fillText("Match review", x0, 44);
        ctx.font = "15px system-ui, sans-serif";
        [
          ["#80ed99", "CS/min  +0.8"],
          ["#80ed99", "Vision  +12%"],
          ["#ffd166", "Deaths  -2"],
          ["#c8d6e5", "Next: wave mgmt"],
        ].forEach(([c, t], i) => {
          ctx.fillStyle = c;
          ctx.fillText(t, x0, 76 + i * 26);
        });
        ctx.strokeStyle = "#4cc9f0";
        ctx.lineWidth = 3;
        ctx.beginPath();
        [0.2, 0.35, 0.3, 0.5, 0.55, 0.7, 0.85].forEach((v, i) => {
          const x = x0 + i * 32;
          const y = h - 24 - v * 70;
          i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        });
        ctx.stroke();
      }
    },
    512,
    256
  );
}

export function buildGaming({ color }) {
  const g = new THREE.Group();
  const colliders = [];
  const rand = rng(404);

  // Chair (the character sits here)
  const chair = new THREE.Group();
  chair.position.set(0, Y, 1.4);
  chair.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.3, 5), mat("#343a40"), 0, 0.18, 0));
  for (let i = 0; i < 5; i++) {
    const leg = box(0.05, 0.04, 0.32, "#343a40", 0, 0.04, 0);
    leg.rotation.y = (i / 5) * Math.PI * 2;
    leg.geometry.translate(0, 0, 0.16);
    chair.add(leg);
  }
  chair.add(box(0.55, 0.1, 0.5, "#212529", 0, 0.37, 0));
  chair.add(box(0.55, 0.85, 0.1, "#212529", 0, 0.82, 0.27));
  chair.add(box(0.1, 0.6, 0.11, color, -0.2, 0.85, 0.27));
  chair.add(box(0.1, 0.6, 0.11, color, 0.2, 0.85, 0.27));
  g.add(mergeStatic(chair));

  // Desk + battle station
  const desk = new THREE.Group();
  desk.position.set(0, Y, 0.45);
  desk.add(box(1.9, 0.07, 0.85, "#2b2d42", 0, 0.78, 0));
  for (const sx of [-1, 1]) desk.add(box(0.08, 0.76, 0.7, "#212529", sx * 0.85, 0.38, 0));
  desk.add(box(1.7, 0.012, 0.6, "#3d405b", 0, 0.82, 0.05)); // mousepad
  desk.add(box(0.62, 0.03, 0.2, "#1b1b1b", -0.12, 0.84, 0.18));
  for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) desk.add(box(0.045, 0.015, 0.045, "#495057", -0.4 + c * 0.062, 0.86, 0.11 + r * 0.06));
  desk.add(box(0.07, 0.04, 0.11, "#1b1b1b", 0.45, 0.845, 0.2));
  // headset on a stand
  desk.add(mesh(new THREE.CylinderGeometry(0.02, 0.04, 0.32, 5), mat("#343a40"), -0.78, 0.97, -0.15));
  desk.add(mesh(new THREE.TorusGeometry(0.13, 0.025, 4, 8, Math.PI), mat("#1b1b1b"), -0.78, 1.12, -0.15));
  for (const s of [-1, 1]) desk.add(box(0.05, 0.12, 0.1, color, -0.78 + s * 0.13, 1.1, -0.15));
  g.add(mergeStatic(desk));

  const screens = [];
  ["party", "map"].forEach((kind, i) => {
    const s = i ? 1 : -1;
    const mon = new THREE.Group();
    mon.position.set(s * 0.4, Y + 0.82, 0.25);
    mon.rotation.y = -s * 0.22;
    mon.add(box(0.2, 0.02, 0.14, "#212529", 0, 0.01, 0));
    mon.add(box(0.05, 0.3, 0.04, "#212529", 0, 0.16, -0.03));
    mon.add(box(0.78, 0.44, 0.04, "#111111", 0, 0.48, 0));
    const tex = screenTexture(kind);
    const face = mesh(new THREE.PlaneGeometry(0.74, 0.37), new THREE.MeshBasicMaterial({ map: tex }), 0, 0.48, 0.021);
    face.userData.noShadow = true;
    mon.add(face);
    g.add(mon);
    screens.push(face);
  });
  colliders.push({ x: 0, z: 0.45, r: 0.5 });

  // RGB tower
  const tower = new THREE.Group();
  tower.position.set(1.25, Y, 0.55);
  tower.add(box(0.36, 0.82, 0.72, "#161a1d", 0, 0.41, 0));
  const rgbMat = freshMat("#ff006e", { emissive: "#ff006e", emissiveIntensity: 1 });
  const strip = mesh(new THREE.BoxGeometry(0.02, 0.7, 0.04), rgbMat, -0.185, 0.43, 0.3);
  const fan = mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.02, 8), rgbMat, -0.185, 0.6, 0);
  fan.rotation.z = Math.PI / 2;
  strip.userData.noShadow = fan.userData.noShadow = true;
  tower.add(strip, fan);
  g.add(tower);
  colliders.push({ x: 1.25, z: 0.55, r: 0.35 });

  // Watchtower (MMO vibes) with a guild banner
  const keep = new THREE.Group();
  keep.position.set(-2.5, Y, -3.0);
  const wallGeo = new THREE.CylinderGeometry(0.85, 1.0, 3.2, 8, 2);
  jitter(wallGeo, 0.05, rand);
  keep.add(mesh(wallGeo, mat("#9a9a9a"), 0, 1.6, 0));
  keep.add(mesh(new THREE.CylinderGeometry(1.05, 0.95, 0.3, 8), mat("#8a8a8a"), 0, 3.3, 0));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const c = box(0.3, 0.35, 0.3, "#8a8a8a", Math.sin(a) * 0.9, 3.6, Math.cos(a) * 0.9);
    c.rotation.y = a;
    keep.add(c);
  }
  keep.add(mesh(new THREE.ConeGeometry(0.85, 1.4, 8), mat("#3a0ca3"), 0, 4.3, 0));
  keep.add(box(0.5, 0.9, 0.1, "#5c3d2e", 0, 0.45, 0.95));
  keep.add(box(0.18, 0.35, 0.1, "#ffd166", 0.45, 2.2, 0.85));
  keep.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 4), mat("#dee2e6"), 0, 5.6, 0));
  g.add(mergeStatic(keep));
  const banner = mesh(new THREE.PlaneGeometry(0.7, 1.0, 1, 3), new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, flatShading: true }), 0.38, Y + 5.9, -3.0);
  banner.geometry.translate(0, -0.5, 0);
  banner.position.y += 0.5;
  g.add(banner);
  colliders.push({ x: -2.5, z: -3.0, r: 1.15 });

  // Three-lane arena diorama
  const arena = new THREE.Group();
  arena.position.set(2.3, Y, -2.6);
  arena.rotation.y = -0.5;
  const S = 1.25;
  arena.add(box(2 * S + 0.3, 0.4, 2 * S + 0.3, "#6c757d", 0, 0.2, 0));
  arena.add(box(2 * S, 0.06, 2 * S, "#2d6a4f", 0, 0.43, 0));
  const laneMat = "#c9b48a";
  const lane = (x1, z1, x2, z2, wdt = 0.14) => {
    const len = Math.hypot(x2 - x1, z2 - z1);
    const l = box(wdt, 0.03, len, laneMat, (x1 + x2) / 2, 0.47, (z1 + z2) / 2);
    l.rotation.y = Math.atan2(x2 - x1, z2 - z1);
    arena.add(l);
  };
  const e = S - 0.18;
  lane(-e, e, -e, -e);
  lane(-e, -e, e, -e);
  lane(-e, e, e, e);
  lane(e, e, e, -e);
  lane(-e, e, e, -e);
  const river = box(0.16, 0.035, 2 * S * 1.3, "#3a86ff", 0, 0.465, 0);
  river.rotation.y = Math.PI / 4;
  arena.add(river);
  // Turrets
  [
    [-e, 0.2], [-e, -0.5], [-0.2, -e], [0.5, -e],
    [0.2, e], [-0.5, e], [e, -0.2], [e, 0.5],
    [-0.35, 0.35], [0.35, -0.35],
  ].forEach(([x, z]) => {
    const blue = x - z < 0;
    arena.add(mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.22, 5), mat(blue ? "#4895ef" : "#e5383b"), x, 0.57, z));
  });
  // Jungle trees
  for (let i = 0; i < 10; i++) {
    const x = range(rand, -0.9, 0.9);
    const z = range(rand, -0.9, 0.9);
    if (Math.abs(x + z) < 0.3 || Math.abs(x - z) < 0.25) continue;
    arena.add(mesh(new THREE.ConeGeometry(0.07, 0.22, 4), mat("#1b4332"), x, 0.57, z));
  }
  g.add(mergeStatic(arena));
  const crystals = [];
  [
    [-e, e, "#4cc9f0"],
    [e, -e, "#e63946"],
  ].forEach(([x, z, c]) => {
    const cr = mesh(new THREE.OctahedronGeometry(0.16, 0), mat(c, { emissive: c, emissiveIntensity: 0.8 }), x, 0.75, z);
    cr.scale.y = 1.5;
    arena.add(cr);
    crystals.push(cr);
  });
  // Minions marching down mid lane from both sides
  const minions = [];
  for (let i = 0; i < 6; i++) {
    const blue = i < 3;
    const m = box(0.07, 0.07, 0.07, blue ? "#4cc9f0" : "#e63946", 0, 0.53, 0);
    m.userData = { blue, offset: (i % 3) * 0.12 };
    arena.add(m);
    minions.push(m);
  }
  colliders.push({ x: 2.3, z: -2.6, r: 1.6 });

  // Floating trophy (improvement!)
  const trophy = new THREE.Group();
  trophy.position.set(0, Y + 3.4, -3.4);
  const gold = mat("#ffd166", { emissive: "#b08900", emissiveIntensity: 0.35, metalness: 0.4, roughness: 0.35 });
  trophy.add(mesh(new THREE.CylinderGeometry(0.42, 0.18, 0.6, 8), gold, 0, 0.3, 0));
  trophy.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.3, 6), gold, 0, -0.15, 0));
  trophy.add(mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.12, 8), gold, 0, -0.34, 0));
  for (const s of [-1, 1]) {
    const h = mesh(new THREE.TorusGeometry(0.16, 0.04, 4, 8, Math.PI), gold, s * 0.42, 0.35, 0);
    h.rotation.z = s > 0 ? -Math.PI / 2 : Math.PI / 2;
    trophy.add(h);
  }
  trophy.traverse(o => (o.userData.noShadow = true));
  g.add(trophy);

  const hue = new THREE.Color();
  const update = ({ t, dt, active }) => {
    hue.setHSL((t * 0.15) % 1, 0.9, 0.55);
    rgbMat.color.copy(hue);
    rgbMat.emissive.copy(hue);
    fan.rotation.x = t * 8;
    banner.rotation.y = Math.sin(t * 1.4) * 0.25;
    banner.scale.x = 1 + Math.sin(t * 3) * 0.05;
    crystals.forEach((c, i) => {
      c.rotation.y = t * (1.2 + i * 0.3);
      c.position.y = 0.75 + Math.sin(t * 2 + i) * 0.04;
    });
    const speed = active ? 0.22 : 0.1;
    minions.forEach(m => {
      const k = ((t * speed + m.userData.offset) % 1) * 0.5; // each side walks to the middle
      const p = m.userData.blue ? -e + k * 2 * e : e - k * 2 * e;
      m.position.x = p;
      m.position.z = -p;
      m.position.y = 0.53 + Math.abs(Math.sin(t * 10 + m.userData.offset * 30)) * 0.03;
    });
    trophy.rotation.y = t * 0.8;
    trophy.position.y = Y + 3.4 + Math.sin(t * 1.3) * 0.15;
    screens.forEach(s => s.material.color.setScalar(active ? 1 : 0.75));
  };

  return { group: g, colliders, stand: { x: 0, z: 1.4 }, update };
}
