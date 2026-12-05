// Pets: a Dalmatian, a Golden Retriever and a cat, each on a little rug with
// its bowl and toy. They wag, sit, play, stretch and nap; when the timer ends
// they do happy zoomies. No speech bubbles (like the deer).
import * as THREE from 'three';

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
const SPH = new THREE.SphereGeometry(1, 28, 20);
const ell = (rx, ry, rz, mat, x = 0, y = 0, z = 0) => mesh(SPH, mat, { x, y, z, sx: rx, sy: ry, sz: rz });
const limb = (top, bottom, len, mat) => mesh(new THREE.CylinderGeometry(top, bottom, len, 14), mat, { y: -len / 2 });
const fur = (color, sheen = 0xffffff) => new THREE.MeshPhysicalMaterial({ color, roughness: 0.85, sheen: 1, sheenRoughness: 0.55, sheenColor: new THREE.Color(sheen) });
const NOSE = new THREE.MeshPhysicalMaterial({ color: 0x151515, roughness: 0.25, clearcoat: 0.8 });
const EYE = new THREE.MeshPhysicalMaterial({ color: 0x1a120c, roughness: 0.05, clearcoat: 1 });
const TONGUE = new THREE.MeshStandardMaterial({ color: 0xe86a7d, roughness: 0.5 });
const COLLAR = { red: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.5 }), blue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.5 }), pink: new THREE.MeshStandardMaterial({ color: 0xec4899, roughness: 0.5 }) };
const TAG = new THREE.MeshStandardMaterial({ color: 0xf5c542, metalness: 0.8, roughness: 0.25 });

// ------------------------------------------------------------------ dogs
const BREEDS = {
  dalmatian: {
    coat: fur(0xf7f5f0), belly: fur(0xffffff), ear: fur(0x1c1c1c), spot: fur(0x161616, 0x555555),
    collar: COLLAR.red, earLen: 0.075, earW: 0.04, tailLen: 0.2, fluffy: false, spots: true, muzzle: 1,
  },
  retriever: {
    coat: fur(0xd9a35a, 0xffe0a8), belly: fur(0xeec58a, 0xfff0cc), ear: fur(0xc98f44, 0xffe0a8), spot: null,
    collar: COLLAR.blue, earLen: 0.095, earW: 0.05, tailLen: 0.22, fluffy: true, spots: false, muzzle: 1.05,
  },
};

export const DOG_REST = {
  'pet.ry': 0.55, 'body.py': 0.34, 'body.rx': 0, 'body.rz': 0,
  'neck.rx': 0.5, 'neck.ry': 0, 'head.rx': -0.4, 'head.ry': 0, 'head.rz': 0,
  'earL.z': 0.25, 'earR.z': -0.25, 'earL.x': 0, 'earR.x': 0,
  'tail.x': -0.7, 'tail.z': 0, 'tailTip.x': -0.3, 'tailTip.z': 0, 'neck.rz': 0,
  'flH.x': 0, 'flK.x': 0, 'frH.x': 0, 'frK.x': 0,
  'blH.x': 0.15, 'blK.x': -0.3, 'brH.x': 0.15, 'brK.x': -0.3,
};

