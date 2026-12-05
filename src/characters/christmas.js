// "Christmas Tree": a decorated tree on a snowy mound with a glowing star,
// baubles, twinkling string lights, wrapped presents, Santa with his sack,
// a small snowman and falling snow. Santa waves and laughs "Ho ho ho". When the timer ends the lights flash in colour and the
// presents hop. No speech bubbles.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0, ...o });
const M = {
  tree: std(0x166534, { roughness: 0.7 }),
  tree2: std(0x15803d, { roughness: 0.7 }),
  trunk: std(0x7c4a1e, { roughness: 0.8 }),
  snow: std(0xf8fafc, { roughness: 0.9 }),
  gold: std(0xf5c542, { metalness: 0.7, roughness: 0.25, emissive: 0x7a5200, emissiveIntensity: 0.6 }),
  red: std(0xdc2626, { metalness: 0.4, roughness: 0.25 }),
  blue: std(0x2563eb, { metalness: 0.4, roughness: 0.25 }),
  silver: std(0xe5e7eb, { metalness: 0.8, roughness: 0.2 }),
  ribbonGold: std(0xfacc15, { metalness: 0.4, roughness: 0.35 }),
  boxRed: std(0xb91c1c), boxGreen: std(0x15803d), boxBlue: std(0x1d4ed8), boxWhite: std(0xf1f5f9),
  coal: std(0x111827), carrot: std(0xf97316), scarf: std(0xdc2626),
  suit: std(0xc81e1e, { roughness: 0.6 }), fur: std(0xffffff, { roughness: 0.95 }), skin: std(0xf2c4a0, { roughness: 0.6 }),
  cheek: std(0xf28b82, { roughness: 0.6 }), belt: std(0x1f1f1f, { roughness: 0.4 }), buckle: std(0xf5c542, { metalness: 0.7, roughness: 0.3 }),
  boot: std(0x1a1a1a, { roughness: 0.5 }), sack: std(0x8b5a2b, { roughness: 0.9 }), glove: std(0xffffff, { roughness: 0.8 }),
  flake: new THREE.MeshBasicMaterial({ color: 0xffffff }),
};
const LIGHT_COLORS = [0xff4d4d, 0xffd23f, 0x4dd2ff, 0x7dff6b, 0xff7ad9];

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  return m;
}

function starShape(ro, ri) {
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + (i / 10) * Math.PI * 2;
    const r = i % 2 ? ri : ro;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

function buildTree() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.18, 16), M.trunk, { y: 0.09 }));
  // four tiers of branches, each a slightly wavy cone
  const tiers = [[0.5, 0.42, 0.33], [0.41, 0.38, 0.58], [0.31, 0.34, 0.8], [0.2, 0.3, 1.0]];
  tiers.forEach(([r, h, y], i) => {
    const geo = new THREE.ConeGeometry(r, h, 28, 1);
    const pos = geo.attributes.position;
    for (let k = 0; k < pos.count; k++) {            // ragged bottom edge so it reads as branches
      if (pos.getY(k) < -h / 2 + 0.001) {
        const a = Math.atan2(pos.getZ(k), pos.getX(k));
        const f = 1 + Math.sin(a * 14) * 0.06;
        pos.setX(k, pos.getX(k) * f); pos.setZ(k, pos.getZ(k) * f);
        pos.setY(k, pos.getY(k) + Math.cos(a * 14) * 0.015);
      }
    }
    geo.computeVertexNormals();
    g.add(mesh(geo, i % 2 ? M.tree2 : M.tree, { y }));
    // a dusting of snow on each tier's edge
    g.add(mesh(new THREE.TorusGeometry(r * 0.92, 0.012, 6, 40), M.snow, { y: y - h / 2 + 0.03, rx: Math.PI / 2 }));
  });
  // star on top
  const star = new THREE.Group();
  star.position.y = 1.23;
  const sGeo = new THREE.ExtrudeGeometry(starShape(0.1, 0.045), { depth: 0.03, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 });
  sGeo.translate(0, 0, -0.015);
  star.add(mesh(sGeo, M.gold));
  const starLight = new THREE.PointLight(0xffd56b, 0.8, 1.5, 2);
  star.add(starLight);
  g.add(star);
  g.userData.star = star;
  g.userData.starLight = starLight;

  // baubles
  const bauble = new THREE.SphereGeometry(0.03, 16, 12);
  const mats = [M.red, M.gold, M.blue, M.silver];
  let n = 0;
  tiers.forEach(([r, h, y], i) => {
    const count = 7 - i;
    for (let k = 0; k < count; k++) {
      const a = (k / count) * Math.PI * 2 + i * 0.6;
      const rr = r * 0.85;
      g.add(mesh(bauble, mats[n++ % mats.length], { x: Math.cos(a) * rr, y: y - h / 2 + 0.05, z: Math.sin(a) * rr }));
    }
  });
  // string of lights spiralling up the tree
  const lights = [];
  const bulb = new THREE.SphereGeometry(0.014, 10, 8);
  const N = 60;
  for (let k = 0; k < N; k++) {
    const t = k / N;
    const y = 0.18 + t * 0.95;
    const r = 0.47 * (1 - t) + 0.05;
    const a = t * Math.PI * 2 * 4.5;
    const m = new THREE.MeshBasicMaterial({ color: LIGHT_COLORS[k % LIGHT_COLORS.length] });
    const b = mesh(bulb, m, { x: Math.cos(a) * r, y, z: Math.sin(a) * r });
    b.userData = { base: new THREE.Color(LIGHT_COLORS[k % LIGHT_COLORS.length]), k };
    g.add(b);
    lights.push(b);
  }
  g.userData.lights = lights;
  return g;
}

