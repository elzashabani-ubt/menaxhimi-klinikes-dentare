import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useSite } from '../context/SiteContext.jsx';

export default function PublicLayout() {
  const { user } = useAuth();
  const { settings: s } = useSite();
  const [open, setOpen] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setOpen(false); window.scrollTo(0, 0); }, [pathname]);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const whatsapp = s.phone.replace(/\D/g, '');

  return (
    <div className="site">
      <header className="site-nav">
        <Link to="/" className="logo">🦷 {s.clinic_name}</Link>
        <button className="burger" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
        <nav className={open ? 'open' : ''}>
          <NavLink to="/" end>Ballina</NavLink>
          <NavLink to="/services">Shërbimet</NavLink>
          <NavLink to="/about">Rreth nesh</NavLink>
          <NavLink to="/contact">Kontakti</NavLink>
          <div className="nav-actions-m">
            {user ? <Link to="/app" className="btn">Paneli</Link> : (
              <><Link to="/login" className="btn-outline">Hyr</Link><Link to="/signup" className="btn">Regjistrohu</Link></>
            )}
          </div>
        </nav>
        <div className="nav-actions">
          {user ? <Link to="/app" className="btn">Paneli</Link> : (
            <><Link to="/login" className="btn-outline">Hyr</Link><Link to="/signup" className="btn">Regjistrohu</Link></>
          )}
        </div>
      </header>

      <Outlet />

      <footer className="site-footer">
        <div className="footer-grid">
          <div>
            <h4>🦷 {s.clinic_name}</h4>
            <p>{s.tagline}</p>
            <div className="socials">
              {s.facebook_url && <a href={s.facebook_url} target="_blank" rel="noreferrer">Facebook</a>}
              {s.instagram_url && <a href={s.instagram_url} target="_blank" rel="noreferrer">Instagram</a>}
            </div>
          </div>
          <div>
            <h4>Lidhje</h4>
            <Link to="/services">Shërbimet</Link>
            <Link to="/about">Rreth nesh</Link>
            <Link to="/contact">Kontakti</Link>
            <Link to="/signup">Regjistrohu</Link>
          </div>
          <div>
            <h4>Kontakti</h4>
            <p>📍 {s.address}</p>
            <p>📞 {s.phone}</p>
            <p>✉️ {s.email}</p>
            <p>🕘 {s.hours}</p>
          </div>
        </div>
        <div className="copyright">© {new Date().getFullYear()} {s.clinic_name}. Të gjitha të drejtat e rezervuara.</div>
      </footer>

      {whatsapp.length >= 8 && (
        <a className="fab whatsapp" href={`https://wa.me/${whatsapp}`} target="_blank" rel="noreferrer" title="Na shkruaj në WhatsApp">💬</a>
      )}
      {showTop && <button className="fab top" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} title="Lart">↑</button>}
    </div>
  );
}