// 3D stage with a transparent background and an animated character.
// Two built-in characters share the same skeleton and moves:
//   dentist (detailed) – mirror check, brushing a giant tooth, floss dance
//   doctor  (simple)   – stethoscope, wiping the screen, dance
// Both also think, walk around and wave.
//
// If you drop a rigged model at public/models/doctor.glb whose animation
// clips are named idle / thinking / walk / mirror / brush / wave / dance,
// it is used instead of the built-in characters.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { buildDoctor } from '../characters/doctor.js';
import { buildDentist } from '../characters/dentist.js';
import { buildClinic } from '../characters/clinic.js';
import { buildDeerGarden } from '../characters/deer.js';
import { buildVenkatesha } from '../characters/venkatesha.js';
import { buildImageModel } from '../characters/image.js';
import { buildCivilEngineer } from '../characters/civil.js';
import { buildSoftwareEngineer } from '../characters/software.js';
import { buildMechanicalEngineer } from '../characters/mechanical.js';
import { buildAIAssistant } from '../characters/ai.js';
import { buildChristian } from '../characters/christian.js';
import { buildHindu } from '../characters/hindu.js';
import { buildBuddhist } from '../characters/buddhist.js';
import { buildMuslim } from '../characters/muslim.js';
import { buildModel3D } from '../characters/model3d.js';
import { buildChristmas } from '../characters/christmas.js';
import { buildNewYear } from '../characters/newyear.js';
import { buildPet } from '../characters/pets.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ICONS } from './icons.js';

export const MODELS = { dentist: buildDentist, doctor: buildDoctor, clinic: buildClinic, deer: buildDeerGarden, venkatesha: buildVenkatesha, image: buildImageModel, civil: buildCivilEngineer, software: buildSoftwareEngineer, mechanical: buildMechanicalEngineer, ai: buildAIAssistant, christian: buildChristian, hindu: buildHindu, buddhist: buildBuddhist, muslim: buildMuslim, model3d: buildModel3D, christmas: buildChristmas, newyear: buildNewYear,
  dalmatian: (o) => buildPet({ ...o, kind: 'dalmatian' }), retriever: (o) => buildPet({ ...o, kind: 'retriever' }), cat: (o) => buildPet({ ...o, kind: 'cat' }),
};

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const clamp01 = (t) => Math.min(1, Math.max(0, t));

// rest pose: every animated channel and its resting value
const REST = {
  'body.py': 0.7, 'body.rz': 0, 'root.ry': 0,
  'torso.rx': 0, 'torso.ry': 0, 'torso.rz': 0,
  'neck.rx': 0, 'neck.ry': 0, 'neck.rz': 0,
  'shL.x': 0, 'shL.y': 0, 'shL.z': 0.14, 'elL.x': -0.15, 'elL.z': 0,
  'shR.x': 0, 'shR.y': 0, 'shR.z': -0.14, 'elR.x': -0.15, 'elR.z': 0,
  'hipL.x': 0, 'hipL.z': 0, 'kneeL.x': 0,
  'hipR.x': 0, 'hipR.z': 0, 'kneeR.x': 0,
};

