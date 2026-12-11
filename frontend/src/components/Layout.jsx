import { useEffect, useState } from 'react';
import { NavLink, Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABEL } from '../utils.js';
import Icon from './Icon.jsx';

// [rruga, ikona, emri, end]
const MENUS = {
  admin: [
    { section: null, items: [['/app', 'dashboard', 'Paneli', true]] },
    { section: 'ADMINISTRIMI', items: [['/app/reports', 'reports', 'Raportet'], ['/app/users', 'users', 'Përdoruesit'], ['/app/services', 'tooth', 'Shërbimet'], ['/app/invoices', 'receipt', 'Faturat'], ['/app/inventory', 'box', 'Inventari'], ['/app/reviews', 'star', 'Vlerësimet'], ['/app/messages', 'mail', 'Mesazhet']] },
    { section: 'KLINIKA', items: [['/app/prescriptions', 'clipboard', 'Recetat'], ['/app/patients', 'user', 'Pacientët'], ['/app/appointments', 'calendar', 'Terminet']] },
    { section: 'PËRMBAJTJA E FAQES', items: [['/app/settings', 'settings', 'Cilësimet'], ['/app/equipment', 'tool', 'Pajisjet'], ['/app/faq', 'faq', 'FAQ']] },
  ],
  receptionist: [
    { section: null, items: [['/app', 'dashboard', 'Paneli', true]] },
    { section: 'KLINIKA', items: [['/app/patients', 'user', 'Pacientët'], ['/app/appointments', 'calendar', 'Terminet'], ['/app/invoices', 'receipt', 'Faturat'], ['/app/services', 'tooth', 'Shërbimet'], ['/app/inventory', 'box', 'Inventari']] },
  ],
  dentist: [
    { section: null, items: [['/app', 'dashboard', 'Paneli', true]] },
    { section: 'KLINIKA', items: [['/app/prescriptions', 'clipboard', 'Recetat'], ['/app/patients', 'user', 'Pacientët'], ['/app/appointments', 'calendar', 'Terminet e mia']] },
  ],
  patient: [
    { section: null, items: [['/app', 'dashboard', 'Paneli', true]] },
    { section: 'LLOGARIA IME', items: [['/app/prescriptions', 'clipboard', 'Recetat e mia'], ['/app/appointments', 'calendar', 'Terminet e mia'], ['/app/invoices', 'receipt', 'Faturat e mia']] },
  ],
};

const TITLE = {
  admin: ['Paneli i administratorit', 'Kontroll i plotë i klinikës'],
  receptionist: ['Paneli i recepsionit', 'Termine, pacientë dhe pagesa'],
  dentist: ['Paneli i dentistit', 'Pacientët dhe terminet e tua'],
  patient: ['Llogaria ime', 'Menaxho vizitat e tua'],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const initials = user.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const menu = MENUS[user.role] || [];
  const [title, subtitle] = TITLE[user.role] || TITLE.patient;

  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <div className="app">
      {open && <div className="side-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="brand">
          <span className="brand-logo"><Icon name="tooth" size={20} /></span>
          <span>Denta Care</span>
        </div>
        <div className="role-pill"><Icon name="shield" size={14} /> {ROLE_LABEL[user.role]?.toUpperCase()}</div>
        <nav>
          {menu.map((group, i) => (
            <div key={i} className="nav-group">
              {group.section && <small className="nav-section">{group.section}</small>}
              {group.items.map(([to, icon, label, end]) => (
                <NavLink key={to} to={to} end={!!end}><Icon name={icon} size={19} /> {label}</NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bottom">
          <NavLink to="/app/profile"><Icon name="user" size={19} /> Profili im</NavLink>
          <Link to="/"><Icon name="globe" size={19} /> Faqja publike</Link>
          <a href="#logout" onClick={(e) => { e.preventDefault(); logout(); navigate('/login'); }}><Icon name="logout" size={19} /> Dil</a>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <button className="menu-btn" aria-label="Hap menunë" onClick={() => setOpen(true)}><Icon name="menu" size={22} /></button>
          <div className="topbar-title">
            <h3>{title}</h3>
            <small>{subtitle}</small>
          </div>
          <Link to="/app/profile" className="avatar-box">
            <div className="avatar">{initials}</div>
            <div><strong>{user.full_name}</strong><small>{ROLE_LABEL[user.role]}</small></div>
          </Link>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}