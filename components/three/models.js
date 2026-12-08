/**
 * Farm-themed 3D models built from primitives. Each builder returns
 * { object, camera?, lookAt?, fov?, scale?, baseTilt?, update?(state) }.
 * state = { t, dt, progress (0..1 scroll through section), mouse, tint, camera, pop }
 */

import { produceKit } from './produce';

const C = {
  soilDeep: 0x3b2618, soil: 0x5a3a22, soilTop: 0x6b4a2b, grass: 0x5e9a3e, leaf: 0x4f8a3c,
  lime: 0xa9cf5a, wood: 0xb07a45, woodDark: 0x7a5230, tomato: 0xe5432d, carrot: 0xf08a3b,
  berry: 0xb81f3c, wheat: 0xe8b85a, red: 0xb3362b, white: 0xf1ece2, stone: 0x9a958c,
  metal: 0x2f6f5a, black: 0x1a1a1a, yellow: 0xe9c46a, accent: 0xe5532d,
};

function kit(THREE) {
  const mat = (color, o = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.5, clearcoat: 0.3, clearcoatRoughness: 0.4, ...o });
  const mesh = (geo, m, p = [0, 0, 0], r = [0, 0, 0], s) => {
    const x = new THREE.Mesh(geo, m);
    x.position.set(...p);
    x.rotation.set(...r);
    if (s) Array.isArray(s) ? x.scale.set(...s) : x.scale.setScalar(s);
    return x;
  };
  const group = (...kids) => { const g = new THREE.Group(); kids.forEach((k) => g.add(k)); return g; };
  const up = new THREE.Vector3(0, 1, 0);
  const sprout = (h = 0.5, leafMat, stemMat) => {
    const g = new THREE.Group();
    g.add(mesh(new THREE.CylinderGeometry(0.025, 0.035, h, 6), stemMat, [0, h / 2, 0]));
    const leafGeo = new THREE.SphereGeometry(0.14, 12, 8);
    g.add(mesh(leafGeo, leafMat, [0.12, h * 0.85, 0], [0, 0, -0.6], [1.1, 0.35, 0.6]));
    g.add(mesh(leafGeo, leafMat, [-0.12, h * 0.7, 0], [0, 0, 0.6], [1.1, 0.35, 0.6]));
    return g;
  };
  return { mat, mesh, group, up, sprout };
}

/* ---------- Fields: soil cross-section with sprouts ---------- */
function soil(THREE) {
  const { mat, mesh, sprout } = kit(THREE);
  const g = new THREE.Group();
  const layers = [[C.soilDeep, 0.9], [C.soil, 0.7], [C.soilTop, 0.45], [C.grass, 0.16]];
  let y = -1;
  layers.forEach(([c, h]) => {
    g.add(mesh(new THREE.BoxGeometry(3, h, 3), mat(c, { roughness: 0.9, clearcoat: 0 }), [0, y + h / 2, 0]));
    y += h;
  });
  const pebble = mat(C.stone, { roughness: 0.6 });
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1.5 : -1.5;
    g.add(mesh(new THREE.DodecahedronGeometry(0.08 + Math.random() * 0.08), pebble,
      [i % 4 < 2 ? side : (Math.random() - 0.5) * 2.6, -0.9 + Math.random() * 1.4, i % 4 < 2 ? (Math.random() - 0.5) * 2.6 : side]));
  }
  // roots hanging into the strata
  const rootMat = mat(0xd9c3a0, { roughness: 0.8 });
  const sprouts = [];
  const leafM = mat(C.lime), stemM = mat(C.leaf);
  for (let i = 0; i < 16; i++) {
    const s = sprout(0.45 + Math.random() * 0.35, leafM, stemM);
    s.position.set(-1.2 + (i % 4) * 0.8, y, -1.2 + Math.floor(i / 4) * 0.8);
    s.rotation.y = Math.random() * 6;
    g.add(s);
    sprouts.push(s);
    if (i % 4 === 0 || i % 4 === 3)
      g.add(mesh(new THREE.CylinderGeometry(0.01, 0.025, 0.6, 5), rootMat, [s.position.x, y - 0.3, s.position.z < 0 ? -1.5 : 1.5], [0.2, 0, 0.1]));
  }
  return {
    object: g, camera: [4.6, 3.4, 5.6], lookAt: [0, 0.1, 0],
    update({ t, progress }) {
      g.rotation.y = -0.5 + t * 0.25;
      const grow = Math.min(1, 0.25 + progress * 1.6);
      sprouts.forEach((s, i) => { s.scale.y = grow * (0.85 + 0.15 * Math.sin(t * 2 + i)); s.rotation.z = Math.sin(t * 1.5 + i) * 0.08; });
    },
  };
}

