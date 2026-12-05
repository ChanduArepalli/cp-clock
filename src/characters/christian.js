// "Christian · Cross & Candles": a wooden cross with gold edges on three stone
// steps, white church candles either side, a soft glow behind, white petals
// drifting down, and a white dove of peace hovering above the cross that
// now and then flies a slow circle around it.
// Calm motion only, no speech bubbles.
import * as THREE from 'three';
import { petalRain, flicker } from './scenery.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
const M = {
  wood: std(0x8a5a2b, { roughness: 0.55 }),
  woodDark: std(0x5e3a1a, { roughness: 0.6 }),
  gold: std(0xf2c14e, { metalness: 0.75, roughness: 0.28, emissive: 0x4a3000, emissiveIntensity: 0.3 }),
  stone: std(0xe7e2d8, { roughness: 0.75 }),
  stone2: std(0xd6cfc2, { roughness: 0.8 }),
  wax: new THREE.MeshPhysicalMaterial({ color: 0xfffbf0, roughness: 0.45, clearcoat: 0.3, sheen: 0.5 }),
  wick: std(0x222222),
  flame: new THREE.MeshBasicMaterial({ color: 0xffb020 }),
  flameCore: new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
  dove: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.55, sheen: 1, sheenColor: new THREE.Color(0xdbeafe) }),
  beak: std(0xf59e0b),
  eye: std(0x111111),
  leaf: std(0x4d7c0f),
};

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}
const rbox = (w, h, d, r = 0.012) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 });
  g.translate(0, 0, -d / 2);
  return g;
};

// --- the cross: wood with gold edging and a small gold centre ---
function buildCross() {
  const g = new THREE.Group();
  const T = 0.075, D = 0.06;                     // beam width and depth
  const H = 0.92, W = 0.56, crossY = 0.62;       // height, arm span, where the arms cross
  g.add(mesh(rbox(T, H, D), M.wood, { y: H / 2 }));
  g.add(mesh(rbox(W, T, D), M.wood, { y: crossY }));
  // gold edging on the front
  const edge = (w, h, x, y) => g.add(mesh(new THREE.BoxGeometry(w, h, 0.008), M.gold, { x, y, z: D / 2 + 0.012 }));
  edge(0.012, H - 0.03, -T / 2 + 0.012, H / 2); edge(0.012, H - 0.03, T / 2 - 0.012, H / 2);
  edge(W - 0.03, 0.012, 0, crossY + T / 2 - 0.012); edge(W - 0.03, 0.012, 0, crossY - T / 2 + 0.012);
  // gold caps at the four ends
  for (const [x, y] of [[0, H], [-W / 2, crossY], [W / 2, crossY]]) {
    g.add(mesh(new THREE.SphereGeometry(0.03, 20, 14), M.gold, { x, y }));
  }
  // gold centre ring
  g.add(mesh(new THREE.TorusGeometry(0.05, 0.012, 12, 40), M.gold, { y: crossY, z: D / 2 + 0.014 }));
  g.add(mesh(new THREE.CircleGeometry(0.038, 32), M.woodDark, { y: crossY, z: D / 2 + 0.013 }));
  return g;
}

// --- three stone steps (Calvary) ---
function buildSteps() {
  const g = new THREE.Group();
  [[0.95, 0.07, 0.62, M.stone2], [0.72, 0.07, 0.48, M.stone], [0.5, 0.07, 0.34, M.stone2]].forEach(([w, h, d, m], i) => {
    g.add(mesh(rbox(w, h, d, 0.02), m, { y: h / 2 + i * h, rx: 0 }));
  });
  // a little ivy on the bottom step
  for (let i = 0; i < 7; i++) {
    g.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), M.leaf, { x: -0.42 + i * 0.03, y: 0.075, z: 0.24 + Math.sin(i) * 0.03, sy: 0.4, sx: 1.4 }));
  }
  return g;
}

