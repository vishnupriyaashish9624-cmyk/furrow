'use client';
import { useEffect, useRef, useState } from 'react';
import { stats } from './data';
import { Chip } from './ui';
import Scene3D from './Scene3D';

function Count({ to, run }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!run) return;
    let raf;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 1600);
      setV(Math.round(to * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, to]);
  return <>{v.toLocaleString('en-US')}</>;
}

export default function Stats() {
  const ref = useRef(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setRun(true), { threshold: 0.3 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  return (
    <section className="stats" id="stats" ref={ref}>
      <div className="wrap">
        <Scene3D model="planet" className="s3d--planet" />
        <Chip variant="onaccent">Field 04 · By the numbers</Chip>
        <h2 className="sec-title serif reveal">Rooted in <br />the numbers.</h2>
        <div className="stats__grid">
          {stats.map((s, k) => (
            <div className="stat" key={s.label}>
              <div className="stat__top">
                <span className="mono">No. {String(k + 1).padStart(2, '0')}</span>
                <span className="tally serif">{s.tally}</span>
              </div>
              <p className="stat__num serif"><Count to={s.n} run={run} /><small>{s.suffix}</small></p>
              <p className="stat__lbl">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
