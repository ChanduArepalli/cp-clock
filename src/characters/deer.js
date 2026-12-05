// "Baby Deer · Garden": a young male deer (spotted fawn with first antler
// spikes) wandering around a little floating garden.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, metalness: 0, ...o });
const M = {
  coat: std(0xb7794b),
  coatDark: std(0x95603a),
  cream: std(0xf3e3c6),
  spot: std(0xfdf6ec, { roughness: 0.8 }),
  nose: std(0x2b1d16, { roughness: 0.3 }),
  hoof: std(0x3b2a20, { roughness: 0.4 }),
  innerEar: std(0xf2c4ae),
  antler: std(0xe6d3ad, { roughness: 0.5 }),
  eye: std(0x120c08, { roughness: 0.15 }),
  shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  // garden
  grass: std(0x4caf50, { roughness: 0.9 }),
  grassLight: std(0x7bd06d, { roughness: 0.9 }),
  soil: std(0x7a5233, { roughness: 1 }),
  soilDark: std(0x5c3d26, { roughness: 1 }),
  stone: std(0xcbd5e1, { roughness: 0.8 }),
  trunk: std(0x7c4a2a, { roughness: 0.9 }),
  leaf: std(0x2f9e44, { roughness: 0.8 }),
  leafLight: std(0x51cf66, { roughness: 0.8 }),
  wood: std(0xe9d5b5, { roughness: 0.8 }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, roughness: 0.05, transparent: true, opacity: 0.85, clearcoat: 1 }),
  pad: std(0x2f9e44),
  stem: std(0x2f9e44),
  petals: [std(0xf472b6), std(0xfacc15), std(0xffffff), std(0xa78bfa), std(0xfb7185)],
  center: std(0xf59e0b),
  wingA: new THREE.MeshStandardMaterial({ color: 0xfb923c, side: THREE.DoubleSide, roughness: 0.5 }),
  wingB: new THREE.MeshStandardMaterial({ color: 0x60a5fa, side: THREE.DoubleSide, roughness: 0.5 }),
};

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}
function pivot(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// ---------------- the young buck ----------------
// Real white-tailed deer anatomy: deep chest, slim waist, high rump, long
// slender legs with a backward hock, long neck, narrow head and muzzle.
const fur = (color, sheen = 0xe8c9a6) => new THREE.MeshPhysicalMaterial({
  color, roughness: 0.88, metalness: 0, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color(sheen),
});
const F = {
  coat: fur(0x9a6a43),
  back: fur(0x7a5233, 0xc9a27e),
  flank: fur(0xae7d52),
  white: fur(0xf2ede4, 0xffffff),
  leg: fur(0x8a5e3c),
  legLow: fur(0x6f4a30),
  inner: fur(0xe9d7c0, 0xffffff),
  earIn: fur(0xd9c2a8, 0xffffff),
  earRim: fur(0x3a2a1e),
  muzzle: fur(0x5a3e2b),
  nose: new THREE.MeshPhysicalMaterial({ color: 0x141010, roughness: 0.25, clearcoat: 0.8, clearcoatRoughness: 0.3 }),
  eye: new THREE.MeshPhysicalMaterial({ color: 0x0b0806, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.05 }),
  hoof: new THREE.MeshStandardMaterial({ color: 0x24190f, roughness: 0.45 }),
  antler: new THREE.MeshStandardMaterial({ color: 0xcdb48c, roughness: 0.65 }),
  spot: fur(0xefe6d6, 0xffffff),
};
const ell = (rx, ry, rz, mat, x, y, z, seg = 32) => mesh(new THREE.SphereGeometry(1, seg, Math.round(seg * 0.75)), mat, { x, y, z, sx: rx, sy: ry, sz: rz });

// tapered limb segment from (0,0,0) down to (0,-len,0)
const limb = (top, bottom, len, mat) => mesh(new THREE.CylinderGeometry(top, bottom, len, 16, 1), mat, { y: -len / 2 });

export const DEER_REST = {
  'deer.ry': 0.6, 'body.py': 0.56, 'body.rx': 0, 'body.rz': 0,
  'neck.rx': 0.62, 'neck.ry': 0, 'neck.rz': 0,
  'head.rx': -0.35, 'head.ry': 0, 'head.rz': 0,
  'earL.z': -0.75, 'earR.z': 0.75, 'earL.x': 0.15, 'earR.x': 0.15,
  'tail.x': -0.25, 'tail.z': 0,
  'flH.x': 0, 'flK.x': 0, 'frH.x': 0, 'frK.x': 0,
  'blH.x': 0.36, 'blK.x': -0.6, 'brH.x': 0.36, 'brK.x': -0.6,
};

function buildFawn() {
  const deer = new THREE.Group();
  const body = pivot(deer, 0, 0.56, 0);
  const j = { deer, body };

  // torso: chest, barrel, rump blended together
  body.add(ell(0.102, 0.14, 0.16, F.coat, 0, -0.012, 0.14));
  body.add(ell(0.096, 0.112, 0.22, F.flank, 0, 0.008, 0.0));
  body.add(ell(0.106, 0.13, 0.14, F.coat, 0, 0.018, -0.15));
  body.add(ell(0.07, 0.05, 0.27, F.back, 0, 0.085, -0.01));            // darker back line
  body.add(ell(0.075, 0.06, 0.2, F.white, 0, -0.08, 0.02));            // white belly
  body.add(ell(0.06, 0.08, 0.06, F.white, 0, -0.01, -0.27));           // white rump patch
  // faint fawn spots along the back
  for (let i = 0; i < 7; i++) for (const s of [1, -1]) {
    const z = -0.2 + i * 0.065;
    body.add(ell(0.011, 0.006, 0.013, F.spot, (0.055 + (i % 2) * 0.012) * s, 0.08 - Math.abs(z) * 0.15, z, 10));
  }

  // legs. front: shoulder -> knee -> hoof.  hind: hip -> hock (bends forward) -> hoof
  const hoof = (parent, y) => {
    for (const s of [1, -1]) parent.add(mesh(new THREE.ConeGeometry(0.011, 0.034, 8), F.hoof, { x: 0.007 * s, y, z: 0.004, rx: 0.15 }));
    parent.add(ell(0.017, 0.012, 0.017, F.legLow, 0, y + 0.03, 0, 12));     // fetlock
  };
  for (const [name, s] of [['fl', 1], ['fr', -1]]) {
    const hip = pivot(body, 0.06 * s, -0.05, 0.17);
    hip.add(ell(0.045, 0.085, 0.06, F.coat, -0.012 * s, 0.02, 0.0, 20));  // shoulder, blended into the chest
    hip.add(limb(0.034, 0.02, 0.2, F.leg));                              // forearm
    const knee = pivot(hip, 0, -0.2, 0);
    knee.add(ell(0.02, 0.022, 0.02, F.leg, 0, 0, 0, 12));
    knee.add(limb(0.014, 0.012, 0.27, F.legLow));                         // cannon
    knee.add(mesh(new THREE.CylinderGeometry(0.0145, 0.0125, 0.1, 10), F.inner, { y: -0.08, z: -0.004 }));
    hoof(knee, -0.29);
    j[name + 'H'] = hip;
    j[name + 'K'] = knee;
  }
  for (const [name, s] of [['bl', 1], ['br', -1]]) {
    const hip = pivot(body, 0.07 * s, -0.01, -0.17);
    hip.add(ell(0.055, 0.115, 0.085, F.coat, -0.015 * s, -0.035, 0.005, 20)); // thigh, blended into the rump
    hip.add(limb(0.035, 0.018, 0.22, F.leg));                            // gaskin
    const knee = pivot(hip, 0, -0.22, 0);
    knee.add(ell(0.02, 0.025, 0.026, F.leg, 0, 0, -0.006, 12));          // hock
    knee.add(limb(0.014, 0.012, 0.33, F.legLow));
    hoof(knee, -0.34);
    j[name + 'H'] = hip;
    j[name + 'K'] = knee;
  }

  // tail: brown on top, white underneath
  const tail = pivot(body, 0, 0.07, -0.29);
  tail.add(ell(0.028, 0.06, 0.016, F.coat, 0, -0.045, -0.01, 14));
  tail.add(ell(0.026, 0.055, 0.012, F.white, 0, -0.045, 0.004, 14));
  j.tail = tail;

  // long neck with a white throat patch
  const neck = pivot(body, 0, 0.05, 0.22);
  neck.add(mesh(new THREE.CylinderGeometry(0.045, 0.078, 0.25, 20), F.coat, { y: 0.115 }));
  neck.add(ell(0.036, 0.05, 0.03, F.white, 0, 0.19, 0.03, 16));
  neck.add(ell(0.06, 0.08, 0.08, F.coat, 0, 0.02, 0.0, 20));             // base blends into chest
  const head = pivot(neck, 0, 0.245, 0.0);
  j.neck = neck;
  j.head = head;

  // narrow head and long tapered muzzle
  head.add(ell(0.058, 0.062, 0.075, F.coat, 0, 0, 0, 28));
  head.add(ell(0.045, 0.035, 0.05, F.back, 0, 0.035, -0.01, 18));          // forehead, darker
  const muzzle = mesh(new THREE.CylinderGeometry(0.026, 0.045, 0.13, 20), F.coat, { y: -0.025, z: 0.09, rx: Math.PI / 2 + 0.25 });
  head.add(muzzle);
  head.add(mesh(new THREE.CylinderGeometry(0.027, 0.03, 0.02, 20), F.white, { y: -0.04, z: 0.135, rx: Math.PI / 2 + 0.25 }));  // white nose band
  head.add(ell(0.026, 0.02, 0.022, F.nose, 0, -0.045, 0.158, 18));           // black nose
  head.add(ell(0.022, 0.012, 0.03, F.white, 0, -0.07, 0.11, 14));             // chin
  // eyes on the sides, with pale rings
  const eyes = [];
  for (const s of [1, -1]) {
    head.add(mesh(new THREE.TorusGeometry(0.019, 0.005, 8, 20), F.inner, { x: 0.05 * s, y: 0.012, z: 0.035, ry: 0.95 * s }));
    const e = ell(0.016, 0.015, 0.011, F.eye, 0.051 * s, 0.012, 0.035, 16);
    e.rotation.y = 0.95 * s;
    head.add(e);
    eyes.push(e);
  }
  j.eyes = eyes;
  // big cupped ears with dark rims
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const ear = pivot(head, 0.04 * s, 0.05, -0.03);
    const cup = new THREE.SphereGeometry(1, 20, 14, 0, Math.PI, 0, Math.PI);
    ear.add(mesh(cup, F.coat, { y: 0.065, sx: 0.035, sy: 0.07, sz: 0.022, ry: -Math.PI / 2 }));
    ear.add(mesh(cup, F.earIn, { y: 0.065, z: 0.004, sx: 0.029, sy: 0.062, sz: 0.016, ry: -Math.PI / 2 }));
    ear.add(mesh(new THREE.TorusGeometry(0.035, 0.0035, 6, 24, Math.PI), F.earRim, { y: 0.07, sy: 2.0, rz: -Math.PI / 2, ry: Math.PI / 2 }));
    j['ear' + side] = ear;
  }
  // first antlers: short velvet spikes (a young buck)
  for (const s of [1, -1]) {
    head.add(ell(0.013, 0.01, 0.013, F.back, 0.028 * s, 0.062, 0.004, 10));
    head.add(mesh(new THREE.CylinderGeometry(0.004, 0.009, 0.085, 10), F.antler, { x: 0.034 * s, y: 0.1, z: 0.012, rz: -0.18 * s, rx: 0.12 }));
    head.add(mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.03, 8), F.antler, { x: 0.036 * s, y: 0.09, z: 0.03, rx: 1.0 }));
  }
  return j;
}

