'use client';
import { useEffect, useRef } from 'react';

/**
 * Three.js wheat field: instanced stalks with a wind shader that bend away from
 * the pointer, plus drifting pollen. `tint` recolours the ears (crop tabs).
 */
export default function WheatField({ tint = '#e9c46a' }) {
  const host = useRef(null);
  const api = useRef(null);

  useEffect(() => {
    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const THREE = await import('three');
      if (disposed || !host.current) return;
      const el = host.current;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const small = window.innerWidth < 720;

      /* ---------- renderer / scene / camera ---------- */
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      renderer.setClearColor(0x000000, 0);
      el.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
      const camBase = new THREE.Vector3(small ? 0 : 1.6, 2.1, 9);
      camera.position.copy(camBase);
      const lookAt = new THREE.Vector3(small ? 0 : 1.6, 0.9, 0);

      /* ---------- wheat stalks ---------- */
      const COUNT = small ? 5500 : 14000;
      const blade = new THREE.PlaneGeometry(0.07, 1, 1, 6);
      blade.translate(0, 0.5, 0); // base at y = 0
      const geo = new THREE.InstancedBufferGeometry();
      geo.index = blade.index;
      geo.attributes.position = blade.attributes.position;
      geo.attributes.uv = blade.attributes.uv;

      const offsets = new Float32Array(COUNT * 3);
      const heights = new Float32Array(COUNT);
      const angles = new Float32Array(COUNT);
      const phases = new Float32Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        const z = -16 + Math.pow(Math.random(), 0.7) * 19; // denser near the camera
        offsets[i * 3] = (Math.random() - 0.5) * (30 + (-z) * 1.4);
        offsets[i * 3 + 1] = 0;
        offsets[i * 3 + 2] = z;
        heights[i] = 0.9 + Math.random() * 0.9;
        angles[i] = Math.random() * Math.PI;
        phases[i] = Math.random() * Math.PI * 2;
      }
      geo.setAttribute('aOffset', new THREE.InstancedBufferAttribute(offsets, 3));
      geo.setAttribute('aHeight', new THREE.InstancedBufferAttribute(heights, 1));
      geo.setAttribute('aAngle', new THREE.InstancedBufferAttribute(angles, 1));
      geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
      geo.instanceCount = COUNT;

      const uniforms = {
        uTime: { value: 0 },
        uMouse: { value: new THREE.Vector2(99, 99) },
        uPush: { value: 0 },
        uTip: { value: new THREE.Color(tint) },
        uBase: { value: new THREE.Color('#1d4a35') },
        uMid: { value: new THREE.Color('#5e8a3e') },
        uFog: { value: new THREE.Color('#0e2b21') },
        // sown sprouts clear a little circle in the wheat: (x, z, strength)
        uSprouts: { value: Array.from({ length: 12 }, () => new THREE.Vector3(0, 0, 0)) },
      };

      const mat = new THREE.ShaderMaterial({
        uniforms,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          attribute vec3 aOffset; attribute float aHeight; attribute float aAngle; attribute float aPhase;
          uniform float uTime; uniform vec2 uMouse; uniform float uPush; uniform vec3 uSprouts[12];
          varying float vY; varying float vRand; varying float vFog; varying float vEar;
          void main() {
            float y = uv.y;
            vec3 p = position;
            // stalk tapers, then swells into an ear of wheat near the top
            float ear = smoothstep(0.66, 0.8, y) * (1.0 - smoothstep(0.93, 1.0, y));
            p.x *= mix(1.0, 0.35, y) + ear * 1.6;
            p.y *= aHeight;
            float c = cos(aAngle), s = sin(aAngle);
            vec3 world = vec3(p.x * c, p.y, p.x * s) + aOffset;

            // wind: two travelling waves across the field
            float bend = y * y;
            float wind = sin(uTime * 1.2 + aOffset.x * 0.28 + aOffset.z * 0.22 + aPhase * 0.3) * 0.6
                       + sin(uTime * 2.6 + aOffset.x * 0.9 + aPhase) * 0.15;
            world.x += wind * 0.32 * bend * aHeight;
            world.z += wind * 0.1 * bend * aHeight;

            // pointer pushes stalks outward
            vec2 d = world.xz - uMouse;
            float dist = length(d);
            float push = smoothstep(2.4, 0.0, dist) * uPush;
            world.xz += normalize(d + 0.0001) * push * 1.2 * bend * aHeight;
            world.y -= push * 0.35 * bend * aHeight;

            // stalks part around sown sprouts
            for (int i = 0; i < 12; i++) {
              vec3 sp = uSprouts[i];
              if (sp.z <= 0.0) continue;
              vec2 dd = aOffset.xz - sp.xy;
              float k = smoothstep(0.95, 0.15, length(dd)) * sp.z;
              world.xz += normalize(dd + 0.0001) * k * 0.55 * bend * aHeight;
              world.y *= 1.0 - 0.6 * k;
            }

            vY = y; vRand = fract(aPhase * 7.13); vEar = ear;
            vec4 mv = viewMatrix * vec4(world, 1.0);
            vFog = smoothstep(5.0, 21.0, -mv.z);
            gl_Position = projectionMatrix * mv;
          }`,
        fragmentShader: /* glsl */ `
          uniform vec3 uTip; uniform vec3 uBase; uniform vec3 uMid; uniform vec3 uFog;
          varying float vY; varying float vRand; varying float vFog; varying float vEar;
          void main() {
            vec3 col = mix(uBase, uMid, smoothstep(0.0, 0.6, vY));
            col = mix(col, uTip, smoothstep(0.55, 0.85, vY));
            col *= 0.75 + vRand * 0.45;
            col += vEar * 0.08;
            col = mix(col * 0.55, col, smoothstep(0.0, 0.35, vY)); // darker at the roots
            col = mix(col, uFog, vFog);
            gl_FragColor = vec4(col, 1.0);
          }`,
      });
      const field = new THREE.Mesh(geo, mat);
      field.frustumCulled = false;
      scene.add(field);

      /* ---------- pollen ---------- */
      const P = small ? 140 : 320;
      const pPos = new Float32Array(P * 3);
      const pSeed = new Float32Array(P);
      for (let i = 0; i < P; i++) {
        pPos[i * 3] = (Math.random() - 0.5) * 22;
        pPos[i * 3 + 1] = Math.random() * 3.2;
        pPos[i * 3 + 2] = -10 + Math.random() * 12;
        pSeed[i] = Math.random() * 100;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      pGeo.setAttribute('aSeed', new THREE.BufferAttribute(pSeed, 1));
      const pMat = new THREE.ShaderMaterial({
        uniforms: { uTime: uniforms.uTime, uPx: { value: renderer.getPixelRatio() } },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          attribute float aSeed; uniform float uTime; uniform float uPx; varying float vA;
          void main() {
            vec3 p = position;
            p.x += sin(uTime * 0.3 + aSeed) * 0.8;
            p.y += sin(uTime * 0.5 + aSeed * 2.0) * 0.35;
            p.z += cos(uTime * 0.25 + aSeed) * 0.5;
            vec4 mv = viewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = (2.0 + fract(aSeed) * 4.0) * uPx * (8.0 / -mv.z);
            vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 2.0 + aSeed * 5.0));
          }`,
        fragmentShader: /* glsl */ `
          varying float vA;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            float a = smoothstep(0.5, 0.0, d) * vA;
            gl_FragColor = vec4(1.0, 0.86, 0.55, a * 0.8);
          }`,
      });
      scene.add(new THREE.Points(pGeo, pMat));

      /* ---------- glow texture (seeds, sprouts) ---------- */
      const gc = document.createElement('canvas');
      gc.width = gc.height = 64;
      const gx = gc.getContext('2d');
      const gg = gx.createRadialGradient(32, 32, 0, 32, 32, 32);
      gg.addColorStop(0, 'rgba(255,255,255,1)');
      gg.addColorStop(0.3, 'rgba(255,255,255,0.35)');
      gg.addColorStop(1, 'rgba(255,255,255,0)');
      gx.fillStyle = gg;
      gx.fillRect(0, 0, 64, 64);
      const glowTex = new THREE.CanvasTexture(gc);

      /* ---------- sunrise: rises with scroll, sinks behind the far wheat ---------- */
      const sunMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uRise: { value: 0 } },
        vertexShader: /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        fragmentShader: /* glsl */ `
          varying vec2 vUv; uniform float uRise;
          void main() {
            float d = length(vUv - 0.5) * 2.0;
            float core = smoothstep(0.2, 0.17, d);
            float halo = pow(max(0.0, 1.0 - d), 2.6);
            vec3 warm = mix(vec3(1.0, 0.45, 0.22), vec3(1.0, 0.82, 0.5), uRise);
            vec3 col = mix(warm * 0.9, vec3(1.0, 0.93, 0.72), core);
            gl_FragColor = vec4(col, core * 0.95 + halo * (0.55 + 0.25 * uRise));
          }`,
      });
      const sun = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), sunMat);
      sun.position.set(small ? 1 : 6.5, 0.4, -17.5);
      scene.add(sun);

      /* ---------- birds crossing the sky ---------- */
      const wingGeo = new THREE.BufferGeometry();
      wingGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.08, 0, 0, -0.08, 0.42, 0.02, -0.06], 3));
      wingGeo.computeVertexNormals();
      const birdMat = new THREE.MeshBasicMaterial({ color: 0x0a1d15, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
      const birds = [];
      const B = small ? 5 : 9;
      for (let i = 0; i < B; i++) {
        const b = new THREE.Group();
        const l = new THREE.Mesh(wingGeo, birdMat), r = new THREE.Mesh(wingGeo, birdMat);
        r.scale.x = -1;
        b.add(l, r);
        // loose V formation
        const row = Math.ceil(i / 2), side = i % 2 ? 1 : -1;
        b.userData = { l, r, dx: -row * 0.7, dy: side * row * 0.32 + Math.random() * 0.1, dz: Math.random() * 0.6, ph: Math.random() * 6 };
        b.scale.setScalar(0.55 + Math.random() * 0.15);
        scene.add(b);
        birds.push(b);
      }

      /* ---------- sowing: glowing seed drops, sprout grows ---------- */
      const sproutGroup = new THREE.Group();
      scene.add(sproutGroup);
      const stemGeo = new THREE.CylinderGeometry(0.018, 0.03, 1, 6);
      stemGeo.translate(0, 0.5, 0);
      const leafGeo = new THREE.SphereGeometry(0.16, 12, 8);
      const seedGeo = new THREE.SphereGeometry(0.06, 10, 8);
      const stemMat = new THREE.MeshBasicMaterial({ color: 0x9ccf5a });
      const leafMat = new THREE.MeshBasicMaterial({ color: 0xc8e27a });
      const seedMat = new THREE.MeshBasicMaterial({ color: 0xffd27a });
      const sown = [];
      const sow = (x, z) => {
        if (sown.length >= 12) {
          const old = sown.shift();
          old.dying = true;
          sown.dyingList.push(old);
        }
        const g = new THREE.Group();
        g.position.set(x, 0, z);
        const seed = new THREE.Mesh(seedGeo, seedMat);
        seed.position.y = 2.2;
        const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffc46a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
        halo.scale.setScalar(0.7);
        seed.add(halo);
        const plant = new THREE.Group();
        const stem = new THREE.Mesh(stemGeo, stemMat);
        plant.add(stem);
        const l1 = new THREE.Mesh(leafGeo, leafMat), l2 = new THREE.Mesh(leafGeo, leafMat);
        plant.add(l1, l2);
        const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xc8e27a, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.8 }));
        plant.add(glow);
        plant.scale.setScalar(0.0001);
        g.add(seed, plant);
        sproutGroup.add(g);
        sown.push({ g, seed, plant, stem, l1, l2, glow, halo, vy: 0, grow: 0, landed: false, k: 0 });
      };
      sown.dyingList = [];
      const sowRay = new THREE.Raycaster();
      const groundSow = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const sowHit = new THREE.Vector3();
      const sowNdc = new THREE.Vector2();
      const onClick = (e) => {
        if (e.target.closest('a, button, input, .now-card, .hero__content')) return;
        const r = el.getBoundingClientRect();
        sowNdc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        sowRay.setFromCamera(sowNdc, camera);
        if (!sowRay.ray.intersectPlane(groundSow, sowHit) || sowHit.z < -11) return; // clicked the sky
        sow(sowHit.x, sowHit.z);
      };

      /* ---------- sizing ---------- */
      const resize = () => {
        const w = el.clientWidth, h = el.clientHeight;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      /* ---------- pointer → ground plane ---------- */
      const ndc = new THREE.Vector2(0, 0);
      const ndcSmooth = new THREE.Vector2(0, 0);
      const target = new THREE.Vector2(99, 99);
      const ray = new THREE.Raycaster();
      const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.6);
      const hit = new THREE.Vector3();
      let pushTarget = 0;
      const section = el.closest('section') || el;
      const onMove = (e) => {
        const r = el.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        ray.setFromCamera(ndc, camera);
        if (ray.ray.intersectPlane(ground, hit)) target.set(hit.x, hit.z);
        pushTarget = 1;
      };
      const onLeave = () => { pushTarget = 0; };
      section.addEventListener('pointermove', onMove);
      section.addEventListener('pointerleave', onLeave);
      section.addEventListener('click', onClick);

      /* ---------- loop (paused when off-screen) ---------- */
      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      io.observe(el);
      const clock = new THREE.Timer();
      let raf, intro = 0, rise = 0;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible) return;
        const dt = Math.min((clock.update(), clock.getDelta()), 0.05);
        if (!reduce) uniforms.uTime.value += dt;
        const time = uniforms.uTime.value;

        // sunrise: a little on load, the rest as the hero scrolls away
        intro = Math.min(1, intro + dt * 0.35);
        const sr = section.getBoundingClientRect();
        const scrolled = Math.min(1, Math.max(0, -sr.top / sr.height));
        const riseTarget = (reduce ? 1 : 1 - Math.pow(1 - intro, 3)) * 0.35 + scrolled * 0.65;
        rise += (riseTarget - rise) * 0.08;
        sun.position.y = 0.2 + rise * 5.2;
        sunMat.uniforms.uRise.value = rise;

        // birds: glide left → right and loop
        const span = 34;
        birds.forEach((b) => {
          const u = b.userData;
          const lead = ((time * 1.5) % span) - span / 2;
          b.position.set(lead + u.dx - 2, 3.6 + rise * 1.2 + u.dy + Math.sin(time * 0.8 + u.ph) * 0.12, -9 - u.dz);
          const f = Math.sin(time * 9 + u.ph) * 0.65;
          u.l.rotation.z = f;
          u.r.rotation.z = -f;
          b.rotation.y = -0.15;
        });

        // sown seeds fall, land, sprout; their glow pushes the wheat aside
        const sp = uniforms.uSprouts.value;
        sown.forEach((s, i) => {
          if (!s.landed) {
            s.vy -= 7 * dt;
            s.seed.position.y += s.vy * dt;
            if (s.seed.position.y <= 0.04) { s.seed.position.y = 0.04; s.landed = true; }
          } else {
            s.grow = Math.min(1, s.grow + dt * 0.8);
            const e = 1 - Math.pow(1 - s.grow, 3);
            s.halo.material.opacity = 1 - e;
            s.seed.scale.setScalar(1 - e * 0.6);
            s.plant.scale.setScalar(Math.max(0.0001, e * 1.5));
            s.stem.scale.y = 0.9;
            s.l1.position.set(0.14, 0.72, 0); s.l1.scale.set(1.2, 0.3, 0.6); s.l1.rotation.z = -0.5 + Math.sin(time * 2 + i) * 0.08;
            s.l2.position.set(-0.13, 0.55, 0); s.l2.scale.set(1.1, 0.3, 0.6); s.l2.rotation.z = 0.5 + Math.sin(time * 2.2 + i) * 0.08;
            s.glow.position.y = 0.6;
            s.glow.scale.setScalar(1.3 + Math.sin(time * 3 + i) * 0.12);
            s.k = e;
          }
          sp[i].set(s.g.position.x, s.g.position.z, s.k);
        });
        for (let i = sown.length; i < 12; i++) sp[i].z = 0;
        sown.dyingList = sown.dyingList.filter((s) => {
          s.plant.scale.multiplyScalar(0.9);
          if (s.plant.scale.x < 0.02) { sproutGroup.remove(s.g); s.halo.material.dispose(); s.glow.material.dispose(); return false; }
          return true;
        });
        uniforms.uMouse.value.lerp(target, 0.12);
        uniforms.uPush.value += (pushTarget - uniforms.uPush.value) * 0.06;
        pushTarget *= 0.985; // relax when the pointer rests
        uniforms.uTip.value.lerp(api.current.tip, 0.05);
        ndcSmooth.lerp(ndc, 0.05);
        camera.position.set(camBase.x + ndcSmooth.x * 0.6, camBase.y + ndcSmooth.y * 0.25, camBase.z);
        camera.lookAt(lookAt);
        renderer.render(scene, camera);
      };
      api.current = { tip: new THREE.Color(tint) };
      tick();
      el.classList.add('is-ready');

      cleanup = () => {
        cancelAnimationFrame(raf);
        io.disconnect();
        ro.disconnect();
        section.removeEventListener('pointermove', onMove);
        section.removeEventListener('pointerleave', onLeave);
        section.removeEventListener('click', onClick);
        [glowTex, sunMat, sun.geometry, wingGeo, birdMat, stemGeo, leafGeo, seedGeo, stemMat, leafMat, seedMat].forEach((d) => d.dispose());
        sproutGroup.traverse((o) => o.material?.dispose?.());
        geo.dispose(); blade.dispose(); mat.dispose(); pGeo.dispose(); pMat.dispose();
        renderer.dispose();
        renderer.domElement.remove();
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // crop tabs change the colour of the ears
  useEffect(() => { api.current?.tip?.set(tint); }, [tint]);

  return <div ref={host} className="wheat" aria-hidden="true" />;
}
