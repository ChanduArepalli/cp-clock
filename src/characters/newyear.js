// "New Year": the coming year in thick gold numbers on a stage, with
// fireworks bursting behind it, confetti and party lights. The year updates
// itself (in December it shows next year). When the timer ends there is a big
// fireworks finale. No speech bubbles.
import * as THREE from 'three';
import { buildGlyph } from './hindu.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
const M = {
  stage: std(0x1e1b4b, { roughness: 0.4, metalness: 0.3 }),
  stageTop: std(0x312e81, { roughness: 0.35, metalness: 0.4 }),
  gold: std(0xf5c542, { metalness: 0.75, roughness: 0.25, emissive: 0x5a3c00, emissiveIntensity: 0.4 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.05, transmission: 0.8, thickness: 0.02, transparent: true, opacity: 0.6 }),
  bubbly: std(0xfde68a, { emissive: 0xb45309, emissiveIntensity: 0.3, transparent: true, opacity: 0.85 }),
};
const COLORS = [0xff4d6d, 0xffd23f, 0x4dd2ff, 0x7dff6b, 0xc77dff, 0xff9f1c];
const SANS = '"SF Pro Display","Segoe UI Variable","Segoe UI",Helvetica,Arial,sans-serif';

// the year to celebrate: next year during December, otherwise this year
export function partyYear(d = new Date()) {
  return d.getMonth() === 11 ? d.getFullYear() + 1 : d.getFullYear();
}

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}

// one firework: a burst of glowing points that fly out, fall and fade
function makeFirework() {
  const N = 90;
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  const mat = new THREE.PointsMaterial({ size: 0.06, color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const pts = new THREE.Points(geo, mat);
  const dirs = [];
  for (let i = 0; i < N; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2;
    const r = Math.sqrt(1 - u * u);
    const speed = 0.35 + Math.random() * 0.15;
    dirs.push(new THREE.Vector3(r * Math.cos(a) * speed, u * speed, r * Math.sin(a) * speed * 0.4));
  }
  pts.userData = { dirs, start: -10, center: new THREE.Vector3(), life: 1.6 };
  pts.visible = false;
  pts.frustumCulled = false;
  return pts;
}

export function buildNewYear() {
  const root = new THREE.Group();
  const scene = new THREE.Group();
  root.add(scene);
  // round stage with a gold rim and party lights
  scene.add(mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.08, 56), M.stage, { y: 0.04 }));
  scene.add(mesh(new THREE.CylinderGeometry(0.58, 0.6, 0.03, 56), M.stageTop, { y: 0.095 }));
  scene.add(mesh(new THREE.TorusGeometry(0.62, 0.01, 8, 64), M.gold, { y: 0.08, rx: Math.PI / 2 }));
  const bulbs = [];
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const b = mesh(new THREE.SphereGeometry(0.014, 10, 8), new THREE.MeshBasicMaterial({ color: COLORS[i % COLORS.length] }), { x: Math.cos(a) * 0.64, y: 0.045, z: Math.sin(a) * 0.64 });
    b.userData = { base: new THREE.Color(COLORS[i % COLORS.length]), k: i };
    scene.add(b);
    bulbs.push(b);
  }

  // the year, in gold
  const yearGroup = new THREE.Group();
  yearGroup.position.y = 0.4;
  scene.add(yearGroup);
  const year = buildGlyph(String(partyYear()), 0.62, 0.1, { px: 330, family: SANS, wide: 2.4 });
  yearGroup.add(year);
  // "HAPPY NEW YEAR" ribbon above it
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 160;
  const x = c.getContext('2d');
  x.fillStyle = '#ffe9a8';
  x.font = `700 92px ${SANS}`;
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.shadowColor = 'rgba(255,190,60,0.9)'; x.shadowBlur = 18;
  x.fillText('HAPPY NEW YEAR', 512, 84);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const words = mesh(new THREE.PlaneGeometry(0.95, 0.15), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }), { y: 0.33 });
  yearGroup.add(words);

  // two champagne glasses that clink when the timer ends
  const glasses = [];
  for (const s of [-1, 1]) {
    const g = new THREE.Group();
    g.position.set(0.44 * s, 0.11, 0.42);
    g.scale.setScalar(1.5);
    g.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.006, 20), M.glass, { y: 0.003 }));
    g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.1, 8), M.glass, { y: 0.055 }));
    g.add(mesh(new THREE.CylinderGeometry(0.028, 0.012, 0.13, 20, 1, true), M.glass, { y: 0.17 }));
    g.add(mesh(new THREE.CylinderGeometry(0.024, 0.011, 0.1, 20), M.bubbly, { y: 0.155 }));
    scene.add(g);
    glasses.push(g);
  }

  // confetti
  const confetti = new THREE.Group();
  const cGeo = new THREE.PlaneGeometry(0.022, 0.012);
  for (let i = 0; i < 60; i++) {
    const p = new THREE.Mesh(cGeo, new THREE.MeshBasicMaterial({ color: COLORS[i % COLORS.length], side: THREE.DoubleSide }));
    p.userData = { x: (Math.random() * 2 - 1) * 1.0, z: (Math.random() * 2 - 1) * 0.5, speed: 0.12 + Math.random() * 0.12, phase: Math.random() * 10, spin: 2 + Math.random() * 4 };
    confetti.add(p);
  }
  scene.add(confetti);

  // fireworks behind the year
  const fireworks = [];
  for (let i = 0; i < 6; i++) {
    const f = makeFirework();
    scene.add(f);
    fireworks.push(f);
  }

  const j = { root, body: scene, yearGroup, glasses, confetti, fireworks };
  j.eyes = [];
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'fireworks', 'idle', 'cheers', 'fireworks'];
  j.danceMove = 'finale';
  j.walkRange = 0;
  j.view = { pos: [0, 0.95, 4.0], look: [0, 0.68, 0], compactPos: [0, 0.95, 3.65], compactLook: [0, 0.7, 0] };
  j.shadow = { x: 0, sx: 1.4, sy: 0.6 };
  j.rest = { 'body.py': 0, 'yearGroup.py': 0.4, 'yearGroup.ry': 0 };
  j.actions = NEWYEAR_ACTIONS;

  j.fireRate = 0.4;      // bursts per second
  j.confettiRate = 0.4;
  j.clink = 0;
  let nextBurst = 0;
  let shownYear = partyYear();
  j.tick = (time) => {
    // keep the year right if the app is left running over the new year
    if (Math.floor(time) % 30 === 0 && partyYear() !== shownYear) {
      shownYear = partyYear();
      const fresh = buildGlyph(String(shownYear), 0.62, 0.1, { px: 330, family: SANS, wide: 2.4 });
      yearGroup.remove(yearGroup.children[0]);
      yearGroup.add(fresh);
    }
    bulbs.forEach((b) => b.material.color.copy(b.userData.base).multiplyScalar(0.4 + 0.6 * Math.max(0, Math.sin(time * 5 - b.userData.k * 0.7))));
    // launch new bursts
    if (time > nextBurst && j.fireRate > 0) {
      const f = fireworks.find((w) => time - w.userData.start > w.userData.life) || fireworks[0];
      f.userData.start = time;
      f.userData.center.set((Math.random() * 2 - 1) * 0.65, 0.95 + Math.random() * 0.45, -0.35 - Math.random() * 0.2);
      f.material.color.setHex(COLORS[Math.floor(Math.random() * COLORS.length)]);
      nextBurst = time + (0.4 + Math.random() * 0.8) / j.fireRate;
    }
    fireworks.forEach((f) => {
      const u = f.userData;
      const k = (time - u.start) / u.life;
      f.visible = k >= 0 && k < 1;
      if (!f.visible) return;
      const pos = f.geometry.attributes.position;
      const ease = 1 - Math.pow(1 - Math.min(1, k * 1.6), 3);    // fast out, then hang
      u.dirs.forEach((d, i) => pos.setXYZ(i, u.center.x + d.x * ease, u.center.y + d.y * ease - k * k * 0.25, u.center.z + d.z * ease));
      pos.needsUpdate = true;
      f.material.opacity = 1 - k;
      f.material.size = 0.075 * (1 - k * 0.5);
    });
    confetti.children.forEach((p, i) => {
      const u = p.userData;
      p.visible = i / confetti.children.length <= j.confettiRate;
      if (!p.visible) return;
      p.position.set(u.x + Math.sin(time * 1.4 + u.phase) * 0.08, 1.6 - (((time + u.phase) * u.speed) % 1) * 1.6, u.z);
      p.rotation.set(time * u.spin, time * u.spin * 0.6, time * u.spin * 0.3);
    });
    glasses.forEach((g, i) => {
      const s = i ? 1 : -1;
      g.position.x = (0.44 - j.clink * 0.38) * s;      // they meet in front of the year
      g.position.y = 0.11 + j.clink * 0.22;
      g.rotation.z = s * j.clink * 0.35;                // tilt towards each other
    });
  };
  return j;
}

