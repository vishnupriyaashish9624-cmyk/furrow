'use client';
import { useEffect, useRef, useState } from 'react';
import { live } from './data';
import { Chip, Scribble } from './ui';
import Scene3D from './Scene3D';

/** Counts up to `value` the first time it is on screen, then eases between later values. */
function Count({ value, decimals = 0, suffix = '' }) {
  const ref = useRef(null);
  const shown = useRef(0);
  const [seen, setSeen] = useState(false);
  const [txt, setTxt] = useState((0).toFixed(decimals));

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!seen) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = shown.current, to = value;
    if (reduce) { shown.current = to; setTxt(to.toFixed(decimals)); return; }
    const t0 = performance.now(), dur = from === 0 ? 1600 : 700;
    let raf;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur);
      const e = 1 - Math.pow(1 - k, 4);
      shown.current = from + (to - from) * e;
      setTxt(shown.current.toFixed(decimals));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, decimals]);

  return <span ref={ref} className="live__num" aria-hidden="true">{txt}{suffix}</span>;
}

export default function LiveFarm() {
  const [temp, setTemp] = useState(live.weather.temp);
  const [soil, setSoil] = useState(live.soil);
  const [harvest, setHarvest] = useState(live.harvest);

  // a gentle random walk so the dashboard feels alive (demo data)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = setInterval(() => {
      setTemp((t) => Math.round((t + (Math.random() - 0.4) * 0.6) * 10) / 10);
      setSoil((s) => s.map((x) => ({ ...x, moisture: Math.max(20, Math.min(60, x.moisture + Math.round((Math.random() - 0.5) * 2))) })));
      setHarvest((h) => h.map((x) => ({ ...x, kg: x.kg + (Math.random() < 0.6 ? Math.ceil(Math.random() * 3) : 0) })));
    }, 4000);
    return () => clearInterval(id);
  }, []);

  const total = harvest.reduce((n, x) => n + x.kg, 0);

  return (
    <section className="live section" id="live" aria-labelledby="live-title">
      <div className="wrap">
        <div className="sec-head">
          <Chip>Field 07 · Live from the farm</Chip>
          <h2 id="live-title" className="sec-title serif">
            This morning, <br />on <Scribble>the land.</Scribble>
          </h2>
          <p className="sec-lede">
            Sensors in every field report to the barn. Here is what the growers are looking at over their first coffee.
          </p>
        </div>

        <div className="live__grid">
          <article className="tile tile--weather" aria-label={`Weather: ${temp.toFixed(1)} degrees, ${live.weather.cond}`}>
            <div className="tile__top mono"><span><i className="pulse" aria-hidden="true" />Weather · live</span><span>Updated {live.updated}</span></div>
            <div className="tile__weather">
              <Scene3D model="thermometer" variant={temp} className="s3d--thermo" />
              <div>
                <p className="tile__big serif"><Count value={temp} decimals={1} /><sup>°C</sup></p>
                <p className="tile__note">{live.weather.cond}</p>
                <dl className="tile__facts mono">
                  <div><dt>Wind</dt><dd>{live.weather.wind} km/h</dd></div>
                  <div><dt>Rain (24h)</dt><dd>{live.weather.rain} mm</dd></div>
                </dl>
              </div>
            </div>
          </article>

          <article className="tile tile--soil" aria-label="Soil moisture by field">
            <div className="tile__top mono"><span>Soil moisture</span><span>Target 30–45%</span></div>
            <ul className="meters">
              {soil.map((s) => (
                <li key={s.field} aria-label={`${s.field}: ${s.moisture}%`}>
                  <span className="mono">{s.field}</span>
                  <span className="meter" aria-hidden="true"><i style={{ '--v': `${(s.moisture / 60) * 100}%` }} /></span>
                  <b className="serif"><Count value={s.moisture} suffix="%" /></b>
                </li>
              ))}
            </ul>
          </article>

          <article className="tile tile--harvest" aria-label={`Today's harvest: ${total} kilograms so far`}>
            <div className="tile__top mono"><span>Today&rsquo;s harvest</span><span>since 04:50</span></div>
            <p className="tile__big serif"><Count value={total} /><sup>kg</sup></p>
            <ul className="harvest">
              {harvest.map((h) => (
                <li key={h.what}><span>{h.what}</span><b className="mono"><Count value={h.kg} /> kg</b></li>
              ))}
            </ul>
          </article>
        </div>
      </div>
    </section>
  );
}
