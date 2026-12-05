// "Om Namo Venkatesaya": the Tirumala emblem — Shankha (conch), the sacred
// Namam (white U with the red Srichurnam line) and the Sudarshana Chakra —
// on a lotus, with diyas, falling marigold petals and an aarti that circles it.
// (No banner: just the emblem, as requested.)
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
export const M = {
  gold: std(0xf2c14e, { metalness: 0.7, roughness: 0.3, emissive: 0x4a3000, emissiveIntensity: 0.35 }),
  goldDeep: std(0xd49a22, { metalness: 0.7, roughness: 0.35, emissive: 0x3a2400, emissiveIntensity: 0.3 }),
  namam: std(0xffffff, { roughness: 0.55 }),
  red: std(0xd0021b, { roughness: 0.45 }),
  conch: new THREE.MeshPhysicalMaterial({ color: 0xfffaf0, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.2 }),
  lotusOut: std(0xf472b6, { roughness: 0.55 }),
  lotusIn: std(0xfbcfe8, { roughness: 0.55 }),
  leaf: std(0x15803d, { roughness: 0.7 }),
  clay: std(0xb45309, { roughness: 0.8 }),
  flame: new THREE.MeshBasicMaterial({ color: 0xffb020 }),
  flameCore: new THREE.MeshBasicMaterial({ color: 0xfff3b0 }),
  marigold: std(0xf59e0b, { roughness: 0.7 }),
  marigold2: std(0xea580c, { roughness: 0.7 }),
  jasmine: std(0xffffff, { roughness: 0.7 }),
};

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}
const extrude = (shape, depth, bevel = 0.012) =>
  new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 32 });

// --- the Namam: thick white U with the red line in the middle ---
function buildNamam() {
  const g = new THREE.Group();
  const w = 0.17, h = 0.42, t = 0.055;            // half-width, height, stroke
  const s = new THREE.Shape();
  s.moveTo(-w - t, h);
  s.lineTo(-w - t, 0);
  s.absarc(0, 0, w + t, Math.PI, 0, false);
  s.lineTo(w + t, h);
  s.lineTo(w, h);
  s.lineTo(w, 0);
  s.absarc(0, 0, w, 0, Math.PI, true);
  s.lineTo(-w, h);
  s.closePath();
  g.add(mesh(extrude(s, 0.03), M.namam, { y: -0.05, z: -0.015 }));
  // little white base (the "pada") under the U
  const base = new THREE.Shape();
  base.moveTo(-0.08, 0); base.quadraticCurveTo(0, -0.05, 0.08, 0); base.quadraticCurveTo(0, 0.03, -0.08, 0);
  g.add(mesh(extrude(base, 0.03), M.namam, { y: -0.27, z: -0.015 }));
  // red Srichurnam, tapering at the bottom
  const r = new THREE.Shape();
  r.moveTo(-0.028, h + 0.02);
  r.lineTo(0.028, h + 0.02);
  r.lineTo(0.022, -0.06);
  r.quadraticCurveTo(0, -0.12, -0.022, -0.06);
  r.closePath();
  g.add(mesh(extrude(r, 0.03), M.red, { y: -0.05, z: 0.005 }));
  return g;
}

// --- Shankha: a white conch with a gold band and spiral tip ---
export function buildShankha() {
  const g = new THREE.Group();
  const pts = [[0, -0.2], [0.03, -0.17], [0.075, -0.1], [0.1, -0.02], [0.105, 0.05], [0.09, 0.11], [0.06, 0.15], [0.03, 0.17], [0, 0.18]];
  g.add(mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40), M.conch));
  for (let i = 0; i < 4; i++) {                       // spiral ridges at the top
    g.add(mesh(new THREE.TorusGeometry(0.06 - i * 0.012, 0.009, 8, 28), M.conch, { y: 0.16 + i * 0.025, rx: Math.PI / 2 }));
  }
  g.add(mesh(new THREE.ConeGeometry(0.018, 0.06, 16), M.conch, { y: 0.27 }));
  g.add(mesh(new THREE.TorusGeometry(0.1, 0.012, 10, 40), M.gold, { y: 0.03, rx: Math.PI / 2 }));
  g.add(mesh(new THREE.TorusGeometry(0.077, 0.01, 10, 40), M.gold, { y: -0.1, rx: Math.PI / 2 }));
  // lip of the shell opening
  g.add(mesh(new THREE.TorusGeometry(0.07, 0.016, 10, 30, Math.PI * 1.2), M.conch, { x: 0.04, y: -0.02, z: 0.04, ry: 0.6, rz: Math.PI / 2 }));
  g.rotation.z = 0.35;
  return g;
}

