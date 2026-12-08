'use client';
import { useEffect, useState } from 'react';
import { Logo, PlayIcon } from './ui';

const links = [
  ['#fields', 'Fields'],
  ['#boxes', 'Harvest boxes'],
  ['#growers', 'Growers'],
  ['#shares', 'Shares'],
  ['#faq', 'FAQ'],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <>
      <header className={`header${scrolled ? ' is-scrolled' : ''}`}>
        <Logo />
        <nav className="nav" aria-label="Main">
          <ul>
            {links.map(([h, l]) => (
              <li key={h}><a href={h}>{l}</a></li>
            ))}
          </ul>
        </nav>
        <a className="btn btn--dark btn--sm header__cta" href="#shares">
          <PlayIcon />Join the co-op
        </a>
        <button
          className={`burger${open ? ' is-open' : ''}`}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span />
        </button>
      </header>
      <div className={`mobile-nav${open ? ' is-open' : ''}`} aria-hidden={!open}>
        {links.map(([h, l]) => (
          <a key={h} href={h} onClick={() => setOpen(false)} className="serif">{l}</a>
        ))}
      </div>
    </>
  );
}
