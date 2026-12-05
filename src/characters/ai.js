// "AI Assistant": a friendly humanoid AI in person form — glossy white body,
// dark glass face with glowing eyes and smile, a light in the chest and a
// halo ring. It thinks (orbiting data points), answers (a hologram panel
// types out a reply), scans, and celebrates when the timer ends.
import * as THREE from 'three';

const CYAN = 0x22d3ee;
const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.1, ...o });
const glow = (color = CYAN, intensity = 1.6) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.3 });
const M = {
  shell: new THREE.MeshPhysicalMaterial({ color: 0xf8fafc, roughness: 0.22, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.15 }),
  shellShade: std(0xe2e8f0, { roughness: 0.3 }),
  joint: std(0x1e293b, { roughness: 0.4, metalness: 0.5 }),
  visor: new THREE.MeshPhysicalMaterial({ color: 0x0b1220, roughness: 0.08, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }),
  eye: glow(CYAN, 2.2),
  core: glow(CYAN, 2.0),
  accent: glow(0x818cf8, 1.4),
  ring: glow(CYAN, 1.8),
  panel: new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }),
  node: new THREE.MeshBasicMaterial({ color: 0xa5f3fc }),
  line: new THREE.LineBasicMaterial({ color: CYAN, transparent: true, opacity: 0.5 }),
  beam: new THREE.MeshBasicMaterial({ color: CYAN, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }),
  base: std(0x1e293b, { roughness: 0.4, metalness: 0.6 }),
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

// hologram panel that "types" a reply
function makePanel() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 320;
  const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const lines = ['Hi! I can help with that.', '1. Break the task into steps', '2. Start the timer: 25 min', '3. Take a short break', '✓ You’ve got this!'];
  let last = -1;
  const draw = (t) => {
    const n = Math.floor(t * 30);
    if (n === last) return;
    last = n;
    x.clearRect(0, 0, 512, 320);
    x.fillStyle = 'rgba(8,47,73,0.55)';
    x.beginPath(); x.roundRect(6, 6, 500, 308, 28); x.fill();
    x.strokeStyle = 'rgba(103,232,249,0.9)'; x.lineWidth = 4; x.stroke();
    x.fillStyle = '#67e8f9'; x.font = 'bold 26px -apple-system, "Segoe UI", sans-serif';
    x.fillText('AI Assistant', 30, 50);
    x.font = '24px -apple-system, "Segoe UI", sans-serif';
    let left = n;
    lines.forEach((ln, i) => {
      const show = Math.max(0, Math.min(ln.length, left));
      left -= ln.length + 4;
      x.fillStyle = i === lines.length - 1 ? '#86efac' : '#e0f2fe';
      x.fillText(ln.slice(0, show), 30, 100 + i * 44);
    });
    tex.needsUpdate = true;
  };
  draw(0);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.39), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  return { m, draw };
}