/* ---------- Boxes: wooden crate whose lid opens on the active box ---------- */
// variant = index of the active harvest box; contents match boxes[] in data.js
function crate(THREE, ctx) {
  const { mat, mesh } = kit(THREE);
  const P = produceKit(THREE);
  const g = new THREE.Group();
  const wood = mat(C.wood, { roughness: 0.75, clearcoat: 0.1 });
  const woodD = mat(C.woodDark, { roughness: 0.8 });
  const W = 2.4, D = 1.6, H = 1.1;
  g.add(mesh(new THREE.BoxGeometry(W, 0.08, D), woodD, [0, -H / 2, 0]));
  const plankX = new THREE.BoxGeometry(W, 0.22, 0.06), plankZ = new THREE.BoxGeometry(0.06, 0.22, D);
  for (let k = 0; k < 3; k++) {
    const yy = -H / 2 + 0.2 + k * 0.36;
    g.add(mesh(plankX, wood, [0, yy, D / 2]));
    g.add(mesh(plankX, wood, [0, yy, -D / 2]));
    g.add(mesh(plankZ, wood, [W / 2, yy, 0]));
    g.add(mesh(plankZ, wood, [-W / 2, yy, 0]));
  }
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) =>
    g.add(mesh(new THREE.BoxGeometry(0.12, H, 0.12), woodD, [a * (W / 2 - 0.02), 0, b * (D / 2 - 0.02)])));
  // stencilled label plate on the front
  const plate = mesh(new THREE.BoxGeometry(0.7, 0.2, 0.02), mat(C.white, { roughness: 0.6 }), [0, -0.16, D / 2 + 0.04]);
  g.add(plate);

  // lid: hinged along the back top edge
  const hinge = new THREE.Group();
  hinge.position.set(0, H / 2 + 0.04, -D / 2);
  const lid = new THREE.Group();
  for (let k = 0; k < 4; k++) lid.add(mesh(new THREE.BoxGeometry(W + 0.08, 0.07, D / 4 - 0.03), wood, [0, 0, (k + 0.5) * (D / 4)]));
  lid.add(mesh(new THREE.BoxGeometry(0.12, 0.08, D), woodD, [W / 2 - 0.25, 0.06, D / 2]));
  lid.add(mesh(new THREE.BoxGeometry(0.12, 0.08, D), woodD, [-W / 2 + 0.25, 0.06, D / 2]));
  hinge.add(lid);
  g.add(hinge);

  // six fillings, one per harvest box
  const place = (obj, x, y, z, s, r = [0, 0, 0]) => { obj.position.set(x, y, z); obj.scale.setScalar(s); obj.rotation.set(...r); return obj; };
  const fill = (make) => { const f = new THREE.Group(); make(f); f.visible = false; g.add(f); return f; };
  const lite = ctx.small;
  const fills = [
    fill((f) => { // Field box: tomatoes, carrots, greens
      for (let i = 0; i < (lite ? 3 : 5); i++) f.add(place(P.tomato(), -0.75 + (i % 3) * 0.38, 0.36, -0.35 + (i > 2 ? 0.4 : 0), 0.24, [0, i, 0]));
      for (let i = 0; i < 3; i++) f.add(place(P.carrot(), 0.45 + i * 0.18, 0.42, 0.2 - i * 0.12, 0.3, [0.2, 0, 1.25 - i * 0.12]));
      f.add(place(P.leafy(), 0.7, 0.3, -0.35, 0.65));
    }),
    fill((f) => { // Berry basket
      for (let i = 0; i < (lite ? 8 : 14); i++) f.add(place(P.berry(), -0.85 + (i % 5) * 0.42, 0.3 + Math.floor(i / 5) * 0.08, -0.45 + Math.floor(i / 5) * 0.42, 0.3, [0.4, i, 0.2]));
      for (let i = 0; i < (lite ? 6 : 12); i++) f.add(place(P.blueberry(), -0.6 + (i % 6) * 0.25, 0.42, 0.3 + Math.floor(i / 6) * 0.15, 0.32));
    }),
    fill((f) => { // Tomato & herb
      for (let i = 0; i < (lite ? 5 : 8); i++) f.add(place(P.tomato(i % 3 === 1), -0.85 + (i % 4) * 0.5, 0.35 + Math.floor(i / 4) * 0.05, -0.3 + Math.floor(i / 4) * 0.55, 0.26, [0, i, 0]));
      f.add(place(P.tops(5, 0.9, 1.2, P.mats.lime), 0.8, 0.0, 0.45, 0.8));
    }),
    fill((f) => { // Root cellar
      for (let i = 0; i < 4; i++) f.add(place(P.carrot(), -0.7 + i * 0.2, 0.4, 0.3 - i * 0.1, 0.3, [0.1, 0, 1.3]));
      for (let i = 0; i < 3; i++) f.add(place(P.beet(), 0.25 + i * 0.35, 0.3, -0.3 + (i % 2) * 0.35, 0.38, [0, i, 0]));
      for (let i = 0; i < 2; i++) f.add(place(P.onion(), -0.55 + i * 0.45, 0.32, -0.4, 0.38));
    }),
    fill((f) => { // Stone-milled pantry
      f.add(place(P.sack(), -0.45, 0.25, 0, 0.62));
      f.add(place(P.sack(), 0.45, 0.2, -0.1, 0.52, [0, 0.6, 0.1]));
      const jar = mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.45, 20), mat(0xe9dcc0, { transmission: 0.4, roughness: 0.15, transparent: true, opacity: 0.85 }));
      f.add(place(jar, 0.85, 0.05, 0.35, 1));
    }),
    fill((f) => { // Market greens
      for (let i = 0; i < (lite ? 3 : 5); i++) f.add(place(P.leafy(), -0.75 + (i % 3) * 0.75, 0.32, -0.3 + (i > 2 ? 0.55 : 0), 0.7, [0, i, 0]));
    }),
  ];
  const OPEN = 1.95;
  let shown = -1, lidA = 0, pop = 0;
  return {
    object: g, camera: [3.8, 3.2, 4.8], lookAt: [0, 0.2, 0], scale: 1.2,
    update({ t, dt, variant = 0 }) {
      const want = ((variant % fills.length) + fills.length) % fills.length;
      // close → swap contents → open
      const target = shown === want ? OPEN : 0;
      lidA += (target - lidA) * Math.min(1, dt * (target ? 4 : 9));
      if (shown !== want && lidA < 0.04) {
        fills.forEach((f, i) => (f.visible = i === want));
        shown = want;
        pop = 0;
      }
      pop = Math.min(1, pop + dt * 2.2);
      const f = fills[shown];
      if (f) f.scale.setScalar(0.5 + 0.5 * (1 - Math.pow(1 - pop, 3)));
      hinge.rotation.x = -lidA;
      g.rotation.y = -0.6 + Math.sin(t * 0.5) * 0.35;
      g.position.y = Math.sin(t * 1.2) * 0.06;
    },
  };
}

/* ---------- How it works: seed → sprout, grows with scroll ---------- */
function seedling(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const potMat = mat(0xc4653a, { roughness: 0.6 });
  const pot = mesh(new THREE.CylinderGeometry(0.9, 0.65, 1.1, 32), potMat, [0, -0.55, 0]);
  g.add(pot);
  g.add(mesh(new THREE.TorusGeometry(0.9, 0.08, 12, 40), potMat, [0, 0, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.86, 0.86, 0.08, 32), mat(C.soil, { roughness: 1, clearcoat: 0 }), [0, -0.06, 0]));
  const seed = mesh(new THREE.SphereGeometry(0.14, 16, 12), mat(0x8a5a2b), [0, 0.02, 0], [0, 0, 0.4], [0.7, 1.1, 0.6]);
  g.add(seed);
  const stem = mesh(new THREE.CylinderGeometry(0.04, 0.06, 1, 8), mat(C.leaf), [0, 0, 0]);
  stem.geometry.translate(0, 0.5, 0);
  g.add(stem);
  const leafGeo = new THREE.SphereGeometry(0.4, 20, 12);
  const leafM = mat(C.lime, { clearcoat: 0.6 });
  const leaves = [0, 1, 2, 3].map((i) => {
    const l = mesh(leafGeo, leafM, [0, 0, 0], [0, (i * Math.PI) / 2, 0], [1, 0.18, 0.5]);
    l.geometry = leafGeo;
    g.add(l);
    return l;
  });
  const bud = mesh(new THREE.SphereGeometry(0.22, 20, 14), mat(C.accent, { clearcoat: 0.9 }), [0, 0, 0]);
  g.add(bud);
  return {
    object: g, camera: [0, 1.6, 5.4], lookAt: [0, 0.8, 0],
    update({ t, progress }) {
      const p = Math.min(1, Math.max(0, (progress - 0.15) / 0.6)); // grow over the middle of the section
      g.rotation.y = t * 0.4;
      seed.visible = p < 0.15;
      const h = 0.05 + p * 2.1;
      stem.scale.set(1, h, 1);
      leaves.forEach((l, i) => {
        const lp = Math.min(1, Math.max(0, (p - 0.2 - i * 0.12) / 0.3));
        const y = h * (0.45 + i * 0.13);
        const a = (i * Math.PI) / 2 + 0.6;
        l.position.set(Math.cos(a) * 0.36 * lp, y, Math.sin(a) * 0.36 * lp);
        l.rotation.set(0, -a, Math.sin(t * 2 + i) * 0.1 + 0.25);
        l.scale.set(lp, 0.18 * lp, 0.5 * lp);
      });
      const bp = Math.min(1, Math.max(0, (p - 0.85) / 0.15));
      bud.position.y = h + 0.12;
      bud.scale.setScalar(bp);
    },
  };
}

