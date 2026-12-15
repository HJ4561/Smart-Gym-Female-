// Import shared pieces.
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { adminTrainerSessionsText } from '../../data/admin/trainerSessions';

// The two day fields of the booked sessions filter: only the sessions from the first day up to the last day, both included, are shown.
// The fields sit inside the row that the "Filters" button opens.
export default function SessionDateRange({ sessions }) {
  // Read the texts of the range.
  const { groupLabel, fromLabel, toLabel, orderError } = adminTrainerSessionsText.dateRange;

  // Render the two date fields and the explanation of an impossible range.
  return (
    <div role="group" aria-label={groupLabel} className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap">
      <AdminField id="admin-sessions-from" rule={{ kind: 'date' }} label={fromLabel} className="sm:w-36">
        <input type="date" value={sessions.from} max={sessions.to || undefined} onChange={(event) => sessions.setFrom(event.target.value)} className={adminControlClass} />
      </AdminField>
      <AdminField id="admin-sessions-to" rule={{ kind: 'date' }} label={toLabel} className="sm:w-36">
        <input type="date" value={sessions.to} min={sessions.from || undefined} onChange={(event) => sessions.setTo(event.target.value)} className={adminControlClass} />
      </AdminField>
      {sessions.rangeInvalid && (
        <p role="alert" className="col-span-2 text-[11px] font-medium text-red-600 sm:basis-full">
          {orderError}
        </p>
      )}
    </div>
  );
}
