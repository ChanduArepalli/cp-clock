// "Dental Clinic · with Patient": the detailed dentist treating a patient
// with a toothache, who is reclining in a dental chair.
// The dentist uses the normal joint names; the patient's joints are
// prefixed with "p_" so moves can animate both at once.
import * as THREE from 'three';
import { buildDentist } from './dentist.js';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const M = {
  skin: std(0xb97a4e, { roughness: 0.65 }),
  skinShade: std(0xa2663e, { roughness: 0.7 }),
  swell: std(0xd98f73, { roughness: 0.6 }),
  hair: std(0x111111, { roughness: 0.85 }),
  tee: std(0xf97316, { roughness: 0.8 }),
  teeDark: std(0xc2410c, { roughness: 0.8 }),
  jeans: std(0x2563eb, { roughness: 0.85 }),
  jeansDark: std(0x1d4ed8, { roughness: 0.85 }),
  sneaker: std(0xef4444, { roughness: 0.5 }),
  sole: std(0xf8fafc, { roughness: 0.5 }),
  bib: std(0x93c5fd, { roughness: 0.9, side: THREE.DoubleSide }),
  chain: std(0xcbd5e1, { roughness: 0.2, metalness: 0.9 }),
  bandage: std(0xfafafa, { roughness: 0.9 }),
  eye: std(0x111111, { roughness: 0.3 }),
  shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  mouth: std(0x5b0f1a, { roughness: 0.6 }),
  teeth: std(0xffffff, { roughness: 0.3 }),
  tear: new THREE.MeshPhysicalMaterial({ color: 0x7dd3fc, roughness: 0.05, transparent: true, opacity: 0.85 }),
  // chair
  upholstery: std(0x64748b, { roughness: 0.55 }),
  upholsteryDark: std(0x475569, { roughness: 0.6 }),
  plastic: std(0xf1f5f9, { roughness: 0.35 }),
  chrome: std(0xd1d5db, { roughness: 0.15, metalness: 1 }),
  lampGlow: new THREE.MeshBasicMaterial({ color: 0xfffbeb }),
  water: new THREE.MeshPhysicalMaterial({ color: 0x67e8f9, roughness: 0.05, transparent: true, opacity: 0.7 }),
  steel: std(0xe5e7eb, { roughness: 0.2, metalness: 0.95 }),
  drill: std(0xf8fafc, { roughness: 0.25, metalness: 0.3 }),
  drillRing: std(0x38bdf8, { roughness: 0.3 }),
  tooth: new THREE.MeshPhysicalMaterial({ color: 0xfdfdfb, roughness: 0.2, clearcoat: 1 }),
  toothBad: std(0x713f12, { roughness: 0.6 }),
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
function rbox(w, h, d, r = 0.04) {
  // rounded box via a capsule-ish extrude
  const shape = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y); shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r); shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h); shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r); shape.quadraticCurveTo(x, y, x + r, y);
  const g = new THREE.ExtrudeGeometry(shape, { depth: d - r, bevelEnabled: true, bevelSize: r * 0.6, bevelThickness: r * 0.5, bevelSegments: 3, curveSegments: 6 });
  g.translate(0, 0, -(d - r) / 2);
  return g;
}