/* ---------- Stats: little farm planet ---------- */
function planet(THREE) {
  const { mat, mesh, up } = kit(THREE);
  const g = new THREE.Group();
  const R = 1.6;
  g.add(mesh(new THREE.IcosahedronGeometry(R, 3), mat(C.leaf, { flatShading: true, roughness: 0.8, clearcoat: 0 })));
  const plotMats = [mat(C.wheat, { roughness: 0.8 }), mat(C.lime, { roughness: 0.8 }), mat(C.soilTop, { roughness: 0.9 })];
  const dir = new THREE.Vector3();
  const place = (obj, d, lift = 0) => {
    obj.position.copy(d).multiplyScalar(R + lift);
    obj.quaternion.setFromUnitVectors(up, d);
    g.add(obj);
  };
  for (let i = 0; i < 26; i++) {
    dir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    place(mesh(new THREE.BoxGeometry(0.5, 0.06, 0.4), plotMats[i % 3]), dir.clone(), 0.0);
  }
  const trunk = mat(C.woodDark), crown = mat(0x2f6b34, { flatShading: true });
  for (let i = 0; i < 18; i++) {
    dir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    const tr = new THREE.Group();
    tr.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.2, 5), trunk, [0, 0.1, 0]));
    tr.add(mesh(new THREE.ConeGeometry(0.13, 0.35, 6), crown, [0, 0.35, 0]));
    place(tr, dir.clone());
  }
  // barn on top
  const barn = new THREE.Group();
  barn.add(mesh(new THREE.BoxGeometry(0.35, 0.25, 0.3), mat(C.red), [0, 0.125, 0]));
  barn.add(mesh(new THREE.ConeGeometry(0.28, 0.2, 4), mat(C.white), [0, 0.35, 0], [0, Math.PI / 4, 0]));
  place(barn, new THREE.Vector3(0.2, 1, 0.3).normalize());
  // orbiting seed-moon + ring
  const orbit = new THREE.Group();
  orbit.add(mesh(new THREE.TorusGeometry(2.5, 0.012, 8, 120), mat(C.yellow, { emissive: 0x6b5520 }), [0, 0, 0], [Math.PI / 2, 0, 0]));
  const moon = mesh(new THREE.SphereGeometry(0.2, 20, 14), mat(C.yellow, { emissive: 0x3a2a08 }), [2.5, 0, 0], [0, 0, 0], [0.75, 1.15, 0.75]);
  orbit.add(moon);
  orbit.rotation.set(0.35, 0, 0.25);
  g.add(orbit);
  return {
    object: g, camera: [0, 0, 7.4], baseTilt: 0.25,
    update({ t, dt, progress }) {
      g.rotation.y += dt * 0.25;
      g.rotation.z = progress * 0.6 - 0.3;
      moon.position.set(Math.cos(t * 0.8) * 2.5, 0, Math.sin(t * 0.8) * 2.5);
    },
  };
}

