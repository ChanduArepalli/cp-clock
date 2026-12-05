// "Civil Engineer": hard hat, hi-vis safety vest, blueprints, a measuring tape
// and a survey instrument (total station) on a tripod, on a small site.
// Uses the same joint names as the other people, so shared moves
// (thinking, walk, wave, dance) work too.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });

function blueprintTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 360;
  const x = c.getContext('2d');
  x.fillStyle = '#1d4ed8'; x.fillRect(0, 0, 512, 360);
  x.strokeStyle = 'rgba(255,255,255,0.18)'; x.lineWidth = 1;
  for (let i = 0; i < 512; i += 16) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 360); x.stroke(); }
  for (let i = 0; i < 360; i += 16) { x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
  x.strokeStyle = '#e0f2fe'; x.lineWidth = 4;
  // a little house plan with a bridge arch
  x.strokeRect(60, 70, 220, 200);
  x.beginPath(); x.moveTo(60, 170); x.lineTo(180, 170); x.lineTo(180, 270); x.stroke();
  x.beginPath(); x.moveTo(180, 120); x.lineTo(280, 120); x.stroke();
  x.beginPath(); x.moveTo(320, 250); x.quadraticCurveTo(400, 120, 480, 250); x.stroke();
  x.beginPath(); x.moveTo(310, 250); x.lineTo(490, 250); x.stroke();
  for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(340 + i * 30, 250); x.lineTo(340 + i * 30, 250 - Math.sin((i + 0.5) / 5 * Math.PI) * 100); x.stroke(); }
  x.lineWidth = 2; x.setLineDash([8, 6]);
  x.beginPath(); x.moveTo(60, 300); x.lineTo(280, 300); x.stroke();
  x.setLineDash([]);
  x.fillStyle = '#e0f2fe'; x.font = '600 20px monospace';
  x.fillText('12.0 m', 140, 325);
  x.strokeRect(390, 290, 110, 52);
  x.font = '600 14px monospace'; x.fillText('SITE PLAN', 402, 312); x.fillText('REV B', 402, 332);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

const M = {
  skin: std(0xc98b5e, { roughness: 0.65 }),
  skinShade: std(0xb3784e, { roughness: 0.7 }),
  hair: std(0x1a1410, { roughness: 0.85 }),
  shirt: std(0x93c5fd, { roughness: 0.75 }),
  shirtDark: std(0x60a5fa, { roughness: 0.75 }),
  vest: std(0xff6a13, { roughness: 0.55, emissive: 0x401400, emissiveIntensity: 0.25 }),
  reflect: std(0xe5e7eb, { roughness: 0.15, metalness: 0.85 }),
  pants: std(0x8d7b5a, { roughness: 0.8 }),
  pantsDark: std(0x6f5f43, { roughness: 0.8 }),
  boot: std(0x6b3f1d, { roughness: 0.55 }),
  sole: std(0x1f2937, { roughness: 0.7 }),
  helmet: std(0xfacc15, { roughness: 0.3, metalness: 0.05 }),
  helmetDark: std(0xeab308, { roughness: 0.35 }),
  eye: std(0x111827, { roughness: 0.3 }),
  white: std(0xffffff, { roughness: 0.3 }),
  mouth: std(0x7f1d1d, { roughness: 0.5 }),
  cheek: std(0xf9a8a8, { transparent: true, opacity: 0.45 }),
  bp: std(0x1d4ed8, { roughness: 0.7 }),
  bpEdge: std(0xdbeafe, { roughness: 0.7 }),
  tape: std(0xfacc15, { roughness: 0.4 }),
  tapeCase: std(0x1f2937, { roughness: 0.4 }),
  metal: std(0x9ca3af, { roughness: 0.3, metalness: 0.8 }),
  tripod: std(0xf59e0b, { roughness: 0.5 }),
  instrument: std(0xf8fafc, { roughness: 0.35 }),
  lens: std(0x0f172a, { roughness: 0.1, metalness: 0.5 }),
  cone: std(0xf97316, { roughness: 0.5 }),
  coneBand: std(0xffffff, { roughness: 0.3 }),
  brick: std(0xb45309, { roughness: 0.85 }),
  brick2: std(0x9a3412, { roughness: 0.85 }),
  ground: std(0xa8a29e, { roughness: 0.95 }),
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
const lathe = (pts, mat, seg = 40) => new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg), mat);

