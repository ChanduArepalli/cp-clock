// "Muslim · Crescent & Mosque": a small white mosque (dome and two minarets)
// on a stone base with a gold "786" plaque, a golden crescent and star floating
// above it (kept upright and still), glowing hanging lanterns and twinkling stars. No figures (in keeping
// with Islamic art), calm motion only, no speech bubbles.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
const M = {
  gold: std(0xf2c14e, { metalness: 0.75, roughness: 0.28, emissive: 0x4a3000, emissiveIntensity: 0.35 }),
  goldDeep: std(0xd49a22, { metalness: 0.7, roughness: 0.35, emissive: 0x3a2400, emissiveIntensity: 0.3 }),
  white: std(0xf8f6f1, { roughness: 0.55 }),
  stone: std(0xe6dccb, { roughness: 0.75 }),
  stone2: std(0xcbbfa9, { roughness: 0.8 }),
  green: std(0x0f7a4a, { roughness: 0.45 }),
  teal: std(0x0e7490, { roughness: 0.4 }),
  door: std(0x14532d, { roughness: 0.5 }),
  glass: new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xffa53a, emissiveIntensity: 1.2, roughness: 0.3, transparent: true, opacity: 0.92 }),
  star: new THREE.MeshBasicMaterial({ color: 0xfff4c2 }),
};

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}
const extrude = (shape, depth, bevel = 0.01) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 4, curveSegments: 48 });
  g.translate(0, 0, -depth / 2);
  return g;
};

// --- crescent moon and five-pointed star ---
function buildCrescent() {
  const g = new THREE.Group();
  // crescent = outer circle minus an offset inner circle, traced as one outline
  const R = 0.17, r = 0.145, d = 0.08;
  const x0 = (R * R - r * r + d * d) / (2 * d), y0 = Math.sqrt(R * R - x0 * x0);
  const al = Math.atan2(y0, x0), be = Math.atan2(y0, x0 - d);
  const s = new THREE.Shape();
  s.absarc(0, 0, R, al, Math.PI * 2 - al, false);   // outer edge, round the left side
  s.absarc(d, 0, r, -be, be, true);                  // inner edge back again
  const moon = mesh(extrude(s, 0.04), M.gold);
  g.add(moon);
  const st = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? 0.026 : 0.065;
    if (i === 0) st.moveTo(Math.cos(a) * r, Math.sin(a) * r); else st.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  st.closePath();
  const star = mesh(extrude(st, 0.025, 0.006), M.gold, { x: 0.1, y: 0.0 });
  g.add(star);
  g.userData.star = star;
  g.rotation.z = 0.5;          // opening faces up and to the right
  return g;
}

// --- onion dome: a lathe profile ---
function domeGeo(r, h) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    // bulges out a little above the base, then tapers to a point
    const rad = r * (1 + 0.12 * Math.sin(t * Math.PI * 1.1)) * Math.pow(Math.cos(t * Math.PI / 2), 0.9);
    pts.push(new THREE.Vector2(Math.max(rad, 0.001), t * h));
  }
  return new THREE.LatheGeometry(pts, 48);
}

function buildMinaret(h) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.045, 0.055, h, 24), M.white, { y: h / 2 }));
  // balconies
  for (const k of [0.55, 0.85]) {
    g.add(mesh(new THREE.CylinderGeometry(0.065, 0.055, 0.025, 24), M.stone2, { y: h * k }));
    g.add(mesh(new THREE.TorusGeometry(0.063, 0.006, 8, 24), M.goldDeep, { y: h * k + 0.015, rx: Math.PI / 2 }));
  }
  g.add(mesh(domeGeo(0.05, 0.1), M.green, { y: h }));
  g.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 6), M.gold, { y: h + 0.12 }));
  g.add(mesh(new THREE.SphereGeometry(0.01, 10, 8), M.gold, { y: h + 0.15 }));
  return g;
}

// pointed-arch shape for doors and windows
function archShape(w, h) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(-w / 2, h * 0.6);
  s.quadraticCurveTo(-w / 2, h * 0.92, 0, h);
  s.quadraticCurveTo(w / 2, h * 0.92, w / 2, h * 0.6);
  s.lineTo(w / 2, 0);
  s.closePath();
  return s;
}

