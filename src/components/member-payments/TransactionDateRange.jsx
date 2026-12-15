// Import shared pieces.
import AdminField, { adminControlClass } from '../admin-shared/AdminField';
// Import texts.
import { paymentsText } from '../../data/member/payments';

// The two day fields of the transaction filters: only the transactions from the first day up to the last day, both included, are kept.
// The fields sit inside the row that the "Filters" button opens, next to the status and type dropdowns.
export default function TransactionDateRange({ ledger }) {
  // Read the texts of the range.
  const { dateGroupLabel, fromLabel, toLabel, dateOrderError } = paymentsText.ledger;

  // Render the two date fields and the explanation of an impossible range.
  return (
    <div role="group" aria-label={dateGroupLabel} className="grid grid-cols-2 items-end gap-2 sm:flex sm:flex-wrap">
      <AdminField id="transactions-from" rule={{ kind: 'date' }} label={fromLabel} className="sm:w-36">
        <input type="date" value={ledger.from} max={ledger.to || undefined} onChange={(event) => ledger.changeFrom(event.target.value)} className={adminControlClass} />
      </AdminField>
      <AdminField id="transactions-to" rule={{ kind: 'date' }} label={toLabel} className="sm:w-36">
        <input type="date" value={ledger.to} min={ledger.from || undefined} onChange={(event) => ledger.changeTo(event.target.value)} className={adminControlClass} />
      </AdminField>
      {ledger.rangeInvalid && (
        <p role="alert" className="col-span-2 text-[11px] font-medium text-red-600 sm:basis-full">
          {dateOrderError}
        </p>
      )}
    </div>
  );
}
