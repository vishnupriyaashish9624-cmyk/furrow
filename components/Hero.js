'use client';
import { useRef, useState } from 'react';
import { crops } from './data';
import WheatField from './WheatField';
import { Btn, Chip, Scribble } from './ui';

export default function Hero() {
  const [i, setI] = useState(0);
  const [sprouts, setSprouts] = useState([]);
  const ref = useRef(null);
  const c = crops[i];

  function sow(e) {
    if (e.target.closest('a, button, .now-card, .hero__content')) return;
    const r = ref.current.getBoundingClientRect();
    const s = { id: Date.now() + Math.random(), x: e.clientX - r.left, y: e.clientY - r.top, s: 0.7 + Math.random() * 0.6, r: Math.random() * 16 - 8 };
    setSprouts((p) => [...p.slice(-24), s]);
  }

  return (
    <section ref={ref} className="hero" aria-label="Furrow — Every harvest starts as a seed." onClick={sow}>
      <div className="hero__art" aria-hidden="true">
        <div className="hero__sky" />
        <WheatField tint={c.tint} />
        <div className="hero__fade" />
      </div>

      <div className="sow-layer" aria-hidden="true">
        {sprouts.map((s) => (
          <svg key={s.id} className="sprout" viewBox="0 0 40 50" style={{ left: s.x, top: s.y, '--s': s.s, '--r': `${s.r}deg` }}>
            <path className="sp-stem" d="M20 48 C20 38 19 30 20 20" />
            <path className="sp-leaf sp-l" d="M20 32 C12 32 6 27 5 18 C14 18 20 24 20 32 Z" />
            <path className="sp-leaf sp-r" d="M20 24 C21 15 27 10 36 9 C35 18 29 23 20 24 Z" />
            <ellipse className="sp-soil" cx="20" cy="48" rx="10" ry="2" />
          </svg>
        ))}
      </div>

      <div className="hero__content">
        <Chip>Regenerative · 6 fields · Seasonal</Chip>
        <h1 className="hero__title serif">
          <span className="line">Every harvest</span>
          <span className="line">starts as</span>
          <span className="line">a <Scribble>seed.</Scribble></span>
        </h1>
        <p className="hero__lede">
          Food grown slowly on living soil by people who know every row. Seasonal harvest boxes, picked at dawn
          and on your doorstep within 48 hours.
        </p>
        <div className="hero__ctas">
          <Btn href="#boxes">Get a harvest box</Btn>
          <Btn href="#growers" variant="ghost" icon="light">Visit the farm</Btn>
        </div>
      </div>

      <span className="hero__tag mono" aria-hidden="true">Click to sow</span>

      <aside className="now-card" aria-live="polite">
        <div className="now-card__meta mono">
          <span>Now growing · <b>{String(i + 1).padStart(2, '0')}</b> / 06</span>
          <span>{c.time}</span>
        </div>
        <h2 className="now-card__title serif" key={c.title}>{c.title}</h2>
        <div className="now-card__who">
          <span className="avatar">{c.av}</span>
          <span className="mono">with {c.who}</span>
        </div>
        <div className="now-card__progress">
          <div className="np-row"><span>Season progress</span><b>{c.pct}%</b></div>
          <div className="np-bar"><span style={{ width: `${c.pct}%` }} /></div>
        </div>
        <ul className="crop-tabs" aria-label="Crops">
          {crops.map((cr, k) => (
            <li key={cr.tab}>
              <button type="button" className={k === i ? 'is-active' : ''} aria-pressed={k === i} onClick={() => setI(k)}>
                {cr.tab}
              </button>
            </li>
          ))}
        </ul>
      </aside>
    </section>
  );
}
