import Link from 'next/link';
import { Logo } from './ui';
import Scene3D from './Scene3D';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer__top">
        <div>
          <Logo />
          <p className="footer__note">A regenerative farm collective. Grown slowly, picked at dawn.</p>
        </div>
        <div className="footer__cols">
          <div><span className="mono">Farm</span><Link href="/fields">Fields</Link><Link href="/growers">Growers</Link><Link href="/#calendar">Calendar</Link></div>
          <div><span className="mono">Members</span><Link href="/#boxes">Boxes</Link><Link href="/#shares">Shares</Link><Link href="/#faq">FAQ</Link></div>
          <div><span className="mono">Visit</span><Link href="/#live">Live from the farm</Link><Link href="/shop">Farm shop</Link><Link href="/#faq">Contact</Link></div>
        </div>
      </div>
      <Scene3D model="tractor" className="s3d--tractor" />
      <div className="footer__wordwrap">
        <p className="sr-only">Furrow</p>
        {/* the flat wordmark is the fallback; it fades once the 3D lettering is ready */}
        <div className="footer__word serif" aria-hidden="true">Furrow</div>
        <Scene3D model="furrow" className="s3d--furrow" />
      </div>
      <div className="wrap footer__base mono"><span>© 2026 Furrow Farm Co-op</span><span>Grown on living soil</span></div>
    </footer>
  );
}