function buildDogBody(b) {
  const pet = new THREE.Group();
  const body = pivot(pet, 0, 0.34, 0);
  const j = { pet, body };
  // torso: deep chest, tucked waist, round rump
  body.add(ell(0.105, 0.115, 0.14, b.coat, 0, 0, 0.1));
  body.add(ell(0.09, 0.09, 0.18, b.coat, 0, 0.01, -0.02));
  body.add(ell(0.095, 0.1, 0.11, b.coat, 0, 0.02, -0.13));
  body.add(ell(0.07, 0.06, 0.15, b.belly, 0, -0.06, 0.04));
  if (b.fluffy) body.add(ell(0.08, 0.06, 0.1, b.belly, 0, -0.07, 0.14));          // feathered chest
  if (b.spots) {
    // random-looking (but fixed) black spots
    const spots = [[0.07, 0.05, 0.12], [-0.06, 0.07, 0.05], [0.08, 0.0, -0.05], [-0.085, -0.01, -0.1], [0.04, 0.085, -0.12], [-0.03, 0.09, 0.15], [0.09, 0.04, 0.02], [-0.09, 0.03, 0.12], [0.0, 0.1, -0.02], [0.06, -0.04, -0.14], [-0.05, -0.03, 0.0]];
    spots.forEach(([x, y, z], i) => {
      const n = new THREE.Vector3(x, y, z * 0.6).normalize();
      const sp = ell(0.018 + (i % 3) * 0.005, 0.016 + (i % 2) * 0.005, 0.006, b.spot, x, y + 0.005, z);
      sp.lookAt(sp.position.clone().add(n));
      body.add(sp);
    });
  }
  // legs: shoulder/hip -> elbow/hock -> paw
  const paw = (parent, y) => parent.add(ell(0.028, 0.018, 0.036, b.coat, 0, y, 0.01));
  for (const [name, s, z, front] of [['fl', 1, 0.14, true], ['fr', -1, 0.14, true], ['bl', 1, -0.14, false], ['br', -1, -0.14, false]]) {
    const hip = pivot(body, 0.06 * s, -0.03, z);
    hip.add(ell(front ? 0.045 : 0.055, 0.08, front ? 0.05 : 0.07, b.coat, -0.01 * s, -0.01, 0));
    hip.add(limb(0.03, 0.024, 0.15, b.coat));
    const knee = pivot(hip, 0, -0.15, 0);
    knee.add(limb(0.022, 0.02, 0.15, b.coat));
    if (b.spots && (name === 'fl' || name === 'br')) knee.add(ell(0.012, 0.016, 0.006, b.spot, 0.012 * s, -0.06, 0.015));
    if (b.fluffy && !front) knee.add(ell(0.02, 0.05, 0.025, b.coat, 0, -0.03, -0.02));   // feathering
    paw(knee, -0.16);
    j[name + 'H'] = hip;
    j[name + 'K'] = knee;
  }
  // tail: two segments so it can wag
  const tail = pivot(body, 0, 0.07, -0.21);
  const t1 = mesh(new THREE.CapsuleGeometry(b.fluffy ? 0.024 : 0.016, b.tailLen * 0.5, 6, 12), b.coat, { y: b.tailLen * 0.3 });
  tail.add(t1);
  const tailTip = pivot(tail, 0, b.tailLen * 0.55, 0);
  tailTip.add(mesh(new THREE.CapsuleGeometry(b.fluffy ? 0.026 : 0.012, b.tailLen * 0.45, 6, 12), b.fluffy ? b.belly : b.coat, { y: b.tailLen * 0.25 }));
  if (b.spots) tail.add(ell(0.017, 0.02, 0.008, b.spot, 0, 0.06, 0.012));
  j.tail = tail;
  j.tailTip = tailTip;
  // neck + head
  const neck = pivot(body, 0, 0.05, 0.19);
  neck.add(mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.15, 18), b.coat, { y: 0.06 }));
  neck.add(mesh(new THREE.TorusGeometry(0.06, 0.012, 8, 28), b.collar, { y: 0.05, rx: Math.PI / 2 - 0.3 }));
  neck.add(mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.005, 16), TAG, { y: 0.0, z: 0.07, rx: Math.PI / 2 - 0.3 }));
  const head = pivot(neck, 0, 0.15, 0.01);
  j.neck = neck;
  j.head = head;
  head.add(ell(0.075, 0.07, 0.08, b.coat));
  head.add(ell(0.05, 0.04, 0.065 * b.muzzle, b.coat, 0, -0.025, 0.085));              // muzzle
  head.add(ell(0.04, 0.025, 0.05, b.belly, 0, -0.045, 0.085));                         // lower jaw
  head.add(ell(0.02, 0.016, 0.014, NOSE, 0, -0.012, 0.145));
  if (b.spots) { head.add(ell(0.02, 0.018, 0.01, b.spot, 0.05, 0.03, 0.04)); head.add(ell(0.012, 0.012, 0.008, b.spot, -0.035, 0.05, 0.05)); }
  const tongue = ell(0.018, 0.006, 0.03, TONGUE, 0, -0.058, 0.118);
  tongue.visible = false;
  head.add(tongue);
  j.tongue = tongue;
  const eyes = [];
  for (const s of [1, -1]) {
    const e = ell(0.013, 0.014, 0.008, EYE, 0.035 * s, 0.018, 0.067);
    e.rotation.y = 0.35 * s;
    head.add(e);
    eyes.push(e);
    head.add(ell(0.012, 0.005, 0.008, b.coat, 0.035 * s, 0.035, 0.068));              // brow
  }
  j.eyes = eyes;
  // floppy ears hanging from the top of the head
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const ear = pivot(head, 0.058 * s, 0.045, -0.005);
    ear.add(ell(0.014, b.earLen * 0.55, b.earW * 0.75, b.ear, 0.008 * s, -b.earLen * 0.45, 0));
    j['ear' + side] = ear;
  }
  return j;
}

