// Import shared pieces.
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { adminStaffActivityText } from '../../data/admin/staffActivity';

// The two day fields of the staff activity filter: only the entries from the first day up to the last day, both included, are listed.
export default function StaffActivityDateRange({ from, to, rangeInvalid, onFromChange, onToChange }) {
  // Read the texts of the range.
  const { groupLabel, fromLabel, toLabel, orderError } = adminStaffActivityText.filters.day;

  // Render the two date fields and the explanation of an impossible range.
  return (
    <div role="group" aria-label={groupLabel} className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap">
      <AdminField id="staff-activity-from" rule={{ kind: 'date' }} label={fromLabel} className="sm:w-36">
        <input type="date" value={from} max={to || undefined} onChange={(event) => onFromChange(event.target.value)} className={adminControlClass} />
      </AdminField>
      <AdminField id="staff-activity-to" rule={{ kind: 'date' }} label={toLabel} className="sm:w-36">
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
