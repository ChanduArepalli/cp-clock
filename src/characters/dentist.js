// Detailed cartoon dentist built from Three.js shapes.
// Same joint names as doctor.js, so every move works on both characters.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const phys = (color, o = {}) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.15, ...o });

// surgical cap fabric with a tiny tooth print
function capTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#7dd3fc';
  g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#ffffff';
  for (let y = 0; y < 256; y += 40) {
    for (let x = (y / 40) % 2 ? 20 : 0; x < 512; x += 44) {
      // little molar: crown + two roots
      g.beginPath();
      g.moveTo(x + 4, y + 10);
      g.quadraticCurveTo(x + 4, y + 2, x + 11, y + 4);
      g.quadraticCurveTo(x + 14, y + 6, x + 17, y + 4);
      g.quadraticCurveTo(x + 24, y + 2, x + 24, y + 10);
      g.lineTo(x + 21, y + 22);
      g.quadraticCurveTo(x + 19, y + 24, x + 17, y + 18);
      g.lineTo(x + 14, y + 14);
      g.lineTo(x + 11, y + 18);
      g.quadraticCurveTo(x + 9, y + 24, x + 7, y + 22);
      g.closePath();
      g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(2, 1);
  return t;
}

const M = {
  skin: std(0xe8b48f, { roughness: 0.65 }),
  skinShade: std(0xd99a74, { roughness: 0.7 }),
  hair: std(0x3b2417, { roughness: 0.85 }),
  scrubs: std(0x14b8a6, { roughness: 0.75 }),
  scrubsDark: std(0x0f8f82, { roughness: 0.75 }),
  pants: std(0x0f766e, { roughness: 0.8 }),
  under: std(0xf8fafc, { roughness: 0.7 }),
  shoe: std(0xf8fafc, { roughness: 0.35 }),
  sole: std(0x94a3b8, { roughness: 0.6 }),
  glove: std(0x8b9cf9, { roughness: 0.35 }),
  sclera: std(0xffffff, { roughness: 0.2 }),
  iris: std(0x5b3a1f, { roughness: 0.3 }),
  pupil: std(0x0b0b0b, { roughness: 0.2 }),
  shine: new THREE.MeshBasicMaterial({ color: 0xffffff }),
  mouth: std(0x6b1220, { roughness: 0.6 }),
  teeth: phys(0xffffff, { roughness: 0.2 }),
  tongue: std(0xf47b8a, { roughness: 0.6 }),
  cheek: std(0xf9a3a3, { transparent: true, opacity: 0.55 }),
  cap: std(0xffffff, { roughness: 0.85, map: capTexture() }),
  capBand: std(0x38bdf8, { roughness: 0.8 }),
  mask: std(0xbfe6ff, { roughness: 0.9, side: THREE.DoubleSide }),
  maskLoop: std(0xe2e8f0, { roughness: 0.9 }),
  frame: std(0x111827, { roughness: 0.3, metalness: 0.4 }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.18, roughness: 0, metalness: 0, clearcoat: 1 }),
  light: std(0x1f2937, { roughness: 0.3, metalness: 0.6 }),
  lightGlow: new THREE.MeshBasicMaterial({ color: 0xfffbea }),
  metal: std(0xd1d5db, { roughness: 0.15, metalness: 1 }),
  mirror: std(0xf8fafc, { roughness: 0.02, metalness: 1 }),
  watch: std(0x1f2937, { roughness: 0.4 }),
  watchFace: std(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.5 }),
  badge: std(0xffffff, { roughness: 0.4 }),
  badgeBar: std(0x0ea5e9, { roughness: 0.4 }),
  penA: std(0xef4444), penB: std(0x2563eb), penClip: std(0xd1d5db, { metalness: 0.8, roughness: 0.2 }),
  brush: std(0x38bdf8, { roughness: 0.3 }),
  bristle: std(0xffffff, { roughness: 0.9 }),
  tooth: phys(0xfdfdfb, { roughness: 0.18 }),
  toothFace: std(0x1f2937),
  sparkle: new THREE.MeshBasicMaterial({ color: 0xfff7cc }),
  heart: std(0xf43f5e, { emissive: 0x9f1239, emissiveIntensity: 0.3 }),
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
const lathe = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);