// ------------------------------------------------------------------ cat
const CAT = {
  coat: fur(0xe09a4f, 0xffd8a8), stripe: fur(0xb86a26, 0xffc890), belly: fur(0xfbe7cf), inner: fur(0xf7b3b3),
  eye: new THREE.MeshPhysicalMaterial({ color: 0x7ac943, roughness: 0.1, clearcoat: 1, emissive: 0x1c3a10, emissiveIntensity: 0.3 }),
  pupil: new THREE.MeshBasicMaterial({ color: 0x0a0a0a }),
  whisker: new THREE.MeshBasicMaterial({ color: 0xffffff }),
};
export const CAT_REST = {
  'pet.ry': 0.55, 'body.py': 0.25, 'body.rx': 0, 'body.rz': 0,
  'neck.rx': 0.45, 'neck.ry': 0, 'head.rx': -0.45, 'head.ry': 0, 'head.rz': 0,
  'earL.z': -0.1, 'earR.z': 0.1, 'earL.x': 0, 'earR.x': 0,
  'tail.x': -0.35, 'tail.z': 0, 'tailTip.x': -0.6, 'tailTip.z': 0, 'neck.rz': 0,
  'flH.x': 0, 'flK.x': 0, 'frH.x': 0, 'frK.x': 0,
  'blH.x': 0.2, 'blK.x': -0.4, 'brH.x': 0.2, 'brK.x': -0.4,
};
function buildCatBody() {
  const C = CAT;
  const pet = new THREE.Group();
  const body = pivot(pet, 0, 0.25, 0);
  const j = { pet, body };
  body.add(ell(0.075, 0.075, 0.1, C.coat, 0, 0, 0.07));
  body.add(ell(0.07, 0.07, 0.14, C.coat, 0, 0.005, -0.03));
  body.add(ell(0.075, 0.078, 0.08, C.coat, 0, 0.01, -0.11));
  body.add(ell(0.055, 0.045, 0.13, C.belly, 0, -0.045, 0.02));
  for (let i = 0; i < 6; i++) {                                                        // tabby stripes over the back
    const z = -0.14 + i * 0.05;
    body.add(mesh(new THREE.TorusGeometry(0.071, 0.008, 6, 20, Math.PI * 0.9), C.stripe, { y: 0.008, z, rz: Math.PI * 0.05 + Math.PI / 2 - Math.PI * 0.45, ry: Math.PI / 2, sx: 1, sy: 1.02 }));
  }
  for (const [name, s, z, front] of [['fl', 1, 0.1, true], ['fr', -1, 0.1, true], ['bl', 1, -0.11, false], ['br', -1, -0.11, false]]) {
    const hip = pivot(body, 0.045 * s, -0.02, z);
    hip.add(ell(front ? 0.032 : 0.045, 0.06, front ? 0.035 : 0.055, C.coat, -0.005 * s, -0.01, 0));
    hip.add(limb(0.02, 0.017, 0.11, C.coat));
    const knee = pivot(hip, 0, -0.11, 0);
    knee.add(limb(0.016, 0.015, 0.11, C.coat));
    knee.add(ell(0.022, 0.014, 0.027, C.belly, 0, -0.115, 0.008));                    // white paws
    if (!front) knee.add(mesh(new THREE.TorusGeometry(0.017, 0.005, 6, 14), C.stripe, { y: -0.05, rx: Math.PI / 2 }));
    j[name + 'H'] = hip;
    j[name + 'K'] = knee;
  }
  // long tail in two parts, ringed
  const tail = pivot(body, 0, 0.04, -0.17);
  tail.add(mesh(new THREE.CapsuleGeometry(0.014, 0.14, 6, 10), C.coat, { y: 0.08 }));
  const tailTip = pivot(tail, 0, 0.16, 0);
  tailTip.add(mesh(new THREE.CapsuleGeometry(0.013, 0.12, 6, 10), C.coat, { y: 0.07 }));
  for (const [p, y] of [[tail, 0.05], [tail, 0.11], [tailTip, 0.04], [tailTip, 0.1]]) p.add(mesh(new THREE.TorusGeometry(0.0145, 0.004, 6, 14), C.stripe, { y, rx: Math.PI / 2 }));
  j.tail = tail;
  j.tailTip = tailTip;
  // head: round, short muzzle, pointed ears, green eyes, whiskers
  const neck = pivot(body, 0, 0.04, 0.14);
  neck.add(mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.08, 16), C.coat, { y: 0.03 }));
  neck.add(mesh(new THREE.TorusGeometry(0.043, 0.008, 8, 24), COLLAR.pink, { y: 0.03, rx: Math.PI / 2 - 0.3 }));
  neck.add(ell(0.01, 0.01, 0.01, TAG, 0, 0.0, 0.05));
  const head = pivot(neck, 0, 0.1, 0.01);
  j.neck = neck;
  j.head = head;
  head.add(ell(0.065, 0.058, 0.06, C.coat));
  head.add(ell(0.04, 0.026, 0.03, C.belly, 0, -0.022, 0.048));
  head.add(ell(0.009, 0.007, 0.006, new THREE.MeshStandardMaterial({ color: 0xe87f8f }), 0, -0.006, 0.075));
  for (let i = 0; i < 3; i++) head.add(mesh(new THREE.BoxGeometry(0.006, 0.026, 0.004), C.stripe, { x: (i - 1) * 0.016, y: 0.045, z: 0.035, rx: -0.6 }));
  const eyes = [];
  for (const s of [1, -1]) {
    const e = new THREE.Group();
    e.position.set(0.026 * s, 0.012, 0.05);
    e.rotation.y = 0.3 * s;
    e.add(ell(0.014, 0.012, 0.008, C.eye));
    e.add(ell(0.004, 0.011, 0.004, C.pupil, 0, 0, 0.006));
    head.add(e);
    eyes.push(e);
    for (const k of [-1, 0, 1]) head.add(mesh(new THREE.CylinderGeometry(0.0008, 0.0008, 0.07, 3), C.whisker, { x: 0.045 * s, y: -0.018 + k * 0.006, z: 0.062, rz: Math.PI / 2 + k * 0.12 * s, ry: -0.3 * s }));
  }
  j.eyes = eyes;
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const ear = pivot(head, 0.035 * s, 0.045, 0);
    ear.add(mesh(new THREE.ConeGeometry(0.026, 0.05, 4), C.coat, { y: 0.02, rz: -0.25 * s, sz: 0.5 }));
    ear.add(mesh(new THREE.ConeGeometry(0.017, 0.036, 4), C.inner, { y: 0.016, z: 0.006, rz: -0.25 * s, sz: 0.3 }));
    j['ear' + side] = ear;
  }
  return j;
}

