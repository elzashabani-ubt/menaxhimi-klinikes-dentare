import { Link } from 'react-router-dom';

export default function AuthShell({ icon, title, subtitle, headline, text, bullets = [], children, footer }) {
  return (
    <div className="auth">
      <div className="auth-left">
        <Link to="/" className="auth-brand">🦷 DentaCare</Link>
        <div>
          <h2>{headline}</h2>
          <p>{text}</p>
          <ul>{bullets.map((b) => <li key={b}>✔ {b}</li>)}</ul>
        </div>
      </div>
      <div className="auth-right">
        <div className="auth-box">
          <div className="auth-icon">{icon}</div>
          <h2>{title}</h2>
          <p className="muted-l">{subtitle}</p>
          {children}
          <p className="auth-footer">{footer}</p>
        </div>
      </div>
    </div>
  );
}
