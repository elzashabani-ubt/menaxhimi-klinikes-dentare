import { useEffect, useState } from 'react';
import CrudTable from '../../components/CrudTable.jsx';
import { reviewApi, patientApi, authApi } from '../../api/services.js';

export default function ReviewsAdmin() {
  const [patients, setPatients] = useState([]);
  const [dentists, setDentists] = useState([]);

  useEffect(() => {
    patientApi.list().then(setPatients);
    authApi.dentists().then(setDentists);
  }, []);

  const fields = [
    { key: 'patient_id', label: 'Pacienti *', type: 'select', required: true,
      options: patients.map((p) => ({ value: p.id, label: `${p.first_name} ${p.last_name}` })) },
    { key: 'dentist_id', label: 'Dentisti *', type: 'select', required: true,
      options: dentists.map((d) => ({ value: d.id, label: d.full_name })) },
    { key: 'rating', label: 'Vlerësimi *', type: 'select', required: true,
      options: [5, 4, 3, 2, 1].map((n) => ({ value: n, label: '★'.repeat(n) })) },
    { key: 'comment', label: 'Komenti', type: 'textarea' },
    { key: 'is_public', label: 'Publik', type: 'checkbox', default: 1 },
  ];

  const columns = [
    { key: 'patient_name', label: 'Pacienti' },
    { key: 'dentist_name', label: 'Dentisti' },
    { key: 'rating', label: 'Vlerësimi', render: (r) => <span className="stars">{'★'.repeat(r.rating)}</span> },
    { key: 'comment', label: 'Komenti' },
    { key: 'is_public', label: 'Publik', render: (r) => <span className={`badge ${r.is_public ? 'completed' : 'cancelled'}`}>{r.is_public ? 'Po' : 'Jo'}</span> },
  ];

  return (
    <>
      <h1>Vlerësimet</h1>
      <CrudTable addLabel="Shto vlerësim" api={reviewApi} columns={columns} fields={fields}
        searchKeys={['patient_name', 'dentist_name', 'comment']} />
    </>
  );
}
