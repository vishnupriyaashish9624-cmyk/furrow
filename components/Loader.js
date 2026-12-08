'use client';
import { useEffect, useState } from 'react';

const MSGS = ['Turning the soil…', 'Sowing the rows…', 'Waiting for rain…', 'The first harvest is ready'];

export default function Loader() {
  const [n, setN] = useState(0);
  const [gone, setGone] = useState(false);

  useEffect(() => {
    // client-side navigation back home: the farm has already loaded once
    if (window.__loaderDone) { setGone(true); return; }
    document.body.classList.add('is-loading');
    let v = 0;
    const id = setInterval(() => {
      v = Math.min(100, v + Math.ceil(Math.random() * 7));
      setN(v);
      if (v >= 100) {
        clearInterval(id);
        setTimeout(finish, 350);
      }
    }, 45);
    function finish() {
      if (window.__loaderDone) return;
      setGone(true);
      document.body.classList.remove('is-loading');
      window.__loaderDone = true;
      window.dispatchEvent(new Event('loader:done'));
    }
    window.__skipLoader = () => {
      clearInterval(id);
      setN(100);
      finish();
    };
    return () => clearInterval(id);
  }, []);

  const msg = MSGS[Math.min(MSGS.length - 1, Math.floor(n / 26))];

  return (
    <div className={`loader${gone ? ' is-done' : ''}`} role="status" aria-label="Furrow · Loading">
      <div className="loader__top">
        <span className="mono">Season 00 · Breaking ground</span>
        <button className="loader__skip mono" type="button" onClick={() => window.__skipLoader?.()}>
          Skip
        </button>
      </div>
      <div className="loader__mid">
        <svg className="loader__sprout" viewBox="0 0 120 160" aria-hidden="true" style={{ '--p': n / 100 }}>
          <path className="ls-ground" d="M8 150 H112" />
          <path className="ls-stem" pathLength="1" d="M60 150 C60 120 58 95 60 60" />
          <path className="ls-leaf ls-leaf--l" d="M60 92 C40 92 24 80 20 58 C42 58 58 70 60 92 Z" />
          <path className="ls-leaf ls-leaf--r" d="M60 72 C62 50 78 36 102 34 C100 58 84 70 60 72 Z" />
        </svg>
        <p className="loader__msg serif">{msg}</p>
      </div>
      <div className="loader__bottom">
        <span className="mono">Loading</span>
        <span className="loader__count serif">{String(n).padStart(3, '0')}</span>
      </div>
      <div className="loader__bar">
        <span style={{ width: `${n}%` }} />
      </div>
    </div>
  );
}
