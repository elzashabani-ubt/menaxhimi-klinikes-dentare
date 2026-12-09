import { useAuth } from '../context/AuthContext.jsx';
import { ROLE_LABEL } from '../utils.js';

export default function Profile() {
  const { user } = useAuth();
  return (
    <div className="card">
      <h4>Profili im</h4>
      <p><b>Emri:</b> {user.full_name}</p>
      <p><b>Email:</b> {user.email}</p>
      <p><b>Roli:</b> {ROLE_LABEL[user.role]}</p>
    </div>
  );
}