// --- white pillar candle with a flame (same flame rig as the diyas) ---
function buildCandle(h) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.025, 32), M.gold, { y: 0.0125 }));
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.048, h, 32), M.wax, { y: 0.025 + h / 2 }));
  // a drip of wax
  g.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), M.wax, { x: 0.044, y: 0.025 + h - 0.03, sy: 2.2 }));
  g.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.02, 6), M.wick, { y: 0.025 + h + 0.01 }));
  const flame = new THREE.Group();
  flame.position.set(0, 0.025 + h + 0.012, 0);
  flame.add(mesh(new THREE.SphereGeometry(0.02, 14, 12), M.flame, { y: 0.025, sy: 2.0 }));
  flame.add(mesh(new THREE.SphereGeometry(0.01, 10, 8), M.flameCore, { y: 0.018, sy: 1.8 }));
  const light = new THREE.PointLight(0xffb050, 0.5, 1.2, 2);
  light.position.y = 0.05;
  flame.add(light);
  g.add(flame);
  g.userData.flame = flame;
  g.userData.light = light;
  return g;
}

// --- white dove with flapping wings and an olive sprig ---
function buildDove() {
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);
  body.add(mesh(new THREE.SphereGeometry(0.06, 24, 16), M.dove, { sx: 0.8, sy: 0.75, sz: 1.4 }));
  body.add(mesh(new THREE.SphereGeometry(0.038, 20, 14), M.dove, { y: 0.035, z: 0.075 }));
  body.add(mesh(new THREE.ConeGeometry(0.011, 0.03, 10), M.beak, { y: 0.03, z: 0.118, rx: Math.PI / 2 }));
  for (const s of [-1, 1]) body.add(mesh(new THREE.SphereGeometry(0.0065, 8, 6), M.eye, { x: 0.03 * s, y: 0.045, z: 0.095 }));
  // tail fan
  body.add(mesh(new THREE.ConeGeometry(0.045, 0.09, 4), M.dove, { z: -0.105, y: 0.005, rx: -Math.PI / 2, sx: 1.4, sz: 0.3 }));
  // olive sprig in the beak
  body.add(mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.07, 5), M.leaf, { x: 0.02, y: 0.022, z: 0.12, rz: Math.PI / 2 - 0.3 }));
  for (const k of [0, 1, 2]) body.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), M.leaf, { x: 0.035 + k * 0.012, y: 0.028 + k * 0.004, z: 0.12, sx: 1.8, sy: 0.5 }));
  // wings: a pivot at the shoulder, feathers fan out
  const wings = [];
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group();
    pivot.position.set(0.035 * s, 0.025, 0.01);
    const wing = new THREE.Shape();
    wing.moveTo(0, 0.04); wing.quadraticCurveTo(0.1, 0.06, 0.17, 0.0); wing.quadraticCurveTo(0.09, -0.02, 0, -0.05); wing.closePath();
    const geo = new THREE.ExtrudeGeometry(wing, { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 });
    const w = mesh(geo, M.dove, { rx: -Math.PI / 2, sx: s });
    pivot.add(w);
    body.add(pivot);
    wings.push({ pivot, s });
  }
  // amount 0 = wings folded back along the body, 1 = flapping
  g.userData.flap = (time, amount = 1, speed = 14) => wings.forEach(({ pivot, s }) => {
    pivot.rotation.y = s * 1.45 * (1 - amount);
    pivot.rotation.z = s * (0.12 * (1 - amount) + (0.15 + Math.sin(time * speed) * 0.75) * amount);
  });
  g.userData.body = body;
  return g;
}

// soft warm glow behind the cross
function buildGlow() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,240,200,0.75)');
  g.addColorStop(0.5, 'rgba(255,220,150,0.25)');
  g.addColorStop(1, 'rgba(255,200,120,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
}

