// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatusPill from '../member-shared/StatusPill';
import AttentionItem from './AttentionItem';
// Import texts.
import { adminInsightsText } from '../../data/admin/insights';

// List of the items that need attention, already sorted by priority.
export default function AttentionList({ items }) {
  // Read the texts of the section.
  const { title, itemsSuffix, note, emptyMessage } = adminInsightsText.attention;

  // Render the heading and the rows, or the empty text when nothing waits.
  return (
    <section aria-labelledby="attention-title" className="flex flex-col gap-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h2 id="attention-title" className="text-base font-extrabold sm:text-lg">
            {title}
          </h2>
          <StatusPill tone="neutral">
            {items.length} {itemsSuffix}
          </StatusPill>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{note}</p>
      </div>
      {items.length === 0 ? (
        <p className="rounded-2xl bg-white p-4 text-center text-[11px] text-muted shadow-card sm:text-xs">{emptyMessage}</p>
      ) : (
        <Reveal from="up" distance={30} duration={0.6}>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <AttentionItem key={item.id} item={item} />
            ))}
          </ul>
        </Reveal>
      )}
    </section>
  );
}