// gloved hand with four fingers and a thumb
function buildHand(parent, s) {
  const hand = pivot(parent, 0, -0.3, 0);
  hand.add(mesh(new THREE.CylinderGeometry(0.052, 0.048, 0.04, 20), M.glove, { y: 0.03 }));          // cuff
  hand.add(mesh(new THREE.SphereGeometry(0.058, 24, 18), M.glove, { y: -0.03, sx: 0.75, sy: 1.0, sz: 1.05 })); // palm
  for (let i = 0; i < 4; i++) {
    const f = mesh(new THREE.CapsuleGeometry(0.0145, 0.045, 4, 10), M.glove, {
      x: 0.004 * s, y: -0.09, z: -0.033 + i * 0.022, rx: (i - 1.5) * 0.08, rz: 0.15 * s,
    });
    hand.add(f);
  }
  hand.add(mesh(new THREE.CapsuleGeometry(0.016, 0.04, 4, 10), M.glove, { x: -0.02 * s, y: -0.045, z: 0.055, rx: 0.7, rz: -0.3 * s })); // thumb
  return hand;
}

function buildArm(parent, side) {
  const s = side === 'L' ? 1 : -1;
  const shoulder = pivot(parent, 0.27 * s, 0.30, 0);
  shoulder.rotation.z = 0.12 * s;
  shoulder.add(mesh(new THREE.SphereGeometry(0.1, 24, 18), M.scrubs, { y: -0.02 }));
  // short scrub sleeve with a darker hem
  shoulder.add(mesh(lathe([[0.0, 0.03], [0.1, 0.0], [0.098, -0.1], [0.094, -0.13], [0, -0.13]]), M.scrubs, { y: -0.01 }));
  shoulder.add(mesh(new THREE.TorusGeometry(0.093, 0.009, 8, 28), M.scrubsDark, { y: -0.14, rx: Math.PI / 2 }));
  shoulder.add(mesh(new THREE.CapsuleGeometry(0.062, 0.2, 8, 18), M.skin, { y: -0.17 }));             // upper arm
  const elbow = pivot(shoulder, 0, -0.3, 0);
  elbow.add(mesh(new THREE.SphereGeometry(0.06, 18, 14), M.skin));
  elbow.add(mesh(lathe([[0.059, 0], [0.056, -0.12], [0.046, -0.24], [0, -0.25]], 24), M.skin));         // forearm
  if (side === 'L') {                                                                                    // wrist watch
    elbow.add(mesh(new THREE.TorusGeometry(0.048, 0.012, 8, 24), M.watch, { y: -0.21, rx: Math.PI / 2 }));
    elbow.add(mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 20), M.watchFace, { x: 0.05, y: -0.21, rz: Math.PI / 2 }));
  }
  const hand = buildHand(elbow, s);
  return { shoulder, elbow, hand };
}

function buildLeg(parent, side) {
  const s = side === 'L' ? 1 : -1;
  const hip = pivot(parent, 0.11 * s, 0, 0);
  hip.add(mesh(new THREE.CapsuleGeometry(0.092, 0.2, 8, 18), M.pants, { y: -0.16 }));
  const knee = pivot(hip, 0, -0.33, 0);
  knee.add(mesh(lathe([[0.088, 0.02], [0.084, -0.12], [0.092, -0.26], [0, -0.27]], 24), M.pants));
  knee.add(mesh(new THREE.TorusGeometry(0.088, 0.008, 8, 24), M.scrubsDark, { y: -0.25, rx: Math.PI / 2 }));
  const foot = pivot(knee, 0, -0.31, 0);
  // white clogs with a grey sole
  foot.add(mesh(new THREE.SphereGeometry(0.09, 24, 16), M.shoe, { z: 0.05, sy: 0.62, sz: 1.5 }));
  for (let i = 0; i < 3; i++) foot.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.01, 10), M.sole, { x: (i - 1) * 0.035, y: 0.045, z: 0.1, rx: 0.4 }));
  return { hip, knee, foot };
}

function buildTooth(flipped = false) {
  // giant molar with a happy face
  const t = new THREE.Group();
  t.add(mesh(new THREE.SphereGeometry(0.1, 32, 24), M.tooth, { sx: 1.05, sy: 0.85, sz: 0.85 }));
  for (const dx of [-0.045, 0.045]) {
    t.add(mesh(new THREE.SphereGeometry(0.045, 18, 14), M.tooth, { x: dx, y: -0.07, sy: 0.7 }));   // cusps
  }
  for (const dx of [-0.05, 0.05]) {
    t.add(mesh(new THREE.ConeGeometry(0.035, 0.12, 18), M.tooth, { x: dx, y: 0.1, rz: dx > 0 ? -0.2 : 0.2 })); // roots
  }
  t.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), M.toothFace, { x: -0.03, y: -0.01, z: 0.084 }));
  t.add(mesh(new THREE.SphereGeometry(0.012, 10, 8), M.toothFace, { x: 0.03, y: -0.01, z: 0.084 }));
  t.add(mesh(new THREE.TorusGeometry(0.02, 0.005, 6, 14, Math.PI), M.toothFace, { y: -0.035, z: 0.083, rz: flipped ? 0 : Math.PI }));
  t.add(mesh(new THREE.CircleGeometry(0.012, 12), M.cheek, { x: -0.055, y: -0.03, z: 0.08 }));
  t.add(mesh(new THREE.CircleGeometry(0.012, 12), M.cheek, { x: 0.055, y: -0.03, z: 0.08 }));
  return t;
}

