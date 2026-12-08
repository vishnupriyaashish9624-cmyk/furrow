'use client';
import { useEffect, useRef, useState } from 'react';
import { boxes, u } from './data';
import { Btn, Chip, PlayIcon, Scribble } from './ui';
import Scene3D from './Scene3D';

/** Sticky section: scroll progress flips through the harvest-box cards. */
export default function Boxes() {
  const sec = useRef(null);
  const [p, setP] = useState(0); // 0 … boxes.length-1 (float)

  useEffect(() => {
    const on = () => {
      const el = sec.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      const t = Math.min(1, Math.max(0, -r.top / total));
      setP(t * (boxes.length - 1));
    };
    on();
    window.addEventListener('scroll', on, { passive: true });
    window.addEventListener('resize', on);
    return () => {
      window.removeEventListener('scroll', on);
      window.removeEventListener('resize', on);
    };
  }, []);

  const active = Math.round(p);

  return (
    <section className="boxes" id="boxes" ref={sec} style={{ height: `${boxes.length * 70 + 40}vh` }}>
      <div className="boxes__sticky">
        <div className="boxes__left">
          <Chip variant="dark">Field 02 · Harvest boxes</Chip>
          <h2 className="sec-title serif">
            Grown on <br /><Scribble light>real land.</Scribble>
          </h2>
          <p className="sec-lede">
            Every box is built around what is ready this week. The grower who picked it writes a note on what's
            inside and how to cook it.
          </p>
          <Btn href="#shares" variant="glass">See all boxes</Btn>
          <Scene3D model="crate" className="s3d--crate" />

          <div className="dial">
            <div className="dial__top">
              <span className="serif dial__num">{String(active + 1).padStart(2, '0')}</span>
              <span className="mono">/ {String(boxes.length).padStart(2, '0')}</span>
              <span className="mono dial__name">{boxes[active].cat}</span>
            </div>
            <div className="ruler">
              <i className="ruler__pin" style={{ left: `${(p / (boxes.length - 1)) * 100}%` }} />
            </div>
            <span className="mono dial__hint">Scroll to flip through</span>
          </div>
        </div>

        <div className="boxes__right">
          <div className="deck">
            {boxes.map((b, k) => {
              const d = k - p; // distance from current
              const style = {
                transform: `translateX(${d * 64}%) rotate(${d * 4}deg) scale(${1 - Math.min(Math.abs(d), 2) * 0.06})`,
                opacity: Math.abs(d) > 2.2 ? 0 : 1 - Math.max(0, Math.abs(d) - 0.2) * 0.35,
                zIndex: 10 - Math.round(Math.abs(d) * 2),
              };
              return (
                <article key={b.name} className={`box-card${k === active ? ' is-active' : ''}`} style={style} aria-hidden={k !== active}>
                  <i className="tape tape--c" />
                  <div className="box-card__img">
                    <img src={u(b.img, 700)} alt={b.name} loading="lazy" />
                    <span className="price serif">${b.price}</span>
                  </div>
                  <div className="box-card__body">
                    <span className="mono box-card__cat">{b.cat} <i className="dot" /> {b.level}</span>
                    <h3 className="serif">{b.name}</h3>
                    <p className="box-card__who">{b.who}</p>
                    <p className="mono box-card__inside">
                      <svg viewBox="0 0 16 16"><path d="M3 8l3 3 7-7" /></svg>Inside: {b.inside}
                    </p>
                    <div className="box-card__foot">
                      <span className="mono">{b.stat}<br />{b.members}</span>
                    </div>
                    <a className="btn btn--dark btn--sm" href="#shares" tabIndex={k === active ? 0 : -1}>
                      <PlayIcon />Add to share
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