/* ---------- Growers: red barn with windows, cupola and silo ---------- */
function barn(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const red = mat(C.red, { roughness: 0.6 }), white = mat(C.white, { roughness: 0.5 }), roof = mat(0x3a3a38, { roughness: 0.7 });
  const glass = mat(0x22343a, { roughness: 0.1, metalness: 0.2, clearcoat: 1, emissive: 0x3a2a10, emissiveIntensity: 0.6 });
  g.add(mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.25, 48), mat(C.grass, { roughness: 0.9, clearcoat: 0 }), [0, -0.125, 0]));
  g.add(mesh(new THREE.BoxGeometry(2.2, 1.4, 2.6), red, [0, 0.7, 0]));
  // white corner trim
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => g.add(mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), white, [a * 1.1, 0.7, b * 1.3])));
  const tri = new THREE.Shape();
  tri.moveTo(-1.25, 0); tri.lineTo(1.25, 0); tri.lineTo(0, 1.0); tri.closePath();
  const gable = new THREE.ExtrudeGeometry(tri, { depth: 2.6, bevelEnabled: false });
  gable.translate(0, 0, -1.3);
  g.add(mesh(gable, red, [0, 1.4, 0]));
  const roofGeo = new THREE.BoxGeometry(1.75, 0.08, 2.9);
  g.add(mesh(roofGeo, roof, [-0.62, 1.92, 0], [0, 0, 0.68]));
  g.add(mesh(roofGeo, roof, [0.62, 1.92, 0], [0, 0, -0.68]));
  // big door with white X
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.95, 0.04), mat(0x8a2a22), [0, 0.5, 1.31]));
  g.add(mesh(new THREE.BoxGeometry(1.0, 1.04, 0.03), white, [0, 0.52, 1.305]));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.07, 0.05), white, [0, 0.5, 1.34], [0, 0, 0.82]));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.07, 0.05), white, [0, 0.5, 1.34], [0, 0, -0.82]));
  // hayloft window
  const win = (w, h) => {
    const x = new THREE.Group();
    x.add(mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, 0.04), white));
    x.add(mesh(new THREE.BoxGeometry(w, h, 0.05), glass));
    x.add(mesh(new THREE.BoxGeometry(0.035, h, 0.07), white));
    x.add(mesh(new THREE.BoxGeometry(w, 0.035, 0.07), white));
    return x;
  };
  const loft = win(0.5, 0.42);
  loft.position.set(0, 1.72, 1.32);
  g.add(loft);
  // side windows
  [-0.7, 0.7].forEach((z) => {
    [-1, 1].forEach((s) => {
      const w = win(0.42, 0.36);
      w.position.set(s * 1.115, 0.85, z);
      w.rotation.y = (s * Math.PI) / 2;
      g.add(w);
    });
  });
  // cupola + weathervane on the ridge
  const cup = new THREE.Group();
  cup.add(mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), white, [0, 0.17, 0]));
  cup.add(mesh(new THREE.BoxGeometry(0.3, 0.2, 0.44), glass, [0, 0.19, 0]));
  cup.add(mesh(new THREE.ConeGeometry(0.38, 0.32, 4), roof, [0, 0.5, 0], [0, Math.PI / 4, 0]));
  const vane = new THREE.Group();
  vane.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.5, 6), mat(0x2b2b2b, { metalness: 0.8 }), [0, 0.25, 0]));
  const arrow = new THREE.Group();
  arrow.add(mesh(new THREE.BoxGeometry(0.5, 0.025, 0.025), mat(C.yellow, { metalness: 0.6, roughness: 0.3 })));
  arrow.add(mesh(new THREE.ConeGeometry(0.05, 0.12, 4), mat(C.yellow, { metalness: 0.6 }), [0.28, 0, 0], [0, 0, -Math.PI / 2]));
  arrow.add(mesh(new THREE.BoxGeometry(0.1, 0.1, 0.01), mat(C.yellow, { metalness: 0.6 }), [-0.24, 0, 0], [0, 0, Math.PI / 4]));
  arrow.position.y = 0.42;
  vane.add(arrow);
  vane.position.y = 0.62;
  cup.add(vane);
  cup.position.set(0, 2.32, 0);
  g.add(cup);
  // silo with bands
  const siloM = mat(0xd8d2c4, { metalness: 0.4, roughness: 0.4 });
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 32), siloM, [1.75, 1.3, -0.4]));
  for (let i = 0; i < 4; i++) g.add(mesh(new THREE.TorusGeometry(0.555, 0.02, 6, 40), mat(0x9a958c, { metalness: 0.6 }), [1.75, 0.4 + i * 0.6, -0.4], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.55, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xb9b2a3, { metalness: 0.6, roughness: 0.3 }), [1.75, 2.6, -0.4]));
  // fence
  const fence = mat(C.white);
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * 0.55 + i * 0.12;
    g.add(mesh(new THREE.BoxGeometry(0.06, 0.4, 0.06), fence, [Math.cos(a) * 2.8, 0.2, Math.sin(a) * 2.8]));
  }
  g.add(mesh(new THREE.TorusGeometry(2.8, 0.025, 6, 40, 1.0), fence, [0, 0.32, 0], [Math.PI / 2, 0, Math.PI * 0.55 - 0.02]));
  // hay bales
  const hay = mat(C.wheat, { roughness: 0.9, clearcoat: 0 });
  [[-1.8, 0.9], [-1.4, 1.5], [-2.1, 0.2]].forEach(([x, z]) =>
    g.add(mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.45, 20), hay, [x, 0.3, z], [Math.PI / 2, 0, 0.3])));
  return {
    object: g, camera: [6, 3.8, 7], lookAt: [0, 0.9, 0], scale: 0.95,
    update({ t, progress }) {
      g.rotation.y = -0.9 + progress * 1.6 + Math.sin(t * 0.4) * 0.1;
      vane.rotation.y = Math.sin(t * 0.7) * 1.2 + Math.sin(t * 2.3) * 0.2;
    },
  };
}

/* ---------- Calendar: seasonal tree (foliage colour = tint) ---------- */
function tree(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(1.6, 1.75, 0.2, 40), mat(C.grass, { roughness: 0.9, clearcoat: 0 }), [0, -0.1, 0]));
  const bark = mat(C.woodDark, { roughness: 0.9 });
  g.add(mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.8, 10), bark, [0, 0.9, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.9, 6), bark, [0.32, 1.6, 0], [0, 0, -0.8]));
  g.add(mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.8, 6), bark, [-0.3, 1.5, 0.1], [0.2, 0, 0.8]));
  const foliage = mat(0x3f8f3a, { flatShading: true, roughness: 0.7 });
  [[0, 2.35, 0, 0.95], [0.65, 2.0, 0.1, 0.65], [-0.6, 1.95, 0.15, 0.62], [0.1, 2.0, -0.55, 0.6], [0, 2.9, 0.05, 0.55]].forEach(([x, y, z, s]) =>
    g.add(mesh(new THREE.IcosahedronGeometry(s, 1), foliage, [x, y, z])));
  const fruitM = mat(C.tomato, { clearcoat: 0.8, roughness: 0.3 });
  const fruits = [];
  for (let i = 0; i < 9; i++) {
    const f = mesh(new THREE.SphereGeometry(0.08, 12, 10), fruitM, [Math.cos(i * 1.7) * 0.85, 1.9 + Math.sin(i) * 0.5, Math.sin(i * 1.7) * 0.85]);
    g.add(f); fruits.push(f);
  }
  // falling leaves
  const fallM = foliage.clone();
  const falling = [];
  for (let i = 0; i < 10; i++) {
    const l = mesh(new THREE.PlaneGeometry(0.14, 0.09), fallM, [0, 0, 0]);
    l.material.side = THREE.DoubleSide;
    l.userData = { x: (Math.random() - 0.5) * 2.4, z: (Math.random() - 0.5) * 2.4, o: Math.random() * 10 };
    g.add(l); falling.push(l);
  }
  return {
    object: g, camera: [0, 2.2, 6.8], lookAt: [0, 1.5, 0],
    update({ t, tint }) {
      g.rotation.y = t * 0.3;
      foliage.color.copy(tint);
      fallM.color.copy(tint);
      const autumn = tint.r > tint.g; // orange foliage → fruit ready
      fruits.forEach((f) => f.scale.setScalar(autumn ? 1.4 : 0.8));
      falling.forEach((l) => {
        const k = (t * 0.25 + l.userData.o) % 1;
        l.position.set(l.userData.x + Math.sin(t + l.userData.o) * 0.2, 2.6 - k * 2.6, l.userData.z);
        l.rotation.set(t * 2 + l.userData.o, t + l.userData.o, 0);
        l.visible = k < 0.97;
      });
    },
  };
}