// ---------------- the garden ----------------
function flower(x, z, color, h = 0.14) {
  const f = new THREE.Group();
  f.position.set(x, 0, z);
  f.add(mesh(new THREE.CylinderGeometry(0.006, 0.008, h, 6), M.stem, { y: h / 2 }));
  f.add(mesh(new THREE.SphereGeometry(0.018, 8, 6), M.stem, { x: 0.02, y: h * 0.45, sx: 1.6, sy: 0.4, rz: -0.4 }));
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    f.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), color, { x: Math.cos(a) * 0.024, y: h, z: Math.sin(a) * 0.024, sy: 0.45 }));
  }
  f.add(mesh(new THREE.SphereGeometry(0.014, 10, 8), M.center, { y: h + 0.008 }));
  return f;
}

function buildGarden() {
  const g = new THREE.Group();
  // floating grass island
  const island = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.02, 0.12, 64), [M.soil, M.grass, M.soilDark]);
  island.position.y = -0.064;
  g.add(island);
  g.add(mesh(new THREE.CylinderGeometry(1.0, 0.75, 0.14, 48), M.soilDark, { y: -0.19 }));
  g.add(mesh(new THREE.TorusGeometry(1.13, 0.025, 8, 80), M.grassLight, { y: -0.005, rx: Math.PI / 2 }));
  // grass tufts
  const rnd = (() => { let s = 7; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); })();
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2, r = 0.2 + rnd() * 0.85;
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.abs(z) < 0.16 && Math.abs(x) < 0.75) continue;      // keep the walking path clear
    for (let k = 0; k < 3; k++) g.add(mesh(new THREE.ConeGeometry(0.012, 0.07 + rnd() * 0.05, 4), rnd() > 0.5 ? M.grass : M.grassLight, { x: x + (k - 1) * 0.015, y: 0.04, z, rz: (k - 1) * 0.3 }));
  }
  // stepping stones along the path
  for (let i = 0; i < 5; i++) g.add(mesh(new THREE.CylinderGeometry(0.07, 0.075, 0.02, 14), M.stone, { x: -0.6 + i * 0.3, y: 0.005, z: 0.28 + (i % 2) * 0.05, sz: 0.7 }));
  // tree, back left
  const tree = pivot(g, -0.82, 0, -0.62);
  tree.add(mesh(new THREE.CylinderGeometry(0.04, 0.06, 0.6, 12), M.trunk, { y: 0.3 }));
  tree.add(mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.18, 8), M.trunk, { x: 0.06, y: 0.5, rz: -0.7 }));
  for (const [x, y, z, r, m] of [[0, 0.78, 0, 0.24, M.leaf], [-0.15, 0.68, 0.05, 0.17, M.leafLight], [0.16, 0.7, 0.02, 0.18, M.leaf], [0.02, 0.95, -0.02, 0.17, M.leafLight], [0.05, 0.72, 0.15, 0.14, M.leafLight]]) {
    tree.add(mesh(new THREE.SphereGeometry(r, 20, 16), m, { x, y, z }));
  }
  // bushes along the back
  for (const [x, z, r] of [[0.15, -0.75, 0.13], [0.32, -0.7, 0.1], [0.75, -0.5, 0.12], [0.88, -0.32, 0.09], [-0.35, -0.82, 0.09]]) {
    g.add(mesh(new THREE.SphereGeometry(r, 18, 14), M.leaf, { x, y: r * 0.7, z }));
    g.add(mesh(new THREE.SphereGeometry(r * 0.7, 16, 12), M.leafLight, { x: x + r * 0.5, y: r * 0.6, z: z + r * 0.4 }));
  }
  // little picket fence across the back
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 1.13 + (i / 10) * Math.PI * 0.74;
    const x = Math.cos(a) * 1.02, z = Math.sin(a) * 1.02;
    g.add(mesh(new THREE.BoxGeometry(0.04, 0.2, 0.015), M.wood, { x, y: 0.1, z, ry: -a + Math.PI / 2 }));
    g.add(mesh(new THREE.ConeGeometry(0.028, 0.03, 4), M.wood, { x, y: 0.215, z, ry: -a + Math.PI / 2 + Math.PI / 4 }));
  }
  for (const y of [0.07, 0.15]) g.add(mesh(new THREE.TorusGeometry(1.02, 0.007, 6, 60, Math.PI * 0.74), M.wood, { y, rx: Math.PI / 2, rz: Math.PI * 1.13 }));
  // pond with lily pads, front right
  g.add(mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.012, 32), M.stone, { x: 0.62, y: 0.0, z: 0.52, sz: 0.65 }));
  g.add(mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.014, 32), M.water, { x: 0.62, y: 0.003, z: 0.52, sz: 0.62 }));
  g.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.005, 16, 1, false, 0.4, Math.PI * 1.8), M.pad, { x: 0.56, y: 0.012, z: 0.5 }));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.005, 16, 1, false, 2, Math.PI * 1.8), M.pad, { x: 0.7, y: 0.012, z: 0.55 }));
  g.add(flower(0.56, 0.5, M.petals[2], 0.02));
  // flowers around the edge
  const spots = [[-0.9, 0.35], [-0.78, 0.5], [-0.55, 0.62], [-0.3, 0.72], [0.0, 0.78], [0.25, 0.72], [0.95, 0.12], [0.98, -0.08], [-0.98, 0.05], [-0.45, -0.55], [0.5, -0.48], [-0.1, -0.6]];
  spots.forEach(([x, z], i) => g.add(flower(x, z, M.petals[i % M.petals.length], 0.11 + (i % 3) * 0.03)));
  // butterfly
  const butterfly = new THREE.Group();
  const wingGeo = new THREE.CircleGeometry(0.035, 16);
  const wl = pivot(butterfly, 0, 0, 0), wr = pivot(butterfly, 0, 0, 0);
  wl.add(mesh(wingGeo, M.wingA, { x: 0.03, y: 0.008, sy: 1.2 }), mesh(wingGeo, M.wingB, { x: 0.025, y: -0.03, sx: 0.7, sy: 0.7 }));
  wr.add(mesh(wingGeo, M.wingA, { x: -0.03, y: 0.008, sy: 1.2 }), mesh(wingGeo, M.wingB, { x: -0.025, y: -0.03, sx: 0.7, sy: 0.7 }));
  butterfly.add(mesh(new THREE.CapsuleGeometry(0.006, 0.05, 4, 8), M.nose));
  butterfly.userData = { wl, wr };
  g.add(butterfly);
  return { g, butterfly };
}

