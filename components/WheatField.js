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
      };

      const mat = new THREE.ShaderMaterial({
        uniforms,
        side: THREE.DoubleSide,
        vertexShader: /* glsl */ `
          attribute vec3 aOffset; attribute float aHeight; attribute float aAngle; attribute float aPhase;
          uniform float uTime; uniform vec2 uMouse; uniform float uPush;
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

      /* ---------- loop (paused when off-screen) ---------- */
      let visible = true;
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      io.observe(el);
      const clock = new THREE.Timer();
      let raf;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        if (!visible) return;
        const dt = Math.min((clock.update(), clock.getDelta()), 0.05);
        if (!reduce) uniforms.uTime.value += dt;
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