// --- Sudarshana Chakra: golden wheel with spokes and flames ---
export function buildChakra() {
  const outer = new THREE.Group();
  const wheel = new THREE.Group();
  outer.add(wheel);
  wheel.add(mesh(new THREE.TorusGeometry(0.15, 0.022, 14, 60), M.gold));
  wheel.add(mesh(new THREE.TorusGeometry(0.1, 0.012, 12, 48), M.goldDeep));
  wheel.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 24), M.gold, { rx: Math.PI / 2 }));
  wheel.add(mesh(new THREE.SphereGeometry(0.018, 14, 12), M.red, { z: 0.02 }));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    wheel.add(mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.12, 8), M.gold, { x: Math.cos(a) * 0.09, y: Math.sin(a) * 0.09, rz: a + Math.PI / 2 }));
  }
  for (let i = 0; i < 16; i++) {                       // flame points around the rim
    const a = (i / 16) * Math.PI * 2;
    wheel.add(mesh(new THREE.ConeGeometry(0.018, 0.05, 10), M.gold, { x: Math.cos(a) * 0.185, y: Math.sin(a) * 0.185, rz: a - Math.PI / 2 }));
  }
  outer.userData.wheel = wheel;
  return outer;
}

// --- lotus pedestal ---
export function buildLotus() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.08, 48), M.gold, { y: 0.04 }));
  g.add(mesh(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 48), M.goldDeep, { y: 0.11 }));
  const petal = new THREE.SphereGeometry(1, 16, 12);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    g.add(mesh(petal, M.lotusOut, { x: Math.cos(a) * 0.4, y: 0.17, z: Math.sin(a) * 0.4, sx: 0.07, sy: 0.05, sz: 0.13, ry: -a + Math.PI / 2, rx: -0.5 }));
  }
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.2;
    g.add(mesh(petal, M.lotusIn, { x: Math.cos(a) * 0.3, y: 0.21, z: Math.sin(a) * 0.3, sx: 0.06, sy: 0.05, sz: 0.11, ry: -a + Math.PI / 2, rx: -0.8 }));
  }
  g.add(mesh(new THREE.CylinderGeometry(0.26, 0.28, 0.05, 40), M.gold, { y: 0.24 }));
  return g;
}

// --- clay diya with a flickering flame ---
export function buildDiya() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.075, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.clay, { sy: 0.6 }));
  g.add(mesh(new THREE.ConeGeometry(0.02, 0.05, 10), M.clay, { z: 0.07, y: 0.0, rx: Math.PI / 2 - 0.3 }));
  const flame = new THREE.Group();
  flame.position.set(0, 0.035, 0.075);
  flame.add(mesh(new THREE.SphereGeometry(0.022, 14, 12), M.flame, { y: 0.03, sy: 2.0 }));
  flame.add(mesh(new THREE.SphereGeometry(0.011, 10, 8), M.flameCore, { y: 0.022, sy: 1.8 }));
  const light = new THREE.PointLight(0xffa640, 0.6, 1.2, 2);
  light.position.y = 0.06;
  flame.add(light);
  g.add(flame);
  g.userData.flame = flame;
  g.userData.light = light;
  return g;
}

