import { useState } from 'react';
import { NavLink, Link, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function PublicLayout() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);
  return <div className="site">
    <div className="top-strip"><span>✦ Kujdes dentar me standarde moderne</span><span>☎ +383 44 000 000　·　Hën–Sht: 08:00–20:00</span></div>
    <header className="site-nav">
      <Link to="/" className="logo" onClick={closeMenu}><span className="logo-mark">✚</span><span>Denta<strong>Care</strong><small>SMILE WITH CONFIDENCE</small></span></Link>
      <button className="mobile-menu-btn" aria-label="Hap menynë" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? '✕' : '☰'}</button>
      <nav className={menuOpen ? 'open' : ''}><NavLink to="/" end onClick={closeMenu}>Ballina</NavLink><NavLink to="/services" onClick={closeMenu}>Shërbimet</NavLink><NavLink to="/about" onClick={closeMenu}>Rreth nesh</NavLink><NavLink to="/contact" onClick={closeMenu}>Kontakti</NavLink></nav>
      <div className="nav-actions">{user ? <Link to="/app" className="btn">Paneli im ↗</Link> : <><Link to="/login" className="nav-login">Hyr</Link><Link to="/signup" className="btn">Rezervo termin ↗</Link></>}</div>
    </header>
    <Outlet />
    <footer className="site-footer"><div className="footer-main">
      <div className="footer-brand"><Link to="/" className="logo"><span className="logo-mark">✚</span><span>Denta<strong>Care</strong><small>SMILE WITH CONFIDENCE</small></span></Link><p>Kujdes i përkushtuar, teknologji moderne dhe buzëqeshje që zgjasin.</p></div>
      <div><h4>Eksploro</h4><Link to="/">Ballina</Link><Link to="/services">Shërbimet</Link><Link to="/about">Rreth nesh</Link><Link to="/contact">Kontakti</Link></div>
      <div><h4>Na kontakto</h4><span>📍 Podujevë, Kosovë</span><span>☎ +383 44 000 000</span><span>✉ info@dentacare.com</span></div>
      <div><h4>Orari i punës</h4><span>Hënë – Premte　<b>08:00 – 20:00</b></span><span>E shtunë　<b>09:00 – 16:00</b></span><span>E diel　<b>Mbyllur</b></span></div>
    </div><div className="footer-bottom">© {new Date().getFullYear()} DentaCare. Të gjitha të drejtat e rezervuara.<span>Ndërtuar me kujdes për buzëqeshjen tuaj ♥</span></div></footer>
  </div>;
}
