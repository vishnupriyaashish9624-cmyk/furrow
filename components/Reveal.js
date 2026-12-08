'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

/** Adds `is-in` to every `.reveal` element as it scrolls into view. */
export default function Reveal() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-in');
            io.unobserve(e.target);
          }
        }),
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal, .scribble').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);
  return null;
}
