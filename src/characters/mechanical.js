// "Mechanical Engineer": navy coveralls, safety goggles, gloves and a wrench,
// next to a workbench with a gear machine. He tightens bolts, inspects a gear,
// cranks the machine (the gears really turn), and when the timer ends the
// machine runs with steam.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const M = {
  skin: std(0xd29a6c, { roughness: 0.65 }),
  skinShade: std(0xba855a, { roughness: 0.7 }),
  hair: std(0x2a1d14, { roughness: 0.85 }),
  suit: std(0x1e3a8a, { roughness: 0.75 }),
  suitDark: std(0x172554, { roughness: 0.75 }),
  patch: std(0xf8fafc, { roughness: 0.6 }),
  stripe: std(0xf59e0b, { roughness: 0.4 }),
  glove: std(0x9ca3af, { roughness: 0.8 }),
  boot: std(0x111827, { roughness: 0.5 }),
  toe: std(0x6b7280, { roughness: 0.3, metalness: 0.7 }),
  goggleBand: std(0x111827, { roughness: 0.6 }),
  goggleLens: new THREE.MeshPhysicalMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.6, roughness: 0.05, clearcoat: 1 }),
  eye: std(0x111827, { roughness: 0.3 }),
  white: std(0xffffff, { roughness: 0.3 }),
  mouth: std(0x7f1d1d, { roughness: 0.5 }),
  steel: std(0xd1d5db, { roughness: 0.25, metalness: 0.9 }),
  darkSteel: std(0x6b7280, { roughness: 0.35, metalness: 0.85 }),
  brass: std(0xd4a017, { roughness: 0.3, metalness: 0.85 }),
  copper: std(0xb87333, { roughness: 0.35, metalness: 0.85 }),
  bench: std(0x92400e, { roughness: 0.75 }),
  benchTop: std(0xb45309, { roughness: 0.7 }),
  benchLeg: std(0x374151, { roughness: 0.5, metalness: 0.5 }),
  plate: std(0x475569, { roughness: 0.5, metalness: 0.5 }),
  vise: std(0x2563eb, { roughness: 0.45, metalness: 0.4 }),
  toolbox: std(0xdc2626, { roughness: 0.45, metalness: 0.2 }),
  rag: std(0xef4444, { roughness: 0.9 }),
  floor: std(0x4b5563, { roughness: 0.95 }),
  steam: new THREE.MeshStandardMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.6, roughness: 1 }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, transparent: true, opacity: 0.35, roughness: 0, clearcoat: 1 }),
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

// a toothed gear, centred, facing +z
function gear(radius, teeth, depth, material) {
  const s = new THREE.Shape();
  const inner = radius * 0.84, outer = radius;
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2, step = (Math.PI * 2) / teeth;
    const pts = [[inner, a0], [outer, a0 + step * 0.15], [outer, a0 + step * 0.45], [inner, a0 + step * 0.6]];
    pts.forEach(([r, a], k) => (i === 0 && k === 0 ? s.moveTo(Math.cos(a) * r, Math.sin(a) * r) : s.lineTo(Math.cos(a) * r, Math.sin(a) * r)));
  }
  s.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, radius * 0.22, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 6 });
  geo.translate(0, 0, -depth / 2);
  const g = new THREE.Group();
  g.add(new THREE.Mesh(geo, material));
  // spokes for the bigger gears
  if (radius > 0.08) for (let i = 0; i < 4; i++) g.add(mesh(new THREE.BoxGeometry(radius * 1.3, 0.018, depth * 0.8), material, { rz: (i / 4) * Math.PI }));
  g.add(mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, depth * 1.6, 16), M.darkSteel, { rx: Math.PI / 2 }));
  return g;
}