// ------------------------------------------------------------------ the rug, bowl and toys
function buildCorner(kind) {
  const g = new THREE.Group();
  const rugColor = kind === 'cat' ? 0xa78bfa : kind === 'dalmatian' ? 0x38bdf8 : 0x4ade80;
  g.add(mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.02, 56), new THREE.MeshStandardMaterial({ color: rugColor, roughness: 0.95 }), { y: 0.01 }));
  g.add(mesh(new THREE.TorusGeometry(0.62, 0.012, 8, 64), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), { y: 0.02, rx: Math.PI / 2 }));
  // food bowl with a bone/fish on it
  const bowl = pivot(g, 0.42, 0.02, -0.25);
  bowl.add(mesh(new THREE.CylinderGeometry(0.075, 0.06, 0.04, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4, side: THREE.DoubleSide }), { y: 0.02 }));
  bowl.add(mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.02, 28), new THREE.MeshStandardMaterial({ color: kind === 'cat' ? 0xf59e0b : 0x92400e, roughness: 0.9 }), { y: 0.02 }));
  // a soft bed behind
  const bed = pivot(g, -0.35, 0.02, -0.3);
  bed.add(mesh(new THREE.TorusGeometry(0.13, 0.05, 12, 32), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.9 }), { y: 0.04, rx: Math.PI / 2 }));
  bed.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 32), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.95 }), { y: 0.02 }));
  // the toy: a tennis ball for dogs, a ball of yarn for the cat
  const toy = kind === 'cat'
    ? (() => {
      const y = new THREE.Group();
      y.add(mesh(new THREE.SphereGeometry(0.04, 18, 14), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.9 })));
      for (let i = 0; i < 4; i++) y.add(mesh(new THREE.TorusGeometry(0.04, 0.003, 6, 24), new THREE.MeshStandardMaterial({ color: 0x0ea5e9 }), { rx: i * 0.8, ry: i * 0.5 }));
      return y;
    })()
    : (() => {
      const b = new THREE.Group();
      b.add(mesh(new THREE.SphereGeometry(0.035, 18, 14), new THREE.MeshStandardMaterial({ color: 0xd9f99d, roughness: 0.8 })));
      b.add(mesh(new THREE.TorusGeometry(0.035, 0.003, 6, 24), new THREE.MeshStandardMaterial({ color: 0xffffff }), { rx: 0.6 }));
      return b;
    })();
  toy.position.set(0.25, 0.055, 0.3);
  g.add(toy);
  g.userData.toy = toy;
  return g;
}

