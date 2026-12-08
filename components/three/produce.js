/**
 * Shared low-poly produce used by the section models and the CTA scene.
 * Geometry is built once per THREE instance and shared between meshes.
 */
const cache = new WeakMap();

export function produceKit(THREE) {
  if (cache.has(THREE)) return cache.get(THREE);

  const M = (color, rough = 0.4, extra = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.3, ...extra });

  const mats = {
    tomato: M(0xe5432d, 0.26, { clearcoat: 0.9 }),
    tomatoY: M(0xf2a531, 0.3, { clearcoat: 0.9 }),
    carrot: M(0xf08a3b, 0.55, { clearcoat: 0.15 }),
    beet: M(0x7d1f3a, 0.4),
    onion: M(0xc98a4b, 0.35, { clearcoat: 0.8 }),
    green: M(0x4f8a3c, 0.5, { clearcoat: 0.2 }),
    lime: M(0xa9cf5a, 0.45, { clearcoat: 0.3 }),
    berry: M(0xb81f3c, 0.22, { clearcoat: 1 }),
    blue: M(0x3b4a8a, 0.3, { clearcoat: 0.8 }),
    wheat: M(0xe8b85a, 0.6, { clearcoat: 0.1 }),
    seed: M(0x6b4a2b, 0.6),
    sack: M(0xd9c49a, 0.95, { clearcoat: 0 }),
  };

  /* --- geometry (built lazily, shared) --- */
  const geo = {};

  // Tomato: sphere pushed into five soft lobes, squashed, with a dimple where the calyx sits
  geo.tomato = () =>
    (geo._tomato ||= (() => {
      const g = new THREE.SphereGeometry(1, 40, 28);
      const p = g.attributes.position;
      const v = new THREE.Vector3();
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        const a = Math.atan2(v.z, v.x);
        const side = 1 - Math.abs(v.y);
        const lobe = 1 + 0.075 * Math.cos(a * 5) * Math.pow(side, 0.5);
        let y = v.y * 0.8;
        const top = Math.max(0, v.y - 0.7) / 0.3;
        y -= top * top * 0.16;
        p.setXYZ(i, v.x * lobe, y, v.z * lobe);
      }
      g.computeVertexNormals();
      return g;
    })());

  // Calyx: a thin five-point star, lightly cupped
  geo.calyx = () =>
    (geo._calyx ||= (() => {
      const s = new THREE.Shape();
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        const r = i % 2 ? 0.1 : 0.46;
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        i ? s.lineTo(x, y) : s.moveTo(x, y);
      }
      s.closePath();
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false });
      g.rotateX(-Math.PI / 2);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        p.setY(i, p.getY(i) + (x * x + z * z) * 0.35); // tips curl up
      }
      g.computeVertexNormals();
      return g;
    })());

  // Carrot: lathe profile with horizontal growth grooves and a slightly irregular cross-section
  geo.carrot = () =>
    (geo._carrot ||= (() => {
      const pts = [];
      const N = 46;
      for (let i = 0; i <= N; i++) {
        const k = i / N; // 0 tip → 1 shoulder
        const y = -1.25 + k * 2.4;
        let r = 0.36 * Math.pow(k, 0.62);
        if (k > 0.93) r *= Math.cos(((k - 0.93) / 0.07) * Math.PI * 0.45); // rounded shoulder
        pts.push(new THREE.Vector2(Math.max(r, 0.004), y));
      }
      pts.push(new THREE.Vector2(0.0, 1.16));
      const g = new THREE.LatheGeometry(pts, 22);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const a = Math.atan2(z, x);
        const groove = 1 - 0.09 * Math.pow(Math.abs(Math.sin(y * 9.5 + Math.sin(a * 2) * 0.6)), 14);
        const wob = 1 + 0.035 * Math.sin(a * 3 + y * 2.2);
        p.setX(i, x * groove * wob);
        p.setZ(i, z * groove * wob);
      }
      g.computeVertexNormals();
      return g;
    })());

  geo.leaflet = () => (geo._leaflet ||= new THREE.IcosahedronGeometry(0.11, 0));
  geo.stalk = () =>
    (geo._stalk ||= (() => {
      const g = new THREE.CylinderGeometry(0.018, 0.03, 1, 5);
      g.translate(0, 0.5, 0);
      return g;
    })());
  geo.berry = () =>
    (geo._berry ||= (() => {
      const g = new THREE.SphereGeometry(0.5, 24, 18);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const y = p.getY(i);
        const k = y < 0 ? 1 - Math.pow(-y / 0.5, 2) * 0.45 : 1; // strawberry taper
        p.setX(i, p.getX(i) * k);
        p.setZ(i, p.getZ(i) * k);
        p.setY(i, y * 1.15);
      }
      g.computeVertexNormals();
      return g;
    })());
  geo.round = () => (geo._round ||= new THREE.SphereGeometry(0.5, 24, 16));

  /* --- builders --- */
  const mesh = (g, m) => new THREE.Mesh(g, m);

  const tomato = (yellow = false) => {
    const g = new THREE.Group();
    g.add(mesh(geo.tomato(), yellow ? mats.tomatoY : mats.tomato));
    const cx = mesh(geo.calyx(), mats.green);
    cx.position.y = 0.6;
    cx.rotation.y = Math.random() * 6;
    g.add(cx);
    const st = mesh(geo.stalk(), mats.green);
    st.scale.set(1.6, 0.22, 1.6);
    st.position.y = 0.6;
    st.rotation.z = 0.25;
    g.add(st);
    return g;
  };

  const tops = (n, h, spread, leafMat = mats.green) => {
    const g = new THREE.Group();
    for (let i = 0; i < n; i++) {
      const stem = new THREE.Group();
      const s = mesh(geo.stalk(), leafMat);
      s.scale.set(1, h, 1);
      stem.add(s);
      for (let k = 0; k < 4; k++) {
        const l = mesh(geo.leaflet(), leafMat);
        l.position.set((k % 2 ? 1 : -1) * 0.06, h * (0.45 + k * 0.15), 0);
        l.scale.set(0.9, 0.35, 0.7);
        stem.add(l);
      }
      stem.rotation.z = (i / Math.max(1, n - 1) - 0.5) * spread;
      stem.rotation.y = i * 1.3;
      g.add(stem);
    }
    return g;
  };

  const carrot = () => {
    const g = new THREE.Group();
    g.add(mesh(geo.carrot(), mats.carrot));
    const t = tops(5, 1.1, 1.0);
    t.position.y = 1.12;
    g.add(t);
    return g;
  };

  const beet = () => {
    const g = new THREE.Group();
    const b = mesh(geo.berry(), mats.beet);
    b.rotation.x = Math.PI;
    b.scale.setScalar(1.1);
    g.add(b);
    const t = tops(4, 0.8, 0.9, mats.green);
    t.position.y = 0.5;
    g.add(t);
    return g;
  };

  const onion = () => {
    const g = new THREE.Group();
    const o = mesh(geo.berry(), mats.onion);
    o.rotation.x = Math.PI;
    o.scale.set(1.1, 0.95, 1.1);
    g.add(o);
    const n = mesh(geo.stalk(), mats.onion);
    n.scale.set(2.5, 0.35, 2.5);
    n.position.y = 0.45;
    g.add(n);
    return g;
  };

  const berry = () => {
    const g = new THREE.Group();
    const b = mesh(geo.berry(), mats.berry);
    b.rotation.x = Math.PI;
    g.add(b);
    const cx = mesh(geo.calyx(), mats.green);
    cx.scale.setScalar(0.75);
    cx.position.y = 0.5;
    g.add(cx);
    return g;
  };

  const blueberry = () => {
    const b = mesh(geo.round(), mats.blue);
    b.scale.set(0.5, 0.42, 0.5);
    return b;
  };

  const leafy = () => {
    const g = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const l = mesh(geo.round(), i % 2 ? mats.lime : mats.green);
      const a = (i / 7) * Math.PI * 2;
      l.scale.set(0.55, 0.16, 0.85);
      l.position.set(Math.cos(a) * 0.18, 0.2 + (i % 3) * 0.06, Math.sin(a) * 0.18);
      l.rotation.set(0.9, -a + Math.PI / 2, 0);
      g.add(l);
    }
    const core = mesh(geo.round(), mats.lime);
    core.scale.set(0.45, 0.4, 0.45);
    core.position.y = 0.1;
    g.add(core);
    return g;
  };

  const sack = () => {
    const g = new THREE.Group();
    const s = mesh(geo.round(), mats.sack);
    s.scale.set(1.05, 1.25, 0.85);
    g.add(s);
    const neck = mesh(geo.stalk(), mats.sack);
    neck.scale.set(5, 0.3, 5);
    neck.position.y = 0.52;
    g.add(neck);
    for (let i = 0; i < 5; i++) {
      const ear = mesh(geo.leaflet(), mats.wheat);
      ear.scale.set(0.6, 2.2, 0.6);
      ear.position.set((i - 2) * 0.06, 0.95, 0);
      ear.rotation.z = (i - 2) * 0.25;
      g.add(ear);
    }
    return g;
  };

  const kit = { M, mats, geo, tomato, carrot, beet, onion, berry, blueberry, leafy, sack, tops };
  cache.set(THREE, kit);
  return kit;
}