export function buildDeerGarden() {
  const root = new THREE.Group();
  const garden = buildGarden();
  root.add(garden.g);
  const f = buildFawn();
  f.deer.scale.setScalar(1.3);
  root.add(f.deer);

  const j = { ...f, root, mover: f.deer, butterfly: garden.butterfly };
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.autoMoves = ['walk', 'graze', 'walk', 'sniff', 'watch', 'graze', 'walk'];
  j.danceMove = 'pronk';
  j.walkRange = 0.5;
  j.view = { pos: [0, 1.5, 4.8], look: [0, 0.4, 0], compactPos: [0, 1.5, 4.7], compactLook: [0, 0.38, 0] };
  j.shadow = { x: 0, sx: 0.75, sy: 0.4 };

  j.rest = DEER_REST;
  j.actions = DEER_ACTIONS;
  j.noBubbles = true;           // just the deer and the garden, no speech bubbles

  // butterfly flies loops over the garden all the time
  j.tick = (time) => {
    const b = garden.butterfly;
    const a = time * 0.6;
    b.position.set(Math.cos(a) * 0.65, 0.75 + Math.sin(time * 1.7) * 0.12, Math.sin(a) * 0.35);
    b.rotation.y = -a;
    const flap = Math.sin(time * 22) * 0.9;
    b.userData.wl.rotation.y = flap;
    b.userData.wr.rotation.y = -flap;
  };
  return j;
}