/* ---------- Members: wicker basket of produce ---------- */
function basket(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const wick = mat(0xc8934f, { roughness: 0.8, clearcoat: 0.1 });
  const body = mesh(new THREE.CylinderGeometry(1.3, 0.95, 1.1, 32, 6, true), wick, [0, 0, 0]);
  body.material.side = THREE.DoubleSide;
  g.add(body);
  g.add(mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.06, 32), wick, [0, -0.55, 0]));
  for (let i = 0; i < 5; i++)
    g.add(mesh(new THREE.TorusGeometry(0.98 + i * 0.075, 0.035, 8, 48), mat(0xa8763c), [0, -0.45 + i * 0.22, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.TorusGeometry(1.32, 0.08, 12, 48), mat(0xa8763c), [0, 0.55, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.TorusGeometry(1.15, 0.07, 10, 40, Math.PI), wick, [0, 0.55, 0]));
  const P = produceKit(THREE);
  const egg = mat(0xf3e6cf, { roughness: 0.35 });
  const put = (o, p, sc, r = [0, 0, 0]) => { o.position.set(...p); o.scale.setScalar(sc); o.rotation.set(...r); g.add(o); return o; };
  const parts = [
    put(P.tomato(), [-0.45, 0.62, 0.2], 0.36),
    put(P.tomato(true), [0.35, 0.56, 0.45], 0.3, [0, 1, 0.2]),
    put(P.berry(), [0.6, 0.62, -0.2], 0.36, [0.3, 0, 0.4]),
    put(P.berry(), [0.15, 0.64, -0.5], 0.34, [0.2, 1, -0.3]),
    put(P.leafy(), [-0.2, 0.5, -0.35], 0.9),
    put(P.carrot(), [-0.75, 0.75, -0.1], 0.32, [0.3, 0, 0.9]),
    put(new THREE.Mesh(new THREE.SphereGeometry(0.2, 20, 14), egg), [-0.7, 0.52, 0.35], 1, [0.4, 0, 0]),
  ];
  return {
    object: g, camera: [0, 2.6, 5.6], lookAt: [0, 0.2, 0],
    update({ t }) {
      g.rotation.y = t * 0.35;
      g.rotation.z = Math.sin(t * 1.1) * 0.06;
      parts.forEach((p, i) => { p.position.y += Math.sin(t * 2 + i) * 0.0008; });
    },
  };
}

/* ---------- Shares: a plot of furrowed rows ---------- */
function plot(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(4, 0.5, 3), mat(C.soil, { roughness: 0.95, clearcoat: 0 }), [0, -0.25, 0]));
  const ridge = mat(C.soilTop, { roughness: 0.95, clearcoat: 0 });
  const rows = 5;
  for (let r = 0; r < rows; r++)
    g.add(mesh(new THREE.CapsuleGeometry(0.18, 3.4, 6, 12), ridge, [0, 0.02, -1.15 + r * 0.575], [0, 0, Math.PI / 2], [1, 1, 0.8]));
  const plantGeo = new THREE.ConeGeometry(0.09, 0.4, 6);
  plantGeo.translate(0, 0.2, 0);
  const COUNT = rows * 9;
  const plants = new THREE.InstancedMesh(plantGeo, mat(C.lime, { flatShading: true }), COUNT);
  const dummy = new THREE.Object3D();
  g.add(plants);
  // a highlighted "your row" with a sign
  const sign = new THREE.Group();
  sign.add(mesh(new THREE.BoxGeometry(0.06, 0.8, 0.06), mat(C.wood), [0, 0.4, 0]));
  sign.add(mesh(new THREE.BoxGeometry(0.6, 0.32, 0.05), mat(C.accent, { clearcoat: 0.8 }), [0, 0.75, 0]));
  sign.position.set(-1.95, 0, -1.15 + 2 * 0.575);
  g.add(sign);
  return {
    object: g, camera: [4.4, 4.2, 5.2], lookAt: [0, 0, 0],
    update({ t, progress }) {
      g.rotation.y = -0.4 + Math.sin(t * 0.3) * 0.35;
      const grow = Math.min(1, 0.2 + progress * 1.5);
      let i = 0;
      for (let r = 0; r < rows; r++)
        for (let c = 0; c < 9; c++) {
          const own = r === 2;
          dummy.position.set(-1.6 + c * 0.4, 0.18, -1.15 + r * 0.575);
          dummy.rotation.set(Math.sin(t * 2 + c + r) * 0.1, c, 0);
          dummy.scale.setScalar(grow * (own ? 1.35 : 1));
          dummy.updateMatrix();
          plants.setMatrixAt(i++, dummy.matrix);
        }
      plants.instanceMatrix.needsUpdate = true;
      sign.rotation.z = Math.sin(t * 1.5) * 0.04;
    },
  };
}

/* ---------- FAQ: watering can pouring droplets ---------- */
function can(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const body = mat(C.metal, { metalness: 0.65, roughness: 0.28, clearcoat: 1 });
  const can = new THREE.Group();
  can.add(mesh(new THREE.CylinderGeometry(0.8, 0.9, 1.3, 40), body));
  can.add(mesh(new THREE.CylinderGeometry(0.82, 0.82, 0.08, 40), mat(0xd9d2c3, { metalness: 0.7, roughness: 0.3 }), [0, 0.66, 0]));
  can.add(mesh(new THREE.TorusGeometry(0.55, 0.07, 12, 32, Math.PI), body, [-0.1, 0.7, 0], [0, 0, 0.1]));
  const spout = mesh(new THREE.CylinderGeometry(0.06, 0.12, 1.6, 12), body, [1.15, 0.35, 0], [0, 0, -0.95]);
  can.add(spout);
  const rose = mesh(new THREE.CylinderGeometry(0.22, 0.1, 0.18, 20), mat(C.accent, { metalness: 0.4, roughness: 0.3 }), [1.82, 0.83, 0], [0, 0, -0.95]);
  can.add(rose);
  g.add(can);
  const dropM = mat(0x9fd6f0, { transmission: 0.6, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9 });
  const drops = [];
  for (let i = 0; i < 16; i++) {
    const d = mesh(new THREE.SphereGeometry(0.05, 10, 8), dropM, [0, 0, 0], [0, 0, 0], [0.8, 1.4, 0.8]);
    d.userData.o = i / 16;
    g.add(d); drops.push(d);
  }
  const sprout = kit(THREE).sprout(0.8, mat(C.lime), mat(C.leaf));
  sprout.position.set(2.3, -1.6, 0);
  g.add(sprout);
  g.add(mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.35, 24), mat(0xc4653a), [2.3, -1.78, 0]));
  return {
    object: g, camera: [0.6, 0.4, 7], lookAt: [0.8, -0.2, 0],
    update({ t }) {
      const pour = 0.25 + Math.sin(t * 0.9) * 0.15;
      can.rotation.z = -pour;
      can.rotation.y = Math.sin(t * 0.4) * 0.3;
      const tip = new THREE.Vector3(1.9, 0.85, 0).applyEuler(can.rotation);
      drops.forEach((d, i) => {
        const k = (t * 0.9 + d.userData.o) % 1;
        d.position.set(tip.x + k * 0.35 + Math.sin(i * 7) * 0.08, tip.y - k * 2.4, Math.cos(i * 5) * 0.12);
        d.visible = pour > 0.15;
      });
      sprout.scale.setScalar(1 + Math.sin(t * 3) * 0.03);
    },
  };
}

