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
export function buildGlyph(text, size = 0.62, depth = 0.07, { px = 360, family = DEVANAGARI, wide = 1, layers: layerCount = 28 } = {}) {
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
  const layers = layerCount;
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

// Just the Om: big, thick and golden, floating on its own (no base, lamps or rings).
// It sways gently (never spins all the way round, so it always reads as solid gold),
// and glows a little brighter now and then and when the timer ends.
export function buildHindu() {
  const root = new THREE.Group();
  const emblem = new THREE.Group();
  emblem.position.y = 0.62;
  root.add(emblem);
  // a soft rising-sun glow behind the Om that slowly brightens and fades
  const sunCanvas = document.createElement('canvas');
  sunCanvas.width = sunCanvas.height = 512;
  const sx = sunCanvas.getContext('2d');
  const sg = sx.createRadialGradient(256, 256, 0, 256, 256, 256);
  sg.addColorStop(0, 'rgba(255,236,170,0.95)');
  sg.addColorStop(0.25, 'rgba(255,196,90,0.6)');
  sg.addColorStop(0.55, 'rgba(255,140,40,0.2)');
  sg.addColorStop(1, 'rgba(255,120,30,0)');
  sx.fillStyle = sg;
  sx.fillRect(0, 0, 512, 512);
  const sun = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 1.55), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sunCanvas), transparent: true, depthWrite: false }));
  sun.position.z = -0.25;
  emblem.add(sun);
  // soft sun rays, turning very slowly
  const rayCanvas = document.createElement('canvas');
  rayCanvas.width = rayCanvas.height = 512;
  const rx = rayCanvas.getContext('2d');
  rx.translate(256, 256);
  for (let i = 0; i < 24; i++) {
    rx.rotate((Math.PI * 2) / 24);
    const g = rx.createLinearGradient(0, 0, 0, -256);
    g.addColorStop(0, 'rgba(255,210,120,0.55)');
    g.addColorStop(1, 'rgba(255,180,80,0)');
    rx.fillStyle = g;
    rx.beginPath(); rx.moveTo(-10, 0); rx.lineTo(0, -256); rx.lineTo(10, 0); rx.closePath(); rx.fill();
  }
  const rays = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(rayCanvas), transparent: true, depthWrite: false }));
  rays.position.z = -0.27;
  emblem.add(rays);

  const om = buildGlyph('ॐ', 1.15, 0.15, { layers: 64 });
  emblem.add(om);
  const faces = om.children.slice(0, 2).map((m) => m.material);

  const j = { root, body: emblem, emblem, om };
  j.eyes = [];
  j.brows = [];
  j.propNames = [];
  j.defaultProps = {};
  j.noBubbles = true;
  j.autoMoves = ['idle', 'glow', 'idle', 'bow'];
  j.danceMove = 'glow';
  j.walkRange = 0;
  j.view = { pos: [0, 0.85, 3.6], look: [0, 0.78, 0], compactPos: [0, 0.85, 3.4], compactLook: [0, 0.74, 0] };
  j.shadow = { x: 0, sx: 0.9, sy: 0.35 };
  j.rest = { 'emblem.py': 0.62, 'emblem.ry': 0, 'emblem.rx': 0 };
  j.actions = HINDU_ACTIONS;
  j.glow = 0;
  j.tick = (time) => {
    faces.forEach((m) => (m.emissiveIntensity = 0.35 + j.glow * 0.9));
    // the sun glow rises and falls like breathing (about every 8 s), brighter when the Om glows
    const breath = 0.5 + 0.5 * Math.sin(time * 0.8);
    sun.material.opacity = 0.3 + breath * 0.5 + j.glow * 0.2;
    sun.scale.setScalar(0.85 + breath * 0.25 + j.glow * 0.15);
    rays.material.opacity = 0.08 + breath * 0.22 + j.glow * 0.25;
    rays.rotation.z = time * 0.05;
  };
  return j;
}

export const HINDU_ACTIONS = {
  idle: {
    duration: () => 7,
    fx: (t, doc) => { doc.glow = 0; },
    pose: (t) => ({ 'emblem.py': 0.62 + Math.sin(t * 1.1) * 0.02, 'emblem.ry': Math.sin(t * 0.5) * 0.28 }),
  },
  // the Om glows warmly and softly brightens, then settles
  glow: {
    duration: () => 6,
    fx: (t, doc) => { doc.glow = Math.sin(Math.min(1, t / 6) * Math.PI); },
    pose: (t) => ({ 'emblem.py': 0.62 + Math.sin(Math.min(1, t / 6) * Math.PI) * 0.04, 'emblem.ry': Math.sin(t * 0.6) * 0.15 }),
  },
  // on tab switch and now and then: a gentle bow forward
  bow: {
    duration: () => 2.6,
    fx: (t, doc) => { doc.glow = 0.3; },
    pose: (t) => ({ 'emblem.py': 0.62, 'emblem.rx': Math.sin(Math.min(t, 1.6) / 1.6 * Math.PI) * 0.2 }),
  },
};
HINDU_ACTIONS.wave = HINDU_ACTIONS.bow;
