'use client';
import { useEffect, useRef } from 'react';

let threePromise;
const loadThree = () =>
  (threePromise ||= Promise.all([
    import('three'),
    import('three/examples/jsm/environments/RoomEnvironment.js'),
    import('./three/models'),
  ]));

/** Soft radial "contact shadow" texture, shared by every slot. */
let shadowCanvas;
function shadowTexture(THREE) {
  if (!shadowCanvas) {
    shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = shadowCanvas.height = 128;
    const c = shadowCanvas.getContext('2d');
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(4,16,10,0.85)');
    g.addColorStop(0.45, 'rgba(4,16,10,0.42)');
    g.addColorStop(1, 'rgba(4,16,10,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  }
  const t = new THREE.CanvasTexture(shadowCanvas);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/**
 * Reusable 3D slot. The WebGL scene is only created while the element is near the
 * viewport and fully disposed when it scrolls far away, so just 2–3 contexts live at once.
 *
 * props:
 *   model    key in three/models.js (builders may be async)
 *   tint     optional colour passed to the model
 *   variant  any value the model reacts to (active box, temperature, basket count…)
 *   onEvent  (type, data) => void, for interactive models (e.g. farm map hover)
 *   label    if given the canvas is exposed to assistive tech with this label
 */
export default function Scene3D({ model, tint, variant, onEvent, className = '', label }) {
  const host = useRef(null);
  const live = useRef({ tint, variant, onEvent });
  live.current = { tint, variant, onEvent };

  useEffect(() => {
    const el = host.current;
    let scene3d = null; // { destroy }
    let wanted = false;
    let building = false;

    async function build() {
      building = true;
      const [THREE, { RoomEnvironment }, { MODELS }] = await loadThree();
      const small = window.innerWidth < 720;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const emit = (type, data) => live.current.onEvent?.(type, data);
      let m;
      try {
        m = await MODELS[model](THREE, { small, reduce, el, emit });
      } catch (err) {
        building = false;
        console.warn(`[Scene3D] ${model} failed to build`, err);
        return;
      }
      building = false;
      const dispose = (root) => root.traverse((o) => {
        o.geometry?.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((mt) => mt?.dispose());
      });
      if (!wanted || scene3d || !el.isConnected) { dispose(m.object); return; }

      const renderer = new THREE.WebGLRenderer({ antialias: !small, alpha: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);
      if (label) {
        renderer.domElement.setAttribute('role', 'img');
        renderer.domElement.setAttribute('aria-label', label);
      }

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = env;
      scene.add(new THREE.HemisphereLight(0xfff2d6, 0x0e2b21, 0.7));
      const sun = new THREE.DirectionalLight(0xffdcae, 2.2);
      sun.position.set(4, 7, 5);
      scene.add(sun);
      const rim = new THREE.DirectionalLight(0xc8e27a, 1.2);
      rim.position.set(-6, 2, -5);
      scene.add(rim);

      scene.add(m.object);

      /* soft contact shadow under the model (measured at rest, scale 1) */
      let shadow = null, sh = null;
      if (m.shadow !== false) {
        const o = m.shadow || {};
        const box = new THREE.Box3().setFromObject(m.object);
        const sx = (box.max.x - box.min.x) * (o.stretch || 1.25);
        const sz = (box.max.z - box.min.z) * (o.stretch || 1.25);
        sh = { cx: (box.min.x + box.max.x) / 2, cz: (box.min.z + box.max.z) / 2, y: box.min.y + (o.y || 0), sx, sz: Math.max(sz, sx * 0.25), op: o.opacity ?? 0.6 };
        shadow = new THREE.Mesh(
          new THREE.PlaneGeometry(1, 1),
          new THREE.MeshBasicMaterial({ map: shadowTexture(THREE), transparent: true, depthWrite: false, toneMapped: false })
        );
        shadow.rotation.x = -Math.PI / 2;
        shadow.renderOrder = -1;
        scene.add(shadow);
      }

      const camera = new THREE.PerspectiveCamera(m.fov || 35, 1, 0.1, 200);
      const camPos0 = new THREE.Vector3(...(m.camera || [0, 0, 8]));
      const camPos = camPos0.clone();
      const look = new THREE.Vector3(...(m.lookAt || [0, 0, 0]));
      camera.position.copy(camPos);
      camera.lookAt(look);

      const resize = () => {
        const w = el.clientWidth || 1, h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        // models that must fit a width (lettering, map) pull the camera back on narrow canvases
        if (m.fitWidth) {
          const dist = camPos0.distanceTo(look);
          const need = m.fitWidth / 2 / (Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect);
          const k = Math.max(1, need / dist);
          camPos.copy(look).add(camPos0.clone().sub(look).multiplyScalar(k));
        }
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
      const onMove = (e) => mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      window.addEventListener('pointermove', onMove, { passive: true });

      // element-local pointer for interactive models
      const pointer = new THREE.Vector2(9, 9);
      pointer.inside = false;
      const onLocal = (e) => {
        const r = el.getBoundingClientRect();
        pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
        pointer.inside = true;
      };
      const onOut = () => { pointer.inside = false; };
      const onTap = () => emit('click');
      if (m.interactive) {
        el.style.pointerEvents = 'auto';
        el.addEventListener('pointermove', onLocal);
        el.addEventListener('pointerleave', onOut);
        el.addEventListener('click', onTap);
      }

      const section = el.closest('section, footer, header') || el;
      const tintColor = new THREE.Color(live.current.tint || '#ffffff');
      const tmpColor = new THREE.Color();
      const clock = new THREE.Timer();
      let t = 0, intro = 0, raf, visible = true;
      const vio = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
      vio.observe(el);
      const tick = () => {
        raf = requestAnimationFrame(tick);
        clock.update();
        const dt = Math.min(clock.getDelta(), 0.05);
        if (!visible) return; // near but not on screen: keep the context, skip the work
        if (!reduce) t += dt;
        intro = Math.min(1, intro + dt * 0.8);
        const r = section.getBoundingClientRect();
        // 0 when the section's top enters the bottom of the screen, 1 when its bottom leaves the top
        const progress = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
        mouseS.lerp(mouse, 0.06);
        if (live.current.tint) tintColor.lerp(tmpColor.set(live.current.tint), 0.06);
        // shared idle motion: pop-in + pointer tilt; each model adds its own in update()
        const pop = reduce ? 1 : 1 - Math.pow(1 - intro, 3);
        const s = (m.scale || 1) * (0.6 + 0.4 * pop);
        m.object.scale.setScalar(s);
        if (!m.noTilt) m.object.rotation.x = (m.baseTilt || 0) - mouseS.y * 0.18;
        m.update?.({ t, dt, progress, mouse: mouseS, tint: tintColor, camera, pop, variant: live.current.variant, pointer, emit, reduce });
        if (shadow) {
          const lift = Math.max(0, m.object.position.y);
          shadow.position.set(m.object.position.x + sh.cx * s, sh.y * s + 0.002, m.object.position.z + sh.cz * s);
          shadow.scale.set(sh.sx * s * (1 + lift * 0.4), sh.sz * s * (1 + lift * 0.4), 1);
          shadow.material.opacity = sh.op * pop * Math.max(0.3, 1 - lift * 1.5);
        }
        camera.position.set(camPos.x + mouseS.x * 0.4, camPos.y + mouseS.y * 0.2, camPos.z);
        camera.lookAt(look);
        renderer.render(scene, camera);
      };
      tick();
      requestAnimationFrame(() => el.classList.add('is-ready'));

      scene3d = {
        destroy() {
          cancelAnimationFrame(raf);
          ro.disconnect();
          vio.disconnect();
          window.removeEventListener('pointermove', onMove);
          if (m.interactive) {
            el.removeEventListener('pointermove', onLocal);
            el.removeEventListener('pointerleave', onOut);
            el.removeEventListener('click', onTap);
          }
          if (shadow) shadow.material.map.dispose();
          dispose(scene);
          env.dispose();
          pmrem.dispose();
          renderer.dispose();
          renderer.forceContextLoss();
          renderer.domElement.remove();
          el.classList.remove('is-ready');
        },
      };
    }

    const io = new IntersectionObserver(
      ([e]) => {
        wanted = e.isIntersecting;
        if (wanted && !scene3d && !building) build();
        if (!wanted && scene3d) { scene3d.destroy(); scene3d = null; }
      },
      { rootMargin: '250px 0px' }
    );
    io.observe(el);

    return () => {
      wanted = false;
      io.disconnect();
      scene3d?.destroy();
    };
  }, [model, label]);

  return <div ref={host} className={`s3d ${className}`} aria-hidden={label ? undefined : 'true'} />;
}