// ---------------- the engineer ----------------
function buildPerson() {
  const root = new THREE.Group();
  const body = pivot(root, 0, 0.7, 0);
  const j = { root, body };

  // legs: khaki work trousers, safety boots
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const hip = pivot(body, 0.1 * s, 0, 0);
    hip.add(mesh(new THREE.CapsuleGeometry(0.09, 0.2, 8, 16), M.pants, { y: -0.16 }));
    hip.add(mesh(new THREE.BoxGeometry(0.03, 0.08, 0.06), M.pantsDark, { x: 0.085 * s, y: -0.2, z: 0.0 }));   // side pocket
    const knee = pivot(hip, 0, -0.33, 0);
    knee.add(mesh(new THREE.CapsuleGeometry(0.082, 0.2, 8, 16), M.pants, { y: -0.13 }));
    const foot = pivot(knee, 0, -0.31, 0);
    foot.add(mesh(new THREE.CylinderGeometry(0.075, 0.08, 0.08, 18), M.boot, { y: 0.035 }));            // boot shaft
    foot.add(mesh(new THREE.SphereGeometry(0.09, 20, 14), M.boot, { z: 0.05, sy: 0.6, sz: 1.45 }));
    foot.add(mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.025, 20), M.sole, { y: -0.04, z: 0.05, sz: 1.45 }));
    j['hip' + side] = hip;
    j['knee' + side] = knee;
  }

  // torso: blue shirt with a hi-vis vest on top
  const torso = pivot(body, 0, 0.02, 0);
  j.torso = torso;
  torso.add(lathe([[0.25, -0.1], [0.255, 0.05], [0.255, 0.25], [0.25, 0.36], [0.22, 0.43], [0.15, 0.5], [0.08, 0.535], [0, 0.535]], M.shirt, 44));
  // collar
  for (const s of [1, -1]) torso.add(mesh(new THREE.BoxGeometry(0.07, 0.04, 0.012), M.shirtDark, { x: 0.05 * s, y: 0.5, z: 0.1, ry: 0.5 * s, rz: 0.4 * s, rx: -0.5 }));
  // vest: slightly bigger shell, open at the front
  const vest = lathe([[0.268, -0.08], [0.272, 0.05], [0.272, 0.25], [0.266, 0.36], [0.236, 0.43], [0.16, 0.5], [0.1, 0.52]], M.vest, 44);
  vest.geometry = new THREE.LatheGeometry([[0.268, -0.08], [0.272, 0.05], [0.272, 0.25], [0.266, 0.36], [0.236, 0.43], [0.16, 0.5], [0.1, 0.52]].map(([r, y]) => new THREE.Vector2(r, y)), 44, Math.PI / 2 + 0.28, Math.PI * 2 - 0.56);
  vest.material = vest.material.clone();
  vest.material.side = THREE.DoubleSide;
  torso.add(vest);
  // reflective stripes round the vest + over the shoulders
  for (const y of [0.04, 0.2]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.274, 0.016, 6, 44, Math.PI * 2 - 0.62), M.reflect);
    band.rotation.set(Math.PI / 2, 0, Math.PI / 2 + 0.31);
    band.position.y = y;
    band.scale.set(1, 1, 0.5);
    torso.add(band);
  }
  for (const s of [1, -1]) torso.add(mesh(new THREE.BoxGeometry(0.03, 0.2, 0.012), M.reflect, { x: 0.12 * s, y: 0.32, z: 0.235, rz: -0.12 * s, rx: -0.25 }));
  // pocket with a pen, ID badge
  torso.add(mesh(new THREE.BoxGeometry(0.08, 0.06, 0.012), M.helmetDark, { x: -0.16, y: 0.13, z: 0.255, ry: -0.45 }));
  torso.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.08, 8), M.sole, { x: -0.15, y: 0.17, z: 0.262 }));
  torso.add(mesh(new THREE.BoxGeometry(0.06, 0.08, 0.008), M.white, { x: 0.15, y: 0.27, z: 0.24, ry: 0.4 }));
  torso.add(mesh(new THREE.BoxGeometry(0.06, 0.02, 0.01), M.shirtDark, { x: 0.15, y: 0.3, z: 0.244, ry: 0.4 }));
  // belt
  torso.add(mesh(new THREE.TorusGeometry(0.252, 0.016, 8, 44), M.boot, { y: -0.09, rx: Math.PI / 2 }));
  torso.add(mesh(new THREE.BoxGeometry(0.05, 0.035, 0.02), M.metal, { y: -0.09, z: 0.255 }));

  // arms: rolled-up shirt sleeves
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const sh = pivot(torso, 0.27 * s, 0.3, 0);
    sh.rotation.z = 0.12 * s;
    sh.add(mesh(new THREE.SphereGeometry(0.09, 20, 16), M.vest, { y: -0.01 }));
    sh.add(mesh(new THREE.CapsuleGeometry(0.068, 0.18, 8, 16), M.shirt, { y: -0.15 }));
    sh.add(mesh(new THREE.TorusGeometry(0.068, 0.018, 8, 20), M.shirtDark, { y: -0.27, rx: Math.PI / 2 }));   // rolled cuff
    const el = pivot(sh, 0, -0.3, 0);
    el.add(mesh(new THREE.CapsuleGeometry(0.056, 0.18, 8, 16), M.skin, { y: -0.12 }));
    if (side === 'L') el.add(mesh(new THREE.TorusGeometry(0.052, 0.012, 8, 20), M.sole, { y: -0.21, rx: Math.PI / 2 }));   // watch
    const hand = pivot(el, 0, -0.3, 0);
    hand.add(mesh(new THREE.SphereGeometry(0.064, 18, 14), M.skin, { sy: 1.1 }));
    hand.add(mesh(new THREE.SphereGeometry(0.028, 12, 10), M.skin, { x: 0.05 * -s, y: 0.02, z: 0.03 }));
    j['sh' + side] = sh;
    j['el' + side] = el;
    j['hand' + side] = hand;
  }

  // head
  torso.add(mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 16), M.skin, { y: 0.55 }));
  const neck = pivot(torso, 0, 0.57, 0);
  const head = pivot(neck, 0, 0.17, 0);
  Object.assign(j, { neck, head });
  head.add(mesh(new THREE.SphereGeometry(0.195, 36, 28), M.skin, { sy: 1.04 }));
  head.add(mesh(new THREE.SphereGeometry(0.16, 28, 20), M.skin, { y: -0.06, z: 0.02 }));
  for (const s of [1, -1]) head.add(mesh(new THREE.SphereGeometry(0.042, 14, 12), M.skinShade, { x: 0.19 * s, y: -0.01, sz: 0.55 }));
  // short hair showing under the hard hat
  head.add(mesh(new THREE.SphereGeometry(0.2, 32, 16, Math.PI - 0.4, Math.PI + 0.8, Math.PI * 0.3, Math.PI * 0.25), M.hair, { sx: 1.02, sz: 1.02 }));
  for (const s of [1, -1]) head.add(mesh(new THREE.BoxGeometry(0.022, 0.06, 0.035), M.hair, { x: 0.188 * s, y: 0.03, z: 0.06 }));
  // eyes, brows, nose, mustache, smile
  const eyes = [];
  for (const s of [1, -1]) {
    const e = mesh(new THREE.SphereGeometry(0.028, 16, 12), M.eye, { x: 0.07 * s, y: 0.015, z: 0.175, sy: 1.2 });
    e.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), M.white, { x: 0.01, y: 0.012, z: 0.024 }));
    head.add(e);
    eyes.push(e);
  }
  j.eyes = eyes;
  const brows = [];
  for (const s of [1, -1]) {
    const b = mesh(new THREE.CapsuleGeometry(0.01, 0.05, 4, 8), M.hair, { x: 0.07 * s, y: 0.07, z: 0.183, rz: Math.PI / 2 - 0.1 * s });
    head.add(b);
    brows.push(b);
  }
  j.brows = brows;
  head.add(mesh(new THREE.SphereGeometry(0.026, 12, 10), M.skinShade, { y: -0.03, z: 0.195 }));
  head.add(mesh(new THREE.CapsuleGeometry(0.014, 0.07, 4, 10), M.hair, { y: -0.068, z: 0.183, rz: Math.PI / 2, sy: 1.0 }));    // mustache
  for (const s of [1, -1]) head.add(mesh(new THREE.CircleGeometry(0.03, 16), M.cheek, { x: 0.115 * s, y: -0.05, z: 0.165, ry: 0.55 * s }));
  const smile = mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20, Math.PI), M.mouth, { y: -0.092, z: 0.175, rz: Math.PI, rx: -0.2 });
  const mouthO = mesh(new THREE.SphereGeometry(0.024, 12, 10), M.mouth, { y: -0.1, z: 0.18, sz: 0.4 });
  mouthO.visible = false;
  head.add(smile, mouthO);
  Object.assign(j, { smile, mouthO });

  // yellow hard hat with brim and ridge
  const hat = pivot(head, 0, 0.055, -0.005);
  hat.rotation.x = -0.08;
  hat.add(mesh(new THREE.SphereGeometry(0.215, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5), M.helmet, { sy: 0.88 }));
  hat.add(mesh(new THREE.CylinderGeometry(0.25, 0.255, 0.018, 40), M.helmet, { y: 0.0, z: 0.025, sz: 1.08 }));
  hat.add(mesh(new THREE.CylinderGeometry(0.11, 0.2, 0.03, 30, 1, false, -0.6, 1.2), M.helmet, { y: 0.003, z: 0.06, rx: 0, sz: 1.6 })); // peak
  hat.add(mesh(new THREE.TorusGeometry(0.2, 0.018, 8, 40, Math.PI), M.helmetDark, { y: 0.0, rx: 0, ry: Math.PI / 2, rz: Math.PI / 2, sx: 0.9 }));  // ridge
  hat.add(mesh(new THREE.CircleGeometry(0.04, 20), M.white, { y: 0.11, z: 0.165, rx: -0.6 }));          // sticker
  j.hat = hat;

  // ---- props ----
  // rolled blueprints tucked in the left hand
  const roll = new THREE.Group();
  roll.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 18), M.bp));
  for (const y of [-0.21, 0.21]) roll.add(mesh(new THREE.CircleGeometry(0.035, 18), M.bpEdge, { y, rx: y > 0 ? -Math.PI / 2 : Math.PI / 2 }));
  roll.add(mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 18), M.bpEdge, { y: 0.08, rx: Math.PI / 2 }));
  roll.position.set(0.0, -0.02, 0.04);
  roll.rotation.set(0.25, 0, 0.15);
  j.handL.add(roll);
  j.roll = roll;
  // open blueprint held in front
  const sheet = mesh(new THREE.PlaneGeometry(0.5, 0.35), new THREE.MeshStandardMaterial({ map: blueprintTexture(), roughness: 0.7, side: THREE.DoubleSide }), { y: 0.12, z: 0.44, rx: -1.0 });
  sheet.visible = false;
  torso.add(sheet);
  j.sheet = sheet;
  // measuring tape: case in the left hand, strip pulled by the right hand
  const tapeCase = new THREE.Group();
  tapeCase.add(mesh(new THREE.BoxGeometry(0.07, 0.07, 0.04), M.tapeCase));
  tapeCase.add(mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.042, 18), M.tape, { rx: Math.PI / 2 }));
  tapeCase.position.set(0, -0.04, 0.03);
  tapeCase.visible = false;
  j.handL.add(tapeCase);
  j.tapeCase = tapeCase;
  const strip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.008, 0.028), M.tape);
  strip.visible = false;
  root.add(strip);
  j.strip = strip;
  return j;
}

