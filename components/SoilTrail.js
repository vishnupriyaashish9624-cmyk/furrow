'use client';
import { useEffect, useRef } from 'react';

/**
 * "Soil cursor": a short trail of soil crumbs and seed husks that falls and fades
 * behind the pointer inside the hero. Mouse/trackpad only; off for reduced motion.
 */
export default function SoilTrail() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;
    const section = canvas.closest('section');
    const ctx = canvas.getContext('2d');
    const colors = ['#6b4a2b', '#8a5a2b', '#5a3a22', '#c9a36a', '#a9cf5a'];
    const dots = [];
    let raf = 0, last = null, dpr = 1;

    const size = () => {
      dpr = Math.min(window.devicePixelRatio, 2);
      canvas.width = canvas.clientWidth * dpr;
      canvas.height = canvas.clientHeight * dpr;
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(canvas);

    const frame = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = dots.length - 1; i >= 0; i--) {
        const d = dots[i];
        d.life -= 1 / 50;
        if (d.life <= 0) { dots.splice(i, 1); continue; }
        d.vy += 0.12;
        d.x += d.vx;
        d.y += d.vy;
        d.r *= 0.985;
        ctx.globalAlpha = Math.max(0, d.life) * 0.9;
        ctx.fillStyle = d.c;
        ctx.beginPath();
        if (d.husk) ctx.ellipse(d.x, d.y, d.r * 1.6, d.r * 0.8, d.rot, 0, Math.PI * 2);
        else ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = dots.length ? requestAnimationFrame(frame) : 0;
    };

    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const dist = last ? Math.hypot(x - last.x, y - last.y) : 0;
      last = { x, y };
      const n = Math.min(4, 1 + Math.floor(dist / 14));
      for (let i = 0; i < n; i++) {
        if (dots.length > 140) dots.shift();
        dots.push({
          x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8,
          vx: (Math.random() - 0.5) * 1.2, vy: -Math.random() * 1.4,
          r: 1.2 + Math.random() * 2.6, life: 0.6 + Math.random() * 0.4,
          c: colors[(Math.random() * colors.length) | 0], husk: Math.random() < 0.25, rot: Math.random() * 3,
        });
      }
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const onLeave = () => { last = null; };
    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return <canvas ref={ref} className="soil-trail" aria-hidden="true" />;
}
