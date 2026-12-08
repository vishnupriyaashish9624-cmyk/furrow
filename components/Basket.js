'use client';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import gsap from 'gsap';

const BasketCtx = createContext(null);
const KEY = 'furrow-basket';

/** Site-wide basket: persisted in localStorage, with a fly-to-header animation on add. */
export function BasketProvider({ children }) {
  const [items, setItems] = useState([]);
  const [announce, setAnnounce] = useState('');

  useEffect(() => {
    try { setItems(JSON.parse(localStorage.getItem(KEY)) || []); } catch { /* empty basket */ }
  }, []);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch { /* private mode */ }
  }, [items]);

  const commit = useCallback((p) => {
    setItems((list) => {
      const hit = list.find((x) => x.id === p.id);
      return hit ? list.map((x) => (x.id === p.id ? { ...x, qty: x.qty + 1 } : x)) : [...list, { id: p.id, name: p.name, price: p.price, img: p.img, qty: 1 }];
    });
    setAnnounce(`${p.name} added to your basket`);
  }, []);

  /** add(product, sourceElement?) – the source image flies into the header basket. */
  const add = useCallback((p, from) => {
    const target = document.querySelector('.basket-btn');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!from || !target || reduce) return commit(p);
    const a = from.getBoundingClientRect();
    const b = target.getBoundingClientRect();
    const ghost = from.cloneNode(true);
    ghost.removeAttribute('id');
    ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, {
      position: 'fixed', left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px`,
      margin: 0, zIndex: 9999, borderRadius: '16px', objectFit: 'cover', pointerEvents: 'none',
      boxShadow: '0 20px 50px rgba(0,0,0,0.35)', viewTransitionName: 'none',
    });
    document.body.appendChild(ghost);
    const dx = b.left + b.width / 2 - (a.left + a.width / 2);
    const dy = b.top + b.height / 2 - (a.top + a.height / 2);
    const s = Math.max(0.08, 36 / a.width);
    gsap.timeline({ onComplete: () => { ghost.remove(); commit(p); } })
      .to(ghost, { scale: 0.8, rotate: -6, duration: 0.18, ease: 'power2.out' })
      .to(ghost, { x: dx, duration: 0.75, ease: 'power2.inOut' }, 0.12)
      .to(ghost, { y: dy, duration: 0.75, ease: 'back.in(1.6)' }, 0.12)
      .to(ghost, { scale: s, rotate: 18, borderRadius: '50%', duration: 0.75, ease: 'power2.in' }, 0.12)
      .to(ghost, { autoAlpha: 0, duration: 0.15 }, 0.75);
  }, [commit]);

  const remove = useCallback((id) => setItems((l) => l.filter((x) => x.id !== id)), []);
  const count = items.reduce((n, x) => n + x.qty, 0);
  const total = items.reduce((n, x) => n + x.qty * x.price, 0);
  const value = useMemo(() => ({ items, count, total, add, remove }), [items, count, total, add, remove]);

  return (
    <BasketCtx.Provider value={value}>
      {children}
      <p className="sr-only" role="status" aria-live="polite">{announce}</p>
    </BasketCtx.Provider>
  );
}

export const useBasket = () => useContext(BasketCtx);
