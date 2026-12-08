import { ViewTransition } from 'react';
import { growers, growerDetails, slug, u } from '@/components/data';
import { Btn, Chip, Scribble } from '@/components/ui';
import { morph, navSlide } from '@/components/transitions';

export const metadata = { title: 'Growers', description: 'Meet the six growers who own and tend the Furrow fields.' };

export default function GrowersPage() {
  return (
    <ViewTransition {...navSlide}>
      <main id="main" className="page">
        <section className="page-hero">
          <div className="wrap page-hero__head">
            <Chip>Furrow · The growers</Chip>
            <h1 className="page-title serif">The hands <br />in the <Scribble>soil.</Scribble></h1>
            <p className="sec-lede">Six growers, one co-op. Each owns a share of the farm and signs every box that leaves their field.</p>
          </div>
          <ul className="mosaic mosaic--tall wrap" aria-label="Growers">
            {growers.map((g) => (
              <li key={g.name}>
                <a className="mosaic__tile" href={`#${slug(g.name)}`}>
                  <ViewTransition name={`grower-${slug(g.name)}`} {...morph}>
                    <img src={u(g.img, 600)} alt={`${g.name}, ${g.role.toLowerCase()} grower`} />
                  </ViewTransition>
                  <span className="mosaic__label mono">{g.name}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="wrap people" aria-label="Grower profiles">
          {growers.map((g, i) => (
            <article key={g.name} id={slug(g.name)} className="person reveal">
              <div className="person__img"><img src={u(g.img, 700)} alt="" loading="lazy" /></div>
              <div className="person__body">
                <span className="label mono">{g.role}</span>
                <h2 className="serif">{g.name}</h2>
                <p className="mono person__meta">{growerDetails[i].field} · {g.since}</p>
                <blockquote className="serif">“{growerDetails[i].quote}”</blockquote>
              </div>
            </article>
          ))}
        </section>

        <section className="page-cta wrap">
          <p className="serif">Come and meet them on an open day.</p>
          <Btn href="/#faq">Open days &amp; visits</Btn>
        </section>
      </main>
    </ViewTransition>
  );
}
