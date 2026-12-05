// "Buddhist · Dharma Wheel": a golden eight-spoked Dharma wheel (Dharmachakra)
// standing on a lotus, with a soft glow, an incense bowl sending up curls of
// smoke, and Bodhi leaves drifting down. The wheel turns slowly; now and then
// it makes a full "turning of the wheel" with a gentle glow.
// Calm motion only, no speech bubbles.
import * as THREE from 'three';
import { M, buildLotus } from './venkatesha.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
const B = {
  bronze: std(0x8c5a2b, { metalness: 0.6, roughness: 0.4 }),
  stick: std(0x7c2d12, { roughness: 0.8 }),
  ember: new THREE.MeshBasicMaterial({ color: 0xff6a1a }),
  leaf: std(0x3f8f2f, { roughness: 0.6, side: THREE.DoubleSide }),
  leafGold: std(0xd9a62b, { metalness: 0.4, roughness: 0.45, side: THREE.DoubleSide }),
  maroon: std(0x7f1d1d, { roughness: 0.6 }),
  saffron: std(0xf59e0b, { roughness: 0.55 }),
};

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}

// --- the Dharma wheel: rim, hub, eight spokes, eight knobs ---
function buildWheel() {
  const outer = new THREE.Group();
  const wheel = new THREE.Group();           // this part turns
  outer.add(wheel);
  const R = 0.36;
  wheel.add(mesh(new THREE.TorusGeometry(R, 0.042, 20, 96), M.gold));
  wheel.add(mesh(new THREE.TorusGeometry(R - 0.06, 0.012, 12, 96), M.goldDeep));
  // hub: a small lotus-like boss with a three-swirl centre (simplified as rings)
  wheel.add(mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.05, 40), M.gold, { rx: Math.PI / 2 }));
  wheel.add(mesh(new THREE.TorusGeometry(0.06, 0.01, 12, 40), M.goldDeep, { z: 0.028 }));
  wheel.add(mesh(new THREE.SphereGeometry(0.03, 20, 14), M.red, { z: 0.03, sz: 0.5 }));
  wheel.add(mesh(new THREE.TorusGeometry(0.06, 0.01, 12, 40), M.goldDeep, { z: -0.028 }));
  const spoke = new THREE.CylinderGeometry(0.012, 0.018, R - 0.11, 12);
  const bulb = new THREE.SphereGeometry(0.022, 14, 10);
  const knob = new THREE.SphereGeometry(0.03, 16, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const mid = (0.085 + R - 0.03) / 2;
    const s = mesh(spoke, M.gold, { x: Math.cos(a) * mid, y: Math.sin(a) * mid, rz: a - Math.PI / 2 });
    wheel.add(s);
    wheel.add(mesh(bulb, M.goldDeep, { x: Math.cos(a) * (mid - 0.02), y: Math.sin(a) * (mid - 0.02), sx: 1, sy: 1.4, rz: a - Math.PI / 2 }));
    // small jewels set into the rim where each spoke meets it
    wheel.add(mesh(knob, M.red, { x: Math.cos(a) * R, y: Math.sin(a) * R, z: 0.03, sz: 0.5, sx: 0.7, sy: 0.7 }));
    // a little flame-shaped finial on the outside of the rim, between spokes
    const b = a + Math.PI / 8;
    wheel.add(mesh(new THREE.ConeGeometry(0.02, 0.06, 12), M.goldDeep, { x: Math.cos(b) * (R + 0.055), y: Math.sin(b) * (R + 0.055), rz: b - Math.PI / 2 }));
  }
  // beaded inner edge of the rim
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * Math.PI * 2;
    wheel.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), M.gold, { x: Math.cos(a) * (R - 0.035), y: Math.sin(a) * (R - 0.035), z: 0.018 }));
  }
  outer.userData.wheel = wheel;
  return outer;
}

// stand that holds the wheel upright on the lotus
function buildStand() {
  const g = new THREE.Group();
  // a post up to the rim, ending in a small lotus cup that holds the wheel
  g.add(mesh(new THREE.CylinderGeometry(0.026, 0.04, 0.2, 16), M.goldDeep, { y: 0.1 }));
  g.add(mesh(new THREE.SphereGeometry(0.042, 20, 14), M.gold, { y: 0.06, sy: 0.6 }));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.028, 0.035, 20), M.gold, { y: 0.21 }));
  return g;
}

