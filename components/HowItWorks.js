'use client';
import { useEffect, useRef, useState } from 'react';
import { steps, u } from './data';
import { Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

export default function HowItWorks() {
  const [a, setA] = useState(0);
  const refs = useRef([]);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setA(Number(e.target.dataset.step))),
      { rootMargin: '-45% 0px -45% 0px' }
    );
    refs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <section className="how section" id="how">
      <div className="wrap how__grid">
        <div>
          <Chip>Field 03 · How it works</Chip>
          <h2 className="sec-title serif reveal">
            Sow it. Grow it. <br /><Scribble>Get it picked.</Scribble>
          </h2>
          <ol className="steps" style={{ '--prog': `${((a + 1) / steps.length) * 100}%` }}>
            {steps.map((s, k) => (
              <li
                key={s.k}
                ref={(el) => (refs.current[k] = el)}
                data-step={k}
                className={`step${k === a ? ' is-active' : ''}${k < a ? ' is-done' : ''}`}
                onMouseEnter={() => setA(k)}
              >
                <span className="step__dot" />
                <span className="mono step__k">{s.k}</span>
                <h3 className="serif">{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
        </div>

        <div className="how__visual">
          <figure className="taped">
            <i className="tape tape--l" /><i className="tape tape--r" />
            <div className="how__frames curtain">
              {steps.map((s, k) => (
                <img key={s.img} className={k === a ? 'is-active' : ''} src={u(s.img, 900)} alt={s.title} loading="lazy" />
              ))}
              <span className="stamp mono"><i className="dot" /><b>Step {a + 1} · {steps[a].time}</b></span>
            </div>
            <figcaption className="mono"><span>{steps[a].k}</span><span>Field journal</span></figcaption>
          </figure>
          <Scene3D model="seedling" className="s3d--seedling" />
        </div>
      </div>
    </section>
  );
}
