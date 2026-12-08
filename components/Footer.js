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
          <div><span className="mono">Farm</span><a href="#fields">Fields</a><a href="#growers">Growers</a><a href="#calendar">Calendar</a></div>
          <div><span className="mono">Members</span><a href="#boxes">Boxes</a><a href="#shares">Shares</a><a href="#faq">FAQ</a></div>
          <div><span className="mono">Visit</span><a href="#faq">Open days</a><a href="#faq">Farm shop</a><a href="#faq">Contact</a></div>
        </div>
      </div>
      <Scene3D model="tractor" className="s3d--tractor" />
      <div className="footer__word serif" aria-hidden="true">Furrow</div>
      <div className="wrap footer__base mono"><span>© 2026 Furrow Farm Co-op</span><span>Grown on living soil</span></div>
    </footer>
  );
}