export function buildAIAssistant() {
  const root = new THREE.Group();
  // small glowing charging pad on the floor
  root.add(mesh(new THREE.CylinderGeometry(0.5, 0.54, 0.03, 48), M.base, { y: 0.015 }));
  const padRing = mesh(new THREE.TorusGeometry(0.5, 0.008, 8, 64), M.ring, { y: 0.032, rx: Math.PI / 2 });
  root.add(padRing);
  const padGlow = mesh(new THREE.RingGeometry(0.08, 0.3, 48), M.beam.clone(), { y: 0.033, rx: -Math.PI / 2 });
  root.add(padGlow);

  const person = new THREE.Group();
  root.add(person);
  const body = pivot(person, 0, 0.7, 0);
  const j = { body };

  // no legs: the body tapers into a rounded tail with a glowing hover jet,
  // floating above a charging pad
  const tailPts = [];
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;                                   // 0 at the waist, 1 at the tip
    const r = 0.175 * Math.pow(Math.cos(t * Math.PI / 2), 0.75) + 0.035 * t;
    tailPts.push(new THREE.Vector2(Math.max(r, 0.035), -t * 0.36));
  }
  tailPts.reverse();
  body.add(mesh(new THREE.LatheGeometry(tailPts, 40), M.shell));
  body.add(mesh(new THREE.TorusGeometry(0.15, 0.01, 8, 40), M.accent, { y: -0.12, rx: Math.PI / 2 }));
  body.add(mesh(new THREE.TorusGeometry(0.1, 0.009, 8, 32), M.joint, { y: -0.25, rx: Math.PI / 2 }));
  body.add(mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.03, 24), M.joint, { y: -0.37 }));
  const jet = new THREE.Group();
  jet.position.y = -0.385;
  body.add(jet);
  jet.add(mesh(new THREE.CircleGeometry(0.034, 24), M.core, { rx: Math.PI / 2 }));
  const flame = mesh(new THREE.ConeGeometry(0.05, 0.22, 24, 1, true), M.beam.clone(), { y: -0.11, rx: Math.PI });
  jet.add(flame);
  j.jet = jet;
  j.flame = flame;
  // pelvis + torso with a glowing core
  body.add(mesh(new THREE.SphereGeometry(0.19, 28, 18), M.shellShade, { y: 0.0, sy: 0.55, sx: 1.12 }));
  const torso = pivot(body, 0, 0.04, 0);
  j.torso = torso;
  torso.add(mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.12, 24), M.joint, { y: 0.06 }));               // waist joint
  torso.add(mesh(new THREE.SphereGeometry(0.235, 36, 28), M.shell, { y: 0.32, sy: 1.05, sz: 0.85 }));     // chest
  torso.add(mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 48, Math.PI), M.joint, { y: 0.32, z: 0.02, rz: Math.PI, sz: 0.85 }));
  const core = mesh(new THREE.CircleGeometry(0.055, 32), M.core, { y: 0.33, z: 0.2 });
  torso.add(core);
  torso.add(mesh(new THREE.TorusGeometry(0.068, 0.01, 8, 32), M.joint, { y: 0.33, z: 0.199 }));
  for (const s of [1, -1]) torso.add(mesh(new THREE.BoxGeometry(0.06, 0.012, 0.01), M.accent, { x: 0.12 * s, y: 0.42, z: 0.18, rz: 0.3 * s }));
  j.core = core;

  // arms
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const sh = pivot(torso, 0.27 * s, 0.4, 0);
    sh.rotation.z = 0.12 * s;
    sh.add(mesh(new THREE.SphereGeometry(0.085, 20, 16), M.shell, { sy: 0.9 }));
    sh.add(mesh(new THREE.CapsuleGeometry(0.058, 0.16, 8, 16), M.shell, { y: -0.16 }));
    const el = pivot(sh, 0, -0.3, 0);
    el.add(mesh(new THREE.SphereGeometry(0.05, 14, 12), M.joint));
    el.add(mesh(new THREE.CapsuleGeometry(0.052, 0.16, 8, 16), M.shell, { y: -0.13 }));
    el.add(mesh(new THREE.TorusGeometry(0.052, 0.007, 6, 20), M.accent, { y: -0.2, rx: Math.PI / 2 }));
    const hand = pivot(el, 0, -0.28, 0);
    hand.add(mesh(new THREE.SphereGeometry(0.052, 16, 12), M.shellShade, { sy: 1.05, sz: 0.8 }));
    for (let i = 0; i < 4; i++) hand.add(mesh(new THREE.CapsuleGeometry(0.012, 0.04, 4, 8), M.shellShade, { x: 0.004 * s, y: -0.065, z: -0.026 + i * 0.017 }));
    hand.add(mesh(new THREE.CapsuleGeometry(0.013, 0.035, 4, 8), M.shellShade, { x: -0.03 * s, y: -0.03, z: 0.04, rx: 0.6 }));
    j['sh' + side] = sh;
    j['el' + side] = el;
    j['hand' + side] = hand;
  }

  // neck + head: white helmet, dark glass face, glowing eyes and smile
  torso.add(mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.05, 16), M.joint, { y: 0.58 }));
  torso.add(mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.025, 16), M.shellShade, { y: 0.615 }));
  const neck = pivot(torso, 0, 0.64, 0);
  const head = pivot(neck, 0, 0.17, 0);
  Object.assign(j, { neck, head });
  head.add(mesh(new THREE.SphereGeometry(0.2, 40, 30), M.shell, { sy: 0.98 }));
  head.add(mesh(new THREE.SphereGeometry(0.19, 40, 30, Math.PI / 2 - Math.PI * 0.3, Math.PI * 0.6, Math.PI * 0.3, Math.PI * 0.38), M.visor, { z: 0.016 }));  // face visor (front)
  for (const s of [1, -1]) {
    head.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 24), M.shellShade, { x: 0.195 * s, rz: Math.PI / 2 }));   // ear pods
    head.add(mesh(new THREE.TorusGeometry(0.035, 0.006, 6, 24), M.ring, { x: 0.212 * s, ry: Math.PI / 2 }));
  }
  head.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.08, 8), M.joint, { y: 0.22 }));        // small antenna
  head.add(mesh(new THREE.SphereGeometry(0.014, 10, 8), M.eye, { y: 0.265 }));
  const eyes = [];
  for (const s of [1, -1]) {
    const e = mesh(new THREE.CapsuleGeometry(0.019, 0.022, 4, 12), M.eye, { x: 0.062 * s, y: 0.03, z: 0.196, sy: 1.0 });
    head.add(e);
    eyes.push(e);
  }
  j.eyes = eyes;
  j.brows = [];
  const smile = mesh(new THREE.TorusGeometry(0.04, 0.007, 8, 24, Math.PI), M.eye, { y: -0.035, z: 0.2, rz: Math.PI, rx: -0.15 });
  const mouthO = mesh(new THREE.TorusGeometry(0.018, 0.006, 8, 20), M.eye, { y: -0.045, z: 0.2, rx: -0.15 });
  mouthO.visible = false;
  head.add(smile, mouthO);
  Object.assign(j, { smile, mouthO });
  // "thinking" dots on the face
  const dots = new THREE.Group();
  for (let i = 0; i < 3; i++) dots.add(mesh(new THREE.SphereGeometry(0.011, 10, 8), M.eye, { x: (i - 1) * 0.03, y: -0.04, z: 0.2 }));
  dots.visible = false;
  head.add(dots);
  j.dots = dots;
  // halo ring
  const halo = pivot(head, 0, 0.3, -0.02);
  halo.add(mesh(new THREE.TorusGeometry(0.13, 0.009, 8, 60), M.ring, { rx: Math.PI / 2 - 0.25 }));
  j.halo = halo;
  // scanning beam from the eyes
  const beam = mesh(new THREE.ConeGeometry(0.22, 0.7, 32, 1, true), M.beam, { z: 0.55, rx: -Math.PI / 2 });
  beam.visible = false;
  head.add(beam);
  j.beam = beam;

  // data points that orbit while thinking
  const orbit = new THREE.Group();
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const n = mesh(new THREE.SphereGeometry(0.016, 10, 8), M.node);
    n.userData.a = (i / 10) * Math.PI * 2;
    n.userData.r = 0.34 + (i % 3) * 0.05;
    n.userData.h = 1.45 + ((i * 7) % 5) * 0.04;
    orbit.add(n);
    pts.push(n);
  }
  const lineGeo = new THREE.BufferGeometry().setFromPoints(pts.map(() => new THREE.Vector3()));
  const lines = new THREE.LineLoop(lineGeo, M.line);
  orbit.add(lines);
  orbit.visible = false;
  person.add(orbit);
  j.orbit = orbit;

  // hologram reply panel beside it
  const panel = makePanel();
  panel.m.position.set(0.55, 1.1, 0.15);
  panel.m.rotation.y = -0.35;
  panel.m.visible = false;
  person.add(panel.m);
  j.panel = panel.m;

  Object.assign(j, { root, mover: person });
  j.propNames = ['dots', 'beam', 'orbit', 'panel'];
  j.defaultProps = {};
  j.autoMoves = ['process', 'answer', 'scan', 'walk', 'process', 'answer'];
  j.danceMove = 'celebrateAI';
  j.walkRange = 0.3;
  j.view = { pos: [0.08, 1.05, 4.5], look: [0.08, 0.85, 0], compactPos: [0.06, 1.05, 4.1], compactLook: [0.06, 0.88, 0] };
  j.shadow = { x: 0, sx: 1.0, sy: 0.45 };
  j.actions = AI_ACTIONS;
  j.speed = 1;
  j.panelT = 0;
  j.tick = (time) => {
    // hover: the whole robot floats gently up and down; the jet and pad glow pulse with it
    const hover = Math.sin(time * 1.6);
    person.position.y = 0.02 + hover * 0.03;
    flame.scale.set(1, 0.85 + Math.sin(time * 18) * 0.1 - hover * 0.1, 1);
    flame.material.opacity = 0.35 + Math.sin(time * 14) * 0.08;
    padGlow.material.opacity = 0.18 - hover * 0.06;
    padGlow.scale.setScalar(1 - hover * 0.08);
    core.material.emissiveIntensity = 1.6 + Math.sin(time * 2.4) * 0.6;
    halo.rotation.y = time * 0.8 * j.speed;
    halo.position.y = 0.3 + Math.sin(time * 1.6) * 0.01;
    if (dots.visible) dots.children.forEach((d, i) => (d.position.y = -0.04 + Math.max(0, Math.sin(time * 8 - i * 0.8)) * 0.015));
    if (orbit.visible) {
      pts.forEach((p) => {
        const a = p.userData.a + time * 0.9;
        p.position.set(Math.cos(a) * p.userData.r, p.userData.h + Math.sin(a * 2) * 0.03, Math.sin(a) * p.userData.r * 0.6);
      });
      const pos = lineGeo.attributes.position;
      pts.forEach((p, i) => pos.setXYZ(i, p.position.x, p.position.y, p.position.z));
      pos.needsUpdate = true;
    }
    if (beam.visible) beam.material.opacity = 0.12 + Math.abs(Math.sin(time * 6)) * 0.1;
    if (panel.m.visible) panel.draw(j.panelT);
  };
  return j;
}