// ---------------- the little site ----------------
function buildTripod() {
  const g = new THREE.Group();
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const leg = pivot(g, 0, 0.62, 0);
    leg.rotation.set(Math.cos(a) * 0.32, 0, Math.sin(a) * 0.32);
    leg.add(mesh(new THREE.CylinderGeometry(0.012, 0.009, 0.66, 8), M.tripod, { y: -0.33 }));
    leg.add(mesh(new THREE.ConeGeometry(0.012, 0.04, 8), M.metal, { y: -0.68, rx: Math.PI }));
  }
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 20), M.metal, { y: 0.63 }));
  // total station on top
  const head = pivot(g, 0, 0.66, 0);
  head.add(mesh(new THREE.BoxGeometry(0.12, 0.05, 0.1), M.instrument, { y: 0.03 }));
  for (const s of [1, -1]) head.add(mesh(new THREE.BoxGeometry(0.02, 0.12, 0.06), M.instrument, { x: 0.06 * s, y: 0.1 }));
  head.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.16, 18), M.instrument, { y: 0.12, rx: Math.PI / 2 }));
  head.add(mesh(new THREE.CircleGeometry(0.03, 16), M.lens, { y: 0.12, z: 0.081 }));
  head.add(mesh(new THREE.CircleGeometry(0.03, 16), M.lens, { y: 0.12, z: -0.081, ry: Math.PI }));
  head.add(mesh(new THREE.BoxGeometry(0.06, 0.04, 0.005), M.lens, { y: 0.05, z: -0.051 }));       // screen
  g.userData.head = head;
  return g;
}
function cone() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.16, 0.02, 0.16), M.cone, { y: 0.01 }));
  g.add(mesh(new THREE.ConeGeometry(0.06, 0.24, 20), M.cone, { y: 0.14 }));
  g.add(mesh(new THREE.CylinderGeometry(0.036, 0.047, 0.04, 20), M.coneBand, { y: 0.14 }));
  return g;
}
function bricks() {
  const g = new THREE.Group();
  const geo = new THREE.BoxGeometry(0.12, 0.05, 0.06);
  for (let row = 0; row < 3; row++) {
    for (let i = 0; i < 3 - row; i++) {
      g.add(mesh(geo, (i + row) % 2 ? M.brick : M.brick2, { x: (i - (2 - row) / 2) * 0.125, y: 0.026 + row * 0.052, z: 0 }));
    }
  }
  return g;
}

