// "Software Engineer": sits at a desk in a hoodie with headphones round his
// neck. The monitor shows live code; he types, debugs (red error → green
// tests), sips coffee, explains bugs to a rubber duck, and deploys when the
// timer ends.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, metalness: 0, ...o });
const M = {
  skin: std(0xe0a77c, { roughness: 0.65 }),
  skinShade: std(0xc98f66, { roughness: 0.7 }),
  hair: std(0x221a14, { roughness: 0.85 }),
  hoodie: std(0x4338ca, { roughness: 0.8 }),
  hoodieDark: std(0x3730a3, { roughness: 0.8 }),
  string: std(0xf8fafc, { roughness: 0.6 }),
  jeans: std(0x1e3a8a, { roughness: 0.8 }),
  shoe: std(0xf8fafc, { roughness: 0.45 }),
  sole: std(0xef4444, { roughness: 0.5 }),
  frame: std(0x111827, { roughness: 0.3, metalness: 0.4 }),
  lens: new THREE.MeshPhysicalMaterial({ color: 0xdbeafe, transparent: true, opacity: 0.2, roughness: 0, clearcoat: 1 }),
  eye: std(0x111827, { roughness: 0.3 }),
  white: std(0xffffff, { roughness: 0.3 }),
  mouth: std(0x7f1d1d, { roughness: 0.5 }),
  phones: std(0x1f2937, { roughness: 0.35, metalness: 0.3 }),
  phonesPad: std(0xef4444, { roughness: 0.6 }),
  wood: std(0xc08552, { roughness: 0.7 }),
  woodDark: std(0x8b5a2b, { roughness: 0.75 }),
  metal: std(0x9ca3af, { roughness: 0.3, metalness: 0.8 }),
  chair: std(0x1f2937, { roughness: 0.6 }),
  chairSeat: std(0x334155, { roughness: 0.7 }),
  monitor: std(0x111827, { roughness: 0.35, metalness: 0.3 }),
  key: std(0x374151, { roughness: 0.5 }),
  keyTop: std(0xe5e7eb, { roughness: 0.5 }),
  mug: std(0xf8fafc, { roughness: 0.3 }),
  coffee: std(0x4b2e1a, { roughness: 0.2 }),
  duck: std(0xfacc15, { roughness: 0.4 }),
  beak: std(0xf97316, { roughness: 0.4 }),
  pot: std(0xd6d3d1, { roughness: 0.6 }),
  leaf: std(0x16a34a, { roughness: 0.7 }),
  sticker: std(0x22c55e, { roughness: 0.5 }),
  rug: std(0x334155, { roughness: 0.95 }),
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

// ---------------- the monitor screen (drawn live) ----------------
const CODE = [
  [['#c084fc', 'import'], ['#e2e8f0', ' { clock } '], ['#c084fc', 'from'], ['#86efac', " './time'"]],
  [],
  [['#c084fc', 'export function'], ['#7dd3fc', ' startTimer'], ['#e2e8f0', '(minutes) {']],
  [['#e2e8f0', '  '], ['#c084fc', 'const'], ['#e2e8f0', ' end = clock.'], ['#7dd3fc', 'now'], ['#e2e8f0', '() + minutes * '], ['#fdba74', '60000']],
  [['#e2e8f0', '  '], ['#c084fc', 'return'], ['#e2e8f0', ' { end, '], ['#fdba74', 'running'], ['#e2e8f0', ': '], ['#fdba74', 'true'], ['#e2e8f0', ' }']],
  [['#e2e8f0', '}']],
  [],
  [['#64748b', '// the doctor waves when you switch tabs']],
  [['#c084fc', 'export const'], ['#7dd3fc', ' wave'], ['#e2e8f0', ' = () => doctor.'], ['#7dd3fc', 'play'], ['#e2e8f0', '('], ['#86efac', "'wave'"], ['#e2e8f0', ')']],
  [],
  [['#c084fc', 'async function'], ['#7dd3fc', ' deploy'], ['#e2e8f0', '() {']],
  [['#e2e8f0', '  '], ['#c084fc', 'await'], ['#e2e8f0', ' build()']],
  [['#e2e8f0', '  '], ['#c084fc', 'await'], ['#e2e8f0', ' test()']],
  [['#e2e8f0', '  '], ['#c084fc', 'return'], ['#86efac', " 'shipped'"]],
  [['#e2e8f0', '}']],
];
function makeScreen() {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 400;
  const x = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  let lastKey = '';
  const draw = (mode, t) => {
    const typed = mode === 'code' ? 140 + Math.floor(t * 34) : 9999;
    const key = mode + ':' + Math.min(typed, 600) + ':' + Math.floor(t * 2);
    if (key === lastKey) return;
    lastKey = key;
    x.fillStyle = '#0b1120'; x.fillRect(0, 0, 640, 400);
    // window bar
    x.fillStyle = '#1e293b'; x.fillRect(0, 0, 640, 30);
    [['#ef4444', 18], ['#f59e0b', 38], ['#22c55e', 58]].forEach(([col, cx]) => { x.fillStyle = col; x.beginPath(); x.arc(cx, 15, 6, 0, Math.PI * 2); x.fill(); });
    x.fillStyle = '#94a3b8'; x.font = '15px monospace'; x.fillText('timer.js', 280, 20);
    if (mode === 'deploy') {
      x.fillStyle = '#052e16'; x.fillRect(0, 30, 640, 370);
      // little rocket
      x.save(); x.translate(320, 165 - (t % 2) * 10);
      x.fillStyle = '#e2e8f0'; x.beginPath(); x.moveTo(0, -60); x.quadraticCurveTo(28, -20, 22, 30); x.lineTo(-22, 30); x.quadraticCurveTo(-28, -20, 0, -60); x.fill();
      x.fillStyle = '#38bdf8'; x.beginPath(); x.arc(0, -10, 10, 0, Math.PI * 2); x.fill();
      x.fillStyle = '#ef4444'; x.beginPath(); x.moveTo(-22, 30); x.lineTo(-38, 50); x.lineTo(-22, 10); x.fill(); x.beginPath(); x.moveTo(22, 30); x.lineTo(38, 50); x.lineTo(22, 10); x.fill();
      x.fillStyle = t % 0.3 < 0.15 ? '#fbbf24' : '#f97316'; x.beginPath(); x.moveTo(-12, 32); x.lineTo(0, 70); x.lineTo(12, 32); x.fill();
      x.restore();
      x.fillStyle = '#4ade80'; x.font = 'bold 44px monospace'; x.textAlign = 'center';
      x.fillText('DEPLOYED ✓', 320, 300);
      x.fillStyle = '#86efac'; x.font = '18px monospace'; x.fillText('v1.0.0 is live', 320, 335);
      x.textAlign = 'left';
    } else {
      let n = 0;
      CODE.forEach((line, i) => {
        const y = 60 + i * 24;
        x.fillStyle = '#475569'; x.font = '17px monospace'; x.fillText(String(i + 1).padStart(2, ' '), 10, y);
        let cx = 48;
        for (const [col, txt] of line) {
          const show = Math.max(0, Math.min(txt.length, typed - n));
          n += txt.length;
          x.fillStyle = col; x.font = 'bold 19px monospace';
          x.fillText(txt.slice(0, show), cx, y);
          cx += x.measureText(txt).width;
        }
        n += 1;
      });
      // blinking cursor while typing
      if (mode === 'code' && typed < n && Math.floor(t * 3) % 2) { x.fillStyle = '#e2e8f0'; x.fillRect(48 + ((typed * 11) % 400), 60 + Math.min(14, Math.floor(typed / 30)) * 24 - 16, 11, 20); }
      if (mode === 'error' || mode === 'pass') {
        x.fillStyle = mode === 'error' ? '#450a0a' : '#052e16'; x.fillRect(0, 330, 640, 70);
        x.fillStyle = mode === 'error' ? '#f87171' : '#4ade80'; x.font = 'bold 20px monospace';
        x.fillText(mode === 'error' ? '✗ TypeError: minutes is undefined (line 4)' : '✓ 24 tests passed', 20, 372);
        if (mode === 'error') { x.fillStyle = 'rgba(248,113,113,0.25)'; x.fillRect(40, 3 * 24 + 42, 600, 24); }
      }
    }
    tex.needsUpdate = true;
  };
  draw('code', 0);
  return { tex, draw };
}

// ---------------- the engineer (seated) ----------------
function buildPerson() {
  const root = new THREE.Group();
  const body = pivot(root, 0, 0.42, 0);
  const j = { root, body };
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const hip = pivot(body, 0.1 * s, 0, 0);
    hip.add(mesh(new THREE.CapsuleGeometry(0.088, 0.2, 8, 16), M.jeans, { y: -0.16 }));
    const knee = pivot(hip, 0, -0.33, 0);
    knee.add(mesh(new THREE.CapsuleGeometry(0.08, 0.2, 8, 16), M.jeans, { y: -0.14 }));
    const foot = pivot(knee, 0, -0.31, 0);
    foot.add(mesh(new THREE.SphereGeometry(0.085, 20, 14), M.shoe, { z: 0.05, sy: 0.62, sz: 1.45 }));
    foot.add(mesh(new THREE.TorusGeometry(0.075, 0.012, 6, 24), M.sole, { y: -0.035, z: 0.05, rx: Math.PI / 2, sy: 1.45 }));
    j['hip' + side] = hip;
    j['knee' + side] = knee;
  }
  const torso = pivot(body, 0, 0.02, 0);
  j.torso = torso;
  // hoodie with pocket, drawstrings and a hood behind the neck
  torso.add(mesh(new THREE.CylinderGeometry(0.25, 0.27, 0.52, 32), M.hoodie, { y: 0.17 }));
  torso.add(mesh(new THREE.SphereGeometry(0.25, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.hoodie, { y: 0.43, sy: 0.45 }));
  torso.add(mesh(new THREE.TorusGeometry(0.27, 0.025, 8, 40), M.hoodieDark, { y: -0.08, rx: Math.PI / 2 }));
  torso.add(mesh(new THREE.BoxGeometry(0.28, 0.12, 0.02), M.hoodieDark, { y: 0.02, z: 0.262 }));
  for (const s of [1, -1]) {
    torso.add(mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.16, 6), M.string, { x: 0.04 * s, y: 0.4, z: 0.245, rx: -0.15 }));
    torso.add(mesh(new THREE.SphereGeometry(0.01, 8, 6), M.string, { x: 0.04 * s, y: 0.32, z: 0.257 }));
  }
  torso.add(mesh(new THREE.TorusGeometry(0.13, 0.05, 10, 30), M.hoodie, { y: 0.5, z: -0.06, rx: Math.PI / 2 - 0.4 }));     // hood
  torso.add(mesh(new THREE.CircleGeometry(0.035, 6), M.sticker, { x: 0.15, y: 0.3, z: 0.24, ry: 0.5 }));                // logo patch
  for (const [side, s] of [['L', 1], ['R', -1]]) {
    const sh = pivot(torso, 0.27 * s, 0.3, 0);
    sh.rotation.z = 0.12 * s;
    sh.add(mesh(new THREE.SphereGeometry(0.095, 20, 16), M.hoodie));
    sh.add(mesh(new THREE.CapsuleGeometry(0.074, 0.2, 8, 16), M.hoodie, { y: -0.15 }));
    const el = pivot(sh, 0, -0.3, 0);
    el.add(mesh(new THREE.CapsuleGeometry(0.068, 0.15, 8, 16), M.hoodie, { y: -0.1 }));
    el.add(mesh(new THREE.TorusGeometry(0.06, 0.02, 8, 20), M.hoodieDark, { y: -0.21, rx: Math.PI / 2 }));
    if (side === 'L') el.add(mesh(new THREE.BoxGeometry(0.045, 0.05, 0.03), M.frame, { x: 0.05, y: -0.2, rz: Math.PI / 2 }));   // smartwatch
    const hand = pivot(el, 0, -0.29, 0);
    hand.add(mesh(new THREE.SphereGeometry(0.06, 18, 14), M.skin, { sy: 1.1 }));
    j['sh' + side] = sh;
    j['el' + side] = el;
    j['hand' + side] = hand;
  }
  torso.add(mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.1, 16), M.skin, { y: 0.53 }));
  // headphones resting round the neck
  torso.add(mesh(new THREE.TorusGeometry(0.12, 0.016, 8, 36, Math.PI * 1.2), M.phones, { y: 0.5, z: 0.04, rx: Math.PI / 2 + 0.3, rz: -0.94 }));
  for (const s of [1, -1]) {
    torso.add(mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.035, 20), M.phones, { x: 0.11 * s, y: 0.47, z: 0.08, rz: Math.PI / 2, ry: 0.4 * s }));
    torso.add(mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.01, 20), M.phonesPad, { x: 0.13 * s, y: 0.47, z: 0.09, rz: Math.PI / 2, ry: 0.4 * s }));
  }
  const neck = pivot(torso, 0, 0.56, 0);
  const head = pivot(neck, 0, 0.17, 0);
  Object.assign(j, { neck, head });
  head.add(mesh(new THREE.SphereGeometry(0.195, 36, 28), M.skin, { sy: 1.04 }));
  head.add(mesh(new THREE.SphereGeometry(0.16, 28, 20), M.skin, { y: -0.06, z: 0.02 }));
  for (const s of [1, -1]) head.add(mesh(new THREE.SphereGeometry(0.042, 14, 12), M.skinShade, { x: 0.19 * s, y: -0.01, sz: 0.55 }));
  // messy hair
  head.add(mesh(new THREE.SphereGeometry(0.205, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.45), M.hair, { y: 0.02, rx: -0.2 }));
  for (const [x, z, r] of [[0.06, 0.12, 0.6], [-0.05, 0.13, -0.5], [0.0, 0.15, 0.1], [0.11, 0.05, 0.9], [-0.11, 0.06, -0.9]]) {
    head.add(mesh(new THREE.ConeGeometry(0.04, 0.08, 8), M.hair, { x, y: 0.19, z, rz: r * 0.5, rx: 0.6 }));
  }
  // eyes behind rectangular glasses
  const eyes = [];
  for (const s of [1, -1]) {
    const e = mesh(new THREE.SphereGeometry(0.026, 16, 12), M.eye, { x: 0.068 * s, y: 0.015, z: 0.175, sy: 1.2 });
    e.add(mesh(new THREE.SphereGeometry(0.008, 8, 6), M.white, { x: 0.01, y: 0.012, z: 0.022 }));
    head.add(e);
    eyes.push(e);
    head.add(mesh(new THREE.BoxGeometry(0.09, 0.065, 0.004), M.lens, { x: 0.07 * s, y: 0.015, z: 0.198 }));
    const fr = new THREE.Group();
    fr.position.set(0.07 * s, 0.015, 0.2);
    fr.add(mesh(new THREE.BoxGeometry(0.095, 0.008, 0.008), M.frame, { y: 0.034 }), mesh(new THREE.BoxGeometry(0.095, 0.008, 0.008), M.frame, { y: -0.034 }));
    fr.add(mesh(new THREE.BoxGeometry(0.008, 0.07, 0.008), M.frame, { x: 0.047 }), mesh(new THREE.BoxGeometry(0.008, 0.07, 0.008), M.frame, { x: -0.047 }));
    head.add(fr);
    head.add(mesh(new THREE.BoxGeometry(0.006, 0.006, 0.16), M.frame, { x: 0.118 * s, y: 0.03, z: 0.12 }));
  }
  head.add(mesh(new THREE.BoxGeometry(0.03, 0.006, 0.006), M.frame, { y: 0.03, z: 0.2 }));
  j.eyes = eyes;
  const brows = [];
  for (const s of [1, -1]) {
    const b = mesh(new THREE.CapsuleGeometry(0.009, 0.05, 4, 8), M.hair, { x: 0.068 * s, y: 0.075, z: 0.185, rz: Math.PI / 2 - 0.08 * s });
    head.add(b);
    brows.push(b);
  }
  j.brows = brows;
  head.add(mesh(new THREE.SphereGeometry(0.024, 12, 10), M.skinShade, { y: -0.03, z: 0.195 }));
  const smile = mesh(new THREE.TorusGeometry(0.035, 0.009, 8, 20, Math.PI), M.mouth, { y: -0.08, z: 0.175, rz: Math.PI, rx: -0.2 });
  const mouthO = mesh(new THREE.SphereGeometry(0.024, 12, 10), M.mouth, { y: -0.09, z: 0.18, sz: 0.4 });
  mouthO.visible = false;
  head.add(smile, mouthO);
  Object.assign(j, { smile, mouthO });

  // props in his hands
  const handMug = new THREE.Group();
  handMug.add(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20), M.mug));
  handMug.add(mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 16), M.mug, { x: 0.05 }));
  handMug.add(mesh(new THREE.CircleGeometry(0.04, 20), M.coffee, { y: 0.045, rx: -Math.PI / 2 }));
  handMug.position.set(0, -0.06, 0.04);
  handMug.visible = false;
  j.handR.add(handMug);
  j.handMug = handMug;
  const handDuck = buildDuck();
  handDuck.position.set(0, -0.02, 0.06);
  handDuck.rotation.x = Math.PI;
  handDuck.visible = false;
  j.handL.add(handDuck);
  j.handDuck = handDuck;
  return j;
}

