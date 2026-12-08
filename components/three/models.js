/**
 * Farm-themed 3D models built from primitives. Each builder returns
 * { object, camera?, lookAt?, fov?, scale?, baseTilt?, update?(state) }.
 * state = { t, dt, progress (0..1 scroll through section), mouse, tint, camera, pop }
 */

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

/* ---------- Boxes: wooden crate of vegetables ---------- */
function crate(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const wood = mat(C.wood, { roughness: 0.75, clearcoat: 0.1 });
  const woodD = mat(C.woodDark, { roughness: 0.8 });
  const W = 2.4, D = 1.6, H = 1.1;
  g.add(mesh(new THREE.BoxGeometry(W, 0.08, D), woodD, [0, -H / 2, 0]));
  for (let k = 0; k < 3; k++) {
    const yy = -H / 2 + 0.2 + k * 0.36;
    g.add(mesh(new THREE.BoxGeometry(W, 0.22, 0.06), wood, [0, yy, D / 2]));
    g.add(mesh(new THREE.BoxGeometry(W, 0.22, 0.06), wood, [0, yy, -D / 2]));
    g.add(mesh(new THREE.BoxGeometry(0.06, 0.22, D), wood, [W / 2, yy, 0]));
    g.add(mesh(new THREE.BoxGeometry(0.06, 0.22, D), wood, [-W / 2, yy, 0]));
  }
  [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) =>
    g.add(mesh(new THREE.BoxGeometry(0.12, H, 0.12), woodD, [a * (W / 2 - 0.02), 0, b * (D / 2 - 0.02)])));
  const tom = mat(C.tomato, { roughness: 0.28, clearcoat: 0.8 });
  const car = mat(C.carrot, { roughness: 0.5 });
  const grn = mat(C.leaf);
  const lime = mat(C.lime);
  for (let i = 0; i < 7; i++)
    g.add(mesh(new THREE.SphereGeometry(0.28, 24, 16), tom, [-0.8 + (i % 4) * 0.42, 0.42 + Math.floor(i / 4) * 0.12, -0.35 + (i % 2) * 0.3], [0, 0, 0], [1, 0.85, 1]));
  for (let i = 0; i < 4; i++) {
    const c = mesh(new THREE.ConeGeometry(0.13, 1.3, 16), car, [0.55 + i * 0.16, 0.55, 0.3 - i * 0.12], [Math.PI - 0.5, 0, 0.3 - i * 0.15]);
    g.add(c);
    g.add(mesh(new THREE.ConeGeometry(0.05, 0.6, 6), grn, [0.55 + i * 0.16, 0.25, 0.65 - i * 0.12], [-0.6, 0, 0.2]));
  }
  for (let i = 0; i < 5; i++)
    g.add(mesh(new THREE.IcosahedronGeometry(0.3, 1), lime, [0.75 + (i % 2) * 0.3, 0.45 + i * 0.03, -0.45 + i * 0.05], [i, i, 0], [1, 0.7, 1]));
  return {
    object: g, camera: [3.8, 2.8, 4.6], lookAt: [0, 0.1, 0], scale: 1.35,
    update({ t }) { g.rotation.y = -0.6 + Math.sin(t * 0.5) * 0.5; g.position.y = Math.sin(t * 1.2) * 0.08; },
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

/* ---------- Growers: red barn with silo ---------- */
function barn(THREE) {
  const { mat, mesh } = kit(THREE);
  const g = new THREE.Group();
  const red = mat(C.red, { roughness: 0.6 }), white = mat(C.white, { roughness: 0.5 }), roof = mat(0x3a3a38, { roughness: 0.7 });
  g.add(mesh(new THREE.CylinderGeometry(3.2, 3.4, 0.25, 48), mat(C.grass, { roughness: 0.9, clearcoat: 0 }), [0, -0.125, 0]));
  g.add(mesh(new THREE.BoxGeometry(2.2, 1.4, 2.6), red, [0, 0.7, 0]));
  const tri = new THREE.Shape();
  tri.moveTo(-1.25, 0); tri.lineTo(1.25, 0); tri.lineTo(0, 1.0); tri.closePath();
  const gable = new THREE.ExtrudeGeometry(tri, { depth: 2.6, bevelEnabled: false });
  gable.translate(0, 0, -1.3);
  g.add(mesh(gable, red, [0, 1.4, 0]));
  const roofGeo = new THREE.BoxGeometry(1.75, 0.08, 2.9);
  g.add(mesh(roofGeo, roof, [-0.62, 1.92, 0], [0, 0, 0.68]));
  g.add(mesh(roofGeo, roof, [0.62, 1.92, 0], [0, 0, -0.68]));
  // door with white X
  g.add(mesh(new THREE.BoxGeometry(0.9, 0.95, 0.04), mat(0x8a2a22), [0, 0.5, 1.31]));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.07, 0.05), white, [0, 0.5, 1.34], [0, 0, 0.82]));
  g.add(mesh(new THREE.BoxGeometry(1.2, 0.07, 0.05), white, [0, 0.5, 1.34], [0, 0, -0.82]));
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.4, 0.04), white, [0, 1.75, 1.31]));
  // silo
  g.add(mesh(new THREE.CylinderGeometry(0.55, 0.55, 2.6, 32), mat(0xd8d2c4, { metalness: 0.4, roughness: 0.4 }), [1.75, 1.3, -0.4]));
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
    update({ t, progress }) { g.rotation.y = -0.9 + progress * 1.6 + Math.sin(t * 0.4) * 0.1; },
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
  const tom = mat(C.tomato, { clearcoat: 0.9, roughness: 0.25 });
  const ber = mat(C.berry, { clearcoat: 0.9, roughness: 0.25 });
  const grn = mat(C.lime, { flatShading: true });
  const egg = mat(0xf3e6cf, { roughness: 0.35 });
  const items = [
    [tom, new THREE.SphereGeometry(0.34, 24, 16), [-0.45, 0.55, 0.2], [1, 0.85, 1]],
    [tom, new THREE.SphereGeometry(0.3, 24, 16), [0.35, 0.5, 0.45], [1, 0.85, 1]],
    [ber, new THREE.SphereGeometry(0.2, 20, 14), [0.6, 0.6, -0.2], [0.9, 1.15, 0.9]],
    [ber, new THREE.SphereGeometry(0.2, 20, 14), [0.15, 0.62, -0.5], [0.9, 1.15, 0.9]],
    [grn, new THREE.IcosahedronGeometry(0.45, 1), [-0.2, 0.62, -0.35], [1, 0.75, 1]],
    [egg, new THREE.SphereGeometry(0.2, 20, 14), [-0.75, 0.5, -0.25], [0.8, 1.05, 0.8]],
  ];
  const parts = items.map(([m, geo, p, s]) => { const x = mesh(geo, m, p, [0, 0, 0], s); g.add(x); return x; });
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

export const MODELS = { soil, crate, seedling, planet, barn, tree, basket, plot, can, tractor };
