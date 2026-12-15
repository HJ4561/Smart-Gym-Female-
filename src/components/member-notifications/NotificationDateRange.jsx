// Import shared pieces.
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { notificationsText } from '../../data/member/notifications';

// The two day fields of the notification filters: only the notifications from the first day up to the last day, both included, are listed.
// The fields sit inside the row that the "Filters" button opens, next to the other filters.
export default function NotificationDateRange({ from, to, rangeInvalid, onFromChange, onToChange }) {
  // Read the texts of the range.
  const { groupLabel, fromLabel, toLabel, orderError } = notificationsText.dateRange;

  // Render the two date fields and the explanation of an impossible range.
  return (
    <div role="group" aria-label={groupLabel} className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap">
      <AdminField id="notifications-from" rule={{ kind: 'date' }} label={fromLabel} className="sm:w-36">
        <input type="date" value={from} max={to || undefined} onChange={(event) => onFromChange(event.target.value)} className={adminControlClass} />
      </AdminField>
      <AdminField id="notifications-to" rule={{ kind: 'date' }} label={toLabel} className="sm:w-36">
        <input type="date" value={to} min={from || undefined} onChange={(event) => onToChange(event.target.value)} className={adminControlClass} />
      </AdminField>
      {rangeInvalid && (
        <p role="alert" className="col-span-2 text-[11px] font-medium text-red-600 sm:basis-full">
          {orderError}
        </p>
      )}
    </div>
  );
}