function buildMosque() {
  const g = new THREE.Group();
  // prayer hall
  g.add(mesh(new THREE.BoxGeometry(0.62, 0.26, 0.36), M.white, { y: 0.13 }));
  g.add(mesh(new THREE.BoxGeometry(0.66, 0.025, 0.4), M.stone2, { y: 0.27 }));
  // drum and main dome
  g.add(mesh(new THREE.CylinderGeometry(0.15, 0.16, 0.06, 40), M.white, { y: 0.31 }));
  g.add(mesh(new THREE.TorusGeometry(0.152, 0.007, 8, 48), M.goldDeep, { y: 0.34, rx: Math.PI / 2 }));
  g.add(mesh(domeGeo(0.16, 0.25), M.green, { y: 0.34 }));
  g.add(mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.06, 6), M.gold, { y: 0.62 }));
  g.add(mesh(new THREE.SphereGeometry(0.014, 12, 10), M.gold, { y: 0.655 }));
  // small side domes
  for (const s of [-1, 1]) g.add(mesh(domeGeo(0.06, 0.09), M.green, { x: 0.2 * s, y: 0.285, z: 0.05 }));
  // door and windows (pointed arches) on the front
  g.add(mesh(new THREE.ShapeGeometry(archShape(0.1, 0.17)), M.door, { y: 0.0, z: 0.181 }));
  g.add(mesh(new THREE.ShapeGeometry(archShape(0.12, 0.19)), M.goldDeep, { y: -0.005, z: 0.1805, sx: 1, sy: 1 }));
  for (const s of [-1, 1]) {
    g.add(mesh(new THREE.ShapeGeometry(archShape(0.06, 0.1)), M.glass, { x: 0.18 * s, y: 0.08, z: 0.181 }));
  }
  // minarets either side
  for (const s of [-1, 1]) {
    const m = buildMinaret(0.62);
    m.position.set(0.37 * s, 0, 0.02);
    g.add(m);
  }
  g.userData.windows = g.children.filter((c) => c.material === M.glass);
  return g;
}

// base with steps and a gold plaque showing 786
function buildBase() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(1.05, 0.07, 0.62), M.stone2, { y: 0.035 }));
  g.add(mesh(new THREE.BoxGeometry(0.95, 0.06, 0.54), M.stone, { y: 0.1 }));
  // green and gold trim
  g.add(mesh(new THREE.BoxGeometry(0.96, 0.012, 0.55), M.green, { y: 0.13 }));
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const x = c.getContext('2d');
  const grd = x.createLinearGradient(0, 0, 0, 160);
  grd.addColorStop(0, '#0f7a4a'); grd.addColorStop(1, '#0a5a36');
  x.fillStyle = grd;
  x.beginPath(); x.roundRect(6, 6, 500, 148, 36); x.fill();
  x.lineWidth = 8; x.strokeStyle = '#e0b030'; x.stroke();
  x.fillStyle = '#ffd766';
  x.font = '700 104px Georgia, "Times New Roman", serif';
  x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText('786', 256, 86);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  g.add(mesh(new THREE.PlaneGeometry(0.26, 0.08), new THREE.MeshBasicMaterial({ map: tex, transparent: true }), { y: 0.034, z: 0.312 }));
  return g;
}

// hanging lantern (fanoos)
function buildLantern() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.22, 4), M.goldDeep, { y: 0.11 }));
  const body = new THREE.Group();
  g.add(body);
  body.add(mesh(new THREE.ConeGeometry(0.035, 0.035, 8), M.gold, { y: -0.015 }));
  body.add(mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.07, 8), M.glass, { y: -0.068 }));
  body.add(mesh(new THREE.ConeGeometry(0.024, 0.03, 8), M.gold, { y: -0.118, rx: Math.PI }));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    body.add(mesh(new THREE.CylinderGeometry(0.0025, 0.0025, 0.075, 4), M.gold, { x: Math.cos(a) * 0.027, y: -0.068, z: Math.sin(a) * 0.027 }));
  }
  const light = new THREE.PointLight(0xffb050, 0.45, 1.0, 2);
  light.position.y = -0.07;
  body.add(light);
  g.userData.light = light;
  return g;
}

