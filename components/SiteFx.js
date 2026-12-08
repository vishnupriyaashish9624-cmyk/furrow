'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=/<>';

/** Scramble each direct text node of `el` back to its real text. */
function scramble(el) {
  const nodes = [...el.childNodes].filter((n) => n.nodeType === 3 && n.nodeValue.trim());
  nodes.forEach((n) => {
    const real = n.nodeValue;
    n.__real = n.__last = undefined;
    const state = { p: 0 };
    gsap.to(state, {
      p: 1, duration: Math.min(1.1, 0.35 + real.length * 0.025), ease: 'none',
      onUpdate() {
        // React may have replaced the text meanwhile: then stop touching it
        if (n.__real !== undefined && n.nodeValue !== n.__last) return this.kill();
        const k = Math.floor(state.p * real.length);
        let out = real.slice(0, k);
        for (let i = k; i < real.length; i++) out += real[i] === ' ' || real[i] === '·' ? real[i] : GLYPHS[(Math.random() * GLYPHS.length) | 0];
        n.nodeValue = out;
        n.__real = real;
        n.__last = out;
      },
      onComplete() { n.nodeValue = real; },
      onKill() { if (n.nodeValue === n.__last) n.nodeValue = real; },
    });
  });
}

/**
 * Site-wide motion that lives in the shared layout and re-binds on every route:
 * scroll progress, header hide/show, custom cursor, magnetic + liquid buttons,
 * scroll-velocity skew and the scramble-in of mono labels.
 */