// ---------------- patient ----------------
function buildPatient() {
  const root = new THREE.Group();
  const body = pivot(root, 0, 0.62, 0);
  const j = { root, body };

  // legs in jeans + sneakers
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const hip = pivot(body, 0.1 * s, 0, 0);
    hip.add(mesh(new THREE.CapsuleGeometry(0.088, 0.2, 8, 16), M.jeans, { y: -0.16 }));
    const knee = pivot(hip, 0, -0.33, 0);
    knee.add(mesh(new THREE.CapsuleGeometry(0.08, 0.2, 8, 16), M.jeans, { y: -0.14 }));
    knee.add(mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 20), M.jeansDark, { y: -0.26, rx: Math.PI / 2 }));
    const foot = pivot(knee, 0, -0.31, 0);
    foot.add(mesh(new THREE.SphereGeometry(0.085, 20, 14), M.sneaker, { z: 0.05, sy: 0.65, sz: 1.5 }));
    j['hip' + side] = hip;
    j['knee' + side] = knee;
    j['foot' + side] = foot;
  }
  // hips, so the t-shirt and jeans join smoothly
  body.add(mesh(new THREE.SphereGeometry(0.2, 28, 18), M.jeans, { y: -0.01, sx: 1.18, sy: 0.62, sz: 0.95 }));
  body.add(mesh(new THREE.TorusGeometry(0.235, 0.018, 8, 36), M.jeansDark, { y: 0.03, rx: Math.PI / 2, sy: 0.82 }));

  // torso in an orange t-shirt
  const torso = pivot(body, 0, 0.02, 0);
  j.torso = torso;
  torso.add(mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.5, 28), M.tee, { y: 0.17 }));
  torso.add(mesh(new THREE.SphereGeometry(0.26, 28, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), M.tee, { y: -0.08, sy: 0.35 }));   // rounded hem
  torso.add(mesh(new THREE.TorusGeometry(0.255, 0.014, 8, 36), M.teeDark, { y: -0.075, rx: Math.PI / 2 }));
  torso.add(mesh(new THREE.SphereGeometry(0.24, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.tee, { y: 0.42, sy: 0.45 }));
  torso.add(mesh(new THREE.TorusGeometry(0.075, 0.012, 8, 20), M.teeDark, { y: 0.52, rx: Math.PI / 2 }));
  // dental bib with chain clip
  torso.add(mesh(new THREE.PlaneGeometry(0.34, 0.24), M.bib, { y: 0.34, z: 0.245, rx: -0.15 }));
  torso.add(mesh(new THREE.TorusGeometry(0.13, 0.005, 6, 32, Math.PI), M.chain, { y: 0.47, z: 0.1, rx: -1.1 }));

  // arms (t-shirt sleeves, bare forearms)
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const sh = pivot(torso, 0.26 * s, 0.3, 0);
    sh.rotation.z = 0.12 * s;
    sh.add(mesh(new THREE.SphereGeometry(0.095, 20, 16), M.tee, { y: -0.02 }));
    sh.add(mesh(new THREE.CylinderGeometry(0.092, 0.088, 0.13, 20), M.tee, { y: -0.07 }));
    sh.add(mesh(new THREE.CapsuleGeometry(0.06, 0.2, 8, 16), M.skin, { y: -0.17 }));
    const el = pivot(sh, 0, -0.3, 0);
    el.add(mesh(new THREE.CapsuleGeometry(0.056, 0.2, 8, 16), M.skin, { y: -0.13 }));
    const hand = pivot(el, 0, -0.3, 0);
    hand.add(mesh(new THREE.SphereGeometry(0.065, 18, 14), M.skin, { sy: 1.1 }));
    j['sh' + side] = sh;
    j['el' + side] = el;
  }

  // head
  torso.add(mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 16), M.skin, { y: 0.53 }));
  const neck = pivot(torso, 0, 0.56, 0);
  const head = pivot(neck, 0, 0.17, 0);
  Object.assign(j, { neck, head });
  head.add(mesh(new THREE.SphereGeometry(0.2, 32, 24), M.skin));
  for (const s of [1, -1]) head.add(mesh(new THREE.SphereGeometry(0.042, 14, 12), M.skinShade, { x: 0.192 * s, y: -0.01, sz: 0.55 }));
  // short black hair with a tuft
  head.add(mesh(new THREE.SphereGeometry(0.208, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), M.hair, { y: 0.02, rx: -0.2 }));
  head.add(mesh(new THREE.ConeGeometry(0.05, 0.09, 10), M.hair, { y: 0.21, z: 0.06, rx: 0.5 }));
  // swollen right cheek
  const swell = mesh(new THREE.SphereGeometry(0.09, 20, 16), M.swell, { x: -0.13, y: -0.06, z: 0.09 });
  head.add(swell);
  j.swell = swell;
  // toothache bandage: under the chin, up the cheeks, bow on top
  head.add(mesh(new THREE.TorusGeometry(0.225, 0.03, 10, 40), M.bandage, { y: -0.01, sx: 1.0, sy: 1.08, sz: 1.6 }));
  head.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), M.bandage, { x: 0.05, y: 0.25, sx: 1.4, sy: 0.6, rz: 0.5 }));
  head.add(mesh(new THREE.SphereGeometry(0.05, 14, 10), M.bandage, { x: -0.05, y: 0.25, sx: 1.4, sy: 0.6, rz: -0.5 }));
  head.add(mesh(new THREE.SphereGeometry(0.022, 10, 8), M.bandage, { y: 0.245 }));
  // eyes, worried brows, tear
  const eyes = [];
  for (const s of [1, -1]) {
    const e = mesh(new THREE.SphereGeometry(0.028, 16, 12), M.eye, { x: 0.07 * s, y: 0.02, z: 0.178, sy: 1.3 });
    e.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), M.shine, { x: 0.01, y: 0.012, z: 0.024 }));
    head.add(e);
    eyes.push(e);
  }
  j.eyes = eyes;
  const brows = [];
  for (const s of [1, -1]) {
    const b = mesh(new THREE.CapsuleGeometry(0.009, 0.05, 4, 8), M.hair, { x: 0.07 * s, y: 0.085, z: 0.185, rz: Math.PI / 2 + 0.45 * s });
    head.add(b);
    brows.push(b);
  }
  j.brows = brows;
  const tear = mesh(new THREE.SphereGeometry(0.016, 12, 10), M.tear, { x: 0.085, y: -0.035, z: 0.18, sy: 1.5 });
  head.add(tear);
  j.tear = tear;
  head.add(mesh(new THREE.SphereGeometry(0.024, 12, 10), M.skinShade, { y: -0.035, z: 0.2 }));
  // three mouths: hurting, open wide, happy
  const frown = mesh(new THREE.TorusGeometry(0.04, 0.01, 8, 20, Math.PI), M.mouth, { x: 0.02, y: -0.1, z: 0.175, rx: -0.2 });
  const open = new THREE.Group();
  open.add(mesh(new THREE.CircleGeometry(0.042, 24), M.mouth, { sy: 1.15 }));
  open.add(mesh(new THREE.BoxGeometry(0.05, 0.012, 0.004), M.teeth, { y: 0.034, z: 0.002 }));
  open.position.set(0.01, -0.1, 0.185);
  open.rotation.x = -0.25;
  const happy = mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 20, Math.PI), M.mouth, { y: -0.085, z: 0.18, rz: Math.PI, rx: -0.2 });
  head.add(frown, open, happy);
  j.mouths = { frown, open, happy };
  return j;
}