// --- banner: Telugu line on top, English below ---
export function buildBanner(line1 = 'ఓం నమో వేంకటేశాయ', line2 = 'Om Namo Venkatesaya', colors = ['#8b1a1a', '#5c0f0f', '#e0b030', '#ffd766', '#fbe7a8']) {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const x = c.getContext('2d');
  const grd = x.createLinearGradient(0, 0, 0, 256);
  grd.addColorStop(0, colors[0]); grd.addColorStop(1, colors[1]);
  x.fillStyle = grd;
  x.beginPath(); x.roundRect(8, 8, 1008, 240, 60); x.fill();
  x.lineWidth = 10; x.strokeStyle = colors[2]; x.stroke();
  x.fillStyle = colors[3];
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = '600 84px "Kohinoor Telugu","Telugu Sangam MN","Nirmala UI","Gautami","Noto Sans Telugu","Pothana2000",sans-serif';
  const fit = (txt, px, family) => { let size = px; do { x.font = `600 ${size}px ${family}`; size -= 4; } while (x.measureText(txt).width > 940 && size > 30); };
  fit(line1, 84, '"Kohinoor Telugu","Telugu Sangam MN","Nirmala UI","Gautami","Noto Sans Telugu","Pothana2000",sans-serif');
  x.fillText(line1, 512, 100);
  fit(line2, 52, 'Georgia,"Times New Roman",serif');
  x.fillStyle = colors[4];
  x.fillText(line2, 512, 188);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return mesh(new THREE.PlaneGeometry(1.0, 0.25), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
}

// soft golden halo behind the emblem
export function buildHalo() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,214,102,0.85)');
  g.addColorStop(0.45, 'rgba(255,190,60,0.35)');
  g.addColorStop(1, 'rgba(255,160,40,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  return mesh(new THREE.PlaneGeometry(1.3, 1.3), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
}

export function buildVenkatesha() {
  const root = new THREE.Group();
  const shrine = new THREE.Group();
  root.add(shrine);

  shrine.add(buildLotus());
  const emblem = new THREE.Group();                 // floats gently above the lotus
  emblem.position.y = 0.62;
  shrine.add(emblem);

  const namam = buildNamam();
  emblem.add(namam);
  // Chakra on the left and Shankha on the right as you look at it (the deity's
  // right hand holds the Chakra, the left the Shankha); both upright, the same
  // size and centred on the Namam's height, evenly spaced either side
  const chakra = buildChakra();
  chakra.position.set(-0.43, 0.05, 0);
  emblem.add(chakra);
  const shankha = buildShankha();
  shankha.rotation.z = 0;
  shankha.scale.setScalar(0.9);
  shankha.position.set(0.43, 0.005, 0);      // its middle sits at the same height as the Chakra's
  emblem.add(shankha);

  const diyas = [];
  for (const s of [1, -1]) {
    const d = buildDiya();
    d.position.set(0.58 * s, 0.03, 0.38);
    d.rotation.y = -0.5 * s;
    shrine.add(d);
    diyas.push(d);
  }
  // aarti plate that circles the emblem during the celebration
  const aarti = new THREE.Group();
  aarti.add(mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.015, 32), M.gold));
  const aartiDiya = buildDiya();
  aartiDiya.scale.setScalar(0.8);
  aartiDiya.position.y = 0.03;
  aarti.add(aartiDiya);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    aarti.add(mesh(new THREE.SphereGeometry(0.018, 10, 8), i % 2 ? M.marigold : M.marigold2, { x: Math.cos(a) * 0.08, y: 0.012, z: Math.sin(a) * 0.08 }));
  }
  aarti.visible = false;
  shrine.add(aarti);
  diyas.push(aartiDiya);

  // falling flower petals
  const petals = new THREE.Group();
  const pGeo = new THREE.SphereGeometry(0.018, 8, 6);
  const mats = [M.marigold, M.marigold2, M.jasmine, M.lotusOut];
  for (let i = 0; i < 36; i++) {
    const p = mesh(pGeo, mats[i % mats.length], { sy: 0.35 });
    p.userData = { x: (Math.random() * 2 - 1) * 0.9, z: (Math.random() * 2 - 1) * 0.5, speed: 0.12 + Math.random() * 0.12, phase: Math.random() * 10, spin: Math.random() * 4 };
    petals.add(p);
  }
  shrine.add(petals);

  const j = { root, body: shrine, emblem, chakra, namam, aarti, petals, diyas };
  j.eyes = [];
  j.brows = [];
  j.propNames = ['aarti'];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'aarti', 'glow', 'aarti'];   // the aarti is part of the regular motion
  j.danceMove = 'aarti';
  j.walkRange = 0;
  j.view = { pos: [0, 0.95, 4.0], look: [0, 0.62, 0], compactPos: [0, 0.95, 3.65], compactLook: [0, 0.64, 0] };
  j.shadow = { x: 0, sx: 1.4, sy: 0.6 };
  j.rest = { 'body.py': 0, 'emblem.py': 0.62, 'emblem.ry': 0, 'emblem.rx': 0 };
  j.actions = VENKATESHA_ACTIONS;

  // always-on animation: chakra turns, flames flicker, petals fall
  let petalRate = 1;
  j.setPetalRate = (r) => (petalRate = r);
  j.tick = (time) => {
    chakra.userData.wheel.rotation.z = -time * 0.8;
    for (const d of diyas) {
      const f = 1 + Math.sin(time * 17 + d.id) * 0.08 + Math.sin(time * 29 + d.id) * 0.05;
      d.userData.flame.scale.set(1 / f, f, 1 / f);
      d.userData.light.intensity = 0.5 + (f - 1) * 2;
    }
    petals.children.forEach((p, i) => {
      const u = p.userData;
      if (i / petals.children.length > petalRate) { p.visible = false; return; }
      p.visible = true;
      const y = 1.5 - (((time + u.phase) * u.speed) % 1) * 1.5;
      p.position.set(u.x + Math.sin(time * 1.5 + u.phase) * 0.06, y, u.z);
      p.rotation.set(time * u.spin, time * u.spin * 0.7, 0);
    });
  };
  return j;
}

