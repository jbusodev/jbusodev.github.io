import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import {
  GROUND,
  rng,
  range,
  buildSky,
  buildOcean,
  buildIsland,
  buildBridge,
  bridgeArc,
  pineTree,
  roundTree,
  rock,
  flower,
  grassTuft,
  cloud,
  bird,
  disposeObject,
  mergeStatic,
  mat,
  dome,
  windTurbine,
  WHITE,
  GLASS,
  clearMaterialCache,
} from "./lowpoly";
import { Character } from "./character";
import { buildHub, buildArchery, buildMusic, buildWriting, buildProjects, buildGaming, HUB_RING } from "./props";

const HUB_R = 7.5;
const ISLAND_R = 6.5;
const DIST = 23;
const WALK_SPEED = 6.5;
// Walking trips are sped up so none takes longer than this (in seconds).
const MAX_WALK_SECONDS = 3;
// Fast travel: shrink into a light beam, then reappear at the destination.
const BEAM_OUT = 0.22;
const BEAM_IN = 0.32;
const ROAM_SPEED = 5;
const UP = new THREE.Vector3(0, 1, 0);

const PALETTES = {
  home: { grass: "#7cc26b", cliff: "#8d6e52", sand: "#f2dfb4", rock: "#7d7f84", patch: "#c9b48a" },
  projects: { grass: "#6fbf8f", cliff: "#6e7f8d", sand: "#e9e0c9", rock: "#6c7179", patch: "#a9b8c3" },
  archery: { grass: "#8cc65a", cliff: "#8a6a4a", sand: "#f0dcae", rock: "#80776c", patch: "#d4b483" },
  music: { grass: "#78b96a", cliff: "#7a5f7d", sand: "#efd9c3", rock: "#6e6a78", patch: "#b9a3c4" },
  writing: { grass: "#9cc46a", cliff: "#8e6c4e", sand: "#f3e2b8", rock: "#857a6c", patch: "#d9c49a" },
  gaming: { grass: "#6cc38a", cliff: "#5f6b7a", sand: "#e6e2cf", rock: "#626a73", patch: "#9fb3c8" },
};

const BUILDERS = { archery: buildArchery, music: buildMusic, writing: buildWriting, projects: buildProjects, gaming: buildGaming };

const shortestAngle = a => Math.atan2(Math.sin(a), Math.cos(a));
const angleOf = v => Math.atan2(v.x, v.z);

