import Link from 'next/link';

export function Scribble({ children, light = false }) {
  return (
    <span className={`scribble${light ? ' scribble--light' : ''}`}>
      {children}
      <svg viewBox="0 0 220 24" preserveAspectRatio="none" aria-hidden="true">
        <path d="M3 15 C 40 6, 90 20, 130 11 S 200 8, 217 14" />
      </svg>
    </span>
  );
}

export function Chip({ children, variant = '' }) {
  return (
    <span className={`chip${variant ? ` chip--${variant}` : ''}`}>
      <i className="dot" />
      {children}
    </span>
  );
}

export function PlayIcon({ tone = 'accent' }) {
  return (
    <span className={`btn__ico btn__ico--${tone}`}>
      <svg viewBox="0 0 16 16"><path d="M5 3l7 5-7 5z" /></svg>
    </span>
  );
}

export function Btn({ href = '#', variant = 'dark', icon = 'accent', block, children, ...rest }) {
  const cls = `btn btn--${variant}${block ? ' btn--block' : ''}`;
  // routes go through <Link> so they get the view transition; in-page anchors stay plain
  if (href.startsWith('/'))
    return (
      <Link className={cls} href={href} transitionTypes={[href === '/' || href.startsWith('/#') ? 'nav-back' : 'nav-forward']} {...rest}>
        <PlayIcon tone={icon} />
        {children}
      </Link>
    );
  return (
    <a className={cls} href={href} {...rest}>
      <PlayIcon tone={icon} />
      {children}
    </a>
  );
}

export function Logo() {
  return (
    <Link className="logo" href="/" transitionTypes={['nav-back']} aria-label="Furrow home">
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M16 28V14" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M16 16C16 9 11 5 5 5c0 7 5 11 11 11zM16 13c0-6 4-9 10-9 0 6-4 9-10 9z" fill="var(--accent)" />
      </svg>
      <span className="serif">Furrow</span>
    </Link>
  );
}