const sm = (k) => k * k * (3 - 2 * k);
export const NEWYEAR_ACTIONS = {
  idle: {
    duration: () => 6,
    fx: (t, doc) => { doc.fireRate = 0.35; doc.confettiRate = 0.35; doc.clink = 0; },
    pose: (t) => ({ 'yearGroup.py': 0.4 + Math.sin(t * 1.2) * 0.012, 'yearGroup.ry': Math.sin(t * 0.5) * 0.2 }),
  },
  fireworks: {
    duration: () => 6,
    fx: (t, doc) => { doc.fireRate = 1.4; doc.confettiRate = 0.6; doc.clink = 0; },
    pose: (t) => ({ 'yearGroup.py': 0.41, 'yearGroup.ry': Math.sin(t * 0.6) * 0.15 }),
  },
  // the glasses rise and clink together
  cheers: {
    duration: () => 4,
    fx: (t, doc) => { doc.fireRate = 0.6; doc.confettiRate = 0.6; doc.clink = Math.min(1, Math.sin(Math.min(1, t / 4) * Math.PI) * 1.4); },
    pose: () => ({ 'yearGroup.py': 0.4, 'yearGroup.ry': 0 }),
  },
  // on tab switch: the year does a quick turn
  wave: {
    duration: () => 2,
    fx: (t, doc) => { doc.fireRate = 1; },
    pose: (t) => ({ 'yearGroup.ry': sm(Math.min(1, t / 1.6)) * Math.PI * 2 }),
  },
  // timer done: big finale — lots of fireworks, confetti everywhere, cheers
  finale: {
    duration: () => 7,
    fx: (t, doc) => { doc.fireRate = 4; doc.confettiRate = 1; doc.clink = Math.min(1, Math.sin(Math.min(1, t / 7) * Math.PI) * 1.6); },
    pose: (t) => ({ 'yearGroup.py': 0.4 + Math.abs(Math.sin(t * 4)) * 0.03, 'yearGroup.ry': 0 }),
  },
};