function buildDuck() {
  const d = new THREE.Group();
  d.add(mesh(new THREE.SphereGeometry(0.045, 16, 12), M.duck, { y: 0.03, sx: 1.2, sz: 1.0 }));
  d.add(mesh(new THREE.SphereGeometry(0.03, 16, 12), M.duck, { y: 0.08, z: 0.02 }));
  d.add(mesh(new THREE.ConeGeometry(0.012, 0.03, 10), M.beak, { y: 0.075, z: 0.055, rx: Math.PI / 2 }));
  for (const s of [1, -1]) d.add(mesh(new THREE.SphereGeometry(0.006, 8, 6), M.eye, { x: 0.015 * s, y: 0.09, z: 0.045 }));
  return d;
}

// ---------------- desk + chair ----------------
function buildStation(screen) {
  const g = new THREE.Group();
  // office chair
  const chair = pivot(g, 0, 0, -0.02);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    chair.add(mesh(new THREE.BoxGeometry(0.03, 0.025, 0.24), M.chair, { x: Math.sin(a) * 0.12, y: 0.05, z: Math.cos(a) * 0.12, ry: a }));
    chair.add(mesh(new THREE.SphereGeometry(0.025, 10, 8), M.chair, { x: Math.sin(a) * 0.24, y: 0.025, z: Math.cos(a) * 0.24 }));
  }
  chair.add(mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.26, 12), M.metal, { y: 0.19 }));
  chair.add(mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 28), M.chairSeat, { y: 0.33, sz: 1.0 }));
  chair.add(mesh(new THREE.BoxGeometry(0.44, 0.5, 0.07), M.chairSeat, { y: 0.66, z: -0.27, rx: -0.1 }));
  chair.add(mesh(new THREE.BoxGeometry(0.03, 0.3, 0.03), M.metal, { y: 0.45, z: -0.25 }));
  // desk in front of him
  const desk = pivot(g, 0, 0, 0.5);
  desk.add(mesh(new THREE.BoxGeometry(1.0, 0.04, 0.48), M.wood, { y: 0.6 }));
  desk.add(mesh(new THREE.BoxGeometry(1.0, 0.012, 0.48), M.woodDark, { y: 0.575 }));
  for (const [x, z] of [[-0.46, -0.2], [0.46, -0.2], [-0.46, 0.2], [0.46, 0.2]]) desk.add(mesh(new THREE.BoxGeometry(0.035, 0.58, 0.035), M.metal, { x, y: 0.29, z }));
  // monitor with live code
  const mon = pivot(desk, 0, 0.62, 0.12);
  mon.add(mesh(new THREE.BoxGeometry(0.16, 0.012, 0.1), M.monitor, { y: 0.006 }));
  mon.add(mesh(new THREE.BoxGeometry(0.03, 0.16, 0.02), M.monitor, { y: 0.09, z: 0.02 }));
  mon.add(mesh(new THREE.BoxGeometry(0.58, 0.37, 0.025), M.monitor, { y: 0.32, z: 0.0 }));
  mon.add(mesh(new THREE.PlaneGeometry(0.55, 0.344), new THREE.MeshBasicMaterial({ map: screen.tex }), { y: 0.32, z: -0.014, ry: Math.PI }));
  mon.rotation.y = Math.PI - 0.7;       // screen faces him, turned towards you
  // keyboard + mouse
  const kb = pivot(desk, 0, 0.62, -0.12);
  kb.add(mesh(new THREE.BoxGeometry(0.42, 0.02, 0.13), M.key, { y: 0.01 }));
  for (let r = 0; r < 4; r++) for (let c = 0; c < 12; c++) kb.add(mesh(new THREE.BoxGeometry(0.026, 0.01, 0.022), M.keyTop, { x: -0.18 + c * 0.033, y: 0.025, z: -0.045 + r * 0.03 }));
  desk.add(mesh(new THREE.SphereGeometry(0.03, 14, 10), M.key, { x: 0.3, y: 0.635, z: -0.12, sy: 0.5, sz: 1.4 }));
  // mug, duck, plant
  const mug = new THREE.Group();
  mug.add(mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.1, 20), M.mug, { y: 0.05 }));
  mug.add(mesh(new THREE.TorusGeometry(0.028, 0.009, 8, 16), M.mug, { x: 0.05, y: 0.05 }));
  mug.add(mesh(new THREE.CircleGeometry(0.04, 20), M.coffee, { y: 0.095, rx: -Math.PI / 2 }));
  mug.position.set(-0.36, 0.62, -0.1);
  desk.add(mug);
  const duck = buildDuck();
  duck.position.set(0.34, 0.62, 0.08);
  duck.rotation.y = Math.PI + 0.5;
  desk.add(duck);
  const plant = pivot(desk, -0.38, 0.62, 0.15);
  plant.add(mesh(new THREE.CylinderGeometry(0.05, 0.04, 0.08, 16), M.pot, { y: 0.04 }));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    plant.add(mesh(new THREE.SphereGeometry(0.03, 10, 8), M.leaf, { x: Math.cos(a) * 0.03, y: 0.12 + (i % 2) * 0.03, z: Math.sin(a) * 0.03, sy: 2, rx: Math.sin(a) * 0.5, rz: -Math.cos(a) * 0.5 }));
  }
  // a little rug
  g.add(mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.01, 40), M.rug, { y: 0.005, z: 0.2, sx: 1.1, sz: 0.85 }));
  return { g, mug, duck };
}

