import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABEL } from '../utils.js';

const MENUS = {
  admin: [
    { section: null, items: [['/app', '📊', 'Paneli', true]] },
    { section: 'ADMINISTRIMI', items: [['/app/reports', '📈', 'Raportet'], ['/app/users', '👥', 'Përdoruesit'], ['/app/services', '🦷', 'Shërbimet'], ['/app/inventory', '📦', 'Inventari'], ['/app/reviews', '⭐', 'Vlerësimet'], ['/app/messages', '✉️', 'Mesazhet']] },
    { section: 'KLINIKA', items: [['/app/patients', '🧑‍🤝‍🧑', 'Pacientët'], ['/app/appointments', '📅', 'Terminet']] },
    { section: 'PËRMBAJTJA E FAQES', items: [['/app/settings', '⚙️', 'Cilësimet'], ['/app/equipment', '🛠', 'Pajisjet'], ['/app/faq', '❓', 'FAQ']] },
  ],
  receptionist: [
    { section: null, items: [['/app', '📊', 'Paneli', true]] },
    { section: 'KLINIKA', items: [['/app/patients', '🧑‍🤝‍🧑', 'Pacientët'], ['/app/appointments', '📅', 'Terminet'], ['/app/services', '🦷', 'Shërbimet'], ['/app/inventory', '📦', 'Inventari']] },
  ],
  dentist: [
    { section: null, items: [['/app', '📊', 'Paneli', true]] },
    { section: 'KLINIKA', items: [['/app/patients', '🧑‍🤝‍🧑', 'Pacientët'], ['/app/appointments', '📅', 'Terminet e mia']] },
  ],
  patient: [
    { section: 'LLOGARIA IME', items: [['/app/appointments', '📅', 'Terminet e mia']] },
  ],
};

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = user.full_name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();
  const menu = MENUS[user.role] || [];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">🦷 <span>Denta Care</span></div>
        <div className="role-pill">{ROLE_LABEL[user.role]?.toUpperCase()}</div>
        <nav>
          {menu.map((group, i) => (
            <div key={i} className="nav-group">
              {group.section && <small className="nav-section">{group.section}</small>}
              {group.items.map(([to, icon, label, end]) => (
                <NavLink key={to} to={to} end={!!end}>{icon} {label}</NavLink>
              ))}
            </div>
          ))}
        </nav>
        <div className="side-bottom">
          <NavLink to="/app/profile">👤 Profili im</NavLink>
          <Link to="/">🌐 Faqja publike</Link>
          <a href="#logout" onClick={(e) => { e.preventDefault(); logout(); navigate('/login'); }}>↩ Dil</a>
        </div>
      </aside>
      <div className="main">
        <header className="topbar">
          <div>
            <h3>{user.role === 'patient' ? 'Llogaria ime' : `Paneli i ${user.role === 'admin' ? 'administratorit' : 'stafit'}`}</h3>
            <small>{user.role === 'patient' ? 'Menaxho vizitat e tua' : 'Kontroll i plotë i klinikës'}</small>
          </div>
          <div className="avatar-box">
            <div className="avatar">{initials}</div>
            <div><strong>{user.full_name}</strong><small>{ROLE_LABEL[user.role]}</small></div>
          </div>
        </header>
        <main className="content"><Outlet /></main>
      </div>
    </div>
  );
}
