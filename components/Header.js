'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo, PlayIcon } from './ui';
import { useBasket } from './Basket';
import Scene3D from './Scene3D';

const links = [
  ['/fields', 'Fields'],
  ['/#boxes', 'Harvest boxes'],
  ['/growers', 'Growers'],
  ['/shop', 'Shop'],
  ['/#faq', 'FAQ'],
];
// deeper pages slide forward, going home slides back
const types = (href) => (href.startsWith('/#') || href === '/' ? ['nav-back'] : ['nav-forward']);

export default function Header() {
  const [open, setOpen] = useState(false);
  const [bag, setBag] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { items, count, total, remove } = useBasket();
  const path = usePathname();
  const bagRef = useRef(null);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  useEffect(() => { setOpen(false); setBag(false); }, [path]);
  useEffect(() => {
    if (!bag) return;
    const off = (e) => { if (!bagRef.current?.contains(e.target)) setBag(false); };
    const esc = (e) => e.key === 'Escape' && setBag(false);
    document.addEventListener('pointerdown', off);
    document.addEventListener('keydown', esc);
    return () => { document.removeEventListener('pointerdown', off); document.removeEventListener('keydown', esc); };
  }, [bag]);

  const active = (h) => (h === path ? 'page' : undefined);

  return (
    <>
      <header className={`header${scrolled ? ' is-scrolled' : ''}`} style={{ viewTransitionName: 'site-header' }}>
        <Logo />
        <nav className="nav" aria-label="Main">
          <ul>
            {links.map(([h, l]) => (
              <li key={h}><Link href={h} transitionTypes={types(h)} aria-current={active(h)}>{l}</Link></li>
            ))}
          </ul>
        </nav>
        <div className="header__right" ref={bagRef}>
          <button
            type="button"
            className="basket-btn"
            aria-label={`Basket, ${count} ${count === 1 ? 'item' : 'items'}`}
            aria-expanded={bag}
            aria-controls="basket-pop"
            onClick={() => setBag((b) => !b)}
          >
            <Scene3D model="basketIcon" variant={count} className="s3d--basket-icon" />
            <span className="basket-btn__count mono" key={count}>{count}</span>
          </button>
          <div id="basket-pop" className={`basket-pop${bag ? ' is-open' : ''}`} hidden={!bag}>
            <p className="mono basket-pop__title">Your basket</p>
            {items.length === 0 ? (
              <p className="basket-pop__empty">Empty for now — the <Link href="/shop" transitionTypes={['nav-forward']}>farm shop</Link> is open.</p>
            ) : (
              <>
                <ul>
                  {items.map((x) => (
                    <li key={x.id}>
                      <span>{x.qty} × {x.name}</span>
                      <b className="mono">€{(x.qty * x.price).toFixed(2)}</b>
                      <button type="button" className="basket-pop__rm" aria-label={`Remove ${x.name}`} onClick={() => remove(x.id)}>×</button>
                    </li>
                  ))}
                </ul>
                <p className="basket-pop__total mono"><span>Total</span><b>€{total.toFixed(2)}</b></p>
              </>
            )}
          </div>
          <Link className="btn btn--dark btn--sm header__cta" href="/#shares" transitionTypes={['nav-back']}>
            <PlayIcon />Join the co-op
          </Link>
        </div>
        <button
          className={`burger${open ? ' is-open' : ''}`}
          type="button"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="mobile-nav"
          onClick={() => setOpen((o) => !o)}
        >
          <span /><span />
        </button>
      </header>
      <div id="mobile-nav" className={`mobile-nav${open ? ' is-open' : ''}`} aria-hidden={!open} inert={!open}>
        {links.map(([h, l]) => (
          <Link key={h} href={h} transitionTypes={types(h)} onClick={() => setOpen(false)} className="serif">{l}</Link>
        ))}
      </div>
    </>
  );
}