// soft glow behind the wheel (pulses during the turning)
function buildGlow() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,226,140,0.8)');
  g.addColorStop(0.5, 'rgba(255,200,90,0.28)');
  g.addColorStop(1, 'rgba(255,180,60,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return mesh(new THREE.PlaneGeometry(1.4, 1.4), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
}

// --- incense bowl with three sticks and rising smoke ---
function smokeTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(235,235,245,0.55)');
  g.addColorStop(1, 'rgba(235,235,245,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}
function buildIncense() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.075, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), B.bronze, { y: 0.075, sy: 0.75 }));
  g.add(mesh(new THREE.TorusGeometry(0.073, 0.007, 10, 40), B.bronze, { y: 0.075, rx: Math.PI / 2 }));
  g.add(mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.004, 28), std(0xbfb6a8, { roughness: 0.9 }), { y: 0.072 }));
  const tips = [];
  [[-0.02, -0.12], [0, 0], [0.02, 0.12]].forEach(([x, lean]) => {
    const s = new THREE.Group();
    s.position.set(x, 0.075, 0);
    s.rotation.z = lean;
    s.add(mesh(new THREE.CylinderGeometry(0.0035, 0.0035, 0.22, 6), B.stick, { y: 0.11 }));
    const tip = mesh(new THREE.SphereGeometry(0.006, 8, 6), B.ember, { y: 0.222 });
    s.add(tip);
    g.add(s);
    tips.push(tip);
  });
  // smoke: soft puffs that rise, drift and fade, one stream per stick
  const tex = smokeTexture();
  const puffs = [];
  for (let i = 0; i < 27; i++) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.userData = { stream: i % 3, phase: (i / 27) };
    g.add(sp);
    puffs.push(sp);
  }
  g.userData.update = (time) => {
    tips.forEach((t, i) => (t.material.color.setHSL(0.05, 1, 0.5 + Math.sin(time * 3 + i) * 0.08)));
    puffs.forEach((p) => {
      const u = p.userData;
      const k = (time * 0.18 + u.phase) % 1;                // 0 → 1 as it rises
      const tip = tips[u.stream].getWorldPosition(new THREE.Vector3());
      g.worldToLocal(tip);
      p.position.set(tip.x + Math.sin(k * 9 + u.stream * 2 + time) * 0.04 * k, tip.y + k * 0.55, tip.z + Math.cos(k * 7 + u.stream) * 0.02 * k);
      const s = 0.03 + k * 0.1;
      p.scale.set(s, s, s);
      p.material.opacity = Math.min(1, k * 10) * (1 - k) * 0.75;   // starts right at the glowing tip
    });
  };
  return g;
}

// --- a Bodhi (peepal) leaf: heart shape with a long drip tip ---
const leafGeo = (() => {
  const s = new THREE.Shape();
  s.moveTo(0, -0.05);
  s.bezierCurveTo(0.045, -0.02, 0.05, 0.03, 0.022, 0.045);
  s.bezierCurveTo(0.008, 0.05, 0.002, 0.04, 0, 0.035);
  s.bezierCurveTo(-0.002, 0.04, -0.008, 0.05, -0.022, 0.045);
  s.bezierCurveTo(-0.05, 0.03, -0.045, -0.02, 0, -0.05);
  s.lineTo(0, -0.08);                       // the long tip
  return new THREE.ShapeGeometry(s, 10);
})();
function leafRain(count = 22) {
  const g = new THREE.Group();
  for (let i = 0; i < count; i++) {
    const l = new THREE.Mesh(leafGeo, i % 4 === 0 ? B.leafGold : B.leaf);
    l.scale.setScalar(0.8 + Math.random() * 0.5);
    l.userData = { x: (Math.random() * 2 - 1) * 0.95, z: (Math.random() * 2 - 1) * 0.45, speed: 0.08 + Math.random() * 0.08, phase: Math.random() * 10, spin: 0.8 + Math.random() * 1.5 };
    g.add(l);
  }
  g.userData.rate = 0.4;
  g.userData.update = (time) => g.children.forEach((l, i) => {
    const u = l.userData;
    l.visible = i / g.children.length <= g.userData.rate;
    if (!l.visible) return;
    const k = ((time + u.phase) * u.speed) % 1;
    // leaves fall slowly, swinging side to side like a real leaf
    l.position.set(u.x + Math.sin(time * 1.2 + u.phase) * 0.12, 1.6 - k * 1.6, u.z);
    l.rotation.set(Math.sin(time * u.spin + u.phase) * 0.9, time * 0.4 + u.phase, Math.sin(time * 1.2 + u.phase) * 0.6);
  });
  return g;
}

