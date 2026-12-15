// Import shared pieces.
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { adminInboxText } from '../../data/admin/inbox';

// Date range filter of the inbox: two calendar fields that keep only the messages received from the first day up to the last day, both included.
// The fields sit inside the row that the "Filters" button opens.
export default function DateRangeFilter({ inbox }) {
  // Read the texts of the filter.
  const { groupLabel, fromLabel, toLabel, orderError } = adminInboxText.dateRange;

  // Render the two date fields and the explanation of an impossible range.
  return (
    <div role="group" aria-label={groupLabel} className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap">
      <AdminField id="inbox-date-from" rule={{ kind: 'date' }} label={fromLabel} className="sm:w-36">
        <input type="date" value={inbox.from} max={inbox.to || undefined} onChange={(event) => inbox.setFrom(event.target.value)} className={adminControlClass} />
      </AdminField>
      <AdminField id="inbox-date-to" rule={{ kind: 'date' }} label={toLabel} className="sm:w-36">
        <input type="date" value={inbox.to} min={inbox.from || undefined} onChange={(event) => inbox.setTo(event.target.value)} className={adminControlClass} />
      </AdminField>
      {inbox.rangeInvalid && (
        <p role="alert" className="col-span-2 text-[11px] font-medium text-red-600 sm:basis-full">
          {orderError}
        </p>
      )}
    </div>
  );
}