// ---------- the moves ----------
const ACTIONS = {
  idle: {
    duration: () => 4 + Math.random() * 3,
    pose: (t) => ({
      'body.py': 0.7 + Math.sin(t * 2.2) * 0.005,
      'torso.rx': Math.sin(t * 2.2) * 0.02,
      'neck.ry': Math.sin(t * 0.55) * 0.22,
      'neck.rx': Math.sin(t * 0.8) * 0.05,
      'shL.z': 0.14 + Math.sin(t * 2.2) * 0.02,
      'shR.z': -0.14 - Math.sin(t * 2.2) * 0.02,
    }),
  },

  thinking: {
    bubble: { icon: 'think' },
    brows: 0.015,
    duration: () => 4.5,
    pose: (t) => ({
      'shR.x': -0.85, 'shR.z': 0.5, 'elR.x': -2.45,          // hand to the chin
      'shL.x': -0.45, 'shL.z': -0.2, 'elL.x': -1.5,          // arm across the tummy
      'neck.rz': 0.14 + Math.sin(t * 1.3) * 0.04,
      'neck.rx': -0.12,
      'neck.ry': -0.25 + Math.sin(t * 0.9) * 0.1,
      'torso.rz': 0.03,
    }),
  },

  walk: {
    duration: (ctx, s) => {
      let to;
      do { to = (Math.random() * 2 - 1) * s.range; } while (Math.abs(to - s.x) < s.range * 0.5);
      ctx.from = s.x;
      ctx.to = to;
      ctx.walkTime = Math.abs(to - s.x) / 0.32;
      return ctx.walkTime + 1.2;
    },
    pose: (t, ctx, s) => {
      const p = clamp01((t - 0.35) / ctx.walkTime);
      const moving = t > 0.25 && p < 1 ? 1 : 0;
      s.x = lerp(ctx.from, ctx.to, ease(p));
      const dir = Math.sign(ctx.to - ctx.from);
      const ph = t * 8.5;
      const sw = Math.sin(ph) * moving;
      return {
        'root.ry': moving ? dir * 1.15 : 0,
        'body.py': 0.7 + Math.abs(Math.sin(ph)) * 0.025 * moving,
        'hipL.x': -sw * 0.5, 'hipR.x': sw * 0.5,
        'kneeL.x': Math.max(0, sw) * 0.85 * moving, 'kneeR.x': Math.max(0, -sw) * 0.85 * moving,
        'shL.x': sw * 0.45, 'shR.x': -sw * 0.45, 'elL.x': -0.35, 'elR.x': -0.35,
        'torso.ry': sw * 0.06,
        'neck.ry': moving ? -dir * 0.5 : 0,
      };
    },
  },

  // ---- doctor moves ----
  stethoscope: {
    bubble: { icon: 'heart', cls: 'beat' },
    props: { handPiece: true, chestPiece: false, heart: true },
    duration: () => 5,
    pose: (t) => ({
      'shR.x': -1.35, 'shR.z': 0.12, 'elR.x': -0.35 + Math.sin(t * 1.5) * 0.05,
      'shL.x': -0.2, 'shL.z': 2.45, 'elL.x': 0, 'elL.z': 2.0,
      'neck.rz': -0.18, 'neck.rx': 0.08, 'neck.ry': 0.1,
      'torso.rx': 0.06,
    }),
  },

  wipe: {
    bubble: { icon: 'sparkle' },
    props: { cloth: true },
    duration: () => 5,
    pose: (t) => ({
      'shR.x': -1.45 + Math.sin(t * 7) * 0.22,
      'shR.z': 0.25 + Math.cos(t * 7) * 0.35,
      'elR.x': -0.35,
      'shL.z': 0.55, 'shL.x': -0.1, 'elL.x': -1.6,
      'torso.ry': Math.sin(t * 7) * 0.07,
      'neck.ry': Math.sin(t * 7) * 0.12,
      'body.py': 0.7 + Math.sin(t * 14) * 0.006,
    }),
  },

  // ---- dentist moves ----
  mirror: {
    bubble: { icon: 'mirror', text: 'Say aah' },
    props: { mirrorTool: true },
    duration: () => 5,
    pose: (t) => ({
      // lean in and check your teeth with the dental mirror
      'shR.x': -1.3 + Math.sin(t * 2.5) * 0.08, 'shR.z': 0.2 + Math.sin(t * 1.3) * 0.12, 'elR.x': -0.55,
      'shL.x': -0.25, 'shL.z': 0.5, 'elL.x': -1.7,           // hand on hip
      'torso.rx': 0.1, 'neck.rx': 0.12, 'neck.rz': 0.12 + Math.sin(t * 1.3) * 0.06, 'neck.ry': -0.1,
    }),
  },

  brush: {
    bubble: { icon: 'tooth' },
    props: { toothbrush: true, bigTooth: true, sparkles: true },
    duration: () => 5.5,
    pose: (t) => ({
      // hold up the giant tooth and brush it
      'shL.x': -0.95, 'shL.z': -0.28, 'elL.x': -1.25,
      'shR.x': -0.95 + Math.sin(t * 13) * 0.12, 'shR.z': 0.55, 'elR.x': -1.2 + Math.sin(t * 13) * 0.18,
      'neck.rx': 0.14, 'neck.ry': 0.15, 'neck.rz': Math.sin(t * 2) * 0.06,
      'torso.ry': -0.08,
      'body.py': 0.7 + Math.abs(Math.sin(t * 6.5)) * 0.008,
    }),
  },

  // ---- shared reactions ----
  wave: {
    bubble: { icon: 'wave' },
    mouth: 'o',
    duration: () => 2.4,
    pose: (t) => ({
      'shR.x': -0.25, 'shR.z': -2.55, 'elR.z': -0.35 + Math.sin(t * 13) * 0.45, 'elR.x': -0.2,
      'neck.rz': 0.12, 'neck.ry': 0.1,
      'body.py': 0.7 + Math.abs(Math.sin(t * 6)) * 0.012,
    }),
  },

  dance: {
    bubble: { icon: 'party' },
    mouth: 'o',
    duration: () => 6.5,
    pose: (t) => {
      const b = t * Math.PI * 2.2;
      const up = Math.max(0, Math.sin(b));
      const dn = Math.max(0, -Math.sin(b));
      const bounce = Math.abs(Math.sin(b));
      return {
        'body.py': 0.66 + bounce * 0.05,
        'body.rz': Math.sin(b) * 0.07,
        'root.ry': Math.sin(b / 2) * 0.35,
        'shR.z': -1.0 - up * 1.5, 'elR.z': -0.6 * up, 'shR.x': -0.3 * dn,
        'shL.z': 1.0 + dn * 1.5, 'elL.z': 0.6 * dn, 'shL.x': -0.3 * up,
        'elR.x': -0.4, 'elL.x': -0.4,
        'hipL.x': -0.25 * up, 'kneeL.x': 0.5 * up,
        'hipR.x': -0.25 * dn, 'kneeR.x': 0.5 * dn,
        'neck.rz': -Math.sin(b) * 0.15,
        'neck.rx': -0.08 * bounce,
      };
    },
  },

  // the floss dance (TikTok classic) – the dentist's celebration
  floss: {
    bubble: { icon: 'party', text: 'Floss!' },
    mouth: 'o',
    duration: () => 6.5,
    pose: (t) => {
      const b = t * Math.PI * 2.6;
      const s = Math.sin(b);                     // arms side to side
      const fb = Math.sin(b * 2);                // arms swap front / back twice per swing
      return {
        'shL.z': 0.35 - s * 0.55, 'shR.z': -0.35 - s * 0.55,
        'shL.x': fb * 0.45, 'shR.x': -fb * 0.45,
        'elL.x': -0.05, 'elR.x': -0.05,
        'body.rz': s * 0.12,                     // hips swing the other way
        'torso.rz': -s * 0.16,
        'hipL.z': -s * 0.1, 'hipR.z': -s * 0.1,
        'body.py': 0.69 + Math.abs(fb) * 0.02,
        'neck.rz': s * 0.12, 'neck.ry': s * 0.1,
      };
    },
  },
};

