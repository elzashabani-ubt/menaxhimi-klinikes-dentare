import CrudTable from '../components/CrudTable.jsx';
import { patientApi } from '../api/services.js';
import { useAuth } from '../context/AuthContext.jsx';

const fields = [
  { key: 'first_name', label: 'Emri *', required: true },
  { key: 'last_name', label: 'Mbiemri *', required: true },
  { key: 'date_of_birth', label: 'Data e lindjes', type: 'date' },
  { key: 'gender', label: 'Gjinia', type: 'select', options: [{ value: 'M', label: 'Mashkull' }, { value: 'F', label: 'Femër' }] },
  { key: 'phone', label: 'Telefoni' },
  { key: 'email', label: 'Email', type: 'email' },
  { key: 'address', label: 'Adresa' },
  { key: 'medical_notes', label: 'Shënime mjekësore (alergji, sëmundje...)', type: 'textarea' },
];

const columns = [
  { key: 'name', label: 'Pacienti', render: (r) => <b>{r.first_name} {r.last_name}</b> },
  { key: 'phone', label: 'Telefoni' },
  { key: 'email', label: 'Email' },
  { key: 'date_of_birth', label: 'Data e lindjes' },
  { key: 'user_id', label: 'Llogari online', render: (r) => <span className={`badge ${r.user_id ? 'completed' : 'pending'}`}>{r.user_id ? 'Po' : 'Jo'}</span> },
];

export default function Patients() {
  const { user } = useAuth();
  return (
    <>
      <h1>Pacientët</h1>
      <CrudTable addLabel="Shto pacient" api={patientApi} columns={columns} fields={fields}
        searchKeys={['first_name', 'last_name', 'phone', 'email']} searchPlaceholder="Kërko pacient (emër, telefon, email)..."
        canDelete={user.role === 'admin'} />
    </>
  );
}