/* ---------- Footer: tractor driving across ---------- */
function tractor(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const paint = mat(C.accent, { clearcoat: 1, roughness: 0.25 });
  const tyre = mat(C.black, { roughness: 0.8 });
  const hub = mat(C.yellow, { metalness: 0.4, roughness: 0.3 });
  const t = new THREE.Group();
  t.add(mesh(new THREE.BoxGeometry(2.2, 0.7, 1.1), paint, [0.2, 0.9, 0]));
  t.add(mesh(new THREE.BoxGeometry(1.2, 1.2, 1.1), paint, [-0.5, 1.6, 0]));
  t.add(mesh(new THREE.BoxGeometry(1.0, 0.9, 1.12), mat(0xbfe3ec, { transmission: 0.5, roughness: 0.1, transparent: true, opacity: 0.55 }), [-0.5, 1.75, 0]));
  t.add(mesh(new THREE.BoxGeometry(1.4, 0.08, 1.3), mat(0x222222), [-0.5, 2.25, 0]));
  t.add(mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.8, 10), mat(0x444444, { metalness: 0.8 }), [0.8, 1.6, 0.3]));
  const wheels = [];
  const wheel = (r, w, x, z) => {
    const wg = new THREE.Group();
    wg.add(mesh(new THREE.CylinderGeometry(r, r, w, 28), tyre, [0, 0, 0], [Math.PI / 2, 0, 0]));
    wg.add(mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w + 0.02, 20), hub, [0, 0, 0], [Math.PI / 2, 0, 0]));
    for (let i = 0; i < 8; i++)
      wg.add(mesh(new THREE.BoxGeometry(0.12, r * 0.25, w + 0.04), tyre, [Math.cos((i / 8) * Math.PI * 2) * r, Math.sin((i / 8) * Math.PI * 2) * r, 0], [0, 0, (i / 8) * Math.PI * 2]));
    wg.position.set(x, r, z);
    t.add(wg); wheels.push([wg, r]);
  };
  wheel(0.85, 0.45, -0.7, 0.75); wheel(0.85, 0.45, -0.7, -0.75);
  wheel(0.45, 0.3, 1.05, 0.62); wheel(0.45, 0.3, 1.05, -0.62);
  g.add(t);
  // trailer of hay
  const trailer = new THREE.Group();
  trailer.add(mesh(new THREE.BoxGeometry(2.2, 0.2, 1.3), mat(C.wood), [0, 0.65, 0]));
  const hay = mat(C.wheat, { roughness: 0.9, clearcoat: 0 });
  [[-0.55, 1.05], [0.55, 1.05], [0, 1.65]].forEach(([x, y]) => trailer.add(mesh(new THREE.CylinderGeometry(0.4, 0.4, 1.1, 20), hay, [x, y, 0], [Math.PI / 2, 0, 0])));
  const tw = new THREE.Group();
  tw.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 20), tyre, [0, 0, 0.62], [Math.PI / 2, 0, 0]));
  tw.add(mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 20), tyre, [0, 0, -0.62], [Math.PI / 2, 0, 0]));
  tw.position.y = 0.35;
  trailer.add(tw);
  trailer.position.x = -3.3;
  g.add(trailer);
  trailer.add(mesh(new THREE.BoxGeometry(0.9, 0.06, 0.06), mat(0x333333), [1.5, 0.6, 0]));
  // smoke puffs
  const puffs = [];
  for (let i = 0; i < 7; i++) {
    const p = mesh(new THREE.SphereGeometry(0.16, 12, 10), new THREE.MeshStandardMaterial({ color: 0xe9e4d8, transparent: true, opacity: 0.6, roughness: 1 }));
    p.userData.o = i / 7;
    g.add(p); puffs.push(p);
  }
  const dir = { v: 1 };
  return {
    object: g, camera: [0, 1.5, 9], lookAt: [0, 1.2, 0], fov: 32,
    update({ t: time, dt, camera }) {
      const halfW = camera.position.z * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
      const span = halfW * 2 + 9;
      const x = ((time * 2.4 + span * 0.4) % span) - halfW - 4.5;
      g.position.x = x * dir.v;
      g.position.y = Math.abs(Math.sin(time * 9)) * 0.03;
      g.rotation.y = 0.18;
      wheels.forEach(([w, r]) => { w.rotation.z = -(time * 2.4) / r; });
      tw.rotation.z = -(time * 2.4) / 0.35;
      puffs.forEach((p) => {
        const k = (time * 0.8 + p.userData.o) % 1;
        p.position.set(0.8 - k * 1.6, 2.1 + k * 1.2, 0.3);
        p.scale.setScalar(0.5 + k * 1.6);
        p.material.opacity = 0.55 * (1 - k);
      });
      void dt;
    },
  };
}

/* ---------- Footer: 3D "Furrow" lettering hit by falling seeds ---------- */
async function furrow(THREE, ctx) {
  const [{ FontLoader }, { TextGeometry }] = await Promise.all([
    import('three/examples/jsm/loaders/FontLoader.js'),
    import('three/examples/jsm/geometries/TextGeometry.js'),
  ]);
  const font = await new FontLoader().loadAsync('/fonts/young-serif.typeface.json');
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const word = 'Furrow';
  const size = 1, depth = 0.32;
  const ink = mat(0xf3f1e8, { roughness: 0.35, clearcoat: 0.8, sheen: 0.4, sheenColor: new THREE.Color(C.lime) });
  const accent = mat(C.accent, { roughness: 0.3, clearcoat: 1 });
  const letters = [];
  let cursor = 0;
  for (const ch of word) {
    const geo = new TextGeometry(ch, {
      font, size, depth, curveSegments: ctx.small ? 4 : 8,
      bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.028, bevelSegments: ctx.small ? 2 : 4,
    });
    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const w = bb.max.x - bb.min.x;
    geo.translate(-(bb.min.x + bb.max.x) / 2, 0, -depth / 2);
    const adv = (font.data.glyphs[ch].ha / font.data.resolution) * size;
    const m = mesh(geo, letters.length === 0 ? accent : ink);
    m.position.x = cursor + adv / 2;
    m.userData = { w, top: bb.max.y, v: 0, dip: 0, base: 0 };
    cursor += adv * 1.02;
    g.add(m);
    letters.push(m);
  }
  letters.forEach((l) => (l.position.x -= cursor / 2));
  const width = cursor;

  // falling seeds
  const seedGeo = new THREE.SphereGeometry(0.06, 12, 8);
  const seedMats = [mat(0x8a5a2b, { roughness: 0.5 }), mat(C.wheat, { roughness: 0.5 }), mat(C.lime, { roughness: 0.4 })];
  const N = ctx.small ? 8 : 18;
  const seeds = [];
  const spawn = (s, first) => {
    s.position.set((Math.random() - 0.5) * width * 1.05, 2.2 + Math.random() * (first ? 3 : 1.5), (Math.random() - 0.5) * 0.25);
    s.userData.vx = (Math.random() - 0.5) * 0.2;
    s.userData.vy = -Math.random() * 0.5;
    s.userData.bounces = 0;
  };
  for (let i = 0; i < N; i++) {
    const s = mesh(seedGeo, seedMats[i % 3], [0, 0, 0], [0, 0, 0], [0.8, 1.25, 0.8]);
    spawn(s, true);
    g.add(s);
    seeds.push(s);
  }
  return {
    object: g, camera: [0, 0.5, 3.4], lookAt: [0, 0.45, 0], fov: 30, fitWidth: width + 0.5, scale: 1,
    shadow: { opacity: 0.45, y: -0.06, stretch: 1.05 },
    update({ t, dt, mouse, reduce }) {
      g.rotation.y = mouse.x * 0.28;
      letters.forEach((l, i) => {
        const u = l.userData;
        // spring back after a seed hits
        u.v += (-u.dip * 60 - u.v * 9) * dt;
        u.dip += u.v * dt;
        l.position.y = u.dip + Math.sin(t * 1.4 + i * 0.7) * 0.03;
        l.rotation.x = -u.dip * 0.8 + mouse.y * 0.12 * (i % 2 ? 1 : -1) * 0.5;
        l.rotation.y = mouse.x * 0.15 * (i - letters.length / 2) * 0.3;
      });
      if (reduce) return;
      seeds.forEach((s) => {
        const u = s.userData;
        u.vy -= 6.5 * dt;
        s.position.x += u.vx * dt;
        s.position.y += u.vy * dt;
        s.rotation.z += u.vx * dt * 6;
        for (const l of letters) {
          const lu = l.userData;
          if (Math.abs(s.position.x - l.position.x) < lu.w * 0.45) {
            const top = l.position.y + lu.top * 0.92;
            if (u.vy < 0 && s.position.y < top && s.position.y > top - 0.25 && u.bounces < 3) {
              s.position.y = top;
              u.vy = -u.vy * 0.42;
              u.vx += (s.position.x - l.position.x >= 0 ? 1 : -1) * (0.4 + Math.random() * 0.5);
              u.bounces++;
              lu.v -= 0.9 + Math.abs(u.vy) * 0.4;
            }
          }
        }
        if (s.position.y < -1.2) spawn(s, false);
      });
    },
  };
}

/* ---------- Live from the farm: thermometer (variant = °C) ---------- */
function thermometer(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const board = mat(C.wood, { roughness: 0.7, clearcoat: 0.2 });
  const shape = new THREE.Shape();
  shape.absarc(0, 1.6, 0.42, 0, Math.PI, false);
  shape.lineTo(-0.42, -1.3);
  shape.absarc(0, -1.3, 0.42, Math.PI, Math.PI * 2, false);
  shape.closePath();
  const bg = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 20 });
  g.add(mesh(bg, board, [0, 0, -0.2]));
  // tick marks
  const tickM = mat(0x3b2618);
  for (let i = 0; i <= 8; i++) {
    const big = i % 2 === 0;
    g.add(mesh(new THREE.BoxGeometry(big ? 0.2 : 0.12, 0.025, 0.02), tickM, [0.24 + (big ? 0.04 : 0), -0.7 + i * 0.3, -0.04]));
  }
  // glass tube + bulb
  const glass = mat(0xffffff, { transmission: 0.92, roughness: 0.05, thickness: 0.2, transparent: true, opacity: 0.45, clearcoat: 1 });
  g.add(mesh(new THREE.CylinderGeometry(0.11, 0.11, 2.9, 24, 1, true), glass, [0, 0.55, 0]));
  g.add(mesh(new THREE.SphereGeometry(0.11, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), glass, [0, 2.0, 0]));
  const red = mat(C.accent, { roughness: 0.2, clearcoat: 1, emissive: 0x5a1406, emissiveIntensity: 0.6 });
  g.add(mesh(new THREE.SphereGeometry(0.27, 32, 20), red, [0, -1.05, 0]));
  const colGeo = new THREE.CylinderGeometry(0.055, 0.055, 1, 16);
  colGeo.translate(0, 0.5, 0);
  const col = mesh(colGeo, red, [0, -0.9, 0]);
  g.add(col);
  let level = 0.3;
  return {
    object: g, camera: [0, 0.4, 7.2], lookAt: [0, 0.4, 0], fov: 32, baseTilt: 0.05,
    update({ t, dt, variant = 18, pop }) {
      // 0 °C at the bottom tick, 40 °C at the top
      const target = 0.25 + (Math.min(40, Math.max(0, variant)) / 40) * 2.4;
      level += (target * pop - level) * Math.min(1, dt * 2.5);
      col.scale.y = Math.max(0.05, level + Math.sin(t * 2) * 0.015);
      g.rotation.y = Math.sin(t * 0.6) * 0.35;
    },
  };
}

/* ---------- Header: tiny 3D basket icon (variant = item count) ---------- */
function basketIcon(THREE) {
  const { mat, mesh } = kit(THREE);
  const P = produceKit(THREE);
  const g = new THREE.Group();
  const wick = mat(0xd9a05b, { roughness: 0.6, clearcoat: 0.3 });
  const body = mesh(new THREE.CylinderGeometry(1.15, 0.85, 0.95, 24, 1, true), wick);
  body.material.side = THREE.DoubleSide;
  g.add(body);
  g.add(mesh(new THREE.CylinderGeometry(0.85, 0.85, 0.05, 24), wick, [0, -0.47, 0]));
  g.add(mesh(new THREE.TorusGeometry(1.16, 0.08, 10, 36), mat(0xa8763c), [0, 0.48, 0], [Math.PI / 2, 0, 0]));
  g.add(mesh(new THREE.TorusGeometry(1.0, 0.07, 8, 30, Math.PI), wick, [0, 0.48, 0]));
  const goods = [P.tomato(), P.berry(), P.leafy(), P.carrot(), P.tomato(true), P.berry()];
  const spots = [[-0.4, 0.5, 0.2, 0.4], [0.4, 0.55, 0.1, 0.42], [0, 0.45, -0.35, 0.85], [0.15, 0.7, 0.35, 0.3], [-0.5, 0.5, -0.35, 0.34], [0.55, 0.5, -0.4, 0.38]];
  goods.forEach((o, i) => { const [x, y, z, s] = spots[i]; o.position.set(x, y, z); o.userData.s = s; o.scale.setScalar(0); g.add(o); });
  let shown = -1, bump = 0;
  return {
    object: g, camera: [0, 1.9, 4.4], lookAt: [0, 0.15, 0], fov: 34, shadow: false, noTilt: true,
    update({ t, dt, variant = 0 }) {
      const n = Math.min(goods.length, variant || 0);
      if (n !== shown) { if (shown >= 0 && n > shown) bump = 1; shown = n; }
      bump = Math.max(0, bump - dt * 2.2);
      goods.forEach((o, i) => {
        const s = i < n ? o.userData.s : 0;
        o.scale.setScalar(o.scale.x + (s - o.scale.x) * Math.min(1, dt * 10));
      });
      g.rotation.y = t * 0.6;
      g.position.y = Math.sin(bump * Math.PI) * 0.35;
      g.rotation.z = Math.sin(bump * Math.PI * 3) * 0.12 * bump;
    },
  };
}