export function buildChristian() {
  const root = new THREE.Group();
  const shrine = new THREE.Group();
  root.add(shrine);

  shrine.add(buildSteps());
  const cross = buildCross();
  cross.position.y = 0.21;
  shrine.add(cross);
  const glow = buildGlow();
  glow.position.set(0, 0.85, -0.12);
  glow.material.opacity = 0.6;
  shrine.add(glow);

  const candles = [];
  [[-0.6, 0.28, 0.02], [0.6, 0.28, 0.02], [-0.42, 0.17, 0.4], [0.42, 0.17, 0.4]].forEach(([x, h, z]) => {
    const c = buildCandle(h);
    c.position.set(x, 0, z);
    shrine.add(c);
    candles.push(c);
  });

  const dove = buildDove();
  dove.scale.setScalar(1.3);
  shrine.add(dove);

  const petals = petalRain([0xffffff, 0xfef3c7, 0xfde68a, 0xffffff], 30);
  shrine.add(petals);

  const j = { root, body: shrine, cross, glow, dove, petals, candles };
  j.eyes = [];
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'dove', 'glow', 'dove'];
  j.danceMove = 'dove';
  j.walkRange = 0;
  j.view = { pos: [0, 0.95, 4.0], look: [0, 0.62, 0], compactPos: [0, 0.95, 3.65], compactLook: [0, 0.64, 0] };
  j.shadow = { x: 0, sx: 1.5, sy: 0.7 };
  j.rest = { 'body.py': 0, 'cross.ry': 0, 'cross.py': 0.21 };
  j.actions = CHRISTIAN_ACTIONS;

  // the dove's resting perch: on top of the cross
  const perch = new THREE.Vector3(0, 0.21 + 0.92 + 0.2, 0.0);   // hovers above the top of the cross
  j.doveAt = (x, y, z, heading, flap, time) => {
    dove.position.set(x, y, z);
    dove.rotation.y = heading;
    dove.userData.flap(time, flap);
  };
  j.perch = perch;
  let doveFlying = false;
  j.setDoveFlying = (on) => (doveFlying = on);

  j.tick = (time) => {
    flicker(candles, time);
    petals.userData.update(time);
    glow.material.opacity = 0.5 + Math.sin(time * 0.8) * 0.12;
    if (!doveFlying) {
      // hovering just above the cross with open wings, gliding gently
      dove.position.set(perch.x, perch.y + Math.sin(time * 1.4) * 0.02, perch.z + 0.04);
      dove.rotation.y = 0.35 + Math.sin(time * 0.5) * 0.25;
      dove.userData.flap(time, 0.55, 3);
      dove.userData.body.rotation.set(-0.15, 0, 0);
    }
  };
  return j;
}

const sm = (k) => k * k * (3 - 2 * k);

export const CHRISTIAN_ACTIONS = {
  idle: {
    duration: () => 6,
    fx: (t, doc) => { doc.petals.userData.rate = 0.3; doc.setDoveFlying(false); },
    pose: (t) => ({ 'cross.ry': Math.sin(t * 0.5) * 0.12 }),
  },
  glow: {
    duration: () => 6,
    fx: (t, doc) => { doc.petals.userData.rate = 0.7; doc.setDoveFlying(false); },
    pose: (t) => ({ 'cross.ry': Math.sin(t * 0.7) * 0.22, 'cross.py': 0.21 + Math.sin(t * 1.2) * 0.01 }),
  },
  // on tab switch: the dove lifts off and settles again
  wave: {
    duration: () => 2.6,
    fx: (t, doc) => {
      doc.petals.userData.rate = 1;
      doc.setDoveFlying(true);
      const k = Math.sin(Math.min(1, t / 2.6) * Math.PI);
      const p = doc.perch;
      doc.doveAt(p.x, p.y + k * 0.18, p.z + k * 0.05, Math.sin(t * 2) * 0.5, k > 0.05 ? 1 : 0.55, t);
      if (t > 2.5) doc.setDoveFlying(false);
    },
    pose: () => ({ 'cross.ry': 0 }),
  },
  // the dove flies two slow circles around the cross and lands again
  dove: {
    duration: () => 9,
    fx: (t, doc) => {
      doc.petals.userData.rate = 0.8;
      doc.setDoveFlying(true);
      const p = doc.perch;
      const up = sm(Math.min(1, t / 1.2)), down = sm(Math.min(1, Math.max(0, (t - 7.6) / 1.4)));
      const a = Math.max(0, t - 0.6) * 1.6;               // circling angle
      const r = 0.62 * up * (1 - down);
      const x = p.x + Math.sin(a) * r;
      const z = p.z + Math.cos(a) * r * 0.7;
      const y = p.y + (0.08 + Math.sin(a * 0.5) * 0.06) * up * (1 - down) - 0.25 * up * (1 - down) * 0.5;
      const heading = a + Math.PI / 2;                    // face along the circle
      doc.doveAt(x, y, z, up * (1 - down) > 0.02 ? heading : Math.sin(t * 0.6) * 0.6, up * (1 - down) > 0.02 ? 1 : 0.55, t);
      doc.dove.userData.body.rotation.z = -0.35 * up * (1 - down);   // banks into the turn
      if (t > 8.9) doc.setDoveFlying(false);
    },
    pose: (t) => ({ 'cross.ry': Math.sin(t * 0.4) * 0.08 }),
  },
};