// ---------------- the deer's moves ----------------
const R = DEER_REST;
// diagonal walking gait, relative to the rest pose
const gait = (ph, on) => {
  const a = Math.sin(ph) * on;
  const lift = (v) => Math.max(0, Math.cos(v)) * on;
  return {
    'flH.x': -a * 0.42, 'frH.x': a * 0.42,
    'brH.x': R['brH.x'] - a * 0.38, 'blH.x': R['blH.x'] + a * 0.38,
    'flK.x': lift(ph) * 0.95, 'frK.x': lift(ph + Math.PI) * 0.95,
    'brK.x': R['brK.x'] - lift(ph) * 0.45, 'blK.x': R['blK.x'] - lift(ph + Math.PI) * 0.45,
  };
};
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const idleBits = (t) => ({
  'body.py': R['body.py'] + Math.sin(t * 2.2) * 0.003,
  'tail.z': Math.sin(t * 9) * (Math.sin(t * 0.7) > 0.4 ? 0.45 : 0.04),
  'earL.x': R['earL.x'] + (Math.sin(t * 0.9) > 0.85 ? Math.sin(t * 30) * 0.3 : 0),
  'earR.x': R['earR.x'] + (Math.sin(t * 1.1 + 1) > 0.85 ? Math.sin(t * 30) * 0.3 : 0),
});