// ---- dental clinic moves (dentist + patient) ----
const lean = (t, extra = {}) => ({
  'torso.rx': 0.38, 'neck.rx': 0.22, 'neck.ry': 0.1, 'body.py': 0.69,
  'shR.x': -1.3, 'shR.z': 0.12, 'elR.x': -0.4,
  'shL.x': -1.05, 'shL.z': -0.12, 'elL.x': -0.55,
  ...extra,
});
Object.assign(ACTIONS, {
  ouch: {
    bubble: { icon: 'ouch', text: 'Ouch!' },
    duration: () => 4,
    pose: (t) => ACTIONS.thinking.pose(t),
  },
  exam: {
    bubble: { icon: 'mirror', text: 'Open wide' },
    props: { mirrorTool: true },
    duration: () => 4.5,
    pose: (t) => lean(t, { 'shR.z': 0.12 + Math.sin(t * 2.2) * 0.08 }),
  },
  drill: {
    bubble: { icon: 'drill', text: 'Bzzz', cls: 'buzz' },
    props: { drill: true },
    duration: () => 4.5,
    pose: (t) => lean(t, { 'shR.x': -1.3 + Math.sin(t * 45) * 0.015, 'elR.x': -0.4 + Math.cos(t * 40) * 0.015 }),
  },
  pull: {
    bubble: { icon: 'extract', text: 'Hold still' },
    bubble2: { at: 2.6, icon: 'check', text: 'All better!' },
    props: { pliers: true },
    duration: () => 5,
    fx: (t, doc) => { if (doc.pulledTooth) doc.pulledTooth.visible = t > 2.6; },
    pose: (t) => {
      if (t < 1.6) return lean(t);
      if (t < 2.6) return lean(t, { 'torso.rx': 0.3 - Math.abs(Math.sin(t * 14)) * 0.12, 'shR.x': -1.25 + Math.sin(t * 14) * 0.08 });
      return { 'shR.x': -0.3, 'shR.z': -2.35, 'elR.z': -0.3, 'elR.x': -0.2, 'neck.rz': 0.1, 'neck.ry': -0.3,
        'shL.z': 0.55, 'shL.x': -0.1, 'elL.x': -1.6, 'body.py': 0.7 + Math.abs(Math.sin(t * 6)) * 0.01 };
    },
  },
  cheer: {
    bubble: { icon: 'party', text: 'All done!' },
    mouth: 'o',
    duration: () => 6.5,
    pose: (t) => ACTIONS.floss.pose(t),
  },
});