export function buildCivilEngineer() {
  const root = new THREE.Group();
  // site ground patch
  root.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.02, 48), M.ground, { y: -0.01, sz: 0.55 }));
  const tripod = buildTripod();
  tripod.position.set(0.58, 0, -0.05);
  tripod.rotation.y = -Math.PI / 2;          // eyepiece faces him
  tripod.scale.set(1.25, 1.55, 1.25);        // instrument at eye height
  root.add(tripod);
  const c1 = cone(); c1.position.set(-0.62, 0, 0.12); root.add(c1);
  const c2 = cone(); c2.position.set(-0.78, 0, -0.12); c2.scale.setScalar(0.85); root.add(c2);
  const br = bricks(); br.position.set(-0.55, 0, -0.32); br.rotation.y = 0.3; root.add(br);

  const p = buildPerson();
  root.add(p.root);
  const j = { ...p, root, mover: p.root, tripod };
  j.propNames = ['roll', 'sheet', 'tapeCase', 'strip'];
  j.defaultProps = { roll: true };
  j.autoMoves = ['survey', 'blueprint', 'measure', 'thinking', 'walk', 'blueprint'];
  j.danceMove = 'cheerHat';
  j.walkRange = 0.22;
  j.view = { pos: [0.05, 1.0, 4.4], look: [0.05, 0.8, 0], compactPos: [0.05, 1.0, 4.0], compactLook: [0.05, 0.82, 0] };
  j.shadow = { x: 0, sx: 1.1, sy: 0.5 };
  j.actions = CIVIL_ACTIONS;

  // measuring tape strip stretched between the two hands
  const a = new THREE.Vector3(), b = new THREE.Vector3();
  j.tick = () => {
    if (!p.strip.visible) return;
    p.tapeCase.getWorldPosition(a);
    p.handR.getWorldPosition(b);
    p.root.parent.worldToLocal(a);
    p.root.parent.worldToLocal(b);
    const len = a.distanceTo(b);
    p.strip.position.copy(a).add(b).multiplyScalar(0.5);
    p.strip.scale.set(len, 1, 1);
    p.strip.rotation.set(0, -Math.atan2(b.z - a.z, b.x - a.x), Math.atan2(b.y - a.y, Math.hypot(b.x - a.x, b.z - a.z)));
  };
  return j;
}