// ---------------- moves ----------------
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const AI_ACTIONS = {
  // glides sideways, leaning into the move
  walk: {
    duration: (ctx, s) => {
      let to;
      do { to = (Math.random() * 2 - 1) * s.range; } while (Math.abs(to - s.x) < s.range * 0.5);
      ctx.from = s.x;
      ctx.to = to;
      ctx.glide = Math.abs(to - s.x) / 0.28;
      return ctx.glide + 1.2;
    },
    pose: (t, ctx, s) => {
      const p = Math.min(1, Math.max(0, (t - 0.35) / ctx.glide));
      s.x = ctx.from + (ctx.to - ctx.from) * ease(p);
      const dir = Math.sign(ctx.to - ctx.from);
      const k = Math.sin(p * Math.PI);                 // 0 at the ends, 1 mid-glide
      return {
        'root.ry': dir * 0.5 * k,
        'body.rz': -dir * 0.12 * k, 'body.rx': 0.1 * k,
        'shL.x': 0.35 * k, 'shR.x': 0.35 * k, 'shL.z': 0.3, 'shR.z': -0.3,
        'neck.ry': -dir * 0.3 * k,
      };
    },
  },
  // processing: hand to chin, loading dots, data orbiting its head
  process: {
    bubble: { icon: 'think', text: 'Thinking…' },
    props: { dots: true, orbit: true },
    duration: () => 4.5,
    fx: (t, doc) => { doc.smile.visible = false; doc.speed = 3; },
    pose: (t) => ({
      'shR.x': -0.85, 'shR.z': 0.5, 'elR.x': -2.35,
      'shL.x': -0.45, 'shL.z': -0.2, 'elL.x': -1.4,
      'neck.rz': 0.12, 'neck.rx': -0.1, 'neck.ry': Math.sin(t * 0.9) * 0.15,
    }),
  },
  // answers: opens a hand towards a hologram panel that types the reply
  answer: {
    bubble: { icon: 'sparkle', text: 'Here’s an idea' },
    props: { panel: true },
    duration: () => 6,
    fx: (t, doc) => { doc.panelT = t; doc.speed = 1; },
    pose: (t) => ({
      'shL.x': -0.5, 'shL.z': 0.9, 'elL.x': -0.6, 'elL.z': 0.2,     // presents the panel
      'neck.ry': 0.45, 'neck.rx': 0.05,
      'torso.ry': 0.15,
    }),
  },
  // scans: a soft beam sweeps from its eyes
  scan: {
    bubble: { icon: 'scan', text: 'Scanning' },
    props: { beam: true },
    duration: () => 4.5,
    fx: (t, doc) => { doc.speed = 2; },
    pose: (t) => ({ 'neck.ry': Math.sin(t * 1.4) * 0.6, 'neck.rx': 0.1, 'shL.z': 0.2, 'shR.z': -0.2 }),
  },
  // timer ends: happy dance, halo spins fast
  celebrateAI: {
    bubble: { icon: 'party', text: 'Task complete!' },
    mouth: 'o',
    duration: () => 6.5,
    fx: (t, doc) => { doc.speed = 6; },
    pose: (t) => {
      const b = t * Math.PI * 2.2;
      const up = Math.max(0, Math.sin(b)), dn = Math.max(0, -Math.sin(b));
      return {
        'body.py': 0.68 + Math.abs(Math.sin(b)) * 0.05, 'body.rz': Math.sin(b) * 0.06, 'root.ry': Math.sin(b / 2) * 0.4,
        'shR.z': -1.0 - up * 1.5, 'shL.z': 1.0 + dn * 1.5, 'elR.x': -0.4, 'elL.x': -0.4,
        'neck.rz': -Math.sin(b) * 0.15,
      };
    },
  },
  idle: {
    duration: () => 4 + Math.random() * 2,
    fx: (t, doc) => { doc.speed = 1; },
    pose: (t) => ({
      'body.py': 0.7 + Math.sin(t * 2) * 0.005,
      'neck.ry': Math.sin(t * 0.5) * 0.25, 'neck.rx': Math.sin(t * 0.7) * 0.05,
      'shL.z': 0.16 + Math.sin(t * 2) * 0.02, 'shR.z': -0.16 - Math.sin(t * 2) * 0.02,
    }),
  },
};