function buildPresent(w, h, d, box, ribbon) {
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(w, h, d), box, { y: h / 2 }));
  g.add(mesh(new THREE.BoxGeometry(w + 0.004, h + 0.004, 0.02), ribbon, { y: h / 2 }));
  g.add(mesh(new THREE.BoxGeometry(0.02, h + 0.004, d + 0.004), ribbon, { y: h / 2 }));
  for (const s of [-1, 1]) g.add(mesh(new THREE.TorusGeometry(0.025, 0.008, 8, 16), ribbon, { x: 0.02 * s, y: h + 0.02, rz: 0.6 * s, sy: 0.7 }));
  return g;
}

function buildSnowman() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.SphereGeometry(0.1, 24, 18), M.snow, { y: 0.09 }));
  g.add(mesh(new THREE.SphereGeometry(0.075, 24, 18), M.snow, { y: 0.22 }));
  g.add(mesh(new THREE.SphereGeometry(0.055, 24, 18), M.snow, { y: 0.33 }));
  for (const s of [-1, 1]) g.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), M.coal, { x: 0.02 * s, y: 0.345, z: 0.05 }));
  g.add(mesh(new THREE.ConeGeometry(0.01, 0.05, 10), M.carrot, { y: 0.33, z: 0.07, rx: Math.PI / 2 }));
  for (const k of [0.19, 0.23, 0.27]) g.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), M.coal, { y: k, z: 0.074 }));
  g.add(mesh(new THREE.TorusGeometry(0.052, 0.014, 8, 24), M.scarf, { y: 0.285, rx: Math.PI / 2 }));
  g.add(mesh(new THREE.BoxGeometry(0.03, 0.07, 0.012), M.scarf, { x: 0.03, y: 0.25, z: 0.05, rz: 0.2 }));
  // a little top hat
  g.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.008, 20), M.coal, { y: 0.38 }));
  g.add(mesh(new THREE.CylinderGeometry(0.038, 0.04, 0.06, 20), M.coal, { y: 0.41 }));
  return g;
}

