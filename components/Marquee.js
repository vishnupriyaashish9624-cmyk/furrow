const WORDS = ['Heirloom tomatoes', 'Stone-milled wheat', 'Wildflower honey', 'Rainbow chard', 'Strawberries', 'Purple carrots', 'Sweetcorn', 'Saved seed'];

/** Endless text band; GSAP (GsapEffects) drives the loop and scroll-velocity boost. */
export default function Marquee({ dir = 'left', tone = 'glass' }) {
  const row = WORDS.map((w) => (
    <span key={w} className="marquee__item">
      <span className="serif">{w}</span>
      <svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 28V14" /><path d="M16 16C16 9 11 5 5 5c0 7 5 11 11 11zM16 13c0-6 4-9 10-9 0 6-4 9-10 9z" /></svg>
    </span>
  ));
  return (
    <div className={`marquee marquee--${tone}`} data-dir={dir} aria-hidden="true">
      <div className="marquee__track">
        {row}
        {row}
      </div>
    </div>
  );
}
