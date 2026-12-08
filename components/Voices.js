import { voices, u } from './data';
import { Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

export default function Voices() {
  return (
    <section className="voices section" id="voices">
      <div className="wrap">
        <Scene3D model="basket" className="s3d--basket" />
        <Chip>Field 07 · Members</Chip>
        <h2 className="sec-title serif reveal">
          What members <br /><Scribble>cook with it.</Scribble>
        </h2>
        <div className="masonry">
          {voices.map((v) => (
            <article className="vcard reveal" key={v.name}>
              {v.img && (
                <div className="vcard__img curtain">
                  <img src={u(v.img, 700)} alt={v.label} loading="lazy" />
                  <span className="label mono"><i className="dot" />{v.label}</span>
                </div>
              )}
              <blockquote>“{v.q}”</blockquote>
              <span className="badge mono"><svg viewBox="0 0 16 16"><path d="M3 8l3 3 7-7" /></svg>{v.badge}</span>
              <footer>
                <span className="avatar">{v.name[0]}</span>
                <div><b>{v.name}</b><span className="mono">{v.meta}</span></div>
                <span className="stars" aria-label={`${v.stars} out of 5`}>{'★'.repeat(v.stars)}{'☆'.repeat(5 - v.stars)}</span>
              </footer>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
