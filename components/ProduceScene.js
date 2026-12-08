'use client';
import { useEffect, useRef } from 'react';

/**
 * Three.js scene of floating 3D produce (tomatoes, carrots, pea pods, wheat ears,
 * leaves, seeds) orbiting the CTA. Spins with scroll, tilts toward the pointer.
 */
export default function ProduceScene() {
  const host = useRef(null);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      const { RoomEnvironment } = await import('three/examples/jsm/environments/RoomEnvironment.js');
      if (disposed || !host.current) return;
      const el = host.current;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const small = window.innerWidth < 720;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
      camera.position.set(0, 0, small ? 17 : 14);

      scene.add(new THREE.HemisphereLight(0xfff2d6, 0x0e2b21, 0.6));
      const sun = new THREE.DirectionalLight(0xffd9a8, 2.2);
      sun.position.set(4, 6, 5);
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0xc8e27a, 1.4);
      rim.position.set(-6, -2, -4);
      scene.add(rim);

      /* ---------- materials ---------- */
      const M = (color, rough = 0.4, extra = {}) =>
        new THREE.MeshPhysicalMaterial({ color, roughness: rough, clearcoat: 0.6, clearcoatRoughness: 0.3, ...extra });
      const mats = {
        tomato: M(0xe5432d, 0.28),
        carrot: M(0xf08a3b, 0.5, { clearcoat: 0.2 }),
        green: M(0x5e9a3e, 0.45),
        lime: M(0xa9cf5a, 0.4),
        wheat: M(0xe8b85a, 0.55, { clearcoat: 0.1 }),
        seed: M(0x6b4a2b, 0.6),
        berry: M(0xb81f3c, 0.25),
      };
      const disposables = [envTex, pmrem, ...Object.values(mats)];
      const G = (g) => (disposables.push(g), g);

      /* ---------- produce builders ---------- */
      const makeTomato = () => {
        const g = new THREE.Group();
        const body = new THREE.Mesh(G(new THREE.SphereGeometry(0.9, 48, 32)), mats.tomato);
        body.scale.set(1, 0.82, 1);
        g.add(body);
        for (let i = 0; i < 5; i++) {
          const leaf = new THREE.Mesh(G(new THREE.ConeGeometry(0.12, 0.55, 8)), mats.green);
          const a = (i / 5) * Math.PI * 2;
          leaf.position.set(Math.cos(a) * 0.22, 0.74, Math.sin(a) * 0.22);
          leaf.rotation.set(Math.sin(a) * 1.3, 0, -Math.cos(a) * 1.3);
          g.add(leaf);
        }
        const stem = new THREE.Mesh(G(new THREE.CylinderGeometry(0.05, 0.07, 0.3, 8)), mats.green);
        stem.position.y = 0.86;
        g.add(stem);
        return g;
      };
      const makeCarrot = () => {
        const g = new THREE.Group();
        const root = new THREE.Mesh(G(new THREE.ConeGeometry(0.38, 2.4, 24, 6)), mats.carrot);
        root.rotation.x = Math.PI;
        g.add(root);
        for (let i = 0; i < 4; i++) {
          const top = new THREE.Mesh(G(new THREE.ConeGeometry(0.06, 1.1, 6)), mats.green);
          top.position.y = 1.6;
          top.rotation.z = (i - 1.5) * 0.28;
          top.rotation.x = (i % 2 ? 0.2 : -0.2);
          g.add(top);
        }
        return g;
      };
      const makePod = () => {
        const g = new THREE.Group();
        const pod = new THREE.Mesh(G(new THREE.CapsuleGeometry(0.32, 1.6, 8, 24)), mats.lime);
        pod.rotation.z = Math.PI / 2;
        pod.scale.set(1, 1, 0.7);
        g.add(pod);
        for (let i = 0; i < 4; i++) {
          const pea = new THREE.Mesh(G(new THREE.SphereGeometry(0.25, 24, 16)), mats.green);
          pea.position.set(-0.75 + i * 0.5, 0, 0.12);
          g.add(pea);
        }
        return g;
      };
      const makeWheat = () => {
        const g = new THREE.Group();
        const stem = new THREE.Mesh(G(new THREE.CylinderGeometry(0.03, 0.04, 3, 6)), mats.wheat);
        stem.position.y = -0.6;
        g.add(stem);
        const grainGeo = G(new THREE.SphereGeometry(0.13, 12, 8));
        for (let i = 0; i < 14; i++) {
          const grain = new THREE.Mesh(grainGeo, mats.wheat);
          grain.scale.set(0.8, 1.6, 0.8);
          const side = i % 2 ? 1 : -1;
          grain.position.set(side * 0.1, 0.9 + Math.floor(i / 2) * 0.17, 0);
          grain.rotation.z = -side * 0.5;
          g.add(grain);
        }
        return g;
      };
      const makeLeaf = () => {
        const shape = new THREE.Shape();
        shape.moveTo(0, -1);
        shape.quadraticCurveTo(0.75, 0, 0, 1);
        shape.quadraticCurveTo(-0.75, 0, 0, -1);
        const geo = G(new THREE.ExtrudeGeometry(shape, { depth: 0.04, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 24 }));
        geo.center();
        const leaf = new THREE.Mesh(geo, Math.random() > 0.5 ? mats.green : mats.lime);
        const g = new THREE.Group();
        g.add(leaf);
        return g;
      };
      const makeSeed = () => {
        const g = new THREE.Group();
        const s = new THREE.Mesh(G(new THREE.SphereGeometry(0.3, 24, 16)), mats.seed);
        s.scale.set(0.7, 1.2, 0.6);
        g.add(s);
        return g;
      };
      const makeBerry = () => {
        const g = new THREE.Group();
        const b = new THREE.Mesh(G(new THREE.SphereGeometry(0.5, 32, 24)), mats.berry);
        b.scale.set(0.9, 1.15, 0.9);
        g.add(b);
        const cap = new THREE.Mesh(G(new THREE.ConeGeometry(0.35, 0.18, 6)), mats.green);
        cap.position.y = 0.58;
        cap.rotation.x = Math.PI;
        g.add(cap);
        return g;
      };

      const builders = [makeTomato, makeCarrot, makePod, makeWheat, makeLeaf, makeSeed, makeBerry, makeTomato, makeLeaf, makeWheat];
      const N = small ? 12 : 20;
      const world = new THREE.Group();
      scene.add(world);
      const items = [];
      for (let i = 0; i < N; i++) {
        const obj = builders[i % builders.length]();
        // ring around the headline, with depth variety
        const a = (i / N) * Math.PI * 2 + Math.random() * 0.3;
        const rx = small ? 4.2 : 9.4;
        const ry = small ? 6.2 : 4.3;
        const base = new THREE.Vector3(Math.cos(a) * rx * (0.85 + Math.random() * 0.3), Math.sin(a) * ry * (0.85 + Math.random() * 0.3), -2 + Math.random() * 4);
        obj.position.copy(base);
        const s = 0.55 + Math.random() * 0.55;
        obj.scale.setScalar(s);
        obj.rotation.set(Math.random() * 6, Math.random() * 6, Math.random() * 6);
        world.add(obj);
        items.push({ obj, base, s, phase: Math.random() * 10, spin: new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.8, (Math.random() - 0.5) * 0.4) });
      }

      /* ---------- size / input / loop ---------- */
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const mouse = new THREE.Vector2();
      const mouseS = new THREE.Vector2();
      const onMove = (e) => mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      window.addEventListener('pointermove', onMove);

      let visible = false;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { rootMargin: '200px' });
      io.observe(el);

      const clock = new THREE.Timer();
      let t = 0, raf, intro = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible) { (clock.update(), clock.getDelta()); return; }
        const dt = Math.min((clock.update(), clock.getDelta()), 0.05);
        if (!reduce) t += dt;
        intro = Math.min(1, intro + dt * 0.6);
        const ease = 1 - Math.pow(1 - intro, 3);

        // scroll progress through the section (-1 … 1)
        const r = el.getBoundingClientRect();
        const prog = (window.innerHeight / 2 - (r.top + r.height / 2)) / window.innerHeight;
        mouseS.lerp(mouse, 0.05);
        world.rotation.y = prog * 0.9 + mouseS.x * 0.35;
        world.rotation.x = -mouseS.y * 0.25;
        world.rotation.z = prog * 0.15;

        items.forEach((it) => {
          it.obj.position.set(
            it.base.x * (0.4 + 0.6 * ease),
            it.base.y * (0.4 + 0.6 * ease) + Math.sin(t * 0.8 + it.phase) * 0.35,
            it.base.z + Math.cos(t * 0.6 + it.phase) * 0.3
          );
          it.obj.rotation.x += it.spin.x * dt;
          it.obj.rotation.y += it.spin.y * dt;
          it.obj.rotation.z += it.spin.z * dt;
          it.obj.scale.setScalar(it.s * ease);
        });
        renderer.render(scene, camera);
      };
      tick();
      el.classList.add('is-ready');

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        window.removeEventListener('pointermove', onMove);
        disposables.forEach((d) => d.dispose?.());
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, []);

  return <div ref={host} className="produce3d" aria-hidden="true" />;
}
