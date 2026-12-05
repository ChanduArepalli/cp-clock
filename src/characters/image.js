// "My Image": any PNG / JPG / WebP you upload becomes a small 3D piece —
// the picture on the front and the back, with a solid edge of the exact same
// shape (in the picture's own colours) in between, and a faint light sweep.
// Motion: rotate (spins), sway (turns gently left/right) or still.
import * as THREE from 'three';
import { buildLotus, buildDiya, buildBanner, buildHalo } from './venkatesha.js';
import { petalRain, flicker } from './scenery.js';

function placeholder() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.strokeStyle = 'rgba(255,255,255,0.85)';
  x.lineWidth = 14;
  x.setLineDash([36, 26]);
  x.beginPath(); x.roundRect(40, 40, 432, 432, 60); x.stroke();
  x.setLineDash([]);
  x.lineWidth = 22; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(256, 330); x.lineTo(256, 170); x.moveTo(190, 230); x.lineTo(256, 165); x.lineTo(322, 230); x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.9)';
  x.font = '600 44px -apple-system, "Segoe UI", sans-serif';
  x.textAlign = 'center';
  x.fillText('Upload a PNG', 256, 410);
  return c.toDataURL('image/png');
}

// white where the picture is solid, black where it is transparent (for the shine)
function maskFromAlpha(img) {
  const c = document.createElement('canvas');
  c.width = img.width; c.height = img.height;
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  const s = document.createElement('canvas');
  s.width = img.width; s.height = img.height;
  const sx = s.getContext('2d');
  sx.drawImage(img, 0, 0);
  sx.globalCompositeOperation = 'source-in';
  sx.fillStyle = '#fff';
  sx.fillRect(0, 0, s.width, s.height);
  x.drawImage(s, 0, 0);
  return c;
}
// a soft diagonal band of light that slides across the logo
function shineTexture() {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 64;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 512, 0);
  g.addColorStop(0, 'rgba(255,255,255,0)');
  g.addColorStop(0.44, 'rgba(255,255,255,0)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.85)');
  g.addColorStop(0.56, 'rgba(255,255,255,0)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, 512, 64);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.center.set(0.5, 0.5);
  t.rotation = -0.5;
  return t;
}

