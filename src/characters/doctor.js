// A friendly cartoon doctor built from Three.js shapes, so the app works
// with no model download. Every joint is a pivot Group that animations rotate.
import * as THREE from 'three';

const mat = (color, opts = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.0, ...opts });

const M = {
  skin: mat(0xf2c19b, { roughness: 0.7 }),
  skinShade: mat(0xe3a983, { roughness: 0.7 }),
  hair: mat(0x2b1d16, { roughness: 0.8 }),
  coat: mat(0xf8fafc, { roughness: 0.6 }),
  coatShade: mat(0xe2e8f0, { roughness: 0.6 }),
  scrubs: mat(0x1fa5a0, { roughness: 0.7 }),
  pants: mat(0x1e3a5f, { roughness: 0.75 }),
  shoe: mat(0x1f2937, { roughness: 0.5 }),
  eye: mat(0x111827, { roughness: 0.3 }),
  white: mat(0xffffff, { roughness: 0.3 }),
  mouth: mat(0x7f1d1d, { roughness: 0.5 }),
  cheek: mat(0xf9a8a8, { roughness: 0.8, transparent: true, opacity: 0.7 }),
  metal: mat(0xd1d5db, { roughness: 0.2, metalness: 0.9 }),
  tube: mat(0x334155, { roughness: 0.4 }),
  mirror: mat(0xe5e7eb, { roughness: 0.05, metalness: 1.0 }),
  band: mat(0x0f172a, { roughness: 0.6 }),
  badge: mat(0x38bdf8, { roughness: 0.4 }),
  pen: mat(0x2563eb, { roughness: 0.4 }),
  cloth: mat(0x7dd3fc, { roughness: 0.9 }),
  heart: mat(0xf43f5e, { roughness: 0.4, emissive: 0x9f1239, emissiveIntensity: 0.3 }),
};

function mesh(geo, material, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.rotation.set(rx, ry, rz);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  return m;
}

function pivot(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// one arm: shoulder pivot -> upper sleeve -> elbow pivot -> forearm + hand
function buildArm(parent, side) {
  const s = side === 'L' ? 1 : -1;
  const shoulder = pivot(parent, 0.27 * s, 0.30, 0);
  shoulder.rotation.z = 0.12 * s;
  shoulder.add(mesh(new THREE.SphereGeometry(0.095, 20, 16), M.coat, { y: -0.02 }));
  shoulder.add(mesh(new THREE.CapsuleGeometry(0.075, 0.2, 8, 16), M.coat, { y: -0.15 }));
  const elbow = pivot(shoulder, 0, -0.3, 0);
  elbow.add(mesh(new THREE.CapsuleGeometry(0.068, 0.18, 8, 16), M.coat, { y: -0.12 }));
  elbow.add(mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.035, 16), M.coatShade, { y: -0.25 }));
  const hand = pivot(elbow, 0, -0.3, 0);
  hand.add(mesh(new THREE.SphereGeometry(0.072, 20, 16), M.skin, { sy: 1.1 }));
  hand.add(mesh(new THREE.SphereGeometry(0.03, 12, 10), M.skin, { x: 0.055 * -s, y: 0.02, z: 0.03 })); // thumb
  return { shoulder, elbow, hand };
}

function buildLeg(parent, side) {
  const s = side === 'L' ? 1 : -1;
  const hip = pivot(parent, 0.1 * s, 0, 0);
  hip.add(mesh(new THREE.CapsuleGeometry(0.085, 0.2, 8, 16), M.pants, { y: -0.16 }));
  const knee = pivot(hip, 0, -0.33, 0);
  knee.add(mesh(new THREE.CapsuleGeometry(0.078, 0.2, 8, 16), M.pants, { y: -0.14 }));
  const foot = pivot(knee, 0, -0.31, 0);
  foot.add(mesh(new THREE.SphereGeometry(0.09, 20, 14), M.shoe, { z: 0.05, sx: 1, sy: 0.6, sz: 1.5 }));
  return { hip, knee, foot };
}

