// Shared scenery helpers used by several characters.
import * as THREE from 'three';

const std = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0, ...o });
function mesh(geo, material, { x = 0, y = 0, z = 0, sy = 1 } = {}) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.scale.set(1, sy, 1);
  return m;
}

// falling flower petals; set group.userData.rate (0..1) for how many fall
export function petalRain(colors, count = 34) {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(0.018, 8, 6);
  const mats = colors.map((c) => std(c, { roughness: 0.7 }));
  for (let i = 0; i < count; i++) {
    const p = mesh(geo, mats[i % mats.length], { sy: 0.35 });
    p.userData = { x: (Math.random() * 2 - 1) * 0.95, z: (Math.random() * 2 - 1) * 0.5, speed: 0.12 + Math.random() * 0.12, phase: Math.random() * 10, spin: Math.random() * 4 };
    g.add(p);
  }
  g.userData.rate = 0.4;
  g.userData.update = (time) => g.children.forEach((p, i) => {
    const u = p.userData;
    p.visible = i / g.children.length <= g.userData.rate;
    if (!p.visible) return;
    p.position.set(u.x + Math.sin(time * 1.5 + u.phase) * 0.06, 1.55 - (((time + u.phase) * u.speed) % 1) * 1.55, u.z);
    p.rotation.set(time * u.spin, time * u.spin * 0.7, 0);
  });
  return g;
}

// flickering diya / candle flames
export function flicker(lamps, time) {
  for (const d of lamps) {
    const f = 1 + Math.sin(time * 17 + d.id) * 0.08 + Math.sin(time * 29 + d.id) * 0.05;
    d.userData.flame.scale.set(1 / f, f, 1 / f);
    d.userData.light.intensity = 0.45 + (f - 1) * 2;
  }
}
