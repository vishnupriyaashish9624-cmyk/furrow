'use client';
import { useState } from 'react';
import { crops } from './data';
import WheatField from './WheatField';
import SoilTrail from './SoilTrail';
import { Btn, Chip, Scribble } from './ui';

export default function Hero() {
  const [i, setI] = useState(0);
  const c = crops[i];

  return (
    <section className="hero" aria-label="Furrow — Every harvest starts as a seed.">
      <div className="hero__art" aria-hidden="true">
        <div className="hero__sky" />
        <WheatField tint={c.tint} />
        <div className="hero__fade" />
      </div>

      <SoilTrail />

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
