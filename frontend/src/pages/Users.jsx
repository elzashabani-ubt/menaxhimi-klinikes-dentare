import CrudTable from '../components/CrudTable.jsx';
import { userApi } from '../api/services.js';
import { ROLE_LABEL } from '../utils.js';

const roleOptions = Object.entries(ROLE_LABEL).map(([value, label]) => ({ value, label }));

const fields = [
  { key: 'full_name', label: 'Emri i plotë *', required: true },
  { key: 'email', label: 'Email *', type: 'email', required: true },
  { key: 'phone', label: 'Telefoni' },
  { key: 'role', label: 'Roli *', type: 'select', options: roleOptions, required: true, default: 'receptionist' },
  { key: 'password', label: 'Fjalëkalimi * (min. 8 karaktere)', type: 'password', required: true, createOnly: true },
  { key: 'password', label: 'Fjalëkalim i ri (lëre bosh që të mos ndryshohet)', type: 'password', editOnly: true },
  { key: 'specialty', label: 'Specialiteti (për dentistët)', hint: 'Shfaqet te faqja publike, p.sh. Ortodont' },
  { key: 'photo_url', label: 'Foto (URL, opsionale)' },
  { key: 'bio', label: 'Përshkrim i shkurtër (për dentistët)', type: 'textarea' },
  { key: 'is_active', label: 'Llogari aktive', type: 'checkbox', default: 1, editOnly: true },
];

const columns = [
  { key: 'full_name', label: 'Përdoruesi', render: (r) => <b>{r.full_name}</b> },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Telefoni' },
  { key: 'role', label: 'Roli', render: (r) => <span className="badge confirmed">{ROLE_LABEL[r.role]}</span> },
  { key: 'specialty', label: 'Specialiteti' },
  { key: 'is_active', label: 'Statusi', render: (r) => <span className={`badge ${r.is_active ? 'completed' : 'cancelled'}`}>{r.is_active ? 'Aktiv' : 'Joaktiv'}</span> },
];

export default function Users() {
  return (
    <>
      <h1>Përdoruesit dhe rolet</h1>
      <CrudTable addLabel="Shto përdorues" api={userApi} columns={columns} fields={fields}
        searchKeys={['full_name', 'email', 'role', 'specialty']} searchPlaceholder="Kërko përdorues..." />
    </>
  );
}