// --- Santa: round and jolly, with a sack of presents ---
function buildSanta() {
  const santa = new THREE.Group();
  const body = new THREE.Group();          // bounces on "Ho ho ho"
  santa.add(body);
  // boots and legs
  for (const s of [-1, 1]) {
    body.add(mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.1, 16), M.suit, { x: 0.045 * s, y: 0.1 }));
    body.add(mesh(new THREE.SphereGeometry(0.045, 16, 12), M.boot, { x: 0.045 * s, y: 0.035, z: 0.015, sy: 0.7, sz: 1.3 }));
    body.add(mesh(new THREE.TorusGeometry(0.038, 0.012, 8, 20), M.fur, { x: 0.045 * s, y: 0.07, rx: Math.PI / 2 }));
  }
  // round belly in the red suit, with fur trim, belt and buckle
  body.add(mesh(new THREE.SphereGeometry(0.13, 28, 22), M.suit, { y: 0.24, sy: 1.05 }));
  body.add(mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.035, 28), M.belt, { y: 0.22 }));
  body.add(mesh(new THREE.BoxGeometry(0.045, 0.035, 0.01), M.buckle, { y: 0.22, z: 0.118 }));
  body.add(mesh(new THREE.BoxGeometry(0.02, 0.2, 0.012), M.fur, { y: 0.3, z: 0.116, rx: -0.15 }));
  body.add(mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 32), M.fur, { y: 0.135, rx: Math.PI / 2 }));
  // head: face, rosy cheeks, nose, eyes, big white beard and moustache
  const head = new THREE.Group();
  head.position.y = 0.43;
  body.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.07, 24, 18), M.skin));
  for (const s of [-1, 1]) {
    head.add(mesh(new THREE.SphereGeometry(0.016, 10, 8), M.cheek, { x: 0.038 * s, y: -0.005, z: 0.055 }));
    head.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), M.coal, { x: 0.023 * s, y: 0.018, z: 0.064 }));
    head.add(mesh(new THREE.SphereGeometry(0.022, 12, 10), M.fur, { x: 0.02 * s, y: -0.022, z: 0.062, sx: 1.4, sy: 0.6 }));   // moustache
    head.add(mesh(new THREE.BoxGeometry(0.03, 0.008, 0.008), M.fur, { x: 0.024 * s, y: 0.034, z: 0.062, rz: 0.15 * s }));     // eyebrows
  }
  head.add(mesh(new THREE.SphereGeometry(0.014, 10, 8), M.cheek, { y: -0.002, z: 0.07 }));
  head.add(mesh(new THREE.SphereGeometry(0.075, 20, 16, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), M.fur, { y: -0.03, z: 0.012, sz: 0.95 }));   // beard
  head.add(mesh(new THREE.ConeGeometry(0.05, 0.1, 18), M.fur, { y: -0.1, z: 0.03, rx: Math.PI }));
  // hat with fur brim and pom-pom, flopping to one side
  head.add(mesh(new THREE.TorusGeometry(0.066, 0.02, 10, 28), M.fur, { y: 0.045, rx: Math.PI / 2 - 0.15 }));
  const hat = mesh(new THREE.ConeGeometry(0.065, 0.16, 20), M.suit, { y: 0.12, x: 0.015, rz: -0.35 });
  head.add(hat);
  head.add(mesh(new THREE.SphereGeometry(0.022, 12, 10), M.fur, { x: 0.06, y: 0.18 }));
  // arms (shoulder pivots so he can wave)
  const arms = {};
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const sh = new THREE.Group();
    sh.position.set(0.11 * s, 0.33, 0);
    body.add(sh);
    sh.add(mesh(new THREE.CapsuleGeometry(0.03, 0.1, 6, 12), M.suit, { y: -0.07 }));
    sh.add(mesh(new THREE.TorusGeometry(0.03, 0.01, 8, 16), M.fur, { y: -0.13, rx: Math.PI / 2 }));
    sh.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), M.glove, { y: -0.16 }));
    sh.rotation.z = 0.35 * s;
    arms[side] = sh;
  }
  // sack of presents over his shoulder... resting beside him
  const sack = new THREE.Group();
  sack.position.set(-0.13, 0, -0.12);
  sack.add(mesh(new THREE.SphereGeometry(0.11, 20, 16), M.sack, { y: 0.11, sy: 1.1 }));
  sack.add(mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.05, 12), M.sack, { y: 0.23 }));
  sack.add(mesh(new THREE.TorusGeometry(0.035, 0.008, 6, 16), M.ribbonGold, { y: 0.215, rx: Math.PI / 2 }));
  santa.add(sack);
  santa.userData = { body, head, arms, sack };
  return santa;
}

