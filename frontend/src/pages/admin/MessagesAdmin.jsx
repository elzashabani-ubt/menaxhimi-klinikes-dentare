import CrudTable from '../../components/CrudTable.jsx';
import { contactApi } from '../../api/services.js';
import { fmtDateTime } from '../../utils.js';

const columns = [
  { key: 'created_at', label: 'Data', render: (r) => fmtDateTime(r.created_at) },
  { key: 'name', label: 'Emri' },
  { key: 'email', label: 'Email' },
  { key: 'subject', label: 'Subjekti' },
  { key: 'message', label: 'Mesazhi' },
];

export default function MessagesAdmin() {
  return (
    <>
      <h1>Mesazhet nga faqja Kontakt</h1>
      <CrudTable api={contactApi} columns={columns} fields={[]} canAdd={false} canEdit={false}
        searchKeys={['name', 'email', 'subject', 'message']} />
    </>
  );
}
