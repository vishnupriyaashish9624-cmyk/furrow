'use client';
import { useState } from 'react';
import { plans } from './data';
import { Btn, Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

export default function Shares() {
  const [period, setPeriod] = useState('week');

  return (
    <section className="shares section" id="shares">
      <div className="wrap">
        <div className="shares__head">
          <div>
            <Chip variant="dark">Field 08 · Farm shares</Chip>
            <h2 className="sec-title serif reveal">
              Own a row <br />of the <Scribble light>farm.</Scribble>
            </h2>
          </div>
          <Scene3D model="plot" className="s3d--plot" />
          <div className="toggle" role="group" aria-label="Billing period">
            <button type="button" className={period === 'week' ? 'is-active' : ''} aria-pressed={period === 'week'} onClick={() => setPeriod('week')}>Weekly</button>
            <button type="button" className={period === 'season' ? 'is-active' : ''} aria-pressed={period === 'season'} onClick={() => setPeriod('season')}>Per season <em>−12%</em></button>
          </div>
        </div>

        <div className="plans">
          {plans.map((p) => (
            <article key={p.name} className={`plan reveal${p.featured ? ' plan--feature' : ''}`}>
              {p.featured && <span className="ribbon mono">Most picked</span>}
              <span className="mono plan__no">{p.no}</span>
              <h3 className="serif">{p.name}</h3>
              <p className="plan__price serif">
                <span className="cur">$</span>
                <span className="amt" key={period}>{p[period]}</span>
                <span className="mono per">{period === 'week' ? 'per week' : 'per 12-wk season'}</span>
              </p>
              <p className="plan__desc">{p.desc}</p>
              <ul>{p.items.map((it) => <li key={it}>{it}</li>)}</ul>
              <Btn href="#faq" block variant={p.featured ? 'dark' : 'ghost'} icon={p.featured ? 'accent' : 'light'}>{p.cta}</Btn>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