// ------------------------------------------------------------------ build
export function buildPet({ kind = 'dalmatian' } = {}) {
  const root = new THREE.Group();
  const corner = buildCorner(kind);
  root.add(corner);
  const isCat = kind === 'cat';
  const j = isCat ? buildCatBody() : buildDogBody(BREEDS[kind] || BREEDS.dalmatian);
  root.add(j.pet);
  if (isCat) j.pet.scale.setScalar(1.15);
  else j.pet.scale.setScalar(1.25);
  Object.assign(j, { root, mover: j.pet, toy: corner.userData.toy });
  j.isCat = isCat;
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.noBubbles = true;
  j.rest = isCat ? CAT_REST : DOG_REST;
  j.actions = isCat ? CAT_ACTIONS : DOG_ACTIONS;
  j.autoMoves = isCat ? ['idle', 'groom', 'play', 'walk', 'stretch', 'idle', 'nap'] : ['idle', 'sit', 'fetch', 'walk', 'idle', 'nap', 'sit'];
  j.danceMove = 'zoomies';
  j.walkRange = 0.22;
  j.view = { pos: [0, 0.9, 3.6], look: [0, 0.4, 0], compactPos: [0, 0.85, 3.2], compactLook: [0, 0.42, 0] };
  j.shadow = { x: 0, sx: 1.4, sy: 0.6 };
  j.toyHome = j.toy.position.clone();
  j.sleep = 0;
  j.tick = (time) => {
    // breathing, slower when asleep
    j.body.scale.set(1, 1 + Math.sin(time * (j.sleep ? 1.6 : 3.2)) * 0.012, 1);
    // eyes close while napping (the engine does the blinking from baseY)
    j.eyes.forEach((e) => {
      e.userData.y0 ??= e.userData.baseY ?? e.scale.y;
      e.userData.baseY = e.userData.y0 * Math.max(0.1, 1 - j.sleep);
    });
    if (j.tongue) j.tongue.visible = !!j.pant;
  };
  return j;
}

