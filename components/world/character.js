import * as THREE from "three";
import { mat, box, mesh, makeArrow } from "./lowpoly";
import { PX, makeHead, makeBody, makeArm as makeArmMesh, makeLeg as makeLegMesh, makeHairTufts } from "./skin";

// Colours for props held by the character. The character itself is a
// pixel-art skin painted in skin.js.
const C = {
  wood: "#8d5a3b",
};

const POSE_KEYS = ["legL", "legR", "armLx", "armLz", "armRx", "armRz", "headX", "headY", "torsoX", "bodyY"];

function basePose() {
  return { legL: 0, legR: 0, armLx: 0, armLz: 0.08, armRx: 0, armRz: -0.08, headX: 0, headY: 0, torsoX: 0, bodyY: 0 };
}

// A blocky, pixel-textured character in the style of an HD game skin:
// 16 px head, 16x24 body, 8x24 arms and legs (see skin.js).
// The model faces +z; legs and arms rotate around their hip/shoulder pivots.
export class Character {
  constructor() {
    this.root = new THREE.Group();
    this.body = new THREE.Group();
    this.root.add(this.body);

    this.legL = this.makeLeg(4 * PX, 51);
    this.legR = this.makeLeg(-4 * PX, 61);

    this.torso = new THREE.Group();
    this.torso.position.y = 24 * PX;
    this.body.add(this.torso);
    const chest = makeBody();
    chest.position.y = 12 * PX;
    this.torso.add(chest);

    this.armL = this.makeArm(12 * PX, 71);
    this.armR = this.makeArm(-12 * PX, 81);

    this.head = new THREE.Group();
    this.head.position.y = 24 * PX;
    this.torso.add(this.head);
    const head = makeHead();
    head.mesh.position.y = 8 * PX;
    this.head.add(head.mesh);
    this.setBlink = head.setBlink;
    const tufts = makeHairTufts();
    tufts.position.y = 16 * PX;
    this.head.add(tufts);

    this.buildBow();
    this.buildQuill();

    this.pose = basePose();
    this.walkPhase = 0;
    this.time = 0;
    this.mode = "idle";
    this.modeTime = 0;
    this.draw = 0;
    this.nextBlink = 2;
    this.setBow(false);
    this.setQuill(false);
  }

  makeLeg(x, seed) {
    const g = new THREE.Group();
    g.position.set(x, 24 * PX, 0);
    const leg = makeLegMesh(seed, x);
    leg.position.y = -12 * PX;
    g.add(leg);
    this.body.add(g);
    return g;
  }

  makeArm(x, seed) {
    const g = new THREE.Group();
    g.position.set(x, 22 * PX, 0);
    const arm = makeArmMesh(seed);
    arm.position.y = -10 * PX;
    g.add(arm);
    const hand = new THREE.Group();
    hand.position.y = -20 * PX;
    g.add(hand);
    g.userData.hand = hand;
    this.torso.add(g);
    return g;
  }

