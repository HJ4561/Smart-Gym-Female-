// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
// Import the class merging helper.
import { cn } from '../../utils/cn';
// Import the shared table styles.
import { tableRowTopClass } from '../../constants/tableStyles';

// Pill tone of a visit: a visit that is still open is highlighted, every other visit is shown as finished.
const toneOf = (visit) => (visit.statusType === 'active' ? 'warning' : 'success');

// One visit of the ledger, rendered as a table row on tablets and desktops and as a card on phones; every text is prepared by the backend.
export default function LedgerRow({ visit, variant }) {
  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-1 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold">{visit.date}</p>
          <StatusPill tone={toneOf(visit)}>{visit.status}</StatusPill>
        </div>
        <p className="text-muted">
          {visit.entry} – <span className={cn(visit.exitActive && 'font-bold text-gold-deep')}>{visit.exit}</span> · <span className={cn('font-bold', visit.durationActive ? 'text-gold-deep' : 'text-charcoal')}>{visit.duration}</span>
        </p>
        <p className="text-muted">{visit.zones}</p>
        <p className="font-bold text-gold-deep">{visit.reps}</p>
        <p className="text-muted">{visit.volume}</p>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowTopClass}>
      <td className="py-1.5 pl-3 pr-2">
        <span className="block font-bold">{visit.date}</span>
        <StatusPill tone={toneOf(visit)} className="mt-1">
          {visit.status}
        </StatusPill>
      </td>
      <td className="whitespace-nowrap px-2 py-1.5 text-muted">{visit.entry}</td>
      <td className={cn('whitespace-nowrap px-2 py-1.5', visit.exitActive ? 'font-bold text-gold-deep' : 'text-muted')}>{visit.exit}</td>
      <td className={cn('whitespace-nowrap px-2 py-1.5 font-bold', visit.durationActive && 'text-gold-deep')}>{visit.duration}</td>
      <td className="px-2 py-1.5 text-muted">{visit.zones}</td>
      <td className="py-1.5 pl-2 pr-3">
        <span className="block font-bold text-gold-deep">{visit.reps}</span>
        <span className="block text-muted">{visit.volume}</span>
      </td>
    </tr>
  );
}