// ------------------------------------------------------------------ moves
const sm = (k) => k * k * (3 - 2 * k);
const gaitFor = (R) => (t, speed = 9, amt = 1) => {
  const ph = t * speed;
  const a = Math.sin(ph) * amt;
  const lift = (p) => Math.max(0, Math.sin(p)) * amt;
  return {
    'flH.x': -a * 0.5, 'frH.x': a * 0.5, 'brH.x': R['brH.x'] - a * 0.45, 'blH.x': R['blH.x'] + a * 0.45,
    'flK.x': lift(ph) * 0.9, 'frK.x': lift(ph + Math.PI) * 0.9,
    'brK.x': R['brK.x'] - lift(ph) * 0.4, 'blK.x': R['blK.x'] - lift(ph + Math.PI) * 0.4,
    'body.py': R['body.py'] + Math.abs(Math.sin(ph)) * 0.012 * amt,
  };
};
const dogGait = gaitFor(DOG_REST);
const catGait = gaitFor(CAT_REST);
const wag = (t, fast = 1) => ({ 'tail.z': Math.sin(t * 16 * fast) * 0.6, 'tailTip.z': Math.sin(t * 16 * fast - 0.8) * 0.4 });

// walk somewhere on the rug and back to a stop
function walkAction(R, gait, extra = () => ({})) {
  return {
    duration: (ctx, s) => {
      let to;
      do { to = (Math.random() * 2 - 1) * s.range; } while (Math.abs(to - s.x) < s.range * 0.5);
      ctx.from = s.x; ctx.to = to; ctx.walk = Math.abs(to - s.x) / 0.2;
      return ctx.walk + 1;
    },
    fx: (t, doc) => { doc.sleep = 0; doc.pant = false; },
    pose: (t, ctx, s) => {
      const p = Math.min(1, Math.max(0, (t - 0.3) / ctx.walk));
      s.x = ctx.from + (ctx.to - ctx.from) * sm(p);
      const moving = t > 0.3 && p < 1 ? 1 : 0;
      const dir = Math.sign(ctx.to - ctx.from);
      return { ...(moving ? gait(t) : {}), 'pet.ry': moving ? dir * 1.4 : R['pet.ry'], ...extra(t) };
    },
  };
}

// sitting pose (rear down, front legs straight)
const dogSit = { 'body.rx': -0.55, 'body.py': 0.27, 'blH.x': 1.5, 'brH.x': 1.5, 'blK.x': -2.3, 'brK.x': -2.3, 'flH.x': 0.45, 'frH.x': 0.45, 'neck.rx': 0.9, 'head.rx': -0.3, 'tail.x': -1.6 };
// lying down: everything folded, head on the paws
const dogLie = { 'body.py': 0.12, 'body.rx': 0.05, 'flH.x': -1.35, 'frH.x': -1.35, 'flK.x': 0.2, 'frK.x': 0.2, 'blH.x': -1.45, 'brH.x': -1.45, 'blK.x': 0.25, 'brK.x': 0.25, 'neck.rx': 1.2, 'head.rx': 0.2, 'tail.x': -2.2, 'tail.z': 0.8 };