export function buildChristmas() {
  const root = new THREE.Group();
  const scene = new THREE.Group();
  root.add(scene);
  // snowy mound
  scene.add(mesh(new THREE.SphereGeometry(0.75, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.snow, { sy: 0.1 }));

  const tree = buildTree();
  scene.add(tree);
  const presents = [
    buildPresent(0.16, 0.12, 0.14, M.boxRed, M.ribbonGold),
    buildPresent(0.12, 0.16, 0.12, M.boxBlue, M.silver),
    buildPresent(0.14, 0.09, 0.12, M.boxWhite, M.red),
    buildPresent(0.1, 0.1, 0.1, M.boxGreen, M.ribbonGold),
  ];
  [[-0.32, 0.38, 0.4], [0.3, 0.4, -0.3], [0.1, 0.48, 0.2], [-0.12, 0.5, -0.4]].forEach(([x, z, ry], i) => {
    presents[i].position.set(x, 0.05, z);
    presents[i].rotation.y = ry;
    scene.add(presents[i]);
  });
  const snowman = buildSnowman();
  snowman.position.set(0.58, 0.04, -0.05);
  snowman.rotation.y = -0.5;
  scene.add(snowman);

  const santa = buildSanta();
  santa.scale.setScalar(1.3);                     // a bit bigger than before
  const HOME = { x: -0.5, z: 0.22, ry: 0.45 };
  santa.position.set(HOME.x, 0.035, HOME.z);
  santa.rotation.y = HOME.ry;
  scene.add(santa);
  const sant = santa.userData;
  // the sack stays on the snow at his spot while he walks
  santa.updateMatrixWorld(true);
  scene.attach(sant.sack);
  // the 4th present is the one Santa delivers: it starts in his sack
  const gift = presents[3];
  const GIFT_SPOT = { x: -0.1, z: 0.52, ry: -0.4 };

  // falling snow
  const snow = new THREE.Group();
  const fGeo = new THREE.SphereGeometry(0.011, 6, 5);
  for (let i = 0; i < 60; i++) {
    const f = new THREE.Mesh(fGeo, M.flake);
    f.userData = { x: (Math.random() * 2 - 1) * 1.0, z: (Math.random() * 2 - 1) * 0.6, speed: 0.08 + Math.random() * 0.1, phase: Math.random() * 10 };
    snow.add(f);
  }
  scene.add(snow);

  const j = { root, body: scene, tree, star: tree.userData.star, presents, snowman, snow, santa, gift, santaBody: sant.body, santaHead: sant.head, santaArmL: sant.arms.L, santaArmR: sant.arms.R };
  j.eyes = [];
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'deliver', 'chase', 'santaWave', 'idle', 'snowfall', 'deliver', 'hoHoHo'];
  j.danceMove = 'jingle';
  j.walkRange = 0;
  j.view = { pos: [0, 0.95, 4.0], look: [0, 0.66, 0], compactPos: [0, 0.95, 3.65], compactLook: [0, 0.68, 0] };
  j.shadow = { x: 0, sx: 1.5, sy: 0.7 };
  j.rest = { 'body.py': 0, 'body.ry': 0, 'star.ry': 0, 'santaBody.rx': 0, 'santaBody.py': 0, 'santaHead.rz': 0, 'santaHead.ry': 0, 'santaArmL.z': 0.35, 'santaArmL.x': 0, 'santaArmR.z': -0.35, 'santaArmR.x': 0 };
  j.actions = CHRISTMAS_ACTIONS;

  // Santa's walk: deliver sets where he should be; otherwise he goes home
  j.santaGoal = null;      // { x, z, ry }
  j.giftState = 'sack';    // 'sack' (hidden) | 'hand' (carried) | 'placed' (under the tree): 3 presents until Santa brings the 4th
  gift.visible = false;
  const handOffset = new THREE.Vector3();
  j.santaHome = HOME;
  j.giftSpot = GIFT_SPOT;

  j.mode = 'twinkle';      // twinkle | chase | party
  j.snowRate = 0.5;
  j.hop = 0;
  const lights = tree.userData.lights;
  const tmp = new THREE.Color();
  j.tick = (time) => {
    lights.forEach((b) => {
      const k = b.userData.k;
      let on;
      if (j.mode === 'chase') on = 0.25 + 0.75 * Math.max(0, Math.sin(time * 6 - k * 0.5));
      else if (j.mode === 'party') { tmp.setHSL(((time * 0.6 + k * 0.05) % 1), 1, 0.6); b.material.color.copy(tmp); return; }
      else on = 0.55 + 0.45 * Math.sin(time * 2.2 + k * 1.7);
      b.material.color.copy(b.userData.base).multiplyScalar(0.35 + on * 0.75);
    });
    tree.userData.starLight.intensity = 0.6 + Math.sin(time * 2) * 0.2 + (j.mode === 'party' ? 0.5 : 0);
    snow.children.forEach((f, i) => {
      const u = f.userData;
      f.visible = i / snow.children.length <= j.snowRate;
      if (!f.visible) return;
      f.position.set(u.x + Math.sin(time * 0.9 + u.phase) * 0.05, 1.6 - (((time + u.phase) * u.speed) % 1) * 1.6, u.z);
    });
    presents.forEach((p, i) => { if (p !== gift || j.giftState === 'placed') p.position.y = 0.05 + Math.max(0, Math.sin(time * 9 + i * 1.6)) * 0.06 * j.hop; });

    // Santa walks towards his goal (or home), turning to face the way he goes
    const goal = j.santaGoal || HOME;
    const dx = goal.x - santa.position.x, dz = goal.z - santa.position.z;
    const dist = Math.hypot(dx, dz);
    const dt = Math.min(0.1, Math.max(0, time - (j.lastT ?? time)));
    j.lastT = time;
    const step = Math.min(dist, 0.6 * dt);              // walking speed in units per second (frame-rate independent)
    if (dist > 0.004) {
      santa.position.x += (dx / dist) * step;
      santa.position.z += (dz / dist) * step;
      const face = Math.atan2(dx, dz);
      santa.rotation.y += (Math.atan2(Math.sin(face - santa.rotation.y), Math.cos(face - santa.rotation.y))) * Math.min(1, dt * 9);
      sant.body.rotation.z = Math.sin(time * 12) * 0.08;          // waddle
      sant.body.position.y = Math.abs(Math.sin(time * 12)) * 0.015;
    } else {
      santa.rotation.y += (Math.atan2(Math.sin(goal.ry - santa.rotation.y), Math.cos(goal.ry - santa.rotation.y))) * Math.min(1, dt * 5);
      sant.body.rotation.z *= 0.8;
    }
    j.santaWalking = dist > 0.004;

    // the gift: hidden in the sack, carried in his hands, or under the tree
    gift.visible = j.giftState !== 'sack';
    if (j.giftState === 'hand') {
      handOffset.set(0, 0.28 * 1.3 - j.bend * 0.18, 0.17 * 1.3 + j.bend * 0.06).applyAxisAngle(new THREE.Vector3(0, 1, 0), santa.rotation.y);
      gift.position.set(santa.position.x + handOffset.x, santa.position.y + handOffset.y, santa.position.z + handOffset.z);
      gift.rotation.y = santa.rotation.y;
    } else if (j.giftState === 'placed') {
      gift.position.x = GIFT_SPOT.x; gift.position.z = GIFT_SPOT.z; gift.rotation.y = GIFT_SPOT.ry;
    }
  };
  j.bend = 0;
  return j;
}

