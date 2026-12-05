// "Hindu · Om": a golden Om (ॐ) inside a gold ring, floating above a lotus,
// with diyas, falling marigold and jasmine petals, and an aarti that circles it
// (the same calm motion as the Venkatesaya emblem). No speech bubbles.
import * as THREE from 'three';
import { M, buildLotus, buildDiya, VENKATESHA_ACTIONS } from './venkatesha.js';

const DEVANAGARI = '"Kohinoor Devanagari","Devanagari Sangam MN","Devanagari MT","Nirmala UI","Mangal","Noto Serif Devanagari","Noto Sans Devanagari","Lohit Devanagari",serif';

// draw a glyph in gold on a transparent canvas
function glyphCanvas(text, px = 360, family = DEVANAGARI, wide = 1) {
  const c = document.createElement('canvas');
  c.width = 512 * wide; c.height = 512;
  const x = c.getContext('2d');
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.font = `700 ${px}px ${family}`;
  // centre the ink, not the text box
  const m = x.measureText(text);
  const cy = 256 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
  const g = x.createLinearGradient(0, 80, 0, 440);
  g.addColorStop(0, '#fff1b8');
  g.addColorStop(0.35, '#f6c445');
  g.addColorStop(0.7, '#d99a1e');
  g.addColorStop(1, '#a86a0c');
  x.lineJoin = 'round';
  x.lineWidth = 14;
  x.strokeStyle = '#9a5d06';
  x.strokeText(text, c.width / 2, cy);
  x.fillStyle = g;
  x.fillText(text, c.width / 2, cy);
  return c;
}

// a thick 3D gold cut-out of a glyph: front and back faces with a solid edge between
export function buildGlyph(text, size = 0.62, depth = 0.07, { px = 360, family = DEVANAGARI, wide = 1 } = {}) {
  const g = new THREE.Group();
  const tex = new THREE.CanvasTexture(glyphCanvas(text, px, family, wide));
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  const plane = new THREE.PlaneGeometry(size * wide, size);
  const face = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.4, metalness: 0.55, roughness: 0.3, emissive: 0x3a2400, emissiveIntensity: 0.35 });
  const front = new THREE.Mesh(plane, face);
  front.position.z = depth / 2;
  const back = new THREE.Mesh(plane, face);
  back.position.z = -depth / 2;
  back.rotation.y = Math.PI;
  g.add(front, back);
  const edge = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.4, color: 0xb07a20, metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide });
  const layers = 28;
  for (let i = 1; i < layers; i++) {
    const l = new THREE.Mesh(plane, edge);
    l.position.z = -depth / 2 + (i / layers) * depth;
    g.add(l);
  }
  return g;
}

// gold ring with small beads around the Om, and soft rays behind it
function buildRing() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.02, 16, 96), M.gold));
  const bead = new THREE.SphereGeometry(0.02, 12, 10);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const b = new THREE.Mesh(bead, i % 2 ? M.goldDeep : M.red);
    b.position.set(Math.cos(a) * 0.38, Math.sin(a) * 0.38, 0.02);
    g.add(b);
  }
  // soft rays: small rounded golden petals around the ring
  const ray = new THREE.SphereGeometry(1, 16, 10);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const r = new THREE.Mesh(ray, i % 2 ? M.gold : M.goldDeep);
    const d = i % 2 ? 0.445 : 0.43;
    r.position.set(Math.cos(a) * d, Math.sin(a) * d, -0.01);
    r.rotation.z = a;
    r.scale.set(i % 2 ? 0.05 : 0.04, 0.022, 0.012);
    g.add(r);
  }
  return g;
}