// ---------------- dental chair ----------------
function buildChair() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.3, 0.34, 0.05, 32), M.plastic, { y: 0.025 }));
  g.add(mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.42, 20), M.chrome, { y: 0.26 }));
  g.add(mesh(rbox(0.56, 0.12, 0.56, 0.05), M.plastic, { y: 0.47 }));            // seat shell
  g.add(mesh(rbox(0.5, 0.07, 0.5, 0.04), M.upholstery, { y: 0.55 }));           // cushion
  // reclined backrest + headrest
  const back = pivot(g, 0, 0.55, -0.26);
  back.rotation.x = -1.0;
  back.add(mesh(rbox(0.54, 0.74, 0.1, 0.05), M.plastic, { y: 0.37, z: -0.07 }));
  back.add(mesh(rbox(0.48, 0.68, 0.07, 0.04), M.upholstery, { y: 0.37, z: -0.0 }));
  back.add(mesh(rbox(0.3, 0.14, 0.09, 0.04), M.upholsteryDark, { y: 0.82, z: 0.0 }));
  back.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.1, 10), M.chrome, { y: 0.76, z: -0.05 }));
  // leg rest
  const leg = pivot(g, 0, 0.53, 0.26);
  leg.rotation.x = 0.28;
  leg.add(mesh(rbox(0.5, 0.08, 0.62, 0.04), M.plastic, { z: 0.31 }));
  leg.add(mesh(rbox(0.44, 0.06, 0.58, 0.03), M.upholstery, { y: 0.05, z: 0.31 }));
  // armrests
  for (const s of [1, -1]) {
    g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.16, 10), M.chrome, { x: 0.31 * s, y: 0.6, z: 0.08 }));
    g.add(mesh(rbox(0.08, 0.05, 0.36, 0.025), M.upholsteryDark, { x: 0.31 * s, y: 0.69, z: 0.06 }));
  }
  // overhead lamp on a stand
  g.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.35, 12), M.chrome, { x: 0.42, y: 0.72, z: -0.42 }));
  g.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.45, 12), M.chrome, { x: 0.22, y: 1.4, z: -0.42, rz: Math.PI / 2 }));
  const lamp = pivot(g, 0.0, 1.36, -0.42);
  lamp.rotation.set(0.6, 0, 0);
  lamp.add(mesh(rbox(0.22, 0.08, 0.13, 0.035), M.plastic));
  lamp.add(mesh(new THREE.PlaneGeometry(0.17, 0.08), M.lampGlow, { y: -0.041, rx: Math.PI / 2 }));
  // spittoon with a little water fountain
  g.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.22, 10), M.chrome, { x: -0.42, y: 0.62, z: -0.18 }));
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.05, 0.06, 20, 1, true), M.plastic, { x: -0.42, y: 0.75, z: -0.18 }));
  g.add(mesh(new THREE.CircleGeometry(0.07, 20), M.water, { x: -0.42, y: 0.765, z: -0.18, rx: -Math.PI / 2 }));
  // instrument tray
  g.add(mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.45, 10), M.chrome, { x: 0.52, y: 0.62, z: -0.1 }));
  g.add(mesh(rbox(0.2, 0.025, 0.26, 0.012), M.steel, { x: 0.52, y: 0.86, z: -0.1 }));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 8), M.steel, { x: 0.46 + i * 0.04, y: 0.88, z: -0.1, rx: Math.PI / 2 }));
  return g;
}