// ---------------- the engineer ----------------
function buildPerson() {
  const root = new THREE.Group();
  const body = pivot(root, 0, 0.7, 0);
  const j = { root, body };
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const hip = pivot(body, 0.1 * s, 0, 0);
    hip.add(mesh(new THREE.CapsuleGeometry(0.092, 0.2, 8, 16), M.suit, { y: -0.16 }));
    hip.add(mesh(new THREE.BoxGeometry(0.03, 0.1, 0.08), M.suitDark, { x: 0.09 * s, y: -0.18 }));       // cargo pocket
    const knee = pivot(hip, 0, -0.33, 0);
    knee.add(mesh(new THREE.CapsuleGeometry(0.085, 0.2, 8, 16), M.suit, { y: -0.13 }));
    knee.add(mesh(new THREE.BoxGeometry(0.1, 0.07, 0.02), M.suitDark, { y: -0.03, z: 0.08 }));         // knee pad
    const foot = pivot(knee, 0, -0.31, 0);
    foot.add(mesh(new THREE.CylinderGeometry(0.08, 0.085, 0.08, 18), M.boot, { y: 0.035 }));
    foot.add(mesh(new THREE.SphereGeometry(0.092, 20, 14), M.boot, { z: 0.05, sy: 0.6, sz: 1.45 }));
    foot.add(mesh(new THREE.SphereGeometry(0.06, 16, 12), M.toe, { y: -0.005, z: 0.13, sy: 0.55, sx: 1.1 }));   // steel toe cap
    j['hip' + side] = hip;
    j['knee' + side] = knee;
  }
  const torso = pivot(body, 0, 0.02, 0);
  j.torso = torso;
  torso.add(mesh(new THREE.CylinderGeometry(0.255, 0.265, 0.54, 32), M.suit, { y: 0.17 }));
  torso.add(mesh(new THREE.SphereGeometry(0.255, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.suit, { y: 0.44, sy: 0.42 }));
  // zipper, collar, chest pockets, name patch, reflective stripe, belt
  torso.add(mesh(new THREE.BoxGeometry(0.012, 0.5, 0.01), M.steel, { y: 0.2, z: 0.262 }));
  for (const s of [1, -1]) {
    torso.add(mesh(new THREE.BoxGeometry(0.08, 0.05, 0.015), M.suitDark, { x: 0.05 * s, y: 0.5, z: 0.15, rz: 0.4 * s, rx: -0.6 }));
    torso.add(mesh(new THREE.BoxGeometry(0.1, 0.09, 0.012), M.suitDark, { x: 0.13 * s, y: 0.28, z: 0.24, ry: 0.45 * s }));
  }
  torso.add(mesh(new THREE.BoxGeometry(0.09, 0.035, 0.01), M.patch, { x: -0.13, y: 0.36, z: 0.235, ry: -0.45 }));
  torso.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 8), M.steel, { x: 0.12, y: 0.32, z: 0.255 }));   // pen / screwdriver in pocket
  torso.add(mesh(new THREE.TorusGeometry(0.26, 0.014, 8, 44), M.stripe, { y: 0.1, rx: Math.PI / 2 }));
  torso.add(mesh(new THREE.TorusGeometry(0.262, 0.02, 8, 44), M.goggleBand, { y: -0.08, rx: Math.PI / 2 }));
  torso.add(mesh(new THREE.BoxGeometry(0.05, 0.035, 0.02), M.steel, { y: -0.08, z: 0.265 }));
  // arms with gloves
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const sh = pivot(torso, 0.27 * s, 0.3, 0);
    sh.rotation.z = 0.12 * s;
    sh.add(mesh(new THREE.SphereGeometry(0.095, 20, 16), M.suit));
    sh.add(mesh(new THREE.CapsuleGeometry(0.074, 0.2, 8, 16), M.suit, { y: -0.15 }));
    sh.add(mesh(new THREE.TorusGeometry(0.075, 0.01, 6, 20), M.stripe, { y: -0.2, rx: Math.PI / 2 }));
    const el = pivot(sh, 0, -0.3, 0);
    el.add(mesh(new THREE.CapsuleGeometry(0.066, 0.16, 8, 16), M.suit, { y: -0.1 }));
    el.add(mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.06, 16), M.glove, { y: -0.23 }));       // glove cuff
    const hand = pivot(el, 0, -0.3, 0);
    hand.add(mesh(new THREE.SphereGeometry(0.066, 18, 14), M.glove, { sy: 1.1 }));
    hand.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), M.glove, { x: 0.05 * -s, y: 0.02, z: 0.03 }));
    j['sh' + side] = sh;
    j['el' + side] = el;
    j['hand' + side] = hand;
  }
  torso.add(mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 16), M.skin, { y: 0.55 }));
  const neck = pivot(torso, 0, 0.57, 0);
  const head = pivot(neck, 0, 0.17, 0);
  Object.assign(j, { neck, head });
  head.add(mesh(new THREE.SphereGeometry(0.195, 36, 28), M.skin, { sy: 1.04 }));
  head.add(mesh(new THREE.SphereGeometry(0.16, 28, 20), M.skin, { y: -0.06, z: 0.02 }));
  for (const s of [1, -1]) head.add(mesh(new THREE.SphereGeometry(0.042, 14, 12), M.skinShade, { x: 0.19 * s, y: -0.01, sz: 0.55 }));
  // short hair + stubble beard
  head.add(mesh(new THREE.SphereGeometry(0.203, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.42), M.hair, { y: 0.02, rx: -0.2 }));
  head.add(mesh(new THREE.SphereGeometry(0.15, 24, 16, 0, Math.PI * 2, Math.PI * 0.55, Math.PI * 0.4), M.hair, { y: -0.03, z: 0.035, sx: 1.05 }));
  // safety goggles pushed up on the forehead
  const gog = pivot(head, 0, 0.1, 0);
  gog.rotation.x = -0.25;
  gog.add(mesh(new THREE.TorusGeometry(0.2, 0.014, 8, 40), M.goggleBand, { rx: Math.PI / 2 }));
  for (const s of [1, -1]) {
    gog.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.04, 20), M.goggleBand, { x: 0.06 * s, z: 0.19, rx: Math.PI / 2 }));
    gog.add(mesh(new THREE.CircleGeometry(0.038, 20), M.goggleLens, { x: 0.06 * s, z: 0.211 }));
  }
  j.goggles = gog;
  // face
  const eyes = [];
  for (const s of [1, -1]) {
    const e = mesh(new THREE.SphereGeometry(0.027, 16, 12), M.eye, { x: 0.07 * s, y: 0.015, z: 0.175, sy: 1.2 });
    e.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), M.white, { x: 0.01, y: 0.012, z: 0.023 }));
    head.add(e);
    eyes.push(e);
  }
  j.eyes = eyes;
  const brows = [];
  for (const s of [1, -1]) {
    const b = mesh(new THREE.CapsuleGeometry(0.011, 0.05, 4, 8), M.hair, { x: 0.07 * s, y: 0.065, z: 0.184, rz: Math.PI / 2 - 0.12 * s });
    head.add(b);
    brows.push(b);
  }
  j.brows = brows;
  head.add(mesh(new THREE.SphereGeometry(0.026, 12, 10), M.skinShade, { y: -0.03, z: 0.195 }));
  head.add(mesh(new THREE.SphereGeometry(0.015, 10, 8), std(0x1f2937), { x: -0.08, y: 0.06, z: 0.17, sy: 0.4 }));      // grease smudge
  const smile = mesh(new THREE.TorusGeometry(0.036, 0.009, 8, 20, Math.PI), M.mouth, { y: -0.085, z: 0.176, rz: Math.PI, rx: -0.2 });
  const mouthO = mesh(new THREE.SphereGeometry(0.024, 12, 10), M.mouth, { y: -0.095, z: 0.18, sz: 0.4 });
  mouthO.visible = false;
  head.add(smile, mouthO);
  Object.assign(j, { smile, mouthO });

  // tools
  const wrench = new THREE.Group();
  wrench.add(mesh(new THREE.BoxGeometry(0.03, 0.24, 0.012), M.steel, { y: -0.1 }));
  const jaw = new THREE.Shape();
  jaw.absarc(0, 0, 0.04, 0, Math.PI * 2, false);
  const gap = new THREE.Path(); gap.moveTo(-0.014, 0.05); gap.lineTo(-0.014, 0.0); gap.lineTo(0.014, 0.0); gap.lineTo(0.014, 0.05); gap.closePath();
  jaw.holes.push(gap);
  wrench.add(mesh(new THREE.ExtrudeGeometry(jaw, { depth: 0.012, bevelEnabled: false }), M.steel, { y: -0.24, z: -0.006, rz: Math.PI }));
  wrench.position.set(0, -0.03, 0.03);
  j.handR.add(wrench);
  j.wrench = wrench;
  const magnifier = new THREE.Group();
  magnifier.add(mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.12, 10), std(0x111827), { y: -0.05 }));
  magnifier.add(mesh(new THREE.TorusGeometry(0.05, 0.008, 8, 24), M.brass, { y: -0.15 }));
  magnifier.add(mesh(new THREE.CircleGeometry(0.048, 24), M.lens, { y: -0.15 }));
  magnifier.position.set(0, 0, 0.03);
  magnifier.visible = false;
  j.handL.add(magnifier);
  j.magnifier = magnifier;
  const rag = mesh(new THREE.BoxGeometry(0.12, 0.03, 0.1), M.rag, { y: -0.05, z: 0.03, rx: 0.5, rz: 0.3 });
  rag.visible = false;
  j.handL.add(rag);
  j.rag = rag;
  return j;
}

