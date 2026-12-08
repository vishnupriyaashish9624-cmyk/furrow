import { ViewTransition } from 'react';
import Link from 'next/link';
import { fields, slug, u } from './data';
import { morph } from './transitions';
import { Btn, Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

/** Pinned horizontal scroll (GSAP in GsapEffects); native swipe on phones. */
export default function Fields() {
  return (
    <section className="fields" id="fields">
      <div className="fields__pin">
        <div className="fields__track">
          <div className="fields__intro">
            <Chip>Field 01 · What we grow</Chip>
            <h2 className="sec-title serif">
              Six fields. <br />One <Scribble>living soil.</Scribble>
            </h2>
            <p className="sec-lede">
              Each field is tended by a grower who has worked it for years. No synthetic inputs, no bare soil in
              winter, and a rotation that feeds the ground as much as it feeds you.
            </p>
            <div className="hint mono">
              Walk the fields
              <svg viewBox="0 0 40 16" aria-hidden="true"><path d="M2 8h34M30 3l6 5-6 5" /></svg>
            </div>
          </div>

          {fields.map((f, k) => (
            <article className="fcard" key={f.name}>
              <div className="fcard__top mono">
                <span>{String(k + 1).padStart(2, '0')} / 06</span>
                <Link className="arrow-btn" href="/fields" transitionTypes={['nav-forward']} aria-label={`Open the ${f.name} field`}>
                  <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 12L12 4M6 4h6v6" /></svg>
                </Link>
              </div>
              <div className="fcard__img curtain">
                <ViewTransition name={`field-${slug(f.name)}`} {...morph}>
                  <img src={u(f.img, 800)} alt={`${f.name} field`} loading="lazy" />
                </ViewTransition>
              </div>
              <h3 className="serif">{f.name}</h3>
              <p className="mono">{f.meta}</p>
            </article>
          ))}

          <div className="fields__end">
            <Scene3D model="soil" className="s3d--soil" />
            <p className="serif">All of it grown within <em>80&nbsp;km</em> of your table.</p>
            <Btn href="/fields">Walk all six fields</Btn>
          </div>
        </div>
        <div className="fields__bar" aria-hidden="true"><span /></div>
      </div>
    </section>
  );
}