export const DOG_ACTIONS = {
  idle: {
    duration: () => 5,
    fx: (t, doc) => { doc.sleep = 0; doc.pant = true; },
    pose: (t) => ({ ...wag(t, 0.6), 'head.ry': Math.sin(t * 0.6) * 0.35, 'head.rz': Math.sin(t * 0.4) * 0.12, 'earL.z': DOG_REST['earL.z'] + Math.sin(t * 2) * 0.05 }),
  },
  walk: walkAction(DOG_REST, dogGait, (t) => wag(t, 0.8)),
  // sits, tilts its head at you
  sit: {
    duration: () => 5,
    fx: (t, doc) => { doc.sleep = 0; doc.pant = true; },
    pose: (t) => ({ ...dogSit, 'head.rz': Math.sin(t * 0.8) > 0.3 ? 0.35 : 0, 'tail.z': Math.sin(t * 10) * 0.3 }),
  },
  // on tab switch: sits and offers a paw
  wave: {
    duration: () => 2.6,
    fx: (t, doc) => { doc.pant = true; },
    pose: (t) => ({ ...dogSit, 'frH.x': -1.3 + Math.sin(t * 8) * 0.2, 'frK.x': 0.8, 'head.rz': 0.3, ...wag(t) }),
  },
  // runs after the ball, picks it up and brings it back
  fetch: {
    duration: () => 7,
    fx: (t, doc) => {
      doc.sleep = 0; doc.pant = true;
      const H = doc.toyHome;
      // ball bounces away to the left, then is carried back in the mouth
      if (t < 1.6) {
        const k = t / 1.6;
        doc.toy.position.set(H.x - k * 0.75, 0.055 + Math.abs(Math.sin(k * Math.PI * 3)) * 0.12 * (1 - k), H.z + k * 0.1);
      } else if (t < 5.6) {
        // in the mouth: follow the head
        const p = new THREE.Vector3(0, -0.04, 0.15);
        doc.head.localToWorld(p);
        doc.root.worldToLocal(p);
        doc.toy.position.copy(p);
      } else {
        const k = Math.min(1, (t - 5.6) / 0.6);
        doc.toy.position.lerpVectors(doc.toy.position, H, k);
      }
    },
    pose: (t, ctx, s) => {
      // chase to the left, grab, come back
      const go = sm(Math.min(1, Math.max(0, (t - 0.4) / 1.4)));
      const back = sm(Math.min(1, Math.max(0, (t - 2.6) / 2.4)));
      s.x = -0.45 * go + 0.45 * back;
      const running = (t > 0.4 && t < 1.8) || (t > 2.6 && t < 5);
      const dir = t < 2.6 ? -1 : 1;
      const grab = t > 1.8 && t < 2.6 ? Math.sin((t - 1.8) / 0.8 * Math.PI) : 0;
      return {
        ...(running ? dogGait(t, 13, 1.2) : {}), ...wag(t, 1.3),
        'pet.ry': running ? dir * 1.4 : t > 5 ? DOG_REST['pet.ry'] : -1.2,
        'neck.rx': 0.5 + grab * 0.9, 'head.rx': -0.4 + grab * 0.4,
      };
    },
  },
  // curls up for a nap
  nap: {
    duration: () => 7,
    fx: (t, doc) => { doc.sleep = Math.min(1, t / 1.5) * (t < 6.3 ? 1 : 0); doc.pant = false; },
    pose: (t) => (t < 6.3 ? { ...dogLie, 'tail.z': 0.8 + Math.sin(t * 0.8) * 0.05 } : {}),
  },
  // timer done: zoomies! runs in a circle, jumps, wags like mad
  zoomies: {
    duration: () => 6,
    fx: (t, doc) => { doc.sleep = 0; doc.pant = true; },
    pose: (t, ctx, s) => {
      s.x = Math.sin(t * 2.2) * 0.2;
      const hop = Math.max(0, Math.sin(t * 7));
      return { ...dogGait(t, 15, 1.2), ...wag(t, 1.6), 'pet.ry': t * 3, 'body.py': DOG_REST['body.py'] + hop * 0.06, 'earL.z': 0.25 + hop * 0.8, 'earR.z': -0.25 - hop * 0.8 };
    },
  },
};

// ------------------------------------------------------------------ cat moves
const catSit = { 'body.rx': -0.6, 'body.py': 0.2, 'blH.x': 1.55, 'brH.x': 1.55, 'blK.x': -2.4, 'brK.x': -2.4, 'flH.x': 0.55, 'frH.x': 0.55, 'neck.rx': 0.95, 'head.rx': -0.35, 'tail.x': -1.9, 'tail.z': 0.9, 'tailTip.x': 0.2, 'tailTip.z': 1.0 };
const catCurl = { 'body.py': 0.1, 'body.rz': 0.15, 'flH.x': -1.4, 'frH.x': -1.4, 'flK.x': 0.3, 'frK.x': 0.3, 'blH.x': -1.0, 'brH.x': -1.0, 'blK.x': 1.1, 'brK.x': 1.1, 'neck.rx': 1.3, 'neck.ry': 0.5, 'head.rx': 0.3, 'tail.x': -2.6, 'tail.z': 1.2, 'tailTip.z': 1.4 };
const catTail = (t, k = 1) => ({ 'tail.z': Math.sin(t * 1.4) * 0.4 * k, 'tailTip.z': Math.sin(t * 1.4 - 0.9) * 0.6 * k });