// ---------------- the workshop ----------------
function buildWorkshop() {
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.02, 48), M.floor, { y: -0.01, sz: 0.55 }));
  // workbench to his left
  const bench = pivot(g, 0.66, 0, -0.2);
  bench.rotation.y = -0.25;
  bench.add(mesh(new THREE.BoxGeometry(0.5, 0.05, 0.34), M.benchTop, { y: 0.66 }));
  for (const [x, z] of [[-0.22, -0.14], [0.22, -0.14], [-0.22, 0.14], [0.22, 0.14]]) bench.add(mesh(new THREE.BoxGeometry(0.035, 0.64, 0.035), M.benchLeg, { x, y: 0.32, z }));
  bench.add(mesh(new THREE.BoxGeometry(0.46, 0.03, 0.3), M.bench, { y: 0.2 }));            // lower shelf
  // gear machine on the bench
  const machine = pivot(bench, 0.02, 0.685, -0.06);
  machine.add(mesh(new THREE.BoxGeometry(0.42, 0.42, 0.03), M.plate, { y: 0.22 }));
  for (const [x, y] of [[-0.19, 0.03], [0.19, 0.03], [-0.19, 0.41], [0.19, 0.41]]) machine.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.02, 8), M.steel, { x, y, z: 0.02, rx: Math.PI / 2 }));
  const gears = [];
  const big = gear(0.12, 18, 0.025, M.brass); big.position.set(-0.07, 0.22, 0.035); machine.add(big); gears.push([big, 1]);
  const mid = gear(0.075, 12, 0.025, M.steel); mid.position.set(0.122, 0.27, 0.035); machine.add(mid); gears.push([mid, -18 / 12]);
  const small = gear(0.05, 9, 0.025, M.copper); small.position.set(0.11, 0.115, 0.035); machine.add(small); gears.push([small, (18 / 12) * (12 / 9)]);
  mid.rotation.z = 0.12;
  // crank on the big gear
  const crank = pivot(big, 0, 0, 0.03);
  crank.add(mesh(new THREE.BoxGeometry(0.1, 0.018, 0.012), M.darkSteel, { x: 0.05 }));
  crank.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.05, 10), std(0xdc2626), { x: 0.1, z: 0.025, rx: Math.PI / 2 }));
  // pressure gauge + steam pipe
  machine.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 24), M.brass, { x: -0.15, y: 0.37, z: 0.03, rx: Math.PI / 2 }));
  machine.add(mesh(new THREE.CircleGeometry(0.032, 24), M.patch, { x: -0.15, y: 0.37, z: 0.042 }));
  const needle = mesh(new THREE.BoxGeometry(0.004, 0.028, 0.002), std(0xdc2626), { y: 0.012 });
  const needlePivot = pivot(machine, -0.15, 0.37, 0.045);
  needlePivot.add(needle);
  machine.add(mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.22, 12), M.copper, { x: 0.18, y: 0.52 }));
  machine.add(mesh(new THREE.TorusGeometry(0.03, 0.018, 8, 16, Math.PI / 2), M.copper, { x: 0.15, y: 0.63, rz: 0 }));
  // vise
  const vise = pivot(bench, -0.17, 0.69, 0.08);
  vise.add(mesh(new THREE.BoxGeometry(0.1, 0.05, 0.08), M.vise, { y: 0.025 }));
  vise.add(mesh(new THREE.BoxGeometry(0.03, 0.05, 0.08), M.vise, { x: -0.05, y: 0.06 }));
  vise.add(mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.12, 8), M.steel, { x: 0.06, y: 0.03, rz: Math.PI / 2 }));
  // red toolbox on the floor
  const tb = pivot(g, -0.6, 0, 0.1);
  tb.rotation.y = 0.4;
  tb.add(mesh(new THREE.BoxGeometry(0.3, 0.14, 0.16), M.toolbox, { y: 0.07 }));
  tb.add(mesh(new THREE.BoxGeometry(0.31, 0.012, 0.17), std(0x991b1b), { y: 0.1 }));
  tb.add(mesh(new THREE.TorusGeometry(0.05, 0.008, 6, 16, Math.PI), M.darkSteel, { y: 0.14 }));
  tb.add(mesh(new THREE.BoxGeometry(0.03, 0.02, 0.12), M.steel, { x: 0.07, y: 0.15, rz: 0.4 }));
  // steam puffs (shown when the machine runs)
  const steam = new THREE.Group();
  for (let i = 0; i < 6; i++) { const p = mesh(new THREE.SphereGeometry(0.03, 10, 8), M.steam.clone()); p.userData.phase = i / 6; steam.add(p); }
  steam.visible = false;
  g.add(steam);
  return { g, gears, crank, needlePivot, steam, machine };
}

