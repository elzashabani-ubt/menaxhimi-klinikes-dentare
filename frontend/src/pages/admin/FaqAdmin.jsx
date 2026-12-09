import CrudTable from '../../components/CrudTable.jsx';
import { faqApi } from '../../api/services.js';

const fields = [
  { key: 'question', label: 'Pyetja *', required: true },
  { key: 'answer', label: 'Përgjigjja *', type: 'textarea', required: true },
  { key: 'sort_order', label: 'Renditja', type: 'number', default: 0 },
  { key: 'is_active', label: 'Shfaqet në faqe', type: 'checkbox', default: 1 },
];

const columns = [
  { key: 'question', label: 'Pyetja', render: (r) => <b>{r.question}</b> },
  { key: 'answer', label: 'Përgjigjja' },
  { key: 'sort_order', label: 'Renditja' },
  { key: 'is_active', label: 'Aktiv', render: (r) => <span className={`badge ${r.is_active ? 'completed' : 'cancelled'}`}>{r.is_active ? 'Po' : 'Jo'}</span> },
];

export default function FaqAdmin() {
  return (
    <>
      <h1>Pyetjet e shpeshta (FAQ)</h1>
      <CrudTable addLabel="Shto pyetje" api={{ ...faqApi, list: faqApi.listAll }}
        columns={columns} fields={fields} searchKeys={['question', 'answer']} />
    </>
  );
}