// soft round shadow so the character looks grounded on any desktop
function contactShadow() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(0,0,0,0.55)');
  grd.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.scale.set(0.95, 0.5, 1);
  m.position.y = 0.004;   // floor level: where the shoes touch down
  return m;
}

const DEFAULT_VIEW = { pos: [0, 0.98, 4.3], look: [0, 0.82, 0], compactPos: [0, 1.0, 3.75], compactLook: [0, 0.9, 0] };

export function createCharacter(container, { bubbleEl, compact = false, auto = true, model = 'dentist', maxFps = 0 } = {}) {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x000000, 0);           // fully transparent background
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  container.appendChild(renderer.domElement);
  renderer.domElement.setAttribute('data-tauri-drag-region', '');
  // soft studio reflections for glass and metal
  const env = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x475569, 1.6));
  const key = new THREE.DirectionalLight(0xffffff, 2.4);
  key.position.set(2.5, 4, 5);
  scene.add(key);
  const rim = new THREE.DirectionalLight(0x93c5fd, 3.0);   // cool edge light reads on dark and light desktops
  rim.position.set(-3, 3, -4);
  scene.add(rim);
  const fill = new THREE.DirectionalLight(0xfde68a, 0.6);
  fill.position.set(-4, 1, 3);
  scene.add(fill);

  const shadow = contactShadow();
  scene.add(shadow);

  let doc = null;
  let modelName = null;
  const pose = { ...REST };
  const state = {
    name: 'idle', t: 0, dur: 4, ctx: {}, x: 0,
    range: compact ? 0.28 : 0.42,
    blinkIn: 2.5, blinkT: 0,
  };

  // a model may bring its own moves (the deer) on top of the shared ones
  const act = (n) => (doc?.actions && doc.actions[n]) || ACTIONS[n];

  function setModel(name, opts = {}) {
    const build = MODELS[name] || MODELS.dentist;
    if (doc) scene.remove(doc.root);
    doc = build({ ...opts, env });
    modelName = MODELS[name] ? name : 'dentist';
    doc.eyes.forEach((e) => (e.userData.baseY = e.scale.y));
    doc.brows.forEach((b) => (b.userData.baseY = b.position.y));
    doc.root.visible = !gltf;
    scene.add(doc.root);
    for (const k in pose) delete pose[k];
    Object.assign(pose, doc.rest || REST, doc.extraRest || {});
    state.x = 0;
    state.range = doc.walkRange ?? (compact ? 0.28 : 0.42);
    // camera framing and ground shadow per character
    const v = doc.view || DEFAULT_VIEW;
    camera.position.set(...(compact ? v.compactPos : v.pos));
    camera.lookAt(...(compact ? v.compactLook : v.look));
    const sh = doc.shadow || { x: 0, sx: 0.95, sy: 0.5 };
    shadow.scale.set(sh.sx, sh.sy, 1);
    shadow.userData.x = sh.x;
    play('idle');
  }

  // -------- optional GLB model --------
  let gltf = null;
  fetch('/models/doctor.glb', { method: 'HEAD' })
    .then((r) => {
      if (!r.ok || !(r.headers.get('content-type') || '').match(/gltf|octet|model/)) return;
      new GLTFLoader().load('/models/doctor.glb', (g) => {
        const m = g.scene;
        const box = new THREE.Box3().setFromObject(m);
        const h = box.max.y - box.min.y || 1;
        m.scale.setScalar(1.7 / h);
        m.position.y = 0.004 - box.min.y * (1.7 / h);
        const mixer = new THREE.AnimationMixer(m);
        const actions = {};
        g.animations.forEach((c) => (actions[c.name.toLowerCase()] = mixer.clipAction(c)));
        doc.root.visible = false;
        scene.add(m);
        gltf = { model: m, mixer, actions, current: null };
        playClip(state.name);
      });
    })
    .catch(() => {});

  function playClip(name) {
    if (!gltf) return;
    const next = gltf.actions[name] || gltf.actions.idle || Object.values(gltf.actions)[0];
    if (!next || next === gltf.current) return;
    next.reset().fadeIn(0.35).play();
    gltf.current?.fadeOut(0.35);
    gltf.current = next;
  }

  function setBubble(b) {
    if (!bubbleEl) return;
    if (!b || doc?.noBubbles) { bubbleEl.className = ''; return; }
    bubbleEl.innerHTML = (ICONS[b.icon] || '') + (b.text ? `<span>${b.text}</span>` : '');
    bubbleEl.className = `show ${b.cls || ''} ${b.text ? '' : 'icon-only'}`;
  }

  function play(name) {
    if (name === 'dance') name = doc.danceMove;          // each character has its own celebration
    const a = act(name) || act('idle');
    state.name = act(name) ? name : 'idle';
    state.t = 0;
    state.ctx = {};
    state.dur = a.duration(state.ctx, state);
    const p = { ...doc.defaultProps, ...(a.props || {}) };
    doc.propNames.forEach((k) => (doc[k].visible = !!p[k]));
    if (doc.smile) doc.smile.visible = a.mouth !== 'o';
    if (doc.mouthO) doc.mouthO.visible = a.mouth === 'o';
    setBubble(a.bubble);
    state.bubble2 = false;
    if (doc.pulledTooth) doc.pulledTooth.visible = false;
    playClip(state.name);
    doc.onPlay?.(state.name);           // characters with their own animation clips (My 3D Model)
  }

  function nextMove() {
    if (state.name !== 'idle' || !auto) return play('idle');
    const moves = doc.autoMoves;
    play(moves[Math.floor(Math.random() * moves.length)]);
  }

  function apply(dt) {
    const a = act(state.name);
    const extra = doc.extraPose ? doc.extraPose(state.name, state.t) : null;
    const target = { ...(doc.rest || REST), ...(doc.extraRest || {}), ...a.pose(state.t, state.ctx, state, doc), ...(extra?.pose || {}) };
    const k = 1 - Math.exp(-dt * 9);
    if (extra && doc.applyFace) doc.applyFace(extra.face || {}, k);
    a.fx?.(state.t, doc);
    if (a.bubble2 && !state.bubble2 && state.t >= a.bubble2.at) { state.bubble2 = true; setBubble(a.bubble2); }
    for (const key in target) {
      const [jn, ch] = key.split('.');
      // 'root' means the moving figure when a scene has one (the site or garden stays put)
      const obj = jn === 'root' && doc.mover ? doc.mover : doc[jn];
      if (!obj) continue;
      pose[key] = lerp(pose[key] ?? target[key], target[key], k);
      if (ch === 'py') obj.position.y = pose[key];
      else if (ch.length === 2) obj.rotation[ch[1]] = pose[key];
      else obj.rotation[ch] = pose[key];
    }
    (doc.mover || doc.root).position.x = state.x;
    doc.tick?.(clock.elapsedTime);
    shadow.position.x = state.x + (shadow.userData.x || 0);
    shadow.material.opacity = doc.rest ? 0.7 - (pose['body.py'] - doc.rest['body.py']) * 2 : 0.85 - (pose['body.py'] - 0.66) * 4;
    if (gltf) gltf.model.position.x = state.x;

    // blinking (and eyes shut while listening)
    state.blinkIn -= dt;
    if (state.blinkIn <= 0) { state.blinkT = 0.14; state.blinkIn = 2.5 + Math.random() * 3; }
    if (state.blinkT > 0) state.blinkT -= dt;
    const shut = state.blinkT > 0 || (state.name === 'stethoscope' && Math.sin(state.t * 2) > 0.3);
    doc.eyes.forEach((e) => (e.scale.y = lerp(e.scale.y, shut ? e.userData.baseY * 0.1 : e.userData.baseY, 0.5)));
    const browUp = a.brows || 0;
    doc.brows.forEach((b) => (b.position.y = lerp(b.position.y, b.userData.baseY + browUp, k)));

    // effects
    if (doc.heart?.visible) {
      doc.heart.scale.setScalar(1 + Math.max(0, Math.sin(state.t * 8)) * 0.35);
      doc.heart.position.set(-0.42, 1.22 + Math.sin(state.t * 2) * 0.03, 0.7);
    }
    if (doc.sparkles?.visible) {
      doc.sparkles.children.forEach((sp, i) => {
        const ph = state.t * 3 + sp.userData.phase;
        sp.position.set(0.12 + Math.cos(ph) * 0.17, 1.2 + Math.sin(ph * 1.3) * 0.12, 0.5);
        sp.scale.setScalar(0.4 + Math.abs(Math.sin(ph * 2)) * 0.8);
        sp.rotation.y = ph * 2;
      });
    }
  }

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));   // stays sharp when the window is resized/zoomed
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);
  window.addEventListener('resize', resize);
  resize();

  setModel(model);
  const clock = new THREE.Clock();
  // frame-rate cap: the small pop-up draws at 30 fps, the main window at the screen's rate
  const minFrameMs = 1000 / (maxFps || (compact ? 30 : 120)) - 1;
  let lastFrame = 0;
  const loop = (now) => {
    if (now - lastFrame < minFrameMs) return;
    lastFrame = now;
    const dt = Math.min(clock.getDelta(), 0.05);
    state.t += dt;
    if (state.t >= state.dur) nextMove();
    apply(dt);
    gltf?.mixer.update(dt);
    renderer.render(scene, camera);
  };
  let paused = false;
  // stop drawing completely while nobody can see this window (no GPU use at all)
  const setPaused = (p) => {
    p = !!p;
    if (p === paused) return;
    paused = p;
    if (p) renderer.setAnimationLoop(null);
    else { clock.getDelta(); renderer.setAnimationLoop(loop); }
  };
  renderer.setAnimationLoop(loop);

  return {
    play,
    react: play,
    setModel,
    setMotion(m) { if (doc && 'motion' in doc) doc.motion = m; },
    get model() { return modelName; },
    get current() { return state.name; },
    setPaused,
    get paused() { return paused; },
  };
}