export function buildMechanicalEngineer() {
  const root = new THREE.Group();
  const ws = buildWorkshop();
  root.add(ws.g);
  const p = buildPerson();
  root.add(p.root);
  const j = { ...p, root, mover: p.root, steam: ws.steam };
  j.propNames = ['wrench', 'magnifier', 'rag', 'steam'];
  j.defaultProps = { wrench: true };
  j.autoMoves = ['tighten', 'inspect', 'crank', 'thinking', 'wipe', 'walk', 'crank'];
  j.danceMove = 'itRuns';
  j.walkRange = 0.22;
  j.view = { pos: [0.05, 1.0, 4.4], look: [0.05, 0.8, 0], compactPos: [0.05, 1.0, 4.0], compactLook: [0.05, 0.82, 0] };
  j.shadow = { x: 0, sx: 1.1, sy: 0.5 };
  j.actions = MECH_ACTIONS;
  j.gearSpeed = 0;
  let angle = 0, last = 0;
  const pipeTop = new THREE.Vector3();
  j.tick = (time) => {
    const dt = Math.min(0.05, time - last);
    last = time;
    angle += j.gearSpeed * dt;
    ws.gears.forEach(([g, ratio], i) => (g.rotation.z = angle * ratio + (i === 1 ? 0.12 : 0)));
    ws.needlePivot.rotation.z = 0.9 - Math.min(1.8, j.gearSpeed * 0.3) + Math.sin(time * 20) * 0.03 * Math.min(1, j.gearSpeed);
    if (ws.steam.visible) {
      ws.machine.localToWorld(pipeTop.set(0.12, 0.66, 0));
      root.worldToLocal(pipeTop);
      ws.steam.children.forEach((s) => {
        const ph = (time * 0.7 + s.userData.phase) % 1;
        s.position.set(pipeTop.x - ph * 0.15, pipeTop.y + ph * 0.4, pipeTop.z);
        s.scale.setScalar(0.6 + ph * 1.6);
        s.material.opacity = 0.65 * (1 - ph);
      });
    }
  };
  return j;
}