export function buildDoctor() {
  const root = new THREE.Group();          // moves around the stage
  const body = pivot(root, 0, 0.7, 0);     // hips height; bounces
  const joints = { root, body };

  // legs
  const L = buildLeg(body, 'L');
  const R = buildLeg(body, 'R');
  Object.assign(joints, { hipL: L.hip, kneeL: L.knee, hipR: R.hip, kneeR: R.knee });

  // torso
  const torso = pivot(body, 0, 0.02, 0);
  joints.torso = torso;
  // white coat body, flaring at the hem
  torso.add(mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.52, 28), M.coat, { y: 0.17 }));
  torso.add(mesh(new THREE.SphereGeometry(0.25, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.coat, { y: 0.43, sy: 0.45 }));
  // coat tails
  torso.add(mesh(new THREE.CylinderGeometry(0.3, 0.32, 0.18, 28, 1, true), M.coat, { y: -0.17 }));
  // scrubs V-neck showing between lapels
  torso.add(mesh(new THREE.ConeGeometry(0.11, 0.24, 3), M.scrubs, { y: 0.34, z: 0.2, rx: Math.PI, rz: 0, sz: 0.3 }));
  // lapels
  torso.add(mesh(new THREE.BoxGeometry(0.06, 0.3, 0.02), M.coatShade, { x: 0.075, y: 0.3, z: 0.245, rz: -0.35 }));
  torso.add(mesh(new THREE.BoxGeometry(0.06, 0.3, 0.02), M.coatShade, { x: -0.075, y: 0.3, z: 0.245, rz: 0.35 }));
  // buttons
  for (let i = 0; i < 3; i++) torso.add(mesh(new THREE.SphereGeometry(0.015, 10, 8), M.coatShade, { y: 0.12 - i * 0.11, z: 0.27 + i * 0.01 }));
  // breast pocket + pen + name badge
  torso.add(mesh(new THREE.BoxGeometry(0.11, 0.08, 0.02), M.coatShade, { x: 0.14, y: 0.2, z: 0.24, ry: 0.35 }));
  torso.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.1, 8), M.pen, { x: 0.12, y: 0.25, z: 0.25 }));
  torso.add(mesh(new THREE.BoxGeometry(0.1, 0.045, 0.015), M.badge, { x: -0.14, y: 0.22, z: 0.245, ry: -0.35 }));

  // stethoscope around the neck
  const steth = new THREE.Group();
  steth.add(mesh(new THREE.TorusGeometry(0.17, 0.013, 10, 40, Math.PI * 1.25), M.tube, { y: 0.44, z: 0.02, rx: Math.PI / 2 - 0.35, rz: -Math.PI * 0.125 + Math.PI }));
  steth.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.26, 8), M.tube, { x: 0.1, y: 0.3, z: 0.22, rz: 0.12 }));
  steth.add(mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.2, 8), M.tube, { x: -0.11, y: 0.33, z: 0.22, rz: -0.12 }));
  const chestPiece = mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.02, 20), M.metal, { x: 0.115, y: 0.16, z: 0.25, rx: Math.PI / 2 });
  steth.add(chestPiece);
  torso.add(steth);
  joints.chestPiece = chestPiece;

  // arms
  const AL = buildArm(torso, 'L');
  const AR = buildArm(torso, 'R');
  Object.assign(joints, { shL: AL.shoulder, elL: AL.elbow, handL: AL.hand, shR: AR.shoulder, elR: AR.elbow, handR: AR.hand });

  // props held in the right hand (hidden until an action needs them)
  const handPiece = new THREE.Group();
  handPiece.add(mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.022, 20), M.metal, { y: -0.06, rx: Math.PI / 2 }));
  handPiece.add(mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), M.tube, { y: 0.0 }));
  handPiece.visible = false;
  AR.hand.add(handPiece);
  joints.handPiece = handPiece;

  const cloth = mesh(new THREE.BoxGeometry(0.15, 0.04, 0.13), M.cloth, { y: -0.06, z: 0.03, rx: 0.4 });
  cloth.visible = false;
  AR.hand.add(cloth);
  joints.cloth = cloth;

  // neck + head
  torso.add(mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.1, 16), M.skin, { y: 0.52 }));
  const neck = pivot(torso, 0, 0.56, 0);
  const head = pivot(neck, 0, 0.17, 0);
  joints.neck = neck;
  joints.head = head;

  head.add(mesh(new THREE.SphereGeometry(0.2, 32, 24), M.skin, { sy: 1.05 }));
  // ears
  head.add(mesh(new THREE.SphereGeometry(0.045, 14, 12), M.skinShade, { x: 0.195, y: -0.01, sz: 0.6 }));
  head.add(mesh(new THREE.SphereGeometry(0.045, 14, 12), M.skinShade, { x: -0.195, y: -0.01, sz: 0.6 }));
  // hair: a cap plus a side-swept fringe
  head.add(mesh(new THREE.SphereGeometry(0.212, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.46), M.hair, { y: 0.015, rx: -0.25 }));
  head.add(mesh(new THREE.SphereGeometry(0.1, 16, 12), M.hair, { x: 0.07, y: 0.14, z: 0.12, sx: 1.4, sy: 0.55, sz: 0.8, rz: 0.3 }));
  // head mirror on a band (classic doctor look)
  head.add(mesh(new THREE.TorusGeometry(0.205, 0.012, 8, 40), M.band, { y: 0.09, rx: Math.PI / 2 - 0.25 }));
  head.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.012, 24), M.mirror, { x: -0.06, y: 0.15, z: 0.19, rx: Math.PI / 2 - 0.35 }));
  head.add(mesh(new THREE.TorusGeometry(0.06, 0.008, 8, 24), M.metal, { x: -0.06, y: 0.15, z: 0.195, rx: -0.35 }));

  // eyes (scaled for blinking)
  const eyes = new THREE.Group();
  const eyeL = mesh(new THREE.SphereGeometry(0.03, 16, 12), M.eye, { x: 0.07, y: 0.01, z: 0.18, sy: 1.25 });
  const eyeR = mesh(new THREE.SphereGeometry(0.03, 16, 12), M.eye, { x: -0.07, y: 0.01, z: 0.18, sy: 1.25 });
  eyeL.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), M.white, { x: 0.01, y: 0.012, z: 0.026 }));
  eyeR.add(mesh(new THREE.SphereGeometry(0.009, 8, 6), M.white, { x: 0.01, y: 0.012, z: 0.026 }));
  eyes.add(eyeL, eyeR);
  head.add(eyes);
  joints.eyes = [eyeL, eyeR];
  // brows
  const browL = mesh(new THREE.CapsuleGeometry(0.008, 0.045, 4, 8), M.hair, { x: 0.07, y: 0.07, z: 0.185, rz: Math.PI / 2 - 0.1 });
  const browR = mesh(new THREE.CapsuleGeometry(0.008, 0.045, 4, 8), M.hair, { x: -0.07, y: 0.07, z: 0.185, rz: Math.PI / 2 + 0.1 });
  head.add(browL, browR);
  joints.brows = [browL, browR];
  // nose, cheeks, smile
  head.add(mesh(new THREE.SphereGeometry(0.025, 12, 10), M.skinShade, { y: -0.03, z: 0.2 }));
  head.add(mesh(new THREE.CircleGeometry(0.035, 16), M.cheek, { x: 0.12, y: -0.05, z: 0.163, ry: 0.6 }));
  head.add(mesh(new THREE.CircleGeometry(0.035, 16), M.cheek, { x: -0.12, y: -0.05, z: 0.163, ry: -0.6 }));
  const smile = mesh(new THREE.TorusGeometry(0.05, 0.011, 8, 20, Math.PI), M.mouth, { y: -0.075, z: 0.18, rz: Math.PI, rx: -0.2 });
  head.add(smile);
  const mouthO = mesh(new THREE.SphereGeometry(0.025, 12, 10), M.mouth, { y: -0.09, z: 0.185, sz: 0.4 });
  mouthO.visible = false;
  head.add(mouthO);
  joints.smile = smile;
  joints.mouthO = mouthO;

  // little floating heart used while listening with the stethoscope
  const heart = new THREE.Group();
  const hs = new THREE.Shape();
  hs.moveTo(0, -0.05);
  hs.bezierCurveTo(-0.09, 0.01, -0.05, 0.08, 0, 0.04);
  hs.bezierCurveTo(0.05, 0.08, 0.09, 0.01, 0, -0.05);
  heart.add(mesh(new THREE.ExtrudeGeometry(hs, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 }), M.heart));
  heart.visible = false;
  root.add(heart);
  joints.heart = heart;

  root.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  joints.propNames = ['handPiece', 'chestPiece', 'cloth', 'heart'];
  joints.defaultProps = { chestPiece: true };
  joints.autoMoves = ['thinking', 'walk', 'stethoscope', 'wipe', 'thinking', 'walk'];
  joints.danceMove = 'dance';
  return joints;
}