export function buildSoftwareEngineer() {
  const root = new THREE.Group();
  const screen = makeScreen();
  const station = new THREE.Group();
  station.rotation.y = 0.95;              // three-quarter view: you see him and his screen
  station.position.set(-0.12, 0, -0.15);
  root.add(station);
  const st = buildStation(screen);
  station.add(st.g);
  const p = buildPerson();
  station.add(p.root);

  const j = { ...p, root, mover: p.root, screen, deskMug: st.mug, deskDuck: st.duck };
  j.propNames = ['handMug', 'handDuck', 'deskMug', 'deskDuck'];
  j.defaultProps = { deskMug: true, deskDuck: true };
  j.autoMoves = ['type', 'type', 'debug', 'coffee', 'type', 'duck', 'stretch', 'thinking'];
  j.danceMove = 'deploy';
  j.walkRange = 0;
  j.view = { pos: [0.1, 1.15, 4.0], look: [0.1, 0.62, 0], compactPos: [0.1, 1.15, 3.7], compactLook: [0.1, 0.62, 0] };
  j.shadow = { x: 0.05, sx: 1.5, sy: 0.7 };
  j.rest = SEATED_REST;
  j.actions = SOFTWARE_ACTIONS;
  j.screenMode = 'code';
  j.screenT = 0;
  j.tick = () => screen.draw(j.screenMode, j.screenT);
  return j;
}