  // The bow lives in the left hand. With the arm raised forward, the hand's
  // local -y points where the character looks and local +z points up.
  buildBow() {
    const hand = this.armL.userData.hand;
    const bow = new THREE.Group();
    bow.position.y = 0.125;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 0.05, -0.55),
      new THREE.Vector3(0, -0.3, 0),
      new THREE.Vector3(0, 0.05, 0.55)
    );
    bow.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 8, 0.03, 4), mat(C.wood)));
    bow.add(box(0.08, 0.08, 0.18, "#3d2b1f", 0, -0.125, 0));
    const stringGeo = new THREE.BufferGeometry();
    stringGeo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0.05, 0.55, 0, 0.05, 0, 0, 0.05, -0.55], 3));
    this.bowString = new THREE.Line(stringGeo, new THREE.LineBasicMaterial({ color: "#f8f9fa" }));
    bow.add(this.bowString);
    this.nock = new THREE.Object3D();
    bow.add(this.nock);
    this.nockedArrow = makeArrow();
    this.nockedArrow.rotation.x = Math.PI / 2;
    this.nock.add(this.nockedArrow);
    hand.add(bow);
    this.bow = bow;
  }

  buildQuill() {
    const hand = this.armR.userData.hand;
    const q = new THREE.Group();
    const feather = mesh(new THREE.OctahedronGeometry(1, 0), mat("#fdf6e3"), 0, 0.25, 0);
    feather.scale.set(0.03, 0.28, 0.09);
    q.add(feather);
    const nib = mesh(new THREE.ConeGeometry(0.015, 0.1, 4), mat("#222222"), 0, -0.07, 0);
    nib.rotation.x = Math.PI;
    q.add(nib);
    q.position.set(0, -0.02, 0.06);
    q.rotation.x = 0.9;
    hand.add(q);
    this.quill = q;
  }

  setBow(v) {
    this.bow.visible = v;
  }
  setQuill(v) {
    this.quill.visible = v;
  }
  setArrowVisible(v) {
    this.nockedArrow.visible = v;
  }

  getNockWorld(target) {
    return this.nock.getWorldPosition(target);
  }

  setMode(mode) {
    if (mode !== this.mode) {
      this.mode = mode;
      this.modeTime = 0;
      this.setBow(mode === "archery");
      this.setQuill(mode === "writing");
      if (mode !== "archery") this.draw = 0;
    }
  }

  update(dt, { moving, speed = 1, beat = 0 }) {
    this.time += dt;
    this.modeTime += dt;
    const t = this.time;
    const p = basePose();
    const mode = moving ? "walk" : this.mode;

    switch (mode) {
      case "walk": {
        this.walkPhase += dt * 10 * speed;
        const s = Math.sin(this.walkPhase);
        p.legL = s * 0.7;
        p.legR = -s * 0.7;
        p.armLx = -s * 0.6;
        p.armRx = s * 0.6;
        p.bodyY = Math.abs(Math.cos(this.walkPhase)) * 0.07;
        p.torsoX = 0.08;
        break;
      }
      case "wave": {
        if (this.modeTime < 2.6) {
          p.armRz = -2.6 + Math.sin(t * 11) * 0.3;
          p.headY = Math.sin(t * 2) * 0.1;
          p.headX = -0.1;
        } else {
          this.idlePose(p, t);
        }
        break;
      }
      case "archery": {
        const d = this.draw;
        p.armLx = -Math.PI / 2;
        p.armLz = 0;
        p.armRx = -Math.PI / 2;
        p.armRz = 0.55 + d * 0.75;
        p.legL = -0.25;
        p.legR = 0.2;
        p.headY = 0.05;
        p.torsoX = -0.03;
        const pos = this.bowString.geometry.attributes.position;
        const s = 0.05 + d * 0.45;
        pos.setY(1, s);
        pos.needsUpdate = true;
        this.nock.position.y = s;
        break;
      }
      case "music": {
        p.armLx = -0.95 + Math.sin(t * 9) * 0.1;
        p.armRx = -0.95 + Math.sin(t * 9 + 2) * 0.1;
        p.armLz = -0.3 + Math.sin(t * 3) * 0.12;
        p.armRz = 0.3 + Math.sin(t * 3 + 1) * 0.12;
        p.headX = 0.15 + Math.pow(1 - beat, 3) * 0.25;
        p.headY = Math.sin(t * 1.3) * 0.15;
        p.bodyY = -Math.pow(1 - beat, 4) * 0.05;
        p.legL = Math.sin(t * 2) * 0.05;
        break;
      }
      case "writing": {
        p.bodyY = -0.36;
        p.legL = -1.5;
        p.legR = -1.45;
        p.armLx = -0.85;
        p.armLz = -0.15;
        p.armRx = -1.15 + Math.sin(t * 7) * 0.06;
        p.armRz = 0.25 + Math.sin(t * 13) * 0.05 + Math.sin(t * 0.8) * 0.12;
        p.headX = 0.35 + Math.sin(t * 0.7) * 0.05;
        p.headY = Math.sin(t * 0.8) * 0.12;
        p.torsoX = 0.12;
        break;
      }
      case "gaming": {
        // Seated: left hand on the keyboard, right hand flicking the mouse.
        const flick = Math.sin(t * 2.3) > 0.85 ? Math.sin(t * 40) * 0.08 : 0;
        p.bodyY = -0.36;
        p.legL = -1.45;
        p.legR = -1.5;
        p.armLx = -1.2 + Math.max(0, Math.sin(t * 16)) * 0.08;
        p.armLz = -0.2;
        p.armRx = -1.2 + Math.sin(t * 3.1) * 0.04;
        p.armRz = 0.15 + Math.sin(t * 1.7) * 0.1 + flick;
        p.headX = 0.08 + Math.sin(t * 0.9) * 0.03;
        p.headY = Math.sin(t * 0.45) * 0.3;
        p.torsoX = 0.1;
        break;
      }
      case "coding": {
        p.armLx = -0.95 + Math.max(0, Math.sin(t * 14)) * 0.12;
        p.armRx = -0.95 + Math.max(0, Math.sin(t * 14 + 1.7)) * 0.12;
        p.armLz = -0.28;
        p.armRz = 0.28;
        p.headX = 0.12;
        p.headY = Math.sin(t * 0.6) * 0.25;
        break;
      }
      default:
        this.idlePose(p, t);
    }

    const k = 1 - Math.exp(-dt * (mode === "walk" ? 16 : 10));
    for (const key of POSE_KEYS) this.pose[key] += (p[key] - this.pose[key]) * k;
    if (mode === "archery") {
      // The draw is driven directly, so do not smooth the drawing arm.
      this.pose.armRz = p.armRz;
    }

    const q = this.pose;
    this.legL.rotation.x = q.legL;
    this.legR.rotation.x = q.legR;
    this.armL.rotation.set(q.armLx, 0, q.armLz);
    this.armR.rotation.set(q.armRx, 0, q.armRz);
    this.head.rotation.set(q.headX, q.headY, 0);
    this.torso.rotation.x = q.torsoX;
    this.body.position.y = q.bodyY;

    // Blink every few seconds.
    this.nextBlink -= dt;
    const blink = this.nextBlink < 0.12 && this.nextBlink > 0;
    if (blink !== this.blinking) {
      this.blinking = blink;
      this.setBlink(blink);
    }
    if (this.nextBlink <= 0) this.nextBlink = 2 + Math.random() * 3;
  }

  idlePose(p, t) {
    const b = Math.sin(t * 2);
    p.bodyY = b * 0.012;
    p.armLz = 0.08 + b * 0.03;
    p.armRz = -0.08 - b * 0.03;
    p.headY = Math.sin(t * 0.5) * 0.3;
    p.headX = Math.sin(t * 0.7) * 0.05;
  }
}
