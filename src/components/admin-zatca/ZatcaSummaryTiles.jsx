// Import shared pieces.
import StatCard from '../member-shared/StatCard';
// Import texts.
import { adminZatcaText } from '../../data/admin/zatca';

// The six counters in the order in which they are shown.
const ORDER = ['pending', 'late', 'rejected', 'reported', 'cleared', 'withWarnings'];
// The counters that have a status filter in the invoice log; "with warnings" has none, so its tile is not a button.
const FILTER_OF = { pending: 'pending', late: 'late', rejected: 'rejected', reported: 'reported', cleared: 'cleared' };

// The six counter tiles of the overview; a tile with a filter is a button that opens the invoice log with that status.
export default function ZatcaSummaryTiles({ summary, onOpenInvoices }) {
  // Read the texts of the tiles.
  const { tiles } = adminZatcaText.overview;

  // Render one tile per counter.
  return (
    <ul aria-label={tiles.label} className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
      {ORDER.map((key) => {
        const { label, icon } = tiles[key];
        const value = summary[key];
        // Late counters are marked softly and rejected counters strongly while they are above zero.
        const card = <StatCard label={label} icon={icon} value={value} danger={key === 'rejected' && value > 0} tinted={key === 'late' && value > 0} />;
        return (
          <li key={key} className="min-w-0">
            {FILTER_OF[key] ? (
              <button type="button" aria-label={`${label}: ${value}`} onClick={() => onOpenInvoices(FILTER_OF[key])} className="block w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold">
                {card}
              </button>
            ) : (
              card
            )}
          </li>
        );
      })}
    </ul>
  );
}
