import CrudTable from '../../components/CrudTable.jsx';
import { serviceApi } from '../../api/services.js';
import { fmtMoney } from '../../utils.js';

const fields = [
  { key: 'name', label: 'Emri *', required: true },
  { key: 'description', label: 'Përshkrimi', type: 'textarea' },
  { key: 'price', label: 'Çmimi (€) *', type: 'number', step: '0.01', min: 0, required: true, default: 0 },
  { key: 'duration_min', label: 'Kohëzgjatja (min) *', type: 'number', min: 5, required: true, default: 30 },
  { key: 'icon', label: 'Ikona (emoji)', default: '🦷' },
  { key: 'is_active', label: 'Aktiv', type: 'checkbox', default: 1 },
];

const columns = [
  { key: 'name', label: 'Emri' },
  { key: 'price', label: 'Çmimi', render: (r) => fmtMoney(r.price) },
  { key: 'duration_min', label: 'Kohëzgjatja (min)' },
  { key: 'is_active', label: 'Aktiv', render: (r) => <span className={`badge ${r.is_active ? 'completed' : 'cancelled'}`}>{r.is_active ? 'Po' : 'Jo'}</span> },
];

export default function ServicesAdmin() {
  return (
    <>
      <h1>Shërbimet</h1>
      <CrudTable addLabel="Shto shërbim" api={{ ...serviceApi, list: serviceApi.listAll }}
        columns={columns} fields={fields} searchKeys={['name']} searchPlaceholder="Kërko shërbime..." />
    </>
  );
}