// ---------------- seated pose + moves ----------------
const SEATED_REST = {
  'root.ry': 0, 'body.py': 0.42, 'body.rz': 0,
  'torso.rx': 0.05, 'torso.ry': 0, 'torso.rz': 0,
  'neck.rx': 0.05, 'neck.ry': 0, 'neck.rz': 0,
  // hands resting on the desk edge
  'shL.x': -0.85, 'shL.y': 0, 'shL.z': -0.05, 'elL.x': -0.7, 'elL.z': 0,
  'shR.x': -0.85, 'shR.y': 0, 'shR.z': 0.05, 'elR.x': -0.7, 'elR.z': 0,
  'hipL.x': -1.5, 'hipL.z': 0.06, 'kneeL.x': 1.45, 'hipR.x': -1.5, 'hipR.z': -0.06, 'kneeR.x': 1.45,
};
const screenFx = (mode) => (t, doc) => { doc.screenMode = typeof mode === 'function' ? mode(t) : mode; doc.screenT = t; };

export const SOFTWARE_ACTIONS = {
  idle: {
    duration: () => 3.5,
    fx: screenFx('code'),
    pose: (t) => ({ 'body.py': 0.42 + Math.sin(t * 2) * 0.003, 'neck.ry': Math.sin(t * 0.6) * 0.15 }),
  },
  // typing away, code appears on the screen
  type: {
    bubble: { icon: 'code', text: 'Coding' },
    duration: () => 6,
    fx: screenFx('code'),
    pose: (t) => ({
      'shL.x': -0.95 + Math.max(0, Math.sin(t * 22)) * 0.06, 'elL.x': -0.62,
      'shR.x': -0.95 + Math.max(0, Math.sin(t * 22 + 1.7)) * 0.06, 'elR.x': -0.62,
      'neck.rx': 0.12, 'torso.rx': 0.1, 'neck.ry': Math.sin(t * 0.8) * 0.05,
    }),
  },
  // red error, thinks, then green tests
  debug: {
    bubble: { icon: 'bug', text: 'Debugging' },
    bubble2: { at: 3.2, icon: 'check', text: 'Fixed!' },
    duration: () => 5.5,
    fx: screenFx((t) => (t < 3.2 ? 'error' : 'pass')),
    pose: (t) => (t < 3.2
      ? { 'shR.x': -0.85, 'shR.z': 0.5, 'elR.x': -2.3, 'torso.rx': 0.22, 'neck.rx': 0.1, 'neck.rz': 0.1 }      // hand on chin, leaning in
      : { 'shR.x': -0.3, 'shR.z': -1.0, 'elR.x': -1.6, 'elR.z': 0.4, 'neck.rx': -0.05 }),                   // fist pump
  },
  // sips coffee
  coffee: {
    bubble: { icon: 'coffee', text: 'Coffee' },
    props: { handMug: true, deskMug: false },
    duration: () => 4.5,
    fx: screenFx('code'),
    pose: (t) => {
      const sip = Math.min(1, Math.max(0, Math.sin(Math.min(t, 4) / 4 * Math.PI) * 1.4));
      return { 'shR.x': -0.6 - sip * 0.4, 'shR.z': 0.25 + sip * 0.25, 'elR.x': -1.0 - sip * 1.2, 'neck.rx': -0.12 * sip };
    },
  },
  // explains the bug to his rubber duck
  duck: {
    bubble: { icon: 'duck', text: 'So, the bug is…' },
    props: { handDuck: true, deskDuck: false },
    mouth: 'o',
    duration: () => 4.5,
    fx: screenFx('code'),
    pose: (t) => ({ 'shL.x': -1.25, 'shL.z': -0.25, 'elL.x': -0.9, 'neck.rx': 0.05, 'neck.ry': 0.25, 'neck.rz': Math.sin(t * 5) * 0.05 }),
  },
  // big stretch
  stretch: {
    mouth: 'o',
    duration: () => 3.5,
    fx: screenFx('code'),
    pose: (t) => {
      const k = Math.sin(Math.min(1, t / 3) * Math.PI);
      return { 'shL.x': -0.85 + k * 0.3, 'shL.z': -0.05 + k * 2.6, 'elL.x': -0.7 + k * 0.6, 'shR.x': -0.85 + k * 0.3, 'shR.z': 0.05 - k * 2.6, 'elR.x': -0.7 + k * 0.6, 'torso.rx': 0.05 - k * 0.15, 'neck.rx': -0.2 * k };
    },
  },
  // tab switch: a quick wave from the chair
  wave: {
    bubble: { icon: 'wave' },
    duration: () => 2.4,
    fx: screenFx('code'),
    pose: (t) => ({ 'shR.x': -0.25, 'shR.z': -2.5, 'elR.z': -0.35 + Math.sin(t * 13) * 0.45, 'elR.x': -0.2, 'neck.ry': -0.35 }),
  },
  // timer ends: ships it
  deploy: {
    bubble: { icon: 'rocket', text: 'Deployed!' },
    mouth: 'o',
    duration: () => 6.5,
    fx: screenFx('deploy'),
    pose: (t) => {
      const up = Math.abs(Math.sin(t * Math.PI * 1.6));
      return { 'shL.z': 2.4 + up * 0.3, 'shL.x': -0.2, 'elL.x': -0.2, 'shR.z': -2.4 - up * 0.3, 'shR.x': -0.2, 'elR.x': -0.2, 'body.py': 0.42 + up * 0.02, 'neck.rx': -0.15, 'neck.ry': -0.3 };
    },
  },
};