export const DEER_ACTIONS = {
  idle: {
    duration: () => 3 + Math.random() * 2,
    pose: (t) => ({
      ...idleBits(t),
      'neck.ry': Math.sin(t * 0.6) * 0.35,
      'head.rz': Math.sin(t * 0.8) * 0.08,
    }),
  },
  walk: {
    duration: (ctx, s) => {
      let to;
      do { to = (Math.random() * 2 - 1) * s.range; } while (Math.abs(to - s.x) < s.range * 0.5);
      ctx.from = s.x; ctx.to = to;
      ctx.walkTime = Math.abs(to - s.x) / 0.26;
      return ctx.walkTime + 1.4;
    },
    pose: (t, ctx, s) => {
      const p = Math.min(1, Math.max(0, (t - 0.45) / ctx.walkTime));
      const moving = t > 0.35 && p < 1 ? 1 : 0;
      s.x = ctx.from + (ctx.to - ctx.from) * ease(p);
      const dir = Math.sign(ctx.to - ctx.from);
      const ph = t * 7.5;
      return {
        ...idleBits(t),
        'deer.ry': moving ? dir * Math.PI / 2 : R['deer.ry'],
        ...gait(ph, moving),
        'body.py': R['body.py'] + Math.abs(Math.sin(ph)) * 0.008 * moving,
        'neck.rx': R['neck.rx'] + Math.sin(ph * 2) * 0.05 * moving,     // head bobs with each step
        'neck.ry': moving ? -dir * 0.3 : 0,
      };
    },
  },
  graze: {
    duration: () => 5,
    pose: (t) => ({
      ...idleBits(t),
      'neck.rx': 2.0, 'head.rx': 0.15 + Math.max(0, Math.sin(t * 7)) * 0.12,
      'flH.x': -0.12, 'frH.x': 0.08,
      'earL.z': -1.0, 'earR.z': 1.0,
    }),
  },
  sniff: {
    duration: () => 4.5,
    pose: (t) => {
      const sneeze = t > 3 && t < 3.4;
      return {
        ...idleBits(t),
        'neck.rx': 1.55, 'neck.ry': 0.7,
        'head.rx': -0.1 + Math.sin(t * 25) * 0.03 + (sneeze ? -0.5 : 0),
        'head.rz': 0.15,
        'earL.z': sneeze ? -0.3 : R['earL.z'], 'earR.z': sneeze ? 0.3 : R['earR.z'],
        'flH.x': -0.15,
      };
    },
  },
  watch: {
    duration: () => 5,
    pose: (t, ctx, s, doc) => {
      const b = doc?.butterfly?.position;
      const look = b ? Math.atan2(b.x - s.x, b.z + 0.2) - R['deer.ry'] : 0;
      const l = Math.max(-1.1, Math.min(1.1, look));
      return {
        ...idleBits(t),
        'neck.rx': 0.4, 'head.rx': -0.7,
        'neck.ry': l * 0.6, 'head.ry': l * 0.4,
        'earL.z': -0.45, 'earR.z': 0.45, 'earL.x': -0.1, 'earR.x': -0.1,   // alert, ears forward
        'tail.x': -0.7, 'tail.z': Math.sin(t * 12) * 0.4,
      };
    },
  },
  wave: {
    duration: () => 2.6,
    pose: (t) => ({
      ...idleBits(t),
      'frH.x': -0.9 + Math.sin(t * 9) * 0.2, 'frK.x': 1.5,             // lifts a front hoof
      'body.rx': -0.05,
      'earL.z': R['earL.z'] + Math.sin(t * 14) * 0.3, 'earR.z': R['earR.z'] - Math.sin(t * 14 + 1) * 0.3,
      'head.rz': Math.sin(t * 5) * 0.15,
      'tail.x': -0.8, 'tail.z': Math.sin(t * 14) * 0.5,
    }),
  },
  pronk: {
    duration: () => 6.5,
    pose: (t) => {
      const ph = t * Math.PI * 2.1;
      const up = Math.max(0, Math.sin(ph));
      return {
        'body.py': R['body.py'] + up * 0.28,
        'deer.ry': R['deer.ry'] + Math.sin(t * 1.1) * 0.9,
        'body.rx': Math.cos(ph) * 0.1,
        'flH.x': -up * 0.35, 'frH.x': -up * 0.35, 'flK.x': up * 1.3, 'frK.x': up * 1.3,
        'blH.x': R['blH.x'] + up * 0.35, 'brH.x': R['brH.x'] + up * 0.35,
        'blK.x': R['blK.x'] - up * 0.5, 'brK.x': R['brK.x'] - up * 0.5,
        'neck.rx': 0.45, 'head.rx': -0.35,
        'earL.z': R['earL.z'] - up * 0.4, 'earR.z': R['earR.z'] + up * 0.4,
        'tail.x': -1.3, 'tail.z': Math.sin(t * 16) * 0.35,             // white tail flagged up
      };
    },
  },
};