export const CAT_ACTIONS = {
  idle: {
    duration: () => 5,
    fx: (t, doc) => { doc.sleep = 0; },
    pose: (t) => ({ ...catTail(t), 'head.ry': Math.sin(t * 0.5) * 0.4, 'earL.z': -0.1 + (Math.sin(t * 1.7) > 0.9 ? 0.4 : 0) }),
  },
  walk: walkAction(CAT_REST, (t) => catGait(t, 7, 0.9), (t) => ({ 'tail.x': -0.9, 'tailTip.x': -1.0, ...catTail(t, 0.4) })),
  // sits and licks a paw, then wipes its face
  groom: {
    duration: () => 5.5,
    fx: (t, doc) => { doc.sleep = Math.sin(t * 6) > 0 ? 0.5 : 0.2; },
    pose: (t) => ({ ...catSit, 'flH.x': -1.5, 'flK.x': 1.9, 'neck.rx': 1.2, 'neck.ry': 0.2, 'head.rx': 0.1 + Math.sin(t * 6) * 0.15, 'head.rz': 0.2 }),
  },
  // big stretch: front down, rear up
  stretch: {
    duration: () => 4,
    fx: (t, doc) => { doc.sleep = t > 1 && t < 3 ? 0.7 : 0; },
    pose: (t) => {
      const k = Math.sin(Math.min(1, t / 4) * Math.PI);
      return { 'body.rx': 0.4 * k, 'body.py': CAT_REST['body.py'] - 0.04 * k, 'flH.x': -1.0 * k, 'frH.x': -1.0 * k, 'flK.x': 0.3 * k, 'frK.x': 0.3 * k, 'neck.rx': 0.45 - 0.3 * k, 'tail.x': -1.6 * k - 0.35 };
    },
  },
  // bats the ball of yarn about
  play: {
    duration: () => 5,
    fx: (t, doc) => {
      doc.sleep = 0;
      const H = doc.toyHome;
      doc.toy.position.set(H.x + Math.sin(t * 2.5) * 0.12, H.y + Math.abs(Math.sin(t * 5)) * 0.03, H.z);
      doc.toy.rotation.z = -t * 3;
    },
    pose: (t, ctx, s) => {
      s.x = 0.12;
      return { ...catSit, 'pet.ry': 0.2, 'frH.x': -0.9 + Math.sin(t * 10) * 0.5, 'frK.x': 0.6, 'neck.rx': 1.15, 'head.rx': 0.1, 'head.ry': Math.sin(t * 2.5) * 0.4, ...catTail(t, 1.5) };
    },
  },
  // curls up for a nap
  nap: {
    duration: () => 7,
    fx: (t, doc) => { doc.sleep = Math.min(1, t / 1.2) * (t < 6.3 ? 1 : 0); },
    pose: (t) => (t < 6.3 ? catCurl : {}),
  },
  // on tab switch: sits up, tail high, slow blink
  wave: {
    duration: () => 2.4,
    fx: (t, doc) => { doc.sleep = t > 0.8 && t < 1.4 ? 1 : 0; },
    pose: (t) => ({ ...catSit, 'tail.x': -2.6, 'tail.z': 0, 'tailTip.x': 1.0, 'tailTip.z': 0, 'head.rz': 0.25 }),
  },
  // timer done: pounces and spins after the yarn
  zoomies: {
    duration: () => 5,
    fx: (t, doc) => { doc.sleep = 0; const H = doc.toyHome; doc.toy.position.set(Math.cos(t * 3) * 0.35, H.y, Math.sin(t * 3) * 0.3); },
    pose: (t, ctx, s) => {
      s.x = Math.cos(t * 3) * 0.12;
      const hop = Math.max(0, Math.sin(t * 6));
      return { ...catGait(t, 14, 1.1), 'pet.ry': -t * 3 + Math.PI, 'body.py': CAT_REST['body.py'] + hop * 0.07, 'tail.x': -1.2, ...catTail(t * 4, 1) };
    },
  },
};
