'use client';
import { useState } from 'react';
import { ViewTransition } from 'react';
import Link from 'next/link';
import { growers, slug, u } from './data';
import { morph } from './transitions';
import { Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

export default function Growers() {
  const [a, setA] = useState(0);
  const n = growers.length;
  const go = (d) => setA((x) => (x + d + n) % n);

  return (
    <section className="growers section" id="growers">
      <div className="wrap">
        <Scene3D model="barn" className="s3d--barn" />
        <div className="sec-head sec-head--center">
          <Chip>Field 05 · Growers</Chip>
          <h2 className="sec-title serif reveal">
            The hands <br />in the <Scribble>soil.</Scribble>
          </h2>
          <p className="sec-lede reveal">
            Six growers, one co-op. Every one of them owns a share of the farm — and signs every box that leaves
            their field.
          </p>
        </div>

        <div className="fan" aria-label="Growers">
          {growers.map((g, k) => {
            let d = k - a;
            if (d > n / 2) d -= n;
            if (d < -n / 2) d += n;
            return (
              <button
                key={g.name}
                type="button"
                className={`fan-card${d === 0 ? ' is-active' : ''}`}
                style={{
                  transform: `translateX(${d * 30}%) translateY(${Math.abs(d) * 14}px) rotate(${d * 6}deg)`,
                  zIndex: 10 - Math.abs(d),
                  opacity: Math.abs(d) > 2 ? 0 : 1,
                }}
                onClick={() => setA(k)}
                aria-label={`${g.name}, ${g.role}`}
              >
                <ViewTransition name={`grower-${slug(g.name)}`} {...morph}>
                  <div className="fan-card__img"><img src={u(g.img, 600)} alt="" loading="lazy" /></div>
                </ViewTransition>
                <span className="label mono">{g.role}</span>
                <h3 className="serif">{g.name}</h3>
                <p className="mono">{g.since}</p>
              </button>
            );
          })}
        </div>
        <div className="fan__nav">
          <button className="round-btn" type="button" aria-label="Previous grower" onClick={() => go(-1)}>
            <svg viewBox="0 0 16 16"><path d="M10 3L5 8l5 5" /></svg>
          </button>
          <span className="mono">{String(a + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
          <button className="round-btn" type="button" aria-label="Next grower" onClick={() => go(1)}>
            <svg viewBox="0 0 16 16"><path d="M6 3l5 5-5 5" /></svg>
          </button>
        </div>
        <p className="fan__more"><Link className="btn btn--glass" href="/growers" transitionTypes={['nav-forward']}>Meet all six growers</Link></p>
      </div>
    </section>
  );
}
