import { ViewTransition } from 'react';
import { fields, fieldDetails, growers, slug, u } from '@/components/data';
import { Btn, Chip, Scribble } from '@/components/ui';
import { morph, navSlide } from '@/components/transitions';
import FarmMap from '@/components/FarmMap';

export const metadata = { title: 'The fields', description: 'Six regenerative fields, each tended by one grower.' };

export default function FieldsPage() {
  return (
    <ViewTransition {...navSlide}>
      <main id="main" className="page">
        <section className="page-hero">
          <div className="wrap page-hero__head">
            <Chip>Furrow · The six fields</Chip>
            <h1 className="page-title serif">Six fields. <br />One <Scribble>living soil.</Scribble></h1>
            <p className="sec-lede">Every field has a grower, a rotation and a soil we have been feeding for years. Pick one to walk it.</p>
          </div>
          <ul className="mosaic wrap" aria-label="Fields">
            {fields.map((f, i) => (
              <li key={f.name}>
                <a className="mosaic__tile" href={`#${slug(f.name)}`}>
                  <ViewTransition name={`field-${slug(f.name)}`} {...morph}>
                    <img src={u(f.img, 700)} alt={`${f.name} field`} />
                  </ViewTransition>
                  <span className="mosaic__label mono">{String(i + 1).padStart(2, '0')} · {f.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        {fields.map((f, i) => {
          const d = fieldDetails[i];
          return (
            <section key={f.name} id={slug(f.name)} className={`frow wrap${i % 2 ? ' frow--flip' : ''}`} aria-labelledby={`f-${slug(f.name)}`}>
              <div className="frow__img reveal"><img src={u(f.img, 1100)} alt={`The ${f.name.toLowerCase()} field in season`} loading="lazy" /></div>
              <div className="frow__body reveal">
                <span className="mono frow__no">Field {String(i + 1).padStart(2, '0')} / 06</span>
                <h2 id={`f-${slug(f.name)}`} className="sec-title serif">{f.name}</h2>
                <p className="frow__note">{d.note}</p>
                <dl className="frow__facts mono">
                  <div><dt>Area</dt><dd>{d.acres} acres</dd></div>
                  <div><dt>Soil</dt><dd>{d.soil}</dd></div>
                  <div><dt>Grower</dt><dd>{growers[i].name}</dd></div>
                </dl>
                <ul className="frow__crops" aria-label={`Grown in ${f.name}`}>
                  {d.crops.map((c) => <li key={c} className="mono">{c}</li>)}
                </ul>
              </div>
            </section>
          );
        })}

        <FarmMap compact />
        <section className="page-cta wrap">
          <p className="serif">Taste the fields this week.</p>
          <Btn href="/shop">Visit the farm shop</Btn>
        </section>
      </main>
    </ViewTransition>
  );
}
