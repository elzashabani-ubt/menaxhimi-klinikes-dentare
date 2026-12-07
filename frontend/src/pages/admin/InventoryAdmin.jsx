import CrudTable from '../../components/CrudTable.jsx';
import { inventoryApi } from '../../api/services.js';
import { fmtMoney } from '../../utils.js';
import { useAuth } from '../../context/AuthContext.jsx';

const fields = [
  { key: 'name', label: 'Emri *', required: true },
  { key: 'category', label: 'Kategoria' },
  { key: 'quantity', label: 'Sasia *', type: 'number', min: 0, required: true, default: 0 },
  { key: 'reorder_level', label: 'Niveli i porosisë *', type: 'number', min: 0, required: true, default: 0 },
  { key: 'unit_price', label: 'Çmimi për njësi (€) *', type: 'number', step: '0.01', min: 0, required: true, default: 0 },
];

const columns = [
  { key: 'name', label: 'Emri' },
  { key: 'category', label: 'Kategoria' },
  { key: 'quantity', label: 'Sasia', render: (r) => (
    <>{r.quantity} {r.quantity <= r.reorder_level && <span className="badge cancelled">Stok i ulët</span>}</>
  ) },
  { key: 'reorder_level', label: 'Porosit në' },
  { key: 'unit_price', label: 'Çmimi', render: (r) => fmtMoney(r.unit_price) },
];

export default function InventoryAdmin() {
  const { user } = useAuth();
  return (
    <>
      <h1>Inventari</h1>
      <CrudTable addLabel="Shto artikull" api={inventoryApi} columns={columns} fields={fields}
        searchKeys={['name', 'category']} searchPlaceholder="Kërko në inventar..." canDelete={user.role === 'admin'} />
    </>
  );
}