// ---------------- moves ----------------
// step over to the bench (to his left), turn to it, do something, step back
function atBench(work) {
  return (t, ctx, s, doc) => {
    const go = Math.min(1, t / 0.9), back = Math.min(1, Math.max(0, (t - (ctx.len - 0.9)) / 0.9));
    const sm = (k) => k * k * (3 - 2 * k);
    const k = sm(go) - sm(back);
    s.x = ctx.from + (0.1 - ctx.from) * k;            // stands beside the machine so you can see it
    const stepping = (t < 0.9 || t > ctx.len - 0.9) ? Math.sin(t * 9) : 0;
    const at = Math.max(0, Math.min(1, (t - 0.9) / 0.4)) * (1 - back);
    return {
      'root.ry': 0.75 * at,
      'hipL.x': -stepping * 0.35, 'hipR.x': stepping * 0.35,
      ...work(t, at, doc),
    };
  };
}
const benchMove = (len, extra) => ({ duration: (ctx, s) => { ctx.from = s.x; ctx.len = len; return len; }, ...extra });

export const MECH_ACTIONS = {
  // tightens a bolt on the machine with the wrench
  tighten: benchMove(5.5, {
    bubble: { icon: 'wrench', text: 'Tightening' },
    pose: atBench((t, at) => ({
      'torso.rx': 0.12 * at, 'neck.rx': 0.1 * at,
      'shR.x': -1.25 * at, 'shR.z': 0.25 * at, 'elR.x': -0.4 * at, 'elR.z': Math.sin(t * 6) * 0.45 * at,
      'shL.x': -0.9 * at, 'shL.z': -0.05, 'elL.x': -0.7 * at,
    })),
  }),
  // inspects the gears with a magnifier
  inspect: benchMove(5.5, {
    bubble: { icon: 'gear', text: 'Inspecting' },
    props: { magnifier: true, wrench: true },
    pose: atBench((t, at) => ({
      'torso.rx': 0.25 * at, 'neck.rx': 0.15 * at, 'neck.rz': 0.1 * at,
      'shL.x': -1.3 * at, 'shL.z': 0.05, 'elL.x': -0.45 * at + Math.sin(t * 1.5) * 0.05,
      'shR.x': -0.1, 'shR.z': -0.25, 'elR.x': -0.5,
    })),
  }),
  // turns the crank: the gears turn
  crank: benchMove(6, {
    bubble: { icon: 'gear', text: 'Testing gears' },
    fx: (t, doc) => { doc.gearSpeed = t > 1.2 && t < 5.1 ? 2.5 : 0; },
    pose: atBench((t, at) => ({
      'torso.rx': 0.1 * at,
      'shL.x': (-1.2 + Math.sin(t * 2.5) * 0.18) * at, 'shL.z': Math.cos(t * 2.5) * 0.15 * at, 'elL.x': -0.5 * at,
      'shR.x': -0.25, 'shR.z': -0.3, 'elR.x': -0.6,
    })),
  }),
  // wipes his gloves with a rag
  wipe: {
    props: { rag: true, wrench: false },
    duration: () => 4,
    pose: (t) => ({
      'shL.x': -0.8, 'shL.z': -0.25, 'elL.x': -1.1 + Math.sin(t * 9) * 0.1,
      'shR.x': -0.8 + Math.sin(t * 9) * 0.08, 'shR.z': 0.25, 'elR.x': -1.1,
      'neck.rx': 0.25,
    }),
  },
  // when the timer ends: the machine runs, steam puffs, thumbs up
  itRuns: {
    bubble: { icon: 'party', text: 'It runs!' },
    props: { steam: true, wrench: true },
    mouth: 'o',
    duration: () => 6.5,
    fx: (t, doc) => { doc.gearSpeed = 7; },
    pose: (t) => {
      const up = Math.abs(Math.sin(t * Math.PI * 1.4));
      return {
        'shL.z': 2.3 + up * 0.25, 'shL.x': -0.2, 'elL.x': -0.3,
        'shR.x': -0.6, 'shR.z': -0.6, 'elR.x': -1.4,
        'body.py': 0.7 + up * 0.04, 'neck.ry': 0.4, 'neck.rx': -0.1,
      };
    },
  },
  // back to rest: machine stops
  idle: {
    duration: () => 4 + Math.random() * 2,
    fx: (t, doc) => { doc.gearSpeed = 0.4; },
    pose: (t) => ({
      'body.py': 0.7 + Math.sin(t * 2.2) * 0.004,
      'torso.rx': Math.sin(t * 2.2) * 0.02,
      'neck.ry': Math.sin(t * 0.55) * 0.22,
      'shL.z': 0.14, 'shR.z': -0.14,
    }),
  },
};