// any other move: Santa goes back to his spot; a gift he was holding goes under the tree
const home = (doc) => { doc.santaGoal = null; doc.bend = 0; if (doc.giftState === 'hand') doc.giftState = 'placed'; };

// Santa's poses, layered on top of the scene's own motion
const santaIdle = (t) => ({ 'santaHead.ry': Math.sin(t * 0.6) * 0.3, 'santaHead.rz': Math.sin(t * 1.1) * 0.05, 'santaBody.py': Math.abs(Math.sin(t * 1.4)) * 0.006 });
const santaWave = (t) => ({ 'santaArmL.z': 2.6, 'santaArmL.x': -0.2 + Math.sin(t * 9) * 0.25, 'santaHead.rz': Math.sin(t * 4) * 0.1, 'santaHead.ry': -0.25 });
const santaLaugh = (t) => ({ 'santaBody.py': Math.abs(Math.sin(t * 9)) * 0.03, 'santaHead.rz': Math.sin(t * 9) * 0.12, 'santaArmL.z': 1.3, 'santaArmR.z': -1.3, 'santaArmL.x': -0.6, 'santaArmR.x': -0.6 });

export const CHRISTMAS_ACTIONS = {
  // Santa takes a present out of his sack, carries it to the front of the tree,
  // bends down and puts it with the others (3 presents become 4), waves, and goes back
  deliver: {
    duration: () => 13,
    fx: (t, doc) => {
      doc.mode = 'twinkle'; doc.snowRate = 0.5; doc.hop = 0;
      const H = doc.santaHome, G = doc.giftSpot;
      if (t < 0.5) {                                                                                       // turn to the sack
        if (doc.giftState === 'placed') doc.gift.scale.setScalar(Math.max(0.01, 1 - t / 0.45));          // last time's gift tucks away
        if (t > 0.45) { doc.giftState = 'sack'; doc.gift.scale.setScalar(1); }
        doc.santaGoal = { ...H, ry: H.ry - 1.4 }; doc.bend = 0;
      }
      else if (t < 1.6) { doc.giftState = doc.giftState === 'placed' ? 'sack' : doc.giftState; doc.gift.scale.setScalar(1); doc.santaGoal = { ...H, ry: H.ry - 1.4 }; if (t > 1.2) doc.giftState = 'hand'; }
      else if (t < 6.2) { doc.santaGoal = { x: G.x - 0.26, z: G.z + 0.04, ry: Math.PI / 2 }; }           // walk to the tree
      else if (t < 7.6) { doc.bend = Math.sin(Math.min(1, (t - 6.2) / 1.4) * Math.PI); if (t > 6.9) doc.giftState = 'placed'; }
      else if (t < 9) { doc.bend = 0; doc.santaGoal = { x: G.x - 0.26, z: G.z + 0.04, ry: 0.2 }; }       // turn to you and wave
      else { doc.santaGoal = null; }                                                                       // back home
    },
    pose: (t, ctx, s, doc) => {
      const out = { 'body.ry': 0.1 };
      if (t > 0.6 && t < 1.6) Object.assign(out, { 'santaArmL.x': -0.9, 'santaArmL.z': 0.5, 'santaBody.rx': 0.25 });   // reaching into the sack
      else if (doc?.giftState === 'hand') Object.assign(out, { 'santaArmL.x': -1.2, 'santaArmR.x': -1.2, 'santaArmL.z': 0.25, 'santaArmR.z': -0.25, 'santaBody.rx': (doc.bend || 0) * 0.55 });
      else if (t > 7.6 && t < 9.2) Object.assign(out, santaWave(t));
      return out;
    },
  },
  // Santa waves at you
  santaWave: {
    duration: () => 4,
    fx: (t, doc) => { doc.mode = 'twinkle'; doc.snowRate = 0.5; doc.hop = 0; home(doc); },
    pose: (t) => ({ 'body.ry': 0.15, ...santaWave(t) }),
  },
  // Santa laughs "Ho ho ho!", bouncing with his arms out, lights chase
  hoHoHo: {
    duration: () => 3.5,
    fx: (t, doc) => { doc.mode = 'chase'; doc.snowRate = 0.7; doc.hop = 0; home(doc); },
    pose: (t) => ({ 'body.ry': 0.1, ...santaLaugh(t) }),
  },
  idle: {
    duration: () => 6,
    fx: (t, doc) => { doc.mode = 'twinkle'; doc.snowRate = 0.45; doc.hop = 0; home(doc); },
    pose: (t) => ({ 'body.ry': Math.sin(t * 0.45) * 0.25, 'star.ry': Math.sin(t * 0.8) * 0.4, ...santaIdle(t) }),
  },
  chase: {
    duration: () => 6,
    fx: (t, doc) => { doc.mode = 'chase'; doc.snowRate = 0.5; doc.hop = 0; home(doc); },
    pose: (t) => ({ 'body.ry': Math.sin(t * 0.45) * 0.25, 'star.ry': t * 1.2, ...santaIdle(t) }),
  },
  snowfall: {
    duration: () => 7,
    fx: (t, doc) => { doc.mode = 'twinkle'; doc.snowRate = 1; doc.hop = 0; home(doc); },
    pose: (t) => ({ 'body.ry': Math.sin(t * 0.3) * 0.35, ...santaIdle(t) }),
  },
  // on tab switch: the star does a quick spin
  wave: {
    duration: () => 2,
    fx: (t, doc) => { doc.mode = 'chase'; home(doc); },
    pose: (t) => ({ 'star.ry': Math.min(1, t / 1.6) * Math.PI * 2, ...santaWave(t) }),
  },
  // timer done: lights flash in rainbow colours, presents hop, heavy snow
  jingle: {
    duration: () => 6,
    fx: (t, doc) => { doc.mode = 'party'; doc.snowRate = 1; doc.hop = t < 5.5 ? 1 : 0; home(doc); },
    pose: (t) => ({ 'body.ry': Math.sin(t * 2) * 0.15, 'star.ry': t * 3, ...(t < 3 ? santaLaugh(t) : santaWave(t)) }),
  },
};