/* ---------- Interactive farm map: six raised field plots ---------- */
// variant = externally selected field (keyboard / list); emits 'hover' with the field index
function farmMap(THREE, ctx) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(9.4, 0.3, 6.6), mat(0x2c5a3a, { roughness: 0.95, clearcoat: 0 }), [0, -0.3, 0]));
  // lanes between fields
  const lane = mat(0xc9b48a, { roughness: 1, clearcoat: 0 });
  g.add(mesh(new THREE.BoxGeometry(9.2, 0.04, 0.32), lane, [0, -0.13, 0]));
  [-1.55, 1.55].forEach((x) => g.add(mesh(new THREE.BoxGeometry(0.32, 0.04, 6.4), lane, [x, -0.13, 0])));
  const kinds = [
    { c: 0x5e9a3e, plant: 0xa9cf5a, rows: 'cone' }, // vegetables
    { c: 0x8a6a2e, plant: 0xe8b85a, rows: 'wheat' }, // grains
    { c: 0x4a3a28, plant: 0xb81f3c, rows: 'berry' }, // berries
    { c: 0x6b5a46, plant: 0xe9f2ee, rows: 'house' }, // greenhouse
    { c: 0x5a3a22, plant: 0x9ccf5a, rows: 'dots' }, // nursery
    { c: 0x6aa04a, plant: 0xf1ece2, rows: 'sheep' }, // pasture
  ];
  const plots = [];
  const hitboxes = [];
  const lite = ctx.small;
  kinds.forEach((k, i) => {
    const plot = new THREE.Group();
    const x = (i % 3 - 1) * 3.1, z = (Math.floor(i / 3) - 0.5) * 3.2;
    plot.position.set(x, 0, z);
    const base = mesh(new THREE.BoxGeometry(2.8, 0.3, 2.9), mat(k.c, { roughness: 0.9, clearcoat: 0 }), [0, 0, 0]);
    base.userData.field = i;
    plot.add(base);
    hitboxes.push(base);
    const pm = mat(k.plant, { roughness: 0.6, flatShading: true });
    const n = lite ? 5 : 8;
    if (k.rows === 'house') {
      const glass = mat(0xe9f2ee, { transmission: 0.6, roughness: 0.1, transparent: true, opacity: 0.6 });
      const tunnel = mesh(new THREE.CylinderGeometry(0.95, 0.95, 2.4, 20, 1, true, -Math.PI / 2, Math.PI), glass, [0, 0.15, 0], [-Math.PI / 2, 0, 0]);
      tunnel.material.side = THREE.DoubleSide;
      plot.add(tunnel);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++)
        plot.add(mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(C.tomato), [-0.4 + r * 0.4, 0.3, -0.9 + c * 0.45]));
    } else if (k.rows === 'sheep') {
      for (let s = 0; s < (lite ? 3 : 5); s++) {
        const sh = new THREE.Group();
        sh.add(mesh(new THREE.SphereGeometry(0.22, 10, 8), pm, [0, 0.35, 0], [0, 0, 0], [1.3, 0.9, 0.9]));
        sh.add(mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0x2b2b2b), [0.3, 0.42, 0]));
        sh.position.set(-0.9 + Math.random() * 1.8, 0, -0.9 + Math.random() * 1.8);
        sh.rotation.y = Math.random() * 6;
        plot.add(sh);
      }
      plot.add(mesh(new THREE.BoxGeometry(0.3, 0.3, 0.3), mat(C.yellow), [1.05, 0.3, 1.05])); // hive
    } else {
      const geo = k.rows === 'wheat' ? new THREE.CylinderGeometry(0.03, 0.05, 0.6, 4)
        : k.rows === 'berry' ? new THREE.SphereGeometry(0.16, 8, 6)
        : k.rows === 'dots' ? new THREE.SphereGeometry(0.08, 6, 4)
        : new THREE.ConeGeometry(0.14, 0.42, 5);
      const inst = new THREE.InstancedMesh(geo, pm, n * n);
      const d = new THREE.Object3D();
      let c = 0;
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) {
        d.position.set(-1.15 + (a / (n - 1)) * 2.3, k.rows === 'wheat' ? 0.45 : 0.32, -1.2 + (b / (n - 1)) * 2.4);
        d.rotation.set(0, a + b, k.rows === 'wheat' ? Math.sin(a * b) * 0.15 : 0);
        d.scale.setScalar(0.8 + ((a * 7 + b * 3) % 5) * 0.08);
        d.updateMatrix();
        inst.setMatrixAt(c++, d.matrix);
      }
      plot.add(inst);
    }
    // number flag
    const flag = new THREE.Group();
    flag.add(mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.9, 6), mat(0xf1ece2), [0, 0.45, 0]));
    flag.add(mesh(new THREE.BoxGeometry(0.4, 0.24, 0.02), mat(C.accent, { clearcoat: 1 }), [0.2, 0.8, 0]));
    flag.position.set(-1.2, 0.15, 1.25);
    plot.add(flag);
    plot.userData = { lift: 0 };
    g.add(plot);
    plots.push(plot);
  });
  const ray = new THREE.Raycaster();
  let hover = -1;
  return {
    object: g, camera: [0, 8, 7.6], lookAt: [0, -0.3, 0.7], fov: 34, fitWidth: 10.4, shadow: false, noTilt: true, interactive: true,
    update({ t, pointer, camera, variant = -1, emit }) {
      let h = -1;
      if (pointer.inside && !ctx.small) {
        ray.setFromCamera(pointer, camera);
        const hit = ray.intersectObjects(hitboxes, false)[0];
        if (hit) h = hit.object.userData.field;
      }
      if (h !== hover) { hover = h; emit('hover', h); }
      const active = hover >= 0 ? hover : variant;
      plots.forEach((p, i) => {
        const target = i === active ? 1 : 0;
        p.userData.lift += (target - p.userData.lift) * 0.12;
        p.position.y = p.userData.lift * 0.55;
        p.scale.setScalar(1 + p.userData.lift * 0.05);
      });
      g.rotation.y = Math.sin(t * 0.15) * 0.08;
    },
  };
}

export const MODELS = { soil, crate, seedling, planet, barn, tree, basket, plot, can, tractor, furrow, thermometer, basketIcon, farmMap };