// ---------------- dentist's extra tools ----------------
function buildDrill() {
  const t = new THREE.Group();
  t.add(mesh(new THREE.CylinderGeometry(0.016, 0.02, 0.2, 14), M.drill, { y: -0.08 }));
  t.add(mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 14), M.drillRing, { y: -0.02, rx: Math.PI / 2 }));
  t.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.05, 12), M.drill, { y: -0.19, z: 0.015, rx: 0.6 }));
  t.add(mesh(new THREE.CylinderGeometry(0.003, 0.003, 0.03, 6), M.steel, { y: -0.21, z: 0.045, rx: Math.PI / 2 }));
  t.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), std(0x94a3b8), { y: 0.06 }));     // hose
  t.position.set(0, -0.03, 0.02);
  return t;
}
function buildPliers() {
  const t = new THREE.Group();
  t.add(mesh(new THREE.BoxGeometry(0.014, 0.18, 0.01), M.steel, { x: 0.012, y: -0.08, rz: 0.06 }));
  t.add(mesh(new THREE.BoxGeometry(0.014, 0.18, 0.01), M.steel, { x: -0.012, y: -0.08, rz: -0.06 }));
  t.add(mesh(new THREE.BoxGeometry(0.03, 0.05, 0.012), M.steel, { y: -0.19 }));
  const pulled = new THREE.Group();
  pulled.add(mesh(new THREE.SphereGeometry(0.03, 14, 12), M.tooth, { sy: 0.8 }));
  pulled.add(mesh(new THREE.SphereGeometry(0.012, 8, 6), M.toothBad, { x: 0.01, y: -0.015, z: 0.022 }));
  pulled.add(mesh(new THREE.ConeGeometry(0.012, 0.04, 8), M.tooth, { x: -0.012, y: 0.03 }));
  pulled.add(mesh(new THREE.ConeGeometry(0.012, 0.04, 8), M.tooth, { x: 0.012, y: 0.03 }));
  pulled.position.y = -0.235;
  pulled.rotation.x = Math.PI;
  t.add(pulled);
  t.position.set(0, -0.03, 0.02);
  return { t, pulled };
}

