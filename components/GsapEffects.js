'use client';
import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);
if (typeof window !== 'undefined' && process.env.NODE_ENV !== 'production') window.gsap = gsap; // dev debugging only

/**
 * All GSAP-driven motion for the page. Runs once the loader has finished
 * (and fonts are ready, so SplitText measures the real glyphs).
 */
export default function GsapEffects() {
  useEffect(() => {
    let ctx;
    let cancelled = false;

    async function start() {
      await document.fonts?.ready;
      if (cancelled) return;
      ctx = gsap.context(() => {
        const mm = gsap.matchMedia();

        /* ---------- always on: progress bar + header hide/show ---------- */
        gsap.to('.scroll-progress', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
        });
        const header = document.querySelector('.header');
        ScrollTrigger.create({
          start: 'top -120',
          end: 'max',
          onUpdate: (self) =>
            gsap.to(header, { yPercent: self.direction === 1 ? -130 : 0, duration: 0.45, ease: 'power3.out', overwrite: true }),
          onLeaveBack: () => gsap.to(header, { yPercent: 0, duration: 0.3, overwrite: true }),
        });

        /* ---------- PINS first, in page order, so later triggers measure correctly ---------- */
        // Fields: vertical scroll drives a horizontal track (desktop/tablet only)
        mm.add('(min-width: 721px) and (prefers-reduced-motion: no-preference)', () => {
          const section = document.querySelector('.fields');
          const track = section.querySelector('.fields__track');
          const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
          section.classList.add('is-pinned');
          const hScroll = gsap.to(track, {
            x: () => -dist(),
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              pin: true,
              start: 'top top',
              end: () => '+=' + dist(),
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
          gsap.to('.fields__bar span', {
            scaleX: 1, ease: 'none',
            scrollTrigger: { trigger: section, start: 'top top', end: () => '+=' + dist(), scrub: true },
          });
          // each card: curtain reveal + gentle tilt as it travels across the screen
          gsap.utils.toArray('.fcard').forEach((card, k) => {
            gsap.fromTo(card, { y: k % 2 ? 60 : -30, rotate: k % 2 ? 2 : -2 }, {
              y: k % 2 ? -20 : 40, rotate: k % 2 ? -1 : 1, ease: 'none',
              scrollTrigger: { trigger: card, containerAnimation: hScroll, start: 'left right', end: 'right left', scrub: true },
            });
            const cur = card.querySelector('.curtain');
            gsap.timeline({ scrollTrigger: { trigger: card, containerAnimation: hScroll, start: 'left 85%' } })
              .fromTo(cur, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power4.inOut' })
              .fromTo(cur, { '--curtain': 1 }, { '--curtain': 0, duration: 0.9, ease: 'power4.inOut' }, 0.45)
              .from(cur.querySelector('img'), { scale: 1.35, duration: 1.6, ease: 'power3.out' }, 0.4);
          });
          return () => section.classList.remove('is-pinned');
        });

        // Stack: each glass section pins and the next one slides over it
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          const panels = gsap.utils.toArray('.stack > section');
          panels.forEach((panel, k) => {
            const next = panels[k + 1];
            if (!next) return;
            ScrollTrigger.create({
              trigger: panel,
              start: () => (panel.offsetHeight < window.innerHeight ? 'top top' : 'bottom bottom'),
              pin: true,
              pinSpacing: false,
              invalidateOnRefresh: true,
            });
            gsap.fromTo(panel, { '--dim': 0, '--sink': 1 }, {
              '--dim': 0.65, '--sink': 0.92, ease: 'none',
              scrollTrigger: { trigger: next, start: 'top bottom', end: 'top top', scrub: true },
            });
          });
        });

        mm.add('(prefers-reduced-motion: no-preference)', () => {
          /* ---------- curtain reveals on photos ---------- */
          gsap.utils.toArray('.how__frames.curtain, .cal-card__img.curtain, .vcard__img.curtain').forEach((cur) => {
            gsap.timeline({ scrollTrigger: { trigger: cur, start: 'top 85%' } })
              .fromTo(cur, { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1, ease: 'power4.inOut' })
              .fromTo(cur, { '--curtain': 1 }, { '--curtain': 0, duration: 0.9, ease: 'power4.inOut' }, 0.45);
          });

          /* ---------- HERO intro ---------- */
          const heroSplit = SplitText.create('.hero__title .line', { type: 'words,chars', wordsClass: 'word', charsClass: 'char' });
          const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
          intro
            .from('.hero__content .chip', { y: 20, autoAlpha: 0, duration: 0.6 })
            .from(heroSplit.chars, { yPercent: 120, rotate: 10, duration: 1.1, stagger: 0.022 }, '-=0.3')
            .to('.hero .scribble path', { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, '-=0.5')
            .from('.hero__lede', { y: 30, autoAlpha: 0, duration: 0.8 }, '-=0.9')
            .from('.hero__ctas .btn', { y: 30, autoAlpha: 0, stagger: 0.1, duration: 0.7 }, '-=0.7')
            .from('.now-card', { y: 80, rotateX: -25, rotate: 3, autoAlpha: 0, transformPerspective: 900, duration: 1.1 }, '-=0.9')
            .from('.crop-tabs li', { y: 12, autoAlpha: 0, stagger: 0.04, duration: 0.4 }, '-=0.6')
            .from('.hero__tag', { scale: 0, autoAlpha: 0, duration: 0.6, ease: 'back.out(2)' }, '-=0.5')
            .from('.header > *', { y: -30, autoAlpha: 0, stagger: 0.08, duration: 0.7 }, 0.1);

          // hero image parallax + content drifting away on scroll
          gsap.to('.hero__art', {
            yPercent: 18, scale: 1.08, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
          });
          gsap.to('.hero__content', {
            y: -120, autoAlpha: 0.2, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
          });

          /* ---------- section titles: word-by-word rise ---------- */
          gsap.utils.toArray('.sec-title, .cta h2').forEach((el) => {
            el.classList.remove('reveal');
            const s = SplitText.create(el, { type: 'words', wordsClass: 'word', mask: 'words' });
            gsap.from(s.words, {
              yPercent: 110, rotate: 4, duration: 1, ease: 'power4.out', stagger: 0.07,
              scrollTrigger: { trigger: el, start: 'top 85%' },
            });
          });
          gsap.utils.toArray('.sec-lede').forEach((el) => {
            el.classList.remove('reveal');
            gsap.from(el, { y: 30, autoAlpha: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
          });
          gsap.utils.toArray('.section .chip, .stats .chip').forEach((el) =>
            gsap.from(el, { x: -30, autoAlpha: 0, duration: 0.7, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
          );

          /* ---------- marquees: direction & speed follow scroll velocity ---------- */
          gsap.utils.toArray('.marquee').forEach((mq) => {
            const track = mq.querySelector('.marquee__track');
            const dir = mq.dataset.dir === 'right' ? 1 : -1;
            const loop = gsap.to(track, { xPercent: -50, ease: 'none', duration: 28, repeat: -1 });
            if (dir === 1) loop.reversed(true).progress(1);
            ScrollTrigger.create({
              trigger: mq,
              start: 'top bottom',
              end: 'bottom top',
              onUpdate: (self) => {
                const v = self.getVelocity() / 300;
                const sign = self.direction * dir;
                gsap.to(loop, { timeScale: sign * Math.max(1, Math.min(6, Math.abs(v))), duration: 0.2, overwrite: true });
                gsap.to(loop, { timeScale: sign, duration: 1.2, delay: 0.2, ease: 'power2.out' });
              },
            });
            gsap.from(mq, { rotate: dir * -3, scale: 1.05, ease: 'none', scrollTrigger: { trigger: mq, start: 'top bottom', end: 'bottom top', scrub: true } });
          });

          /* ---------- boxes intro: deck tilts in ---------- */
          gsap.from('.deck', {
            y: 160, rotate: 8, autoAlpha: 0, duration: 1.3, ease: 'power4.out',
            scrollTrigger: { trigger: '.boxes', start: 'top 60%' },
          });

          /* ---------- how it works ---------- */
          gsap.fromTo('.taped', { y: 80, rotate: 4 }, {
            y: -40, rotate: -1.5, ease: 'none',
            scrollTrigger: { trigger: '.how', start: 'top bottom', end: 'bottom top', scrub: true },
          });
          gsap.from('.step', {
            y: 50, autoAlpha: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12,
            scrollTrigger: { trigger: '.steps', start: 'top 80%' },
          });

          /* ---------- stats ---------- */
          gsap.from('.stat', {
            y: 70, autoAlpha: 0, stagger: 0.12, duration: 1, ease: 'power3.out',
            scrollTrigger: { trigger: '.stats__grid', start: 'top 80%' },
          });
          gsap.from('.tally', { scaleY: 0, transformOrigin: 'bottom', stagger: 0.12, duration: 0.6, ease: 'back.out(3)', scrollTrigger: { trigger: '.stats__grid', start: 'top 75%' } });

          /* ---------- growers fan deals in ---------- */
          gsap.from('.fan', {
            y: 140, scale: 0.8, rotate: -8, autoAlpha: 0, duration: 1.3, ease: 'expo.out',
            scrollTrigger: { trigger: '.fan', start: 'top 85%' },
          });

          /* ---------- calendar ---------- */
          gsap.from('.months button', { y: 20, autoAlpha: 0, stagger: 0.06, duration: 0.6, scrollTrigger: { trigger: '.months', start: 'top 88%' } });
          gsap.fromTo('.cal-card__img img', { yPercent: -10, scale: 1.2 }, {
            yPercent: 10, scale: 1.2, ease: 'none',
            scrollTrigger: { trigger: '.cal-card', start: 'top bottom', end: 'bottom top', scrub: true },
          });
          gsap.from('.cal-card', { x: 100, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: '.cal-grid', start: 'top 80%' } });

          /* ---------- reviews: batch pop-in ---------- */
          gsap.utils.toArray('.vcard').forEach((c) => c.classList.remove('reveal'));
          gsap.set('.vcard', { y: 80, autoAlpha: 0, rotate: () => gsap.utils.random(-3, 3) });
          ScrollTrigger.batch('.vcard', {
            start: 'top 90%',
            onEnter: (els) => gsap.to(els, { y: 0, autoAlpha: 1, rotate: 0, stagger: 0.12, duration: 1, ease: 'power3.out' }),
          });

          /* ---------- plans flip up in 3D ---------- */
          gsap.utils.toArray('.plan').forEach((c) => c.classList.remove('reveal'));
          gsap.from('.plan', {
            y: 140, rotateX: -35, autoAlpha: 0, transformPerspective: 1000, transformOrigin: '50% 100%',
            duration: 1.2, ease: 'power4.out', stagger: 0.15,
            scrollTrigger: { trigger: '.plans', start: 'top 82%' },
          });
          gsap.from('.ribbon', { scale: 0, rotate: -40, duration: 0.8, ease: 'back.out(2.5)', delay: 0.6, scrollTrigger: { trigger: '.plans', start: 'top 82%' } });

          /* ---------- faq ---------- */
          gsap.from('.acc__item', { x: 60, autoAlpha: 0, stagger: 0.08, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: '.acc', start: 'top 82%' } });

          /* ---------- cta + footer wordmark ---------- */
          gsap.from('.signup', { y: 40, autoAlpha: 0, scale: 0.95, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.signup', start: 'top 90%' } });
          const word = SplitText.create('.footer__word', { type: 'chars', charsClass: 'char' });
          gsap.from(word.chars, {
            yPercent: 100, rotate: (i) => (i % 2 ? 8 : -8), ease: 'power3.out', stagger: 0.05,
            scrollTrigger: { trigger: '.footer', start: 'top 80%', end: 'bottom bottom', scrub: 1 },
          });
        });

        /* ---------- pointer-only: cursor + magnetic buttons ---------- */
        mm.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
          const cur = document.querySelector('.cursor');
          gsap.set(cur, { xPercent: -50, yPercent: -50, autoAlpha: 1 });
          const cx = gsap.quickTo(cur, 'x', { duration: 0.35, ease: 'power3' });
          const cy = gsap.quickTo(cur, 'y', { duration: 0.35, ease: 'power3' });
          const move = (e) => { cx(e.clientX); cy(e.clientY); };
          const over = (e) => {
            const hot = e.target.closest('a, button, .fcard, input');
            cur.classList.toggle('is-hot', !!hot);
            cur.classList.toggle('is-sow', !hot && !!e.target.closest('.hero'));
          };
          window.addEventListener('pointermove', move);
          window.addEventListener('pointerover', over);

          const cleanups = gsap.utils.toArray('.btn, .round-btn, .arrow-btn').map((el) => {
            const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
            const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'elastic.out(1, 0.4)' });
            const m = (e) => {
              const r = el.getBoundingClientRect();
              xTo((e.clientX - r.left - r.width / 2) * 0.3);
              yTo((e.clientY - r.top - r.height / 2) * 0.4);
            };
            const l = () => { xTo(0); yTo(0); };
            el.addEventListener('pointermove', m);
            el.addEventListener('pointerleave', l);
            return () => { el.removeEventListener('pointermove', m); el.removeEventListener('pointerleave', l); };
          });

          /* 3D tilt + moving light glare on cards */
          const tilts = gsap.utils.toArray('.fcard, .plan, .vcard, .cal-card, .now-card, .taped').map((card) => {
            card.classList.add('tilt');
            const rx = gsap.quickTo(card, 'rotationX', { duration: 0.6, ease: 'power3' });
            const ry = gsap.quickTo(card, 'rotationY', { duration: 0.6, ease: 'power3' });
            const m = (e) => {
              const r = card.getBoundingClientRect();
              const px = (e.clientX - r.left) / r.width;
              const py = (e.clientY - r.top) / r.height;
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
            cleanups.forEach((f) => f());
            tilts.forEach((f) => f());
          };
        });
      });
      ScrollTrigger.refresh();
    }

    if (window.__loaderDone) start();
    else window.addEventListener('loader:done', start, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('loader:done', start);
      ctx?.revert();
    };
  }, []);

  return (
    <>
      <div className="scroll-progress" aria-hidden="true" />
      <div className="cursor" aria-hidden="true"><span className="mono">Sow</span></div>
    </>
  );
}