export function buildImageModel({ image, motion = 'rotate', env } = {}) {
  const root = new THREE.Group();
  const card = new THREE.Group();        // spins / sways
  card.position.y = 0.78;
  root.add(card);

  const j = { root, body: card, card, eyes: [], brows: [], propNames: [], defaultProps: {} };
  j.noBubbles = true;
  j.autoMoves = ['idle'];
  j.danceMove = 'spin';
  j.walkRange = 0;
  j.motion = motion;
  j.boost = 0;
  j.view = { pos: [0, 0.95, 4.2], look: [0, 0.75, 0], compactPos: [0, 0.95, 3.7], compactLook: [0, 0.77, 0] };
  j.shadow = { x: 0, sx: 0.9, sy: 0.4 };
  j.rest = { 'card.py': 0.78 };
  j.actions = IMAGE_ACTIONS;

  let shine = null;
  new THREE.TextureLoader().load(image || placeholder(), (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const img = tex.image;
    const iw = img.width, ih = img.height;
    const max = 1.15;
    const w = iw >= ih ? max : (max * iw) / ih;
    const h = iw >= ih ? (max * ih) / iw : max;
    const plane = new THREE.PlaneGeometry(w, h);

    // front and back: the same picture, each facing outwards
    const depth = 0.12;
    const face = () => new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.35, roughness: 0.3, metalness: 0.05 });
    const front = new THREE.Mesh(plane, face());
    front.position.z = depth / 2;
    const back = new THREE.Mesh(plane, face());
    back.position.z = -depth / 2;
    back.rotation.y = Math.PI;
    card.add(front, back);

    // solid edge in between, cut to the picture's own shape and coloured by it
    // (many thin opaque layers, slightly darker towards the middle so the depth reads)
    const mask = new THREE.CanvasTexture(maskFromAlpha(img));
    const layers = 72;
    const bands = Array.from({ length: 6 }, (_, b) => new THREE.MeshStandardMaterial({
      map: tex, alphaTest: 0.35, color: new THREE.Color().setScalar(0.62 + 0.3 * (b / 5)), roughness: 0.4, metalness: 0.1, side: THREE.DoubleSide,
    }));
    for (let i = 1; i < layers; i++) {
      const k = Math.abs(i / layers - 0.5) * 2;            // 1 at the faces, 0 in the middle
      const m = bands[Math.round(k * 5)];
      const g = new THREE.Mesh(plane, m);
      g.position.z = -depth / 2 + (i / layers) * depth;
      card.add(g);
    }

    // faint light sweeping across the front, only where the picture is
    shine = new THREE.Mesh(plane, new THREE.MeshBasicMaterial({
      map: shineTexture(), alphaMap: mask, transparent: true,
      depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.45,
    }));
    shine.position.z = depth / 2 + 0.002;
    card.add(shine);

    card.position.y = 0.12 + h / 2;
    j.rest['card.py'] = card.position.y;
    j.baseY = card.position.y;
  });

  j.tick = (time) => {
    const base = j.motion === 'rotate' ? time * 0.7
      : j.motion === 'sway' ? Math.sin(time * 0.8) * 0.55
      : 0;
    card.rotation.y = base + j.boost;
    if (shine) shine.material.map.offset.x = ((time * 0.35) % 2) - 1;   // sweep, then pause off-screen
  };
  return j;
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const IMAGE_ACTIONS = {
  idle: {
    duration: () => 6,
    fx: (t, doc) => { doc.boost = 0; },
    pose: (t, ctx, s, doc) => ({ 'card.py': (doc?.baseY ?? 0.78) + Math.sin(t * 1.3) * 0.02 }),
  },
  // on tab switch: one quick full turn
  wave: {
    duration: () => 1.6,
    fx: (t, doc) => { doc.boost = ease(Math.min(1, t / 1.3)) * Math.PI * 2; },
    pose: (t, ctx, s, doc) => ({ 'card.py': (doc?.baseY ?? 0.78) + Math.sin(Math.min(1, t / 1.3) * Math.PI) * 0.06 }),
  },
  // when the timer ends: spins and bounces
  spin: {
    duration: () => 5,
    fx: (t, doc) => { doc.boost = t * 7; },
    pose: (t, ctx, s, doc) => ({ 'card.py': (doc?.baseY ?? 0.78) + Math.abs(Math.sin(t * 5)) * 0.12 }),
  },
};

// ---------------------------------------------------------------------------
// Picture-based shrine: a sacred picture (PNG with a transparent background)
// shown as a thick 3D cut-out on a lotus, with a golden halo, diyas, falling
// petals and a banner. Ready for picture-based characters (pictures you provide).
// Put the picture at  public/characters/<name>.png

function missingPicture(file) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 640;
  const x = c.getContext('2d');
  x.strokeStyle = 'rgba(255,215,102,0.9)';
  x.lineWidth = 12; x.setLineDash([30, 22]);
  x.beginPath(); x.roundRect(30, 30, 452, 580, 50); x.stroke();
  x.setLineDash([]);
  x.fillStyle = 'rgba(255,240,200,0.95)';
  x.textAlign = 'center';
  x.font = '600 40px -apple-system, "Segoe UI", sans-serif';
  x.fillText('Add the picture:', 256, 290);
  x.font = '500 30px ui-monospace, Menlo, Consolas, monospace';
  x.fillText(file, 256, 345);
  return c.toDataURL('image/png');
}