export default function SiteFx() {
  const path = usePathname();

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    let ctx;
    let stopScramble = () => {};

    const start = () => {
      ctx = gsap.context(() => {
        /* progress bar + header hide/show */
        gsap.fromTo('.scroll-progress', { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
        const header = document.querySelector('.header');
        gsap.set(header, { yPercent: 0 });
        ScrollTrigger.create({
          start: 'top -120', end: 'max',
          onUpdate: (self) => gsap.to(header, { yPercent: self.direction === 1 ? -130 : 0, duration: 0.45, ease: 'power3.out', overwrite: true }),
          onLeaveBack: () => gsap.to(header, { yPercent: 0, duration: 0.3, overwrite: true }),
        });

        if (reduce) return;

        /* scroll-velocity skew on section titles and photos (one CSS var, eased back to 0) */
        const root = document.documentElement;
        const skew = { v: 0 };
        const setSkew = gsap.quickSetter(root, '--skew', 'deg');
        ScrollTrigger.create({
          onUpdate: (self) => {
            const v = gsap.utils.clamp(-6, 6, self.getVelocity() / -320);
            if (Math.abs(v) > Math.abs(skew.v)) {
              skew.v = v;
              gsap.to(skew, { v: 0, duration: 0.9, ease: 'power3', overwrite: true, onUpdate: () => setSkew(skew.v) });
            }
          },
        });

        /* scramble mono labels as they enter (text only; elements React re-renders often are skipped) */
        const labels = gsap.utils.toArray('.chip, .mono, .label').filter(
          (el) => !el.closest('[data-noscramble], .now-card, .dial, .loader, .basket-pop, .basket-btn, .ticker, .live__num')
        );
        const io = new IntersectionObserver((entries) => entries.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          scramble(e.target);
        }), { rootMargin: '0px 0px -8% 0px' });
        labels.forEach((el) => io.observe(el));
        stopScramble = () => io.disconnect();

        if (!fine) return;

        /* cursor */
        const cur = document.querySelector('.cursor');
        gsap.set(cur, { xPercent: -50, yPercent: -50, autoAlpha: 1 });
        const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
        const cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
        const move = (e) => { cx(e.clientX); cy(e.clientY); };
        const over = (e) => {
          const hot = e.target.closest('a, button, .fcard, input, .product');
          cur.classList.toggle('is-hot', !!hot);
          cur.classList.toggle('is-sow', !hot && !!e.target.closest('.hero'));
        };
        window.addEventListener('pointermove', move);
        window.addEventListener('pointerover', over);

        /* magnetic buttons with a liquid (SVG goo) blob that follows the pointer */
        const btns = gsap.utils.toArray('.btn, .round-btn, .arrow-btn').map((el) => {
          const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
          const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
          let goo = null, bx, by;
          const bg = getComputedStyle(el).backgroundColor;
          const alpha = bg.startsWith('rgba') ? parseFloat(bg.split(',')[3]) : 1;
          if (el.classList.contains('btn') && alpha > 0.85) {
            goo = document.createElement('span');
            goo.className = 'goo';
            goo.setAttribute('aria-hidden', 'true');
            goo.innerHTML = '<i></i><i></i>';
            el.style.setProperty('--goo-bg', bg);
            el.classList.add('is-goo');
            el.prepend(goo);
            const [b1, b2] = goo.children;
            bx = [gsap.quickTo(b1, 'x', { duration: 0.35, ease: 'power3' }), gsap.quickTo(b2, 'x', { duration: 0.7, ease: 'power3' })];
            by = [gsap.quickTo(b1, 'y', { duration: 0.35, ease: 'power3' }), gsap.quickTo(b2, 'y', { duration: 0.7, ease: 'power3' })];
          }
          const m = (e) => {
            const r = el.getBoundingClientRect();
            const dx = e.clientX - r.left - r.width / 2, dy = e.clientY - r.top - r.height / 2;
            xTo(dx * 0.3);
            yTo(dy * 0.4);
            if (goo) {
              // blobs stretch out past the edge toward the pointer, then the goo filter melts them in
              bx.forEach((f) => f(dx * 1.1));
              by.forEach((f) => f(dy * 1.6));
              goo.classList.add('is-on');
            }
          };
          const l = () => { xTo(0); yTo(0); if (goo) { bx.forEach((f) => f(0)); by.forEach((f) => f(0)); goo.classList.remove('is-on'); } };
          el.addEventListener('pointermove', m);
          el.addEventListener('pointerleave', l);
          return () => {
            el.removeEventListener('pointermove', m);
            el.removeEventListener('pointerleave', l);
            if (goo) { goo.remove(); el.classList.remove('is-goo'); }
          };
        });

        /* 3D tilt + glare on cards */
        const tilts = gsap.utils.toArray('.fcard, .plan, .vcard, .cal-card, .now-card, .taped, .product, .tile, .gcard').map((card) => {
          card.classList.add('tilt');
          const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
          const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
          const m = (e) => {
            const r = card.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
            ry((px - 0.5) * 14);
            rx((0.5 - py) * 12);
            card.style.setProperty('--gx', `${px * 100}%`);
            card.style.setProperty('--gy', `${py * 100}%`);
            card.style.setProperty('--glare', '1');
          };
          const l = () => { rx(0); ry(0); card.style.setProperty('--glare', '0'); };
          card.addEventListener('pointermove', m);
          card.addEventListener('pointerleave', l);
          return () => {
            card.removeEventListener('pointermove', m);
            card.removeEventListener('pointerleave', l);
            card.classList.remove('tilt');
          };
        });

        return () => {
          window.removeEventListener('pointermove', move);
          window.removeEventListener('pointerover', over);
          btns.forEach((f) => f());
          tilts.forEach((f) => f());
        };
      });
      window.__lenis?.resize();
      ScrollTrigger.refresh();
    };

    // the home page waits for its loader; other routes start straight away
    const waiting = !window.__loaderDone && document.querySelector('.loader');
    let timer;
    if (waiting) window.addEventListener('loader:done', start, { once: true });
    else timer = setTimeout(start, 60); // let the new route paint first

    return () => {
      clearTimeout(timer);
      window.removeEventListener('loader:done', start);
      stopScramble();
      ctx?.revert();
      document.documentElement.style.removeProperty('--skew');
    };
  }, [path]);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="cursor" aria-hidden="true"><span className="mono">Sow</span></div>
      <svg className="goo-defs" width="0" height="0" aria-hidden="true" focusable="false">
        <filter id="goo">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b" />
          <feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 20 -8" />
        </filter>
      </svg>
    </>
  );
}