export const VENKATESHA_ACTIONS = {
  idle: {
    duration: () => 6,
    fx: (t, doc) => doc.setPetalRate?.(0.35),
    pose: (t) => ({ 'emblem.py': 0.62 + Math.sin(t * 1.2) * 0.02, 'emblem.ry': Math.sin(t * 0.5) * 0.12 }),
  },
  glow: {
    duration: () => 6,
    fx: (t, doc) => doc.setPetalRate?.(0.7),
    pose: (t) => ({ 'emblem.py': 0.64 + Math.sin(t * 1.2) * 0.025, 'emblem.ry': Math.sin(t * 0.7) * 0.25 }),
  },
  // on tab switch: a gentle bow and a burst of petals
  wave: {
    duration: () => 2.4,
    fx: (t, doc) => doc.setPetalRate?.(1),
    pose: (t) => ({ 'emblem.py': 0.62, 'emblem.rx': Math.sin(Math.min(t, 1.2) / 1.2 * Math.PI) * 0.22 }),
  },
  // aarti: the plate rises in, circles the emblem clockwise three times, then
  // settles away. Plays in the regular cycle and when the timer ends.
  aarti: {
    props: { aarti: true },
    duration: () => 9,
    fx: (t, doc) => {
      doc.setPetalRate?.(0.8);
      const cx = 0, cy = 0.66, rx = 0.5, ry = 0.42, z = 0.38;
      const enter = Math.min(1, t / 1.0), leave = Math.min(1, Math.max(0, (t - 8.0) / 1.0));
      const a = Math.max(0, t - 1.0) * 2.4;                       // three smooth rounds
      const sm = (k) => k * k * (3 - 2 * k);
      const px = -Math.sin(a) * rx, py = cy - Math.cos(a) * ry;    // starts at the bottom, goes clockwise
      const startY = 0.05;
      doc.aarti.position.set(px, startY + (py - startY) * sm(enter) - (py - startY) * sm(leave), z);
      doc.aarti.rotation.z = Math.sin(a) * 0.15;                   // tilts gently as it turns
      doc.aarti.scale.setScalar(0.5 + 0.8 * sm(enter) - 0.8 * sm(leave));
    },
    pose: (t) => ({ 'emblem.py': 0.64 + Math.sin(t * 1.2) * 0.015, 'emblem.ry': 0 }),
  },
};