export function buildImageShrine({ file, banner, petals = [0xf59e0b, 0xea580c, 0xffffff, 0xf9a8d4], bannerColors, motion = 'sway', env } = {}) {
  const root = new THREE.Group();
  root.add(buildLotus());
  const card = new THREE.Group();
  card.position.y = 0.85;
  root.add(card);
  const halo = buildHalo();
  halo.scale.setScalar(1.05);
  halo.position.set(0, 0.1, -0.08);
  card.add(halo);

  const j = { root, body: card, card, eyes: [], brows: [], propNames: ['aarti'], defaultProps: {}, noBubbles: true, walkRange: 0 };
  j.motion = motion;
  j.boost = 0;
  j.view = { pos: [0, 1.05, 4.5], look: [0, 0.8, 0], compactPos: [0, 1.05, 4.1], compactLook: [0, 0.82, 0] };
  j.shadow = { x: 0, sx: 1.4, sy: 0.6 };
  j.rest = { 'card.py': 0.85 };

  const b = buildBanner(banner[0], banner[1], bannerColors);
  b.position.set(0, 0.13, 0.62);
  b.rotation.x = -0.25;
  root.add(b);
  j.lamps = [];
  for (const s of [1, -1]) {
    const d = buildDiya();
    d.position.set(0.6 * s, 0.03, 0.4);
    d.rotation.y = -0.5 * s;
    root.add(d);
    j.lamps.push(d);
  }
  j.petals = petalRain(petals);
  root.add(j.petals);
  // aarti plate for the celebration
  const aarti = new THREE.Group();
  aarti.add(new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.09, 0.015, 32), new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.75, roughness: 0.3, emissive: 0x4a3000, emissiveIntensity: 0.35 })));
  const ad = buildDiya();
  ad.scale.setScalar(0.8);
  ad.position.y = 0.03;
  aarti.add(ad);
  aarti.visible = false;
  root.add(aarti);
  j.aarti = aarti;
  j.lamps.push(ad);

  const show = (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const iw = tex.image.width, ih = tex.image.height;
    const maxH = 1.15, maxW = 1.0;
    let h = maxH, w = (maxH * iw) / ih;
    if (w > maxW) { w = maxW; h = (maxW * ih) / iw; }
    const plane = new THREE.PlaneGeometry(w, h);
    const depth = 0.045, layers = 12;
    for (let i = 0; i <= layers; i++) {
      const edge = i > 0 && i < layers;
      const m = new THREE.MeshStandardMaterial({ map: tex, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.5, color: edge ? 0xb08a3a : 0xffffff, emissive: edge ? 0x2a1a00 : 0x000000 });
      const p = new THREE.Mesh(plane, m);
      p.position.z = -depth / 2 + (i / layers) * depth;
      card.add(p);
    }
    j.baseY = 0.27 + h / 2;
    card.position.y = j.baseY;
    j.rest['card.py'] = j.baseY;
  };
  const loader = new THREE.TextureLoader();
  loader.load(`./characters/${file}`, show, undefined, () => loader.load(missingPicture(`public/characters/${file}`), show));

  j.tick = (time) => {
    flicker(j.lamps, time);
    j.petals.userData.update(time);
    halo.material.opacity = 0.75 + Math.sin(time * 1.6) * 0.2;
    const base = j.motion === 'rotate' ? time * 0.6 : j.motion === 'sway' ? Math.sin(time * 0.7) * 0.28 : 0;
    card.rotation.y = base + j.boost;
  };
  const bob = (t, doc, k = 0.015) => ({ 'card.py': (doc?.baseY ?? 0.85) + Math.sin(t * 1.3) * k });
  j.actions = {
    idle: { duration: () => 6, fx: (t, doc) => { doc.petals.userData.rate = 0.4; doc.boost = 0; }, pose: (t, c, s, doc) => bob(t, doc) },
    wave: { duration: () => 2.4, fx: (t, doc) => { doc.petals.userData.rate = 1; }, pose: (t, c, s, doc) => bob(t, doc, 0.03) },
    celebrate: {
      duration: () => 7,
      props: { aarti: true },
      fx: (t, doc) => {
        doc.petals.userData.rate = 1;
        const a = t * 1.6;
        doc.aarti.position.set(Math.sin(a) * 0.6, 0.85 + Math.cos(a) * 0.5, 0.45);
      },
      pose: (t, c, s, doc) => bob(t, doc),
    },
  };
  j.autoMoves = ['idle'];
  j.danceMove = 'celebrate';
  return j;
}