export function buildBuddhist() {
  const root = new THREE.Group();
  const shrine = new THREE.Group();
  root.add(shrine);
  shrine.add(buildLotus());
  const stand = buildStand();
  stand.position.y = 0.25;
  shrine.add(stand);

  const emblem = new THREE.Group();
  emblem.position.y = 0.86;
  shrine.add(emblem);
  const glow = buildGlow();
  glow.position.z = -0.1;
  glow.material.opacity = 0.5;
  emblem.add(glow);
  const wheel = buildWheel();
  emblem.add(wheel);

  // incense bowls either side, on small maroon and saffron cloths
  const bowls = [];
  for (const s of [-1, 1]) {
    const cloth = mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.008, 32), s < 0 ? B.maroon : B.saffron, { x: 0.6 * s, y: 0.004, z: 0.3 });
    shrine.add(cloth);
    const b = buildIncense();
    b.position.set(0.6 * s, 0.008, 0.3);
    b.scale.setScalar(0.95);
    shrine.add(b);
    bowls.push(b);
  }

  const leaves = leafRain(18);
  shrine.add(leaves);

  const j = { root, body: shrine, emblem, wheel, glow, leaves, bowls };
  j.eyes = [];
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'turnWheel', 'calm', 'turnWheel'];
  j.danceMove = 'turnWheel';
  j.walkRange = 0;
  j.view = { pos: [0, 0.95, 4.0], look: [0, 0.68, 0], compactPos: [0, 0.95, 3.65], compactLook: [0, 0.7, 0] };
  j.shadow = { x: 0, sx: 1.5, sy: 0.6 };
  j.rest = { 'body.py': 0, 'emblem.py': 0.86, 'emblem.ry': 0, 'emblem.rx': 0 };
  j.actions = BUDDHIST_ACTIONS;

  // the wheel's own spin: slow all the time, plus a full extra turn during "turnWheel"
  j.spinBoost = 0;
  j.glowBoost = 0;
  j.tick = (time) => {
    wheel.userData.wheel.rotation.z = -time * 0.12 - j.spinBoost;
    glow.material.opacity = 0.42 + Math.sin(time * 0.9) * 0.08 + j.glowBoost * 0.45;
    glow.scale.setScalar(1 + j.glowBoost * 0.2);
    bowls.forEach((b) => b.userData.update(time));
    leaves.userData.update(time);
  };
  return j;
}

const sm = (k) => k * k * (3 - 2 * k);

export const BUDDHIST_ACTIONS = {
  idle: {
    duration: () => 6,
    fx: (t, doc) => { doc.leaves.userData.rate = 0.35; doc.spinBoost *= 0; doc.glowBoost = 0; },
    pose: (t) => ({ 'emblem.py': 0.86 + Math.sin(t * 1.0) * 0.006, 'emblem.ry': Math.sin(t * 0.45) * 0.15 }),
  },
  calm: {
    duration: () => 6,
    fx: (t, doc) => { doc.leaves.userData.rate = 0.6; doc.glowBoost = 0; },
    pose: (t) => ({ 'emblem.py': 0.86 + Math.sin(t * 0.9) * 0.008, 'emblem.ry': Math.sin(t * 0.6) * 0.25 }),
  },
  // on tab switch: a small bow forward
  wave: {
    duration: () => 2.4,
    fx: (t, doc) => { doc.leaves.userData.rate = 0.9; },
    pose: (t) => ({ 'emblem.py': 0.86, 'emblem.rx': Math.sin(Math.min(t, 1.4) / 1.4 * Math.PI) * 0.22 }),
  },
  // "turning the wheel of Dharma": one slow full turn, with the glow swelling
  turnWheel: {
    duration: () => 7,
    fx: (t, doc) => {
      doc.leaves.userData.rate = 1;
      const k = sm(Math.min(1, Math.max(0, (t - 0.5) / 5.5)));
      doc.spinBoost = k * Math.PI * 2;
      doc.glowBoost = Math.sin(Math.min(1, t / 7) * Math.PI);
      if (t > 6.95) doc.spinBoost = 0;
    },
    pose: (t) => ({ 'emblem.py': 0.86 + Math.sin(Math.min(1, t / 7) * Math.PI) * 0.012, 'emblem.ry': 0 }),
  },
};