export class World {
  constructor(container, labelsRoot, defs, callbacks = {}) {
    this.container = container;
    this.labelsRoot = labelsRoot;
    this.defs = defs;
    this.cb = callbacks;
    this.disposed = false;

    const w = container.clientWidth;
    const h = container.clientHeight;

    const media = q => typeof window.matchMedia === "function" && window.matchMedia(q).matches;
    this.reducedMotion = media("(prefers-reduced-motion: reduce)");
    // Phones and tablets get a lighter renderer: lower resolution and cheaper shadows.
    this.lowPower = media("(pointer: coarse)") || window.innerWidth < 720;

    this.renderer = new THREE.WebGLRenderer({ antialias: !this.lowPower });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.lowPower ? 1.5 : 2));
    this.renderer.setSize(w, h);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = this.lowPower ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.fog = new THREE.Fog("#ffe3c4", 80, 260);

    this.camera = new THREE.PerspectiveCamera(48, w / h, 0.1, 1000);
    this.camera.position.set(30, 34, 50);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.enablePan = false;
    this.controls.minDistance = 6;
    this.controls.maxDistance = 85;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.target.set(0, GROUND + 1.3, 0);
    this.controls.addEventListener("start", () => {
      this.camGoal = null;
      this.camSpeed = 1.6;
    });

    this.clock = new THREE.Clock();
    this.time = 0;
    this.keys = new Set();
    this.path = [];
    this.pathDest = null;
    this.activity = null;
    this.activityIsland = null;
    this.zone = null;
    this.idleNear = 0;
    this.focus = "character";
    this.pickables = [];
    this.colliders = [];
    this.bridges = [];
    this.rotors = [];
    this.hovered = null;
    this.pointer = new THREE.Vector2();
    this.pointerDirty = false;
    this.raycaster = new THREE.Raycaster();

    this.buildLights();
    this.buildEnvironment();
    this.buildArchipelago();
    this.buildLabels();

    this.character = new Character();
    this.scene.add(this.character.root);
    this.buildBeam();
    const home = this.islands.home;
    this.charPos = home.stand.clone();
    this.charYaw = home.standYaw;
    this.character.root.position.copy(this.charPos);
    this.startActivity("home");

    // Intro: glide in from far away (or start in place if motion is reduced).
    this.camGoal = new THREE.Vector3(0, 5.5, 12.5);
    this.camSpeed = this.speed(0.9);
    if (this.reducedMotion) {
      this.camera.position.copy(this.controls.target).add(this.camGoal);
      this.camGoal = null;
    }

    this.applyShadows();
    if (process.env.NODE_ENV !== "production") window.__world = this; // handy for debugging in dev
    this.bindEvents();
    this.loop();
  }

  // -------------------------------------------------------------------------
  // Construction
  // -------------------------------------------------------------------------
  // Light column + ring used by fast travel.
  buildBeam() {
    const beam = new THREE.Group();
    const columnMat = new THREE.MeshBasicMaterial({
      color: GLASS,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.75, 3.2, 16, 1, true), columnMat);
    column.position.y = 1.6;
    const ringMat = new THREE.MeshBasicMaterial({ color: GLASS, transparent: true, opacity: 0, depthWrite: false });
    const ringGeo = new THREE.TorusGeometry(0.8, 0.06, 4, 32);
    ringGeo.rotateX(Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.y = 0.05;
    beam.add(column, ring);
    beam.traverse(o => (o.userData.noShadow = true));
    beam.visible = false;
    // set(progress, intensity): grow the ring and fade the column.
    beam.userData.set = (k, intensity) => {
      columnMat.opacity = 0.55 * Math.sin(Math.PI * Math.min(1, k)) * intensity + 0.15 * intensity;
      ringMat.opacity = 0.9 * intensity;
      ring.scale.setScalar(0.6 + k * 1.2);
      column.scale.set(1 - k * 0.5, 1, 1 - k * 0.5);
    };
    this.scene.add(beam);
    this.beam = beam;
  }

  buildLights() {
    this.scene.add(new THREE.HemisphereLight("#cfe8ff", "#6a8f4e", 0.65));
    const sun = new THREE.DirectionalLight("#fff1d6", 0.95);
    sun.position.set(30, 50, 22);
    sun.castShadow = true;
    const shadowSize = this.lowPower ? 1024 : 2048;
    sun.shadow.mapSize.set(shadowSize, shadowSize);
    const s = sun.shadow.camera;
    s.left = -38;
    s.right = 38;
    s.top = 38;
    s.bottom = -38;
    s.near = 1;
    s.far = 140;
    sun.shadow.bias = -0.0008;
    sun.shadow.normalBias = 0.02;
    this.scene.add(sun);
    this.sun = sun;

    // Visible sun disc
    const disc = new THREE.Mesh(new THREE.IcosahedronGeometry(14, 1), new THREE.MeshBasicMaterial({ color: "#fff4d6", fog: false }));
    disc.position.set(150, 120, -330);
    disc.userData.noShadow = true;
    this.scene.add(disc);
  }

  buildEnvironment() {
    this.scene.add(buildSky());
    this.ocean = buildOcean();
    this.scene.add(this.ocean.mesh);

    const rand = rng(2024);
    this.clouds = [];
    for (let i = 0; i < 16; i++) {
      const c = cloud(rand);
      // Keep clouds in a ring around the archipelago so they never block the view.
      const a = rand() * Math.PI * 2;
      const d = range(rand, 75, 160);
      c.position.set(Math.sin(a) * d, range(rand, 22, 38), Math.cos(a) * d);
      c.scale.setScalar(range(rand, 0.8, 1.6));
      c.userData.speed = range(rand, 0.6, 1.4);
      this.scene.add(c);
      this.clouds.push(c);
    }

    this.birds = [];
    for (let i = 0; i < 5; i++) {
      const b = bird();
      b.userData.radius = range(rand, 18, 34);
      b.userData.height = range(rand, 11, 17);
      b.userData.speed = range(rand, 0.15, 0.25) * (i % 2 ? 1 : -1);
      b.userData.offset = rand() * Math.PI * 2;
      this.scene.add(b);
      this.birds.push(b);
    }

    // Distant sea platforms on the horizon: the rest of the circular city.
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + range(rand, -0.2, 0.2);
      const d = range(rand, 60, 95);
      const r = range(rand, 2.5, 4.5);
      const islet = buildIsland(r, 500 + i, PALETTES.home).group;
      islet.position.set(Math.sin(a) * d, range(rand, -0.3, 0), Math.cos(a) * d);
      const dw = dome(rand, r * 0.45);
      dw.position.y = GROUND;
      islet.add(dw);
      if (i % 3 === 0) {
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.35, r * 2.2, 8), mat(WHITE));
        spire.position.set(r * 0.55, GROUND + r * 1.1, 0);
        islet.add(spire);
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.45, r * 0.15, 0.3, 14), mat(WHITE));
        disc.position.set(r * 0.55, GROUND + r * 1.8, 0);
        islet.add(disc);
      }
      this.scene.add(mergeStatic(islet));
    }
  }

  buildArchipelago() {
    this.islands = {};
    const destinations = [];

    // Positions first so the hub signpost can point at everything.
    for (const def of this.defs) {
      if (def.id === "home") continue;
      const a = THREE.MathUtils.degToRad(def.angle);
      const pos = new THREE.Vector3(Math.sin(a) * DIST, 0, Math.cos(a) * DIST);
      destinations.push({ id: def.id, name: def.name, pos, yaw: a + Math.PI });
    }

    for (const def of this.defs) {
      const isHub = def.id === "home";
      const dest = destinations.find(d => d.id === def.id);
      const pos = isHub ? new THREE.Vector3() : dest.pos;
      const yaw = isHub ? 0 : dest.yaw;
      const radius = isHub ? HUB_R : ISLAND_R;

      const island = buildIsland(radius, def.id.length * 97 + 13, PALETTES[def.id] || PALETTES.home);
      island.foam.userData.keep = true;
      const group = mergeStatic(island.group);
      group.position.copy(pos);
      group.rotation.y = yaw;
      group.userData.island = def.id;
      this.scene.add(group);
      this.pickables.push(group);

      const props = isHub
        ? buildHub({ destinations })
        : BUILDERS[def.id]
        ? BUILDERS[def.id]({ projects: def.projects || [], color: def.color, book: def.book })
        : { group: new THREE.Group(), colliders: [], stand: { x: 0, z: 1.4 }, update: () => {} };
      group.add(props.group);
      (props.pickables || []).forEach(p => this.pickables.push(p));

      const toWorld = (x, z, y = 0) => new THREE.Vector3(x, y, z).applyAxisAngle(UP, yaw).add(pos);
      const colliders = props.colliders.map(c => {
        const p = toWorld(c.x, c.z);
        return { x: p.x, z: p.z, r: c.r };
      });
      this.colliders.push(...colliders);

      const rec = {
        id: def.id,
        def,
        pos,
        yaw,
        radius,
        group,
        props,
        foam: island.foam,
        stand: toWorld(props.stand.x, props.stand.z),
        standYaw: isHub ? props.standYaw : yaw + Math.PI,
      };
      if (!isHub) {
        const dir = pos.clone().normalize();
        rec.entry = toWorld(0, radius - 1.6);
        rec.hubEnd = dir.clone().multiplyScalar(HUB_R - 1.6);
        const a = dir.clone().multiplyScalar(HUB_R - 0.5);
        const b = pos.clone().addScaledVector(dir, -(ISLAND_R - 0.5));
        this.scene.add(mergeStatic(buildBridge(a, b)));
        const len = a.distanceTo(b);
        this.bridges.push({ id: def.id, a, b, len, dir: b.clone().sub(a).normalize() });
        this.addLanterns(a, b, dir);
      }
      this.islands[def.id] = rec;
    }

    // Vegetation, placed away from bridges and props.
    for (const id of Object.keys(this.islands)) this.decorate(this.islands[id]);
    this.buildMonorail(destinations);
  }

  // An elevated maglev ring circling the city core, with a pod gliding round.
  buildMonorail(destinations) {
    const R = 15;
    const H = 11;
    const track = new THREE.Group();
    const ringGeo = new THREE.TorusGeometry(R, 0.22, 5, 96);
    ringGeo.rotateX(Math.PI / 2);
    track.add(new THREE.Mesh(ringGeo, mat(WHITE)));
    const glowGeo = new THREE.TorusGeometry(R, 0.05, 3, 96);
    glowGeo.rotateX(Math.PI / 2);
    const glow = new THREE.Mesh(glowGeo, mat(GLASS, { emissive: GLASS, emissiveIntensity: 0.9 }));
    glow.position.y = -0.22;
    glow.userData.noShadow = true;
    track.add(glow);
    const angles = destinations.map(d => angleOf(d.pos)).sort((a, b) => a - b);
    angles.forEach((a, i) => {
      const next = i === angles.length - 1 ? angles[0] + Math.PI * 2 : angles[i + 1];
      const mid = (a + next) / 2;
      if (Math.abs(shortestAngle(mid)) < 0.35) return; // no pillar in front of the camera
      const x = Math.sin(mid) * R;
      const z = Math.cos(mid) * R;
      const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.45, H + 1, 8), mat(WHITE));
      pillar.position.set(x, (H - 1) / 2, z);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.25, 0.4, 10), mat(WHITE));
      cap.position.set(x, H - 0.35, z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 0.5, 10), mat("#dfe5ea"));
      base.position.set(x, 0.1, z);
      track.add(pillar, cap, base);
    });
    track.position.y = H;
    track.children.forEach(c => {
      if (c.geometry && c.geometry.type === "CylinderGeometry") c.position.y -= H;
    });
    this.scene.add(mergeStatic(track));

    const pod = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 12), mat(WHITE));
    body.rotation.z = Math.PI / 2;
    pod.add(body);
    for (const s of [-1, 1]) {
      const nose = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 6), mat(WHITE));
      nose.position.x = s * 1.3;
      nose.scale.x = 1.4;
      pod.add(nose);
    }
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.57, 2.2, 12, 1, true, -0.9, 1.8), mat(GLASS, { emissive: "#3aa6b9", emissiveIntensity: 0.4 }));
    band.rotation.z = Math.PI / 2;
    band.position.y = 0.08;
    pod.add(band);
    const pod2 = pod.clone();
    this.pods = [pod, pod2].map((p, i) => {
      this.scene.add(p);
      return { obj: p, offset: i * Math.PI };
    });
    this.monorail = { R, H };
  }

  addLanterns(a, b, dir) {
    const side = new THREE.Vector3(dir.z, 0, -dir.x);
    const group = new THREE.Group();
    for (const [p, k] of [
      [a, -1],
      [b, 1],
    ]) {
      for (const s of [-1, 1]) {
        const base = p.clone().addScaledVector(side, s * 1.15).addScaledVector(dir, k * 0.6);
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.07, 2.0, 6), mat(WHITE));
        post.position.set(base.x, GROUND + 1.0, base.z);
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), mat(GLASS, { emissive: GLASS, emissiveIntensity: 0.9 }));
        lamp.position.set(base.x, GROUND + 2.1, base.z);
        lamp.userData.noShadow = true;
        group.add(post, lamp);
      }
    }
    this.scene.add(mergeStatic(group));
  }

  decorate(rec) {
    const rand = rng(rec.id.charCodeAt(0) * 31 + rec.id.length);
    const blockedAngles = [];
    if (rec.id === "home") {
      this.bridges.forEach(b => blockedAngles.push(Math.atan2(b.dir.x, b.dir.z)));
      blockedAngles.push(-0.4, 0, 0.4); // keep the camera's view of the plaza clear
    } else {
      blockedAngles.push(0, -0.4, -0.8, -1.2); // local +z is the bridge; -x side is where the camera sits
    }
    const localColliders = rec.props.colliders;
    const decor = new THREE.Group();
    rec.group.add(decor);
    const placed = [];
    const isFree = (x, z, pad) => {
      const ang = Math.atan2(x, z);
      if (blockedAngles.some(b => Math.abs(shortestAngle(ang - b)) < 0.42)) return false;
      if (localColliders.some(c => Math.hypot(x - c.x, z - c.z) < c.r + pad)) return false;
      if (placed.some(p => Math.hypot(x - p.x, z - p.z) < p.r + pad)) return false;
      if (Math.hypot(x - rec.props.stand.x, z - rec.props.stand.z) < 1.6) return false;
      if (rec.id === "home" && Math.hypot(x, z) < HUB_RING + 1.2) return false; // keep the walkway clear
      return true;
    };
    const add = (obj, x, z, r, collide) => {
      obj.position.set(x, GROUND, z);
      obj.rotation.y = rand() * Math.PI * 2;
      decor.add(obj);
      placed.push({ x, z, r });
      if (collide) {
        const p = new THREE.Vector3(x, 0, z).applyAxisAngle(UP, rec.yaw).add(rec.pos);
        this.colliders.push({ x: p.x, z: p.z, r });
      }
    };

    const R = rec.radius;
    if (rec.id !== "home") {
      // One dome dwelling and one wind turbine on every island, toward the back.
      for (let i = 0; i < 60; i++) {
        const a = Math.PI + range(rand, -1.6, 1.6);
        const r = range(rand, R * 0.6, R * 0.75);
        const x = Math.sin(a) * r;
        const z = Math.cos(a) * r;
        if (!isFree(x, z, 1.4)) continue;
        add(dome(rand, 1.0), x, z, 1.15, true);
        break;
      }
      for (let i = 0; i < 60; i++) {
        const a = rand() * Math.PI * 2;
        const r = range(rand, R * 0.7, R * 0.88);
        const x = Math.sin(a) * r;
        const z = Math.cos(a) * r;
        if (!isFree(x, z, 0.8)) continue;
        const wt = windTurbine(range(rand, 4.2, 5.2));
        wt.group.position.set(x, GROUND, z);
        rec.group.add(wt.group);
        placed.push({ x, z, r: 0.5 });
        const p = new THREE.Vector3(x, 0, z).applyAxisAngle(UP, rec.yaw).add(rec.pos);
        this.colliders.push({ x: p.x, z: p.z, r: 0.35 });
        this.rotors.push(wt.rotor);
        break;
      }
    }
    let trees = rec.id === "home" ? 7 : 6;
    for (let i = 0; i < 80 && trees > 0; i++) {
      const a = rand() * Math.PI * 2;
      const r = range(rand, R * 0.62, R * 0.9);
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      if (!isFree(x, z, 0.9)) continue;
      const t = rand() < 0.25 ? pineTree(rand, range(rand, 0.8, 1.2)) : roundTree(rand, range(rand, 0.9, 1.3));
      add(t, x, z, 0.5, true);
      trees--;
    }
    for (let i = 0; i < 40; i++) {
      const a = rand() * Math.PI * 2;
      const r = range(rand, R * 0.3, R * 0.95);
      const x = Math.sin(a) * r;
      const z = Math.cos(a) * r;
      if (!isFree(x, z, 0.3)) continue;
      const k = rand();
      if (k < 0.08) add(rock(rand, range(rand, 0.5, 0.9)), x, z, 0.4, true);
      else if (k < 0.6) add(flower(rand), x, z, 0.1, false);
      else add(grassTuft(rand), x, z, 0.1, false);
    }
    mergeStatic(decor);
  }

  buildLabels() {
    this.labels = [];
    if (!this.labelsRoot) return;
    for (const def of this.defs) {
      const el = document.createElement("button");
      el.className = "island-label";
      el.style.setProperty("--c", def.color);
      const dot = document.createElement("span");
      dot.className = "dot";
      el.append(dot, document.createTextNode(def.name));
      el.addEventListener("click", () => this.travelTo(def.id, { fast: true }));
      this.labelsRoot.appendChild(el);
      this.labels.push({ el, id: def.id, pos: this.islands[def.id].pos.clone().setY(def.id === "home" ? 13.5 : 7.5) });
    }
  }

  applyShadows() {
    this.scene.traverse(o => {
      if (!o.isMesh) return;
      if (o.userData.noShadow) return;
      o.castShadow = true;
      o.receiveShadow = true;
    });
  }

  // -------------------------------------------------------------------------
  // Movement helpers
  // -------------------------------------------------------------------------
  onBridge(x, z, width) {
    for (const b of this.bridges) {
      const px = x - b.a.x;
      const pz = z - b.a.z;
      const t = (px * b.dir.x + pz * b.dir.z) / b.len;
      const perp = Math.abs(px * b.dir.z - pz * b.dir.x);
      if (t >= -0.02 && t <= 1.02 && perp < width) return { bridge: b, t };
    }
    return null;
  }

  islandAt(x, z, margin = 0) {
    for (const id in this.islands) {
      const rec = this.islands[id];
      if (Math.hypot(x - rec.pos.x, z - rec.pos.z) < rec.radius - margin) return rec;
    }
    return null;
  }

  heightAt(x, z) {
    if (this.islandAt(x, z, 0.3)) return GROUND;
    const b = this.onBridge(x, z, 1.0);
    if (b) return GROUND + bridgeArc(b.t);
    return GROUND;
  }

  penetration(x, z) {
    let worst = -Infinity;
    for (const c of this.colliders) worst = Math.max(worst, c.r + 0.25 - Math.hypot(x - c.x, z - c.z));
    return worst;
  }

  canWalk(x, z, nx, nz) {
    const area = this.islandAt(nx, nz, 0.45) || this.onBridge(nx, nz, 0.62);
    if (!area) return false;
    const pen = this.penetration(nx, nz);
    return pen <= 0 || pen < this.penetration(x, z);
  }

  locate(p) {
    const isl = this.islandAt(p.x, p.z);
    if (isl) return { type: "island", id: isl.id };
    const b = this.onBridge(p.x, p.z, 1.2);
    if (b) return { type: "bridge", id: b.bridge.id };
    return null;
  }

  // -------------------------------------------------------------------------
  // Public API
  // -------------------------------------------------------------------------
  // fast: beam straight there (menu buttons, labels). Otherwise walk the
  // bridges, sped up so the trip never takes more than a few seconds.
  travelTo(id, { fast = false } = {}) {
    const dest = this.islands[id];
    if (!dest) return;
    const where = this.locate(this.charPos) || { type: "island", id: "home" };
    if (fast && !(where.type === "island" && where.id === id)) {
      this.beamTo(id);
      return;
    }
    const pts = [];
    if (where.type === "island" && where.id === id) {
      pts.push(dest.stand);
    } else if (where.type === "bridge" && where.id === id) {
      pts.push(dest.entry, dest.stand);
    } else {
      // Through the hub we follow the circular walkway around the tower.
      let from = angleOf(this.charPos);
      if (where.type === "island" && where.id !== "home") {
        const cur = this.islands[where.id];
        pts.push(cur.entry, cur.hubEnd);
        from = angleOf(cur.pos);
      } else if (where.type === "bridge") {
        const cur = this.islands[where.id];
        pts.push(cur.hubEnd);
        from = angleOf(cur.pos);
      }
      const to = id === "home" ? angleOf(dest.stand) : angleOf(dest.pos);
      pts.push(...this.ringPath(from, to));
      if (id !== "home") pts.push(dest.hubEnd, dest.entry);
      pts.push(dest.stand);
    }
    this.path = pts.map(p => p.clone());
    this.pathDest = id;
    let length = 0;
    let prev = this.charPos;
    for (const p of this.path) {
      length += Math.hypot(p.x - prev.x, p.z - prev.z);
      prev = p;
    }
    this.walkSpeed = Math.max(WALK_SPEED, length / MAX_WALK_SECONDS);
    this.teleport = null;
    this.character.root.scale.setScalar(1);
    this.stopActivity();
    this.focus = "character";
    this.camGoal = this.cameraOffsetFor(id);
    this.camSpeed = this.speed(1.1);
    this.cb.onTravel && this.cb.onTravel(id);
  }

  beamTo(id) {
    const dest = this.islands[id];
    this.path = [];
    this.pathDest = null;
    this.stopActivity();
    this.focus = "character";
    this.camGoal = this.cameraOffsetFor(id);
    this.camSpeed = this.speed(2.6);
    this.cb.onTravel && this.cb.onTravel(id);
    if (this.reducedMotion) {
      this.charPos.copy(dest.stand);
      this.charYaw = this.targetYaw = dest.standYaw;
      this.startActivity(id);
      this.cb.onArrive && this.cb.onArrive(id);
      return;
    }
    this.teleport = { id, phase: "out", t: 0 };
    this.beam.position.set(this.charPos.x, this.heightAt(this.charPos.x, this.charPos.z), this.charPos.z);
    this.beam.visible = true;
  }

  updateBeam(dt) {
    const tp = this.teleport;
    tp.t += dt;
    const root = this.character.root;
    const fx = this.beam.userData;
    if (tp.phase === "out") {
      const k = Math.min(1, tp.t / BEAM_OUT);
      const s = 1 - k * k;
      root.scale.set(s, 1 + k * 0.6, s);
      root.rotation.y = this.charYaw + k * 4;
      fx.set(k, 1 - k * 0.3);
      if (k >= 1) {
        const dest = this.islands[tp.id];
        this.charPos.copy(dest.stand);
        this.charYaw = this.targetYaw = dest.standYaw;
        this.beam.position.set(dest.stand.x, this.heightAt(dest.stand.x, dest.stand.z), dest.stand.z);
        tp.phase = "in";
        tp.t = 0;
      }
      return true;
    }
    const k = Math.min(1, tp.t / BEAM_IN);
    const back = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); // ease-out with a small overshoot
    root.scale.set(back, 1 + (1 - k) * 0.6, back);
    root.rotation.y = this.charYaw - (1 - k) * 4;
    fx.set(1 - k, 1 - k);
    if (k >= 1) {
      root.scale.setScalar(1);
      this.beam.visible = false;
      const id = tp.id;
      this.teleport = null;
      this.startActivity(id);
      this.cb.onArrive && this.cb.onArrive(id);
    }
    return true;
  }

  ringPath(from, to) {
    const d = shortestAngle(to - from);
    const steps = Math.max(1, Math.ceil(Math.abs(d) / 0.2));
    const pts = [];
    for (let i = 0; i <= steps; i++) {
      const a = from + (d * i) / steps;
      pts.push(new THREE.Vector3(Math.sin(a) * HUB_RING, 0, Math.cos(a) * HUB_RING));
    }
    return pts;
  }

  // Camera easing rate; near-instant when the visitor prefers reduced motion.
  speed(rate) {
    return this.reducedMotion ? 60 : rate;
  }

  overview() {
    this.focus = "overview";
    this.camGoal = new THREE.Vector3(0, 52, 58);
    this.camSpeed = this.speed(1.4);
  }

  // Shift the rendered frame left so a side panel does not cover the scene.
  setPanelInset(px) {
    this.panelInset = px;
    this.applyViewOffset();
  }

  applyViewOffset() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const shift = w > 720 ? (this.panelInset || 0) / 2 : 0;
    if (shift) this.camera.setViewOffset(w, h, shift, 0, w, h);
    else this.camera.clearViewOffset();
    this.camera.updateProjectionMatrix();
  }

  highlightProject(i) {
    const p = this.islands.projects;
    if (p && p.props.setHighlight) p.props.setHighlight(i);
  }

  cameraOffsetFor(id) {
    if (id === "home") return new THREE.Vector3(0, 5.5, 12.5);
    const rec = this.islands[id];
    const toHub = rec.pos.clone().normalize().negate();
    const side = new THREE.Vector3(toHub.z, 0, -toHub.x);
    if (id === "projects") {
      // Stand behind the character so the wall of project screens fills the view.
      return toHub.multiplyScalar(8.5).addScaledVector(side, -1.5).add(new THREE.Vector3(0, 3.2, 0));
    }
    return toHub.multiplyScalar(4.5).addScaledVector(side, -7).add(new THREE.Vector3(0, 4.8, 0));
  }

  startActivity(id) {
    const rec = this.islands[id];
    this.activity = rec.def.activity;
    this.activityIsland = id;
    this.character.setMode(this.activity);
    this.targetYaw = rec.standYaw;
  }

  stopActivity() {
    this.activity = null;
    this.activityIsland = null;
    this.character.setMode("idle");
    this.character.setArrowVisible(true);
  }

  // -------------------------------------------------------------------------
  // Events
  // -------------------------------------------------------------------------
  bindEvents() {
    this.onResize = () => {
      const w = this.container.clientWidth;
      const h = this.container.clientHeight;
      this.camera.aspect = w / h;
      this.renderer.setSize(w, h);
      this.applyViewOffset();
    };
    window.addEventListener("resize", this.onResize);

    const KEYS = { KeyW: "f", ArrowUp: "f", KeyS: "b", ArrowDown: "b", KeyA: "l", ArrowLeft: "l", KeyD: "r", ArrowRight: "r" };
    this.onKeyDown = e => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      // Leave keys alone while reading the panel or the text version, or typing.
      const t = e.target;
      if (t && t.closest && t.closest(".panel, .text-version, input, textarea, select, [contenteditable]")) return;
      if (KEYS[e.code]) {
        this.keys.add(KEYS[e.code]);
        e.preventDefault();
      }
    };
    this.onKeyUp = e => KEYS[e.code] && this.keys.delete(KEYS[e.code]);
    this.onBlur = () => this.keys.clear();
    window.addEventListener("keydown", this.onKeyDown);
    window.addEventListener("keyup", this.onKeyUp);
    window.addEventListener("blur", this.onBlur);

    const el = this.renderer.domElement;
    this.onPointerMove = e => {
      const r = el.getBoundingClientRect();
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.pointerDirty = true;
    };
    this.onPointerDown = e => (this.downAt = { x: e.clientX, y: e.clientY });
    this.onPointerUp = e => {
      if (!this.downAt) return;
      const moved = Math.hypot(e.clientX - this.downAt.x, e.clientY - this.downAt.y);
      this.downAt = null;
      if (moved > 6) return;
      this.onPointerMove(e);
      const hit = this.pick();
      if (!hit) return;
      if (hit.project !== undefined) {
        this.cb.onProject && this.cb.onProject(hit.project);
        this.highlightProject(hit.project);
        if (this.activityIsland !== "projects") this.travelTo("projects");
      } else if (hit.island) {
        this.travelTo(hit.island);
      }
    };
    el.addEventListener("pointermove", this.onPointerMove);
    el.addEventListener("pointerdown", this.onPointerDown);
    el.addEventListener("pointerup", this.onPointerUp);
  }

  pick() {
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, true);
    for (const h of hits) {
      let o = h.object;
      while (o) {
        if (o.userData.project !== undefined) return { project: o.userData.project };
        if (o.userData.island) return { island: o.userData.island };
        o = o.parent;
      }
    }
    return null;
  }

  // -------------------------------------------------------------------------
  // Frame loop
  // -------------------------------------------------------------------------
  loop = () => {
    if (this.disposed) return;
    this.frame = requestAnimationFrame(this.loop);
    const dt = Math.min(this.clock.getDelta(), 0.1);
    this.time += dt;
    this.update(dt, this.time);
    this.renderer.render(this.scene, this.camera);
  };

  update(dt, t) {
    this.ocean.update(t);
    this.clouds.forEach(c => {
      c.position.applyAxisAngle(UP, c.userData.speed * dt * 0.004);
    });
    this.birds.forEach(b => {
      const u = b.userData;
      const a = u.offset + t * u.speed;
      b.position.set(Math.cos(a) * u.radius, u.height + Math.sin(t * 0.7 + u.offset) * 1.2, Math.sin(a) * u.radius);
      b.rotation.y = -a + (u.speed > 0 ? Math.PI : 0);
      b.rotation.z = u.speed > 0 ? 0.25 : -0.25;
      const flap = Math.sin(t * 9 + u.offset) * 0.6;
      u.wings.forEach(w => (w.pivot.rotation.z = w.side * flap));
    });

    this.rotors.forEach((r, i) => (r.rotation.y = t * (1.6 + (i % 3) * 0.3)));
    if (this.pods) {
      const { R, H } = this.monorail;
      this.pods.forEach(p => {
        const a = t * 0.09 + p.offset;
        p.obj.position.set(Math.sin(a) * R, H + 0.75, Math.cos(a) * R);
        p.obj.rotation.y = a;
      });
    }

    this.updateCharacter(dt, t);

    const playing = false;
    const beat = ((t * 104) / 60) % 1; // visual tempo for speakers and head-bobbing
    for (const id in this.islands) {
      const rec = this.islands[id];
      rec.foam.material.opacity = 0.25 + Math.sin(t * 1.3 + rec.pos.x) * 0.12;
      rec.foam.scale.setScalar(1 + Math.sin(t * 0.9 + rec.pos.z) * 0.015);
      rec.props.update({
        t,
        dt,
        active: this.activityIsland === id && !this.moving,
        character: this.character,
        scene: this.scene,
        beat,
        playing,
      });
    }

    this.updateCamera(dt);
    this.updateHover();
    this.updateLabels();
  }

  updateCharacter(dt, t) {
    const pos = this.charPos;
    let moving = false;
    let speed = 1;

    // Free roam with the keyboard, relative to the camera.
    const k = this.keys;
    if (this.teleport) {
      this.updateBeam(dt);
    } else if (k.size) {
      const fwd = new THREE.Vector3();
      this.camera.getWorldDirection(fwd);
      fwd.y = 0;
      fwd.normalize();
      const right = new THREE.Vector3(-fwd.z, 0, fwd.x);
      const move = new THREE.Vector3();
      if (k.has("f")) move.add(fwd);
      if (k.has("b")) move.sub(fwd);
      if (k.has("r")) move.add(right);
      if (k.has("l")) move.sub(right);
      if (move.lengthSq() > 0) {
        if (this.path.length || this.activity) {
          this.path = [];
          this.pathDest = null;
          this.stopActivity();
        }
        this.focus = "character";
        move.normalize().multiplyScalar(ROAM_SPEED * dt);
        const nx = pos.x + move.x;
        const nz = pos.z + move.z;
        if (this.canWalk(pos.x, pos.z, nx, nz)) pos.set(nx, pos.y, nz);
        else if (this.canWalk(pos.x, pos.z, nx, pos.z)) pos.x = nx;
        else if (this.canWalk(pos.x, pos.z, pos.x, nz)) pos.z = nz;
        this.targetYaw = Math.atan2(move.x, move.z);
        moving = true;
        speed = 0.8;
        this.idleNear = 0;
      }
    } else if (this.path.length) {
      // Follow travel waypoints.
      const walkSpeed = this.walkSpeed || WALK_SPEED;
      let step = walkSpeed * dt;
      while (step > 0 && this.path.length) {
        const next = this.path[0];
        const dx = next.x - pos.x;
        const dz = next.z - pos.z;
        const d = Math.hypot(dx, dz);
        if (d <= step) {
          pos.x = next.x;
          pos.z = next.z;
          step -= d;
          this.path.shift();
        } else {
          pos.x += (dx / d) * step;
          pos.z += (dz / d) * step;
          this.targetYaw = Math.atan2(dx, dz);
          step = 0;
        }
      }
      moving = this.path.length > 0;
      speed = Math.min(2.4, 1.05 * (walkSpeed / WALK_SPEED));
      if (!this.path.length && this.pathDest) {
        const id = this.pathDest;
        this.pathDest = null;
        this.startActivity(id);
        this.cb.onArrive && this.cb.onArrive(id);
      }
    } else if (!this.activity) {
      // Standing still close to an island's spot? Step onto it.
      const z = this.locate(pos);
      if (z && z.type === "island") {
        const rec = this.islands[z.id];
        if (pos.distanceTo(rec.stand.clone().setY(pos.y)) < 1.4) {
          this.idleNear += dt;
          if (this.idleNear > 0.4) {
            this.idleNear = 0;
            this.path = [rec.stand.clone()];
            this.pathDest = z.id;
            this.walkSpeed = WALK_SPEED;
          }
        } else this.idleNear = 0;
      }
    }

    this.moving = moving;
    pos.y = this.heightAt(pos.x, pos.z);
    if (this.targetYaw !== undefined) {
      this.charYaw += shortestAngle(this.targetYaw - this.charYaw) * (1 - Math.exp(-dt * 12));
    }
    this.character.root.position.copy(pos);
    if (!this.teleport) this.character.root.rotation.y = this.charYaw;
    this.character.update(dt, { moving, speed, beat: ((t * 104) / 60) % 1 });

    const z = this.locate(pos);
    if (z && z.type === "island" && z.id !== this.zone) {
      this.zone = z.id;
      this.cb.onZone && this.cb.onZone(z.id);
    }
  }

  updateCamera(dt) {
    const goalTarget =
      this.focus === "overview" ? new THREE.Vector3(0, GROUND, 0) : this.charPos.clone().add(new THREE.Vector3(0, 1.3, 0));
    const tgt = this.controls.target;
    const before = tgt.clone();
    tgt.lerp(goalTarget, 1 - Math.exp(-dt * 4));
    this.camera.position.add(tgt.clone().sub(before));

    if (this.camGoal) {
      const off = this.camera.position.clone().sub(tgt);
      off.lerp(this.camGoal, 1 - Math.exp(-dt * this.camSpeed));
      this.camera.position.copy(tgt).add(off);
      if (off.distanceTo(this.camGoal) < 0.05) this.camGoal = null;
    }
    this.controls.update();
  }

  updateHover() {
    if (!this.pointerDirty) return;
    this.pointerDirty = false;
    const hit = this.pick();
    const id = hit ? (hit.project !== undefined ? "projects" : hit.island) : null;
    this.renderer.domElement.style.cursor = hit ? "pointer" : "";
    if (id !== this.hovered) {
      this.hovered = id;
      this.labels.forEach(l => l.el.classList.toggle("hover", l.id === id));
    }
  }

  updateLabels() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    const v = new THREE.Vector3();
    for (const l of this.labels) {
      v.copy(l.pos).project(this.camera);
      const visible = v.z < 1 && Math.abs(v.x) < 1.1 && Math.abs(v.y) < 1.1;
      const dist = this.camera.position.distanceTo(l.pos);
      const near = l.id === this.activityIsland && dist < 22;
      l.el.style.opacity = !visible ? 0 : near ? 0 : 1;
      l.el.style.pointerEvents = visible && !near ? "auto" : "none";
      l.el.style.transform = `translate(-50%, -50%) translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`;
    }
  }

  // -------------------------------------------------------------------------
  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frame);
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("keydown", this.onKeyDown);
    window.removeEventListener("keyup", this.onKeyUp);
    window.removeEventListener("blur", this.onBlur);
    const el = this.renderer.domElement;
    el.removeEventListener("pointermove", this.onPointerMove);
    el.removeEventListener("pointerdown", this.onPointerDown);
    el.removeEventListener("pointerup", this.onPointerUp);
    this.labels.forEach(l => l.el.remove());
    this.controls.dispose();
    disposeObject(this.scene);
    clearMaterialCache();
    this.renderer.dispose();
    el.remove();
  }
}
