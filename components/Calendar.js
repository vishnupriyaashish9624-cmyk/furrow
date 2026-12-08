'use client';
import { useState } from 'react';
import { calendar, u } from './data';
import { Btn, Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

export default function Calendar() {
  const [m, setM] = useState(calendar.length - 1);
  const c = calendar[m];

  return (
    <section className="calendar section" id="calendar">
      <div className="wrap">
        <Scene3D model="tree" tint={c.tint} className="s3d--tree" />
        <Chip variant="dark">Field 06 · Harvest calendar</Chip>
        <h2 className="sec-title serif reveal">
          What's ready, <br /><Scribble light>month by month.</Scribble>
        </h2>

        <div className="months" role="tablist" aria-label="Months">
          {calendar.map((x, k) => (
            <button key={x.m} role="tab" aria-selected={k === m} className={k === m ? 'is-active' : ''} onClick={() => setM(k)} type="button">
              {x.m}
            </button>
          ))}
        </div>

        <div className="cal-grid" key={c.m}>
          <ol className="cal-list">
            {c.crops.map(([name, where, win], k) => (
              <li key={name} style={{ '--d': `${k * 60}ms` }}>
                <span className="mono cal-no">{String(k + 1).padStart(2, '0')}</span>
                <span className="serif cal-name">{name}</span>
                <span className="mono cal-where">{where}</span>
                <span className="mono cal-win">{win}</span>
              </li>
            ))}
          </ol>
          <div className="cal-card">
            <div className="cal-card__img curtain"><img src={u(c.img, 800)} alt={`Produce from the ${c.title.toLowerCase()}`} /></div>
            <div className="cal-card__body">
              <h3 className="serif">{c.title}</h3>
              <p className="mono">{c.crops.length} crops · {c.peak}</p>
              <Btn href="#shares" variant="light">Reserve this month's box</Btn>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
