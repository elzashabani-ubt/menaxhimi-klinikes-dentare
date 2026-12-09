import CrudTable from '../../components/CrudTable.jsx';
import { equipmentApi } from '../../api/services.js';

const fields = [
  { key: 'title', label: 'Titulli *', required: true },
  { key: 'description', label: 'Përshkrimi', type: 'textarea' },
  { key: 'icon', label: 'Ikona (emoji)', default: '🦷' },
  { key: 'image_url', label: 'Foto (URL, opsionale)', hint: 'Nëse e lë bosh, shfaqet ikona.' },
  { key: 'sort_order', label: 'Renditja', type: 'number', default: 0, hint: 'Numri më i vogël shfaqet i pari.' },
  { key: 'is_active', label: 'Shfaqet në faqe', type: 'checkbox', default: 1 },
];

const columns = [
  { key: 'image', label: '', render: (r) => (r.image_url ? <img className="thumb" src={r.image_url} alt="" /> : <span className="thumb emoji">{r.icon}</span>) },
  { key: 'title', label: 'Titulli', render: (r) => <b>{r.title}</b> },
  { key: 'description', label: 'Përshkrimi' },
  { key: 'sort_order', label: 'Renditja' },
  { key: 'is_active', label: 'Aktiv', render: (r) => <span className={`badge ${r.is_active ? 'completed' : 'cancelled'}`}>{r.is_active ? 'Po' : 'Jo'}</span> },
];

export default function EquipmentAdmin() {
  return (
    <>
      <h1>Pajisjet (faqja publike)</h1>
      <CrudTable addLabel="Shto pajisje" api={{ ...equipmentApi, list: equipmentApi.listAll }}
        columns={columns} fields={fields} searchKeys={['title', 'description']} />
    </>
  );
}
