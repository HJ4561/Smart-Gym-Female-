// Import the registrations page of the admin area, which already uses the endpoints of the front desk.
import AdminRegistrationsPage from '../admin/AdminRegistrationsPage';

// Website signups at the front desk: the same queue, filters and approve, reject and bulk approve actions as in the admin area.
export default function DeskRegistrationsPage() {
  return <AdminRegistrationsPage />;
}