// ---------------- the civil engineer's moves ----------------
export const CIVIL_ACTIONS = {
  // steps over to the survey instrument (to his left) and looks through it
  survey: {
    bubble: { icon: 'survey', text: 'Level check' },
    duration: (ctx, s) => { ctx.from = s.x; return 6; },
    pose: (t, ctx, s) => {
      const go = Math.min(1, t / 0.9), back = Math.min(1, Math.max(0, (t - 5.0) / 0.9));
      const k = go * go * (3 - 2 * go) - back * back * (3 - 2 * back);
      s.x = ctx.from + (0.3 - ctx.from) * k;
      const stepping = (t < 0.9 || t > 5.0) ? Math.sin(t * 9) : 0;
      const look = Math.max(0, Math.min(1, (t - 0.9) / 0.5)) * (1 - back);
      return {
        'root.ry': 1.2 * look,                                    // turn to face the tripod
        'hipL.x': -stepping * 0.35, 'hipR.x': stepping * 0.35,
        'torso.rx': 0.28 * look, 'neck.rx': 0.12 * look,
        'shL.x': -1.15 * look, 'shL.z': 0.1, 'elL.x': -0.6 * look,      // hand on the instrument
        'shR.x': -0.9 * look, 'shR.z': -0.1, 'elR.x': -0.9 * look,
        'kneeL.x': 0.12 * look, 'kneeR.x': 0.12 * look, 'body.py': 0.7 - 0.01 * look,
      };
    },
  },
  // unrolls the blueprint and reads it
  blueprint: {
    bubble: { icon: 'blueprint', text: 'Site plan' },
    props: { sheet: true, roll: false },
    duration: () => 5.5,
    pose: (t) => ({
      'shL.x': -1.05, 'shL.z': -0.32, 'elL.x': -0.5,
      'shR.x': -1.05, 'shR.z': 0.32, 'elR.x': -0.5,
      'neck.rx': 0.38, 'neck.ry': Math.sin(t * 0.9) * 0.18,
      'torso.rx': 0.05,
    }),
  },
  // pulls out the measuring tape
  measure: {
    bubble: { icon: 'ruler', text: '12 metres' },
    props: { tapeCase: true, strip: true, roll: false },
    duration: () => 5,
    pose: (t) => {
      const pull = Math.min(1, t / 1.5);
      return {
        'shL.x': -0.7, 'shL.z': 0.1, 'elL.x': -1.0,
        'shR.x': -0.6, 'shR.z': -0.25 - pull * 1.1, 'elR.x': -0.2 - (1 - pull) * 0.8,
        'neck.ry': -0.35 * pull, 'neck.rx': 0.12,
        'torso.ry': -0.1 * pull,
      };
    },
  },
  // when the timer ends: lifts his hard hat and cheers
  cheerHat: {
    bubble: { icon: 'party', text: 'Project done!' },
    mouth: 'o',
    duration: () => 6,
    fx: (t, doc) => { if (doc.hat) doc.hat.position.y = 0.055 + Math.max(0, Math.sin(t * Math.PI * 1.2)) * 0.12; },
    pose: (t) => {
      const up = Math.max(0, Math.sin(t * Math.PI * 1.2));
      return {
        'shR.x': -0.2, 'shR.z': -2.6, 'elR.z': -0.4, 'elR.x': -0.3,      // hand up at the hat
        'shL.x': -0.3, 'shL.z': 1.2 + up * 0.8, 'elL.z': 0.4,
        'body.py': 0.7 + up * 0.06, 'neck.rx': -0.15,
      };
    },
  },
  // shared 'wave' is used for tab switches; this resets the hat if it moved
  idle: {
    duration: () => 4 + Math.random() * 2,
    fx: (t, doc) => { if (doc.hat) doc.hat.position.y = 0.055; },
    pose: (t) => ({
      'body.py': 0.7 + Math.sin(t * 2.2) * 0.004,
      'torso.rx': Math.sin(t * 2.2) * 0.02,
      'neck.ry': Math.sin(t * 0.55) * 0.22,
      'shL.z': 0.14, 'shR.z': -0.14,
    }),
  },
};