// ---------------- the scene ----------------
export function buildClinic() {
  const d = buildDentist();
  const p = buildPatient();
  const root = new THREE.Group();          // whole scene (driven like a character root)
  const stage = new THREE.Group();
  stage.scale.setScalar(0.78);
  stage.position.set(-0.05, 0, 0);
  root.add(stage);

  const chairSpot = new THREE.Group();
  chairSpot.position.set(0.32, 0, 0.05);
  chairSpot.rotation.y = 0.95;
  stage.add(chairSpot);
  chairSpot.add(buildChair());
  p.root.position.set(0, 0, 0.05);
  chairSpot.add(p.root);

  d.root.position.set(-0.62, 0, -0.32);
  d.root.rotation.y = 1.05;                // facing the patient's head
  stage.add(d.root);

  const drill = buildDrill();
  drill.visible = false;
  d.handR.add(drill);
  const pl = buildPliers();
  pl.t.visible = false;
  d.handR.add(pl.t);

  const j = { ...d, root };
  // patient joints with the p_ prefix
  for (const k of ['body', 'torso', 'neck', 'head', 'shL', 'elL', 'shR', 'elR', 'hipL', 'kneeL', 'hipR', 'kneeR', 'footL', 'footR']) j['p_' + k] = p[k];
  j.patient = p;
  j.eyes = [...d.eyes, ...p.eyes];
  j.brows = [...d.brows, ...p.brows];
  j.drill = drill;
  j.pliers = pl.t;
  j.pulledTooth = pl.pulled;
  j.propNames = [...d.propNames, 'drill', 'pliers'];
  j.autoMoves = ['ouch', 'exam', 'drill', 'pull', 'ouch', 'exam'];
  j.danceMove = 'cheer';
  j.walks = false;
  j.view = { pos: [0.05, 1.0, 4.4], look: [0.05, 0.72, 0], compactPos: [0.05, 0.95, 3.35], compactLook: [0.05, 0.68, 0] };
  j.shadow = { x: 0.05, sx: 2.0, sy: 0.75 };

  // patient's resting pose: reclined in the chair, hand on the sore cheek
  j.extraRest = {
    'p_body.py': 0.69, 'p_torso.rx': -0.95, 'p_torso.rz': 0, 'p_neck.rx': 0.45, 'p_neck.rz': -0.1, 'p_neck.ry': 0,
    'p_shR.x': -0.25, 'p_shR.z': 0.95, 'p_elR.x': -2.2,
    'p_shL.x': -0.1, 'p_shL.z': 0.32, 'p_elL.x': -0.55, 'p_elL.z': 0,
    'p_hipL.x': -1.5, 'p_kneeL.x': 0.22, 'p_footL.x': 0.5,
    'p_hipR.x': -1.5, 'p_kneeR.x': 0.22, 'p_footR.x': 0.5,
  };

  // patient choreography for each move: extra pose channels + face
  j.extraPose = (name, t) => {
    const hurt = { mouth: 'frown', tear: true, swell: 1 };
    switch (name) {
      case 'exam':
        return { face: { mouth: 'open', swell: 1 }, pose: {
          'p_shR.x': -0.1, 'p_shR.z': -0.32, 'p_elR.x': -0.55, 'p_neck.rx': 0.35, 'p_neck.ry': -0.35 } };
      case 'drill':
        return { face: { mouth: 'open', swell: 1, tear: true }, pose: {
          'p_shR.x': -0.1, 'p_shR.z': -0.32, 'p_elR.x': -0.55, 'p_neck.ry': -0.35,
          'p_body.py': 0.69 + Math.sin(t * 60) * 0.004,
          // nervous feet wiggling (stays on the leg rest)
          'p_footL.x': 0.5 + Math.sin(t * 9) * 0.3, 'p_footR.x': 0.5 - Math.sin(t * 9) * 0.3 } };
      case 'pull': {
        const yanked = t > 2.6;
        return { face: { mouth: yanked ? 'happy' : 'open', swell: yanked ? 0.35 : 1, tear: !yanked }, pose: {
          'p_shR.x': -0.1, 'p_shR.z': -0.32, 'p_elR.x': -0.55,
          'p_neck.ry': -0.35 + (t > 1.6 && !yanked ? Math.sin(t * 14) * 0.15 : 0),
          'p_neck.rx': 0.45 - (t > 1.6 && !yanked ? 0.15 : 0),
          ...(yanked ? { 'p_shL.x': -1.5, 'p_shL.z': 0.3, 'p_elL.x': -0.4 } : {}) } };
      }
      case 'cheer':
        return { face: { mouth: 'happy', swell: 0.35 }, pose: {
          'p_shL.z': 2.6 + Math.sin(t * 8) * 0.25, 'p_shR.z': -2.6 - Math.sin(t * 8) * 0.25,
          'p_shL.x': 0, 'p_shR.x': 0, 'p_elL.x': -0.2, 'p_elR.x': -0.2,
          'p_neck.rz': Math.sin(t * 8) * 0.12 } };
      case 'wave':
        return { face: { mouth: 'happy', swell: 1 }, pose: {
          'p_shL.z': 2.4, 'p_shL.x': -0.2, 'p_elL.z': 0.4 + Math.sin(t * 12) * 0.4 } };
      default: // idle, ouch, thinking: rocking and holding the cheek
        return { face: hurt, pose: {
          'p_torso.rz': Math.sin(t * 3) * 0.06,
          'p_neck.rz': -0.1 + Math.sin(t * 3) * 0.08,
          ...(name === 'ouch' ? { 'p_shL.x': -0.3, 'p_shL.z': -0.7, 'p_elL.x': -2.1, 'p_neck.rz': -0.15 + Math.sin(t * 6) * 0.12 } : {}) } };
    }
  };
  j.applyFace = (face, k) => {
    const m = face.mouth || 'frown';
    p.mouths.frown.visible = m === 'frown';
    p.mouths.open.visible = m === 'open';
    p.mouths.happy.visible = m === 'happy';
    p.tear.visible = !!face.tear;
    const sw = face.swell ?? 1;
    p.swell.scale.setScalar(THREE.MathUtils.lerp(p.swell.scale.x, sw, k));
  };
  return j;
}