export function buildDentist() {
  const root = new THREE.Group();
  const body = pivot(root, 0, 0.7, 0);
  const j = { root, body };

  const LL = buildLeg(body, 'L');
  const LR = buildLeg(body, 'R');
  Object.assign(j, { hipL: LL.hip, kneeL: LL.knee, hipR: LR.hip, kneeR: LR.knee });

  // ----- torso: shaped scrub top -----
  const torso = pivot(body, 0, 0.02, 0);
  j.torso = torso;
  torso.add(mesh(lathe([[0.275, -0.14], [0.27, -0.05], [0.255, 0.08], [0.262, 0.22], [0.27, 0.32], [0.245, 0.42], [0.18, 0.49], [0.1, 0.53], [0.07, 0.54], [0, 0.54]], 48), M.scrubs));
  torso.add(mesh(new THREE.TorusGeometry(0.274, 0.01, 8, 48), M.scrubsDark, { y: -0.13, rx: Math.PI / 2 }));      // hem
  // V-neck with a white undershirt
  torso.add(mesh(new THREE.CircleGeometry(0.085, 3), M.under, { y: 0.43, z: 0.212, rz: -Math.PI / 2, sy: 0.8, rx: -0.35 }));
  torso.add(mesh(new THREE.TorusGeometry(0.075, 0.01, 6, 20, Math.PI * 0.9), M.scrubsDark, { y: 0.46, z: 0.19, rz: Math.PI * 1.05, rx: -0.4, sy: 1.25 }));
  // chest pocket, pens, embroidered tooth logo, name badge
  torso.add(mesh(new THREE.BoxGeometry(0.11, 0.1, 0.012), M.scrubsDark, { x: 0.13, y: 0.22, z: 0.258, ry: 0.4 }));
  torso.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.1, 8), M.penA, { x: 0.105, y: 0.27, z: 0.265 }));
  torso.add(mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.1, 8), M.penB, { x: 0.13, y: 0.27, z: 0.262 }));
  torso.add(mesh(new THREE.BoxGeometry(0.006, 0.04, 0.008), M.penClip, { x: 0.105, y: 0.29, z: 0.274 }));
  const logo = buildTooth();
  logo.scale.setScalar(0.18);
  logo.position.set(0.15, 0.34, 0.24);
  torso.add(logo);
  torso.add(mesh(new THREE.BoxGeometry(0.11, 0.055, 0.008), M.badge, { x: -0.14, y: 0.25, z: 0.258, ry: -0.4 }));
  torso.add(mesh(new THREE.BoxGeometry(0.11, 0.014, 0.01), M.badgeBar, { x: -0.14, y: 0.27, z: 0.26, ry: -0.4 }));
  // side pockets
  torso.add(mesh(new THREE.BoxGeometry(0.12, 0.09, 0.012), M.scrubsDark, { x: 0.15, y: -0.06, z: 0.24, ry: 0.5 }));
  torso.add(mesh(new THREE.BoxGeometry(0.12, 0.09, 0.012), M.scrubsDark, { x: -0.15, y: -0.06, z: 0.24, ry: -0.5 }));

  const AL = buildArm(torso, 'L');
  const AR = buildArm(torso, 'R');
  Object.assign(j, { shL: AL.shoulder, elL: AL.elbow, handL: AL.hand, shR: AR.shoulder, elR: AR.elbow, handR: AR.hand });

  // ----- neck, mask pulled down, head -----
  torso.add(mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.12, 20), M.skin, { y: 0.56 }));
  const neck = pivot(torso, 0, 0.56, 0);
  const head = pivot(neck, 0, 0.17, 0);
  Object.assign(j, { neck, head });

  // surgical mask resting under the chin
  const mask = new THREE.Group();
  mask.add(mesh(new THREE.CylinderGeometry(0.112, 0.1, 0.075, 28, 3, true, -Math.PI * 0.45, Math.PI * 0.9), M.mask, { y: -0.235, z: 0.02, sz: 1.15 }));
  for (let i = 0; i < 2; i++) mask.add(mesh(new THREE.TorusGeometry(0.106, 0.003, 4, 28, Math.PI * 0.85), M.maskLoop, { y: -0.25 + i * 0.03, z: 0.02, rx: Math.PI / 2, rz: Math.PI * 0.075, sy: 1.15 }));
  for (const s of [1, -1]) mask.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.2, 6), M.maskLoop, { x: 0.135 * s, y: -0.14, z: 0.0, rz: -0.35 * s }));
  head.add(mask);

  // head shape: cranium + softer jaw
  head.add(mesh(new THREE.SphereGeometry(0.2, 40, 30), M.skin, { sy: 1.03 }));
  head.add(mesh(new THREE.SphereGeometry(0.165, 32, 24), M.skin, { y: -0.06, z: 0.02, sx: 1.05, sz: 1.0 }));
  // ears with inner shading
  for (const s of [1, -1]) {
    head.add(mesh(new THREE.SphereGeometry(0.045, 18, 14), M.skin, { x: 0.193 * s, y: -0.01, sz: 0.55, sx: 0.8 }));
    head.add(mesh(new THREE.SphereGeometry(0.025, 12, 10), M.skinShade, { x: 0.2 * s, y: -0.01, z: 0.01, sz: 0.4, sx: 0.5 }));
  }
  // hair peeking out under the cap (sideburns + back)
  head.add(mesh(new THREE.SphereGeometry(0.205, 32, 20, Math.PI - 0.35, Math.PI + 0.7, Math.PI * 0.3, Math.PI * 0.32), M.hair, { y: 0.0, sx: 1.02, sz: 1.02 }));
  for (const s of [1, -1]) head.add(mesh(new THREE.BoxGeometry(0.025, 0.07, 0.04), M.hair, { x: 0.19 * s, y: 0.04, z: 0.07 }));
  // bouffant surgical cap with tooth print
  head.add(mesh(new THREE.SphereGeometry(0.225, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.5), M.cap, { y: 0.045, rx: -0.2, sy: 0.95 }));
  head.add(mesh(new THREE.TorusGeometry(0.212, 0.016, 10, 48), M.capBand, { y: 0.06, rx: Math.PI / 2 - 0.2 }));
  // dental headlight clipped on the cap
  head.add(mesh(new THREE.BoxGeometry(0.05, 0.025, 0.03), M.light, { y: 0.16, z: 0.17, rx: -0.5 }));
  head.add(mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.035, 20), M.light, { y: 0.15, z: 0.195, rx: Math.PI / 2 - 0.5 }));
  head.add(mesh(new THREE.CircleGeometry(0.018, 20), M.lightGlow, { y: 0.142, z: 0.211, rx: -0.5 }));

  // eyes: sclera + iris + pupil + highlight; scale the group to blink
  const eyes = [];
  for (const s of [1, -1]) {
    const e = new THREE.Group();
    e.position.set(0.072 * s, 0.015, 0.172);
    e.add(mesh(new THREE.SphereGeometry(0.036, 24, 18), M.sclera, { sz: 0.6, sy: 1.15 }));
    e.add(mesh(new THREE.SphereGeometry(0.022, 20, 16), M.iris, { z: 0.017, sz: 0.5, sy: 1.1 }));
    e.add(mesh(new THREE.SphereGeometry(0.012, 14, 10), M.pupil, { z: 0.024, sz: 0.4 }));
    e.add(mesh(new THREE.SphereGeometry(0.006, 8, 6), M.shine, { x: 0.008, y: 0.01, z: 0.03 }));
    head.add(e);
    eyes.push(e);
  }
  j.eyes = eyes;
  // round glasses
  for (const s of [1, -1]) {
    head.add(mesh(new THREE.TorusGeometry(0.048, 0.006, 8, 32), M.frame, { x: 0.072 * s, y: 0.015, z: 0.2 }));
    head.add(mesh(new THREE.CircleGeometry(0.047, 32), M.lens, { x: 0.072 * s, y: 0.015, z: 0.199 }));
    head.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.16, 6), M.frame, { x: 0.118 * s, y: 0.02, z: 0.12, rx: Math.PI / 2, ry: 0.25 * s }));
  }
  head.add(mesh(new THREE.TorusGeometry(0.018, 0.005, 6, 12, Math.PI), M.frame, { y: 0.02, z: 0.205 }));
  // brows
  const brows = [];
  for (const s of [1, -1]) {
    const b = mesh(new THREE.CapsuleGeometry(0.009, 0.05, 4, 8), M.hair, { x: 0.072 * s, y: 0.085, z: 0.19, rz: Math.PI / 2 - 0.12 * s });
    head.add(b);
    brows.push(b);
  }
  j.brows = brows;
  // nose
  head.add(mesh(new THREE.SphereGeometry(0.026, 16, 12), M.skinShade, { y: -0.035, z: 0.2, sy: 0.9 }));
  // cheeks
  for (const s of [1, -1]) head.add(mesh(new THREE.CircleGeometry(0.032, 18), M.cheek, { x: 0.115 * s, y: -0.06, z: 0.163, ry: 0.55 * s }));

  // big toothy smile
  const smile = new THREE.Group();
  smile.add(mesh(new THREE.CircleGeometry(0.058, 32, Math.PI, Math.PI), M.mouth, { sy: 0.85 }));
  smile.add(mesh(new THREE.BoxGeometry(0.09, 0.018, 0.004), M.teeth, { y: -0.01, z: 0.002 }));
  smile.add(mesh(new THREE.CircleGeometry(0.025, 16, Math.PI, Math.PI), M.tongue, { y: -0.037, z: 0.001, sy: 0.6 }));
  smile.position.set(0, -0.085, 0.185);
  smile.rotation.x = -0.25;
  head.add(smile);
  const mouthO = new THREE.Group();
  mouthO.add(mesh(new THREE.CircleGeometry(0.034, 24), M.mouth, { sy: 1.1 }));
  mouthO.add(mesh(new THREE.BoxGeometry(0.04, 0.011, 0.004), M.teeth, { y: 0.026, z: 0.002 }));
  mouthO.position.set(0, -0.09, 0.185);
  mouthO.rotation.x = -0.25;
  mouthO.visible = false;
  head.add(mouthO);
  Object.assign(j, { smile, mouthO });

  // ----- props -----
  // dental mirror in the right hand
  const mirrorTool = new THREE.Group();
  mirrorTool.add(mesh(new THREE.CylinderGeometry(0.008, 0.01, 0.16, 12), M.metal, { y: -0.08 }));
  mirrorTool.add(mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.05, 8), M.metal, { y: -0.18, z: 0.012, rx: 0.5 }));
  mirrorTool.add(mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.006, 24), M.mirror, { y: -0.205, z: 0.03, rx: 0.9 }));
  mirrorTool.position.set(0, -0.04, 0.02);
  mirrorTool.visible = false;
  AR.hand.add(mirrorTool);

  // toothbrush in the right hand
  const toothbrush = new THREE.Group();
  toothbrush.add(mesh(new THREE.CapsuleGeometry(0.012, 0.16, 4, 10), M.brush, { y: -0.08 }));
  toothbrush.add(mesh(new THREE.BoxGeometry(0.024, 0.05, 0.012), M.brush, { y: -0.19, z: 0.004 }));
  toothbrush.add(mesh(new THREE.BoxGeometry(0.022, 0.045, 0.025), M.bristle, { y: -0.19, z: 0.022 }));
  toothbrush.position.set(0, -0.03, 0.02);
  toothbrush.visible = false;
  AR.hand.add(toothbrush);

  // giant tooth held in the left hand, with sparkles
  const bigTooth = buildTooth(true);
  bigTooth.rotation.set(2.2, 0, Math.PI);   // cancels the arm's bend so the crown points up and the face looks at you
  bigTooth.position.set(0, -0.14, 0.03);
  bigTooth.visible = false;
  AL.hand.add(bigTooth);

  const sparkles = new THREE.Group();
  for (let i = 0; i < 4; i++) {
    const sp = mesh(new THREE.OctahedronGeometry(0.022, 0), M.sparkle, { sy: 1.8 });
    sp.userData.phase = i * 1.7;
    sparkles.add(sp);
  }
  sparkles.visible = false;
  root.add(sparkles);

  // floating heart (shared move from the doctor)
  const hs = new THREE.Shape();
  hs.moveTo(0, -0.05);
  hs.bezierCurveTo(-0.09, 0.01, -0.05, 0.08, 0, 0.04);
  hs.bezierCurveTo(0.05, 0.08, 0.09, 0.01, 0, -0.05);
  const heart = mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), M.heart);
  heart.visible = false;
  root.add(heart);

  Object.assign(j, { mirrorTool, toothbrush, bigTooth, sparkles, heart });
  j.propNames = ['mirrorTool', 'toothbrush', 'bigTooth', 'sparkles', 'heart'];
  j.defaultProps = {};
  j.autoMoves = ['thinking', 'walk', 'mirror', 'brush', 'thinking', 'walk', 'brush'];
  j.danceMove = 'floss';
  return j;
}
