// "My 3D Model": any glTF model you upload (.glb, or a .gltf with everything
// embedded) stands on the clock. It is scaled to fit, stood on the floor and
// centred. If the file has animations, they play: clips whose names contain
// "idle", "walk", "wave"/"greet", "dance"/"jump"/"cheer" are used for those
// moments; otherwise the first clip loops. A model with no animations turns,
// sways or stays still (Settings → Motion), like My Image.
// Draco and Meshopt compressed files are supported. The file stays on your computer.
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';

const HEIGHT = 1.45;          // how tall the model is made, in scene units (like the people characters)

let loader = null;
function getLoader() {
  if (loader) return loader;
  loader = new GLTFLoader();
  const draco = new DRACOLoader();
  draco.setDecoderPath(new URL('draco/', document.baseURI).href);   // public/draco (bundled, works offline)
  loader.setDRACOLoader(draco);
  loader.setMeshoptDecoder(MeshoptDecoder);
  return loader;
}

function placeholder(text = 'Upload a 3D model', sub = '.glb or .gltf') {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const x = c.getContext('2d');
  x.strokeStyle = 'rgba(255,255,255,0.85)';
  x.lineWidth = 12; x.setLineDash([34, 24]);
  x.beginPath(); x.roundRect(46, 46, 420, 420, 56); x.stroke();
  x.setLineDash([]);
  // a little wireframe cube
  x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = 'rgba(255,255,255,0.95)';
  x.beginPath();
  x.moveTo(256, 120); x.lineTo(346, 170); x.lineTo(346, 270); x.lineTo(256, 320); x.lineTo(166, 270); x.lineTo(166, 170); x.closePath();
  x.moveTo(166, 170); x.lineTo(256, 220); x.lineTo(346, 170); x.moveTo(256, 220); x.lineTo(256, 320);
  x.stroke();
  x.fillStyle = 'rgba(255,255,255,0.95)';
  x.textAlign = 'center';
  x.font = '600 40px -apple-system, "Segoe UI", sans-serif';
  x.fillText(text, 256, 390);
  x.font = '500 30px -apple-system, "Segoe UI", sans-serif';
  x.fillStyle = 'rgba(255,255,255,0.7)';
  x.fillText(sub, 256, 432);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.DoubleSide }));
  m.position.y = 0.6;
  return m;
}

// pick the clip for a moment by name; null if the file has nothing like it
function findClip(clips, words) {
  return clips.find((c) => words.some((w) => c.name.toLowerCase().includes(w))) || null;
}

export function buildModel3D({ modelData, motion = 'rotate' } = {}) {
  const root = new THREE.Group();
  const holder = new THREE.Group();     // turns / sways when the model has no animations
  root.add(holder);
  const j = { root, body: holder, holder, eyes: [], brows: [], propNames: [], defaultProps: {} };
  j.noBubbles = true;
  j.autoMoves = ['idle', 'walk', 'idle', 'wave'];
  j.danceMove = 'celebrate3d';
  j.walkRange = 0;
  j.motion = motion;
  j.boost = 0;
  j.hop = 0;
  j.view = { pos: [0, 0.95, 4.2], look: [0, 0.75, 0], compactPos: [0, 0.95, 3.7], compactLook: [0, 0.77, 0] };
  j.shadow = { x: 0, sx: 0.9, sy: 0.4 };
  j.rest = { 'body.py': 0 };
  j.actions = MODEL_ACTIONS;
  j.hasOwnAnim = () => animated;

  let mixer = null, clips = [], current = null, animated = false;
  const clipFor = {};

  if (!modelData) {
    holder.add(placeholder());
  } else {
    const showError = (msg) => { holder.clear(); holder.add(placeholder('Could not open this model', msg)); };
    try {
      getLoader().parse(modelData, new URL('./', document.baseURI).href, (g) => {
        const model = g.scene || g.scenes?.[0];
        if (!model) return showError('no scene in the file');
        // fit: scale to HEIGHT (or to a sensible width for flat/wide models), stand on the floor, centre
        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const s = Math.min(HEIGHT / Math.max(size.y, 1e-6), 1.6 / Math.max(size.x, size.z, 1e-6));
        model.scale.multiplyScalar(s);
        model.updateMatrixWorld(true);
        const b2 = new THREE.Box3().setFromObject(model);
        const c = b2.getCenter(new THREE.Vector3());
        model.position.x -= c.x;
        model.position.z -= c.z;
        model.position.y -= b2.min.y;
        model.traverse((o) => {
          if (o.isMesh) {
            o.frustumCulled = false;            // skinned meshes can be culled wrongly after scaling
            if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m.envMapIntensity = 1; });
          }
        });
        holder.add(model);
        clips = g.animations || [];
        if (clips.length) {
          animated = true;
          mixer = new THREE.AnimationMixer(model);
          clipFor.idle = findClip(clips, ['idle', 'breath', 'stand']) || clips[0];
          clipFor.walk = findClip(clips, ['walk', 'run', 'move']) || clipFor.idle;
          clipFor.wave = findClip(clips, ['wave', 'greet', 'hello', 'yes']) || clipFor.idle;
          clipFor.celebrate3d = findClip(clips, ['dance', 'jump', 'cheer', 'victory', 'celebrat']) || clipFor.wave;
          j.onPlay(j.lastMove || 'idle');
        }
      }, (err) => showError(String(err?.message || err).slice(0, 40)));
    } catch (err) {
      showError(String(err?.message || err).slice(0, 40));
    }
  }

  // the engine calls this whenever a move starts
  j.onPlay = (name) => {
    j.lastMove = name;
    if (!mixer) return;
    const clip = clipFor[name] || clipFor.idle;
    const next = mixer.clipAction(clip);
    if (next === current) return;
    next.reset().fadeIn(0.35).play();
    current?.fadeOut(0.35);
    current = next;
  };

  let last = null;
  j.tick = (time) => {
    const dt = last === null ? 0 : Math.min(0.05, time - last);
    last = time;
    mixer?.update(dt);
    // models without their own animation move like My Image does
    const base = animated ? 0
      : j.motion === 'rotate' ? time * 0.6
      : j.motion === 'sway' ? Math.sin(time * 0.8) * 0.5
      : 0;
    holder.rotation.y = base + j.boost;
    holder.position.y = j.hop;
  };
  return j;
}

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const MODEL_ACTIONS = {
  idle: { duration: () => 6, fx: (t, doc) => { doc.boost = 0; doc.hop = 0; }, pose: () => ({}) },
  walk: { duration: () => 5, fx: (t, doc) => { doc.boost = 0; doc.hop = 0; }, pose: () => ({}) },
  // on tab switch: its wave clip, or one quick turn
  wave: {
    duration: () => 2,
    fx: (t, doc) => { doc.boost = doc.holder.children.length && !doc.hasOwnAnim?.() ? ease(Math.min(1, t / 1.6)) * Math.PI * 2 : 0; },
    pose: () => ({}),
  },
  // timer done: its dance/jump clip, plus a few happy hops
  celebrate3d: {
    duration: () => 5,
    fx: (t, doc) => { doc.hop = Math.abs(Math.sin(t * 5)) * 0.1 * (1 - Math.min(1, t / 5)); doc.boost = 0; },
    pose: () => ({}),
  },
};
