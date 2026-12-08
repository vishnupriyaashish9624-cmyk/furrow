'use client';
import { useEffect, useRef } from 'react';

let threePromise;
const loadThree = () =>
  (threePromise ||= Promise.all([
    import('three'),
    import('three/examples/jsm/environments/RoomEnvironment.js'),
    import('./three/models'),
  ]));

/**
 * Reusable 3D slot. The WebGL scene is only created while the element is near the
 * viewport and fully disposed when it scrolls far away, so just 2–3 contexts live at once.
 *
 * props: model (key in three/models.js), tint (optional colour), className
 */
export default function Scene3D({ model, tint, className = '' }) {
  const host = useRef(null);
  const tintRef = useRef(tint);
  tintRef.current = tint;

  useEffect(() => {
    const el = host.current;
    let live = null; // { destroy }
    let wanted = false;
    let building = false;

    async function build() {
      building = true;
      const [THREE, { RoomEnvironment }, { MODELS }] = await loadThree();
      building = false;
      if (!wanted || live || !el.isConnected) return;

      const small = window.innerWidth < 720;
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75));
      renderer.setClearColor(0x000000, 0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      el.appendChild(renderer.domElement);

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

      const m = MODELS[model](THREE, { small });
      scene.add(m.object);
      const camera = new THREE.PerspectiveCamera(m.fov || 35, 1, 0.1, 200);
      const camPos = new THREE.Vector3(...(m.camera || [0, 0, 8]));
      const look = new THREE.Vector3(...(m.lookAt || [0, 0, 0]));
      camera.position.copy(camPos);
      camera.lookAt(look);

      const resize = () => {
        const w = el.clientWidth || 1, h = el.clientHeight || 1;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      const mouse = new THREE.Vector2(), mouseS = new THREE.Vector2();
      const onMove = (e) => mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      window.addEventListener('pointermove', onMove, { passive: true });

      const section = el.closest('section, footer') || el;
      const tintColor = new THREE.Color(tintRef.current || '#ffffff');
      const clock = new THREE.Timer();
      let t = 0, intro = 0, raf;
      const tick = () => {
        raf = requestAnimationFrame(tick);
        const dt = Math.min((clock.update(), clock.getDelta()), 0.05);
        if (!reduce) t += dt;
        intro = Math.min(1, intro + dt * 0.8);
        const r = section.getBoundingClientRect();
        // 0 when the section's top enters the bottom of the screen, 1 when its bottom leaves the top
        const progress = Math.min(1, Math.max(0, (window.innerHeight - r.top) / (window.innerHeight + r.height)));
        mouseS.lerp(mouse, 0.06);
        if (tintRef.current) tintColor.lerp(new THREE.Color(tintRef.current), 0.06);
        // shared idle motion: pop-in + pointer tilt; each model adds its own in update()
        const pop = 1 - Math.pow(1 - intro, 3);
        m.object.scale.setScalar((m.scale || 1) * (0.6 + 0.4 * pop));
        m.object.rotation.x = (m.baseTilt || 0) - mouseS.y * 0.18;
        m.update?.({ t, dt, progress, mouse: mouseS, tint: tintColor, camera, pop });
        camera.position.set(camPos.x + mouseS.x * 0.4, camPos.y + mouseS.y * 0.2, camPos.z);
        camera.lookAt(look);
        renderer.render(scene, camera);
      };
      tick();
      requestAnimationFrame(() => el.classList.add('is-ready'));

      live = {
        destroy() {
          cancelAnimationFrame(raf);
          ro.disconnect();
          window.removeEventListener('pointermove', onMove);
          scene.traverse((o) => {
            o.geometry?.dispose();
            (Array.isArray(o.material) ? o.material : [o.material]).forEach((mt) => mt?.dispose());
          });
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
        if (wanted && !live && !building) build();
        if (!wanted && live) { live.destroy(); live = null; }
      },
      { rootMargin: '250px 0px' }
    );
    io.observe(el);

    return () => {
      wanted = false;
      io.disconnect();
      live?.destroy();
    };
  }, [model]);

  return <div ref={host} className={`s3d ${className}`} aria-hidden="true" />;
}