export function buildMuslim() {
  const root = new THREE.Group();
  const shrine = new THREE.Group();
  root.add(shrine);
  shrine.add(buildBase());
  const mosque = buildMosque();
  mosque.position.y = 0.136;
  shrine.add(mosque);

  const emblem = new THREE.Group();          // crescent floats above the dome
  emblem.position.set(0, 1.08, 0);
  shrine.add(emblem);
  const crescent = buildCrescent();
  emblem.add(crescent);
  // soft moonlight glow behind the crescent (the crescent itself stays still)
  const hc = document.createElement('canvas');
  hc.width = hc.height = 128;
  const hx = hc.getContext('2d');
  const hg = hx.createRadialGradient(64, 64, 0, 64, 64, 64);
  hg.addColorStop(0, 'rgba(255,236,170,0.9)'); hg.addColorStop(0.5, 'rgba(255,220,140,0.25)'); hg.addColorStop(1, 'rgba(255,210,120,0)');
  hx.fillStyle = hg; hx.fillRect(0, 0, 128, 128);
  const halo = mesh(new THREE.PlaneGeometry(0.75, 0.75), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(hc), transparent: true, depthWrite: false }), { z: -0.06 });
  emblem.add(halo);

  // lanterns hanging on either side
  const lanterns = [];
  [[-0.62, 0.92, 0.15], [0.62, 0.92, 0.15], [-0.5, 1.15, -0.1], [0.5, 1.15, -0.1]].forEach(([x, y, z]) => {
    const l = buildLantern();
    l.position.set(x, y - 0.22, z);
    l.scale.setScalar(z < 0 ? 0.8 : 1.15);
    shrine.add(l);
    lanterns.push(l);
  });

  // twinkling stars in the sky around it
  const stars = new THREE.Group();
  const sGeo = new THREE.OctahedronGeometry(0.012, 0);
  for (let i = 0; i < 26; i++) {
    const st = new THREE.Mesh(sGeo, M.star);
    const a = Math.random() * Math.PI * 2;
    st.position.set(Math.cos(a) * (0.45 + Math.random() * 0.5), 0.75 + Math.random() * 0.75, -0.25 - Math.random() * 0.2);
    st.userData = { phase: Math.random() * 10, speed: 1 + Math.random() * 2 };
    stars.add(st);
  }
  shrine.add(stars);

  const j = { root, body: shrine, emblem, crescent, mosque, lanterns, stars };
  j.eyes = [];
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'lanterns', 'calm', 'moonrise'];
  j.danceMove = 'moonrise';
  j.walkRange = 0;
  j.view = { pos: [0, 0.95, 4.0], look: [0, 0.66, 0], compactPos: [0, 0.95, 3.65], compactLook: [0, 0.68, 0] };
  j.shadow = { x: 0, sx: 1.5, sy: 0.7 };
  j.rest = { 'body.py': 0, 'emblem.py': 1.08, 'emblem.ry': 0, 'emblem.rx': 0 };
  j.actions = MUSLIM_ACTIONS;

  j.glow = 0;          // extra lantern/window glow (0..1)
  j.twinkle = 0.5;     // how bright the stars are
  j.tick = (time) => {
    lanterns.forEach((l, i) => {
      l.rotation.z = Math.sin(time * 0.9 + i * 1.3) * 0.07;      // gentle sway
      l.userData.light.intensity = 0.35 + j.glow * 0.5 + Math.sin(time * 7 + i) * 0.04;
    });
    M.glass.emissiveIntensity = 0.9 + j.glow * 0.9 + Math.sin(time * 5) * 0.05;
    stars.children.forEach((s) => {
      const u = s.userData;
      const k = 0.5 + 0.5 * Math.sin(time * u.speed + u.phase);
      s.scale.setScalar((0.4 + k) * (0.6 + j.twinkle));
      s.rotation.y = time * 0.5 + u.phase;
    });
    halo.material.opacity = 0.25 + j.glow * 0.45 + Math.sin(time * 0.8) * 0.05;
  };
  return j;
}

const sm = (k) => k * k * (3 - 2 * k);

// The crescent and star stay upright and still at all times (no turning);
// only the lanterns, windows, stars and moonlight change.
const STILL = () => ({ 'emblem.py': 1.08, 'emblem.ry': 0, 'emblem.rx': 0 });
export const MUSLIM_ACTIONS = {
  idle: {
    duration: () => 6,
    fx: (t, doc) => { doc.glow = 0; doc.twinkle = 0.4; },
    pose: STILL,
  },
  calm: {
    duration: () => 6,
    fx: (t, doc) => { doc.glow = 0.2; doc.twinkle = 0.6; },
    pose: STILL,
  },
  // the lanterns and windows brighten and dim softly
  lanterns: {
    duration: () => 6,
    fx: (t, doc) => { doc.glow = Math.sin(Math.min(1, t / 6) * Math.PI); doc.twinkle = 0.7; },
    pose: STILL,
  },
  // on tab switch: the stars sparkle briefly
  wave: {
    duration: () => 2.2,
    fx: (t, doc) => { doc.twinkle = 0.5 + Math.sin(Math.min(1, t / 2.2) * Math.PI) * 0.8; doc.glow = 0.3; },
    pose: STILL,
  },
  // timer done / now and then: moonlight swells, the stars sparkle and every lantern glows
  moonrise: {
    duration: () => 7,
    fx: (t, doc) => {
      const k = Math.sin(Math.min(1, t / 7) * Math.PI);
      doc.glow = k;
      doc.twinkle = 0.6 + k * 0.8;
    },
    pose: STILL,
  },
};
