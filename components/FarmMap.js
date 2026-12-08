'use client';
import { useCallback, useState } from 'react';
import Link from 'next/link';
import { fields, fieldDetails, growers, u } from './data';
import { Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

/**
 * Top-down 3D map of the six fields. Hovering a plot raises it and shows its grower;
 * the button list does the same for keyboard, touch and screen-reader users.
 */
export default function FarmMap({ compact = false }) {
  const [sel, setSel] = useState(0);
  const [hover, setHover] = useState(-1);
  const onEvent = useCallback((type, i) => { if (type === 'hover') setHover(i); }, []);
  const k = hover >= 0 ? hover : sel;
  const f = fields[k], g = growers[k], d = fieldDetails[k];

  return (
    <section className={`map section${compact ? ' map--compact' : ''}`} id="map" aria-labelledby="map-title">
      <div className="wrap">
        <div className="sec-head">
          <Chip>Field 08 · The farm from above</Chip>
          <h2 id="map-title" className="sec-title serif">
            Hover a field, <br />meet its <Scribble>grower.</Scribble>
          </h2>
        </div>
        <div className="map__grid">
          <div className="map__stage">
            <Scene3D model="farmMap" variant={sel} onEvent={onEvent} className="s3d--map" />
            <span className="map__hint mono" aria-hidden="true">Hover the plots</span>
          </div>
          <div className="map__side">
            <ul className="map__list" aria-label="Fields">
              {fields.map((x, i) => (
                <li key={x.name}>
                  <button type="button" aria-pressed={i === k} className={i === k ? 'is-active' : ''} onClick={() => setSel(i)} onFocus={() => setSel(i)}>
                    <span className="mono">{String(i + 1).padStart(2, '0')}</span>{x.name}
                  </button>
                </li>
              ))}
            </ul>
            <article className="gcard" aria-live="polite" key={k}>
              <div className="gcard__img"><img src={u(g.img, 500)} alt={`${g.name}, ${g.role.toLowerCase()} grower`} loading="lazy" /></div>
              <div className="gcard__body">
                <span className="mono gcard__meta">{f.name} · {d.acres} acres · {d.soil}</span>
                <h3 className="serif">{g.name}</h3>
                <p>{d.note}</p>
                <Link className="gcard__link mono" href="/growers" transitionTypes={['nav-forward']}>Meet the growers →</Link>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