export function buildHindu() {
  const root = new THREE.Group();
  const shrine = new THREE.Group();
  root.add(shrine);
  shrine.add(buildLotus());

  const emblem = new THREE.Group();              // floats gently above the lotus
  emblem.position.y = 0.84;
  shrine.add(emblem);
  const ring = buildRing();
  emblem.add(ring);
  const om = buildGlyph('ॐ', 0.82, 0.08);
  om.position.y = 0.02;
  emblem.add(om);

  const diyas = [];
  for (const s of [1, -1]) {
    const d = buildDiya();
    d.position.set(0.58 * s, 0.03, 0.38);
    d.rotation.y = -0.5 * s;
    shrine.add(d);
    diyas.push(d);
  }
  // aarti plate (circles the Om during the aarti)
  const aarti = new THREE.Group();
  aarti.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.015, 32), M.gold));
  const aartiDiya = buildDiya();
  aartiDiya.scale.setScalar(0.8);
  aartiDiya.position.y = 0.03;
  aarti.add(aartiDiya);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), i % 2 ? M.marigold : M.marigold2);
    f.position.set(Math.cos(a) * 0.08, 0.012, Math.sin(a) * 0.08);
    aarti.add(f);
  }
  aarti.visible = false;
  shrine.add(aarti);
  diyas.push(aartiDiya);

  const petals = new THREE.Group();
  const pGeo = new THREE.SphereGeometry(0.018, 8, 6);
  const mats = [M.marigold, M.marigold2, M.jasmine, M.lotusOut];
  for (let i = 0; i < 36; i++) {
    const p = new THREE.Mesh(pGeo, mats[i % mats.length]);
    p.scale.y = 0.35;
    p.userData = { x: (Math.random() * 2 - 1) * 0.9, z: (Math.random() * 2 - 1) * 0.5, speed: 0.12 + Math.random() * 0.12, phase: Math.random() * 10, spin: Math.random() * 4 };
    petals.add(p);
  }
  shrine.add(petals);

  const j = { root, body: shrine, emblem, ring, om, aarti, petals, diyas };
  j.eyes = [];
  j.brows = [];
  j.propNames = ['aarti'];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'aarti', 'glow', 'aarti'];
  j.danceMove = 'aarti';
  j.walkRange = 0;
  j.view = { pos: [0, 0.95, 4.0], look: [0, 0.66, 0], compactPos: [0, 0.95, 3.65], compactLook: [0, 0.68, 0] };
  j.shadow = { x: 0, sx: 1.4, sy: 0.6 };
  j.rest = { 'body.py': 0, 'emblem.py': 0.84, 'emblem.ry': 0, 'emblem.rx': 0 };
  // same calm moves as the Venkatesaya emblem, lifted to the Om's height
  const lift = 0.84 - 0.62;
  j.actions = Object.fromEntries(Object.entries(VENKATESHA_ACTIONS).map(([k, a]) => [k, {
    ...a,
    pose: (...args) => {
      const p = a.pose(...args);
      if (p['emblem.py'] !== undefined) p['emblem.py'] += lift;
      return p;
    },
    fx: a.fx && ((t, doc) => { a.fx(t, doc); if (k === 'aarti' && doc.aarti.visible) doc.aarti.position.y += lift * Math.min(1, t); }),
  }]));

  let petalRate = 1;
  j.setPetalRate = (r) => (petalRate = r);
  j.tick = (time) => {
    ring.rotation.z = time * 0.15;               // the ring of beads turns slowly
    for (const d of diyas) {
      const f = 1 + Math.sin(time * 17 + d.id) * 0.08 + Math.sin(time * 29 + d.id) * 0.05;
      d.userData.flame.scale.set(1 / f, f, 1 / f);
      d.userData.light.intensity = 0.5 + (f - 1) * 2;
    }
    petals.children.forEach((p, i) => {
      const u = p.userData;
      p.visible = i / petals.children.length <= petalRate;
      if (!p.visible) return;
      p.position.set(u.x + Math.sin(time * 1.5 + u.phase) * 0.06, 1.6 - (((time + u.phase) * u.speed) % 1) * 1.6, u.z);
      p.rotation.set(time * u.spin, time * u.spin * 0.7, 0);
    });
  };
  return j;
}
