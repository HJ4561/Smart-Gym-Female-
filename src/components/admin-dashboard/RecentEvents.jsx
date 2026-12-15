// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
import EventRow from './EventRow';
// Import texts and helpers.
import { adminDashboardText } from '../../data/admin/dashboard';
import { cn } from '../../utils/cn';
// Import the shared table styles.
import { tableHeadRowClass } from '../../constants/tableStyles';

// Table of the latest events of the audit feed.
export default function RecentEvents({ events }) {
  // Read the texts of the card.
  const { eyebrow, title, badgeSuffix, columns, emptyMessage } = adminDashboardText.events;

  // Render the heading, the table for larger screens and the cards for phones.
  return (
    <Reveal from="left" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className={tableHeadRowClass}>{eyebrow}</p>
            <h2 className="text-base font-bold leading-tight sm:text-lg">{title}</h2>
          </div>
          <StatusPill tone="neutral">
            {events.length} {badgeSuffix}
          </StatusPill>
        </div>

        {events.length === 0 ? (
          <p className="rounded-xl bg-alabaster/70 p-4 text-center text-[10.5px] text-muted">{emptyMessage}</p>
        ) : (
          <>
            {/* Table layout for tablets and desktops. */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <caption className="sr-only">{title}</caption>
                <thead>
                  <tr className={tableHeadRowClass}>
                    {columns.map((column, index) => (
                      <th key={column} scope="col" className={cn('px-2 py-1.5', index === 0 && 'rounded-l-md pl-3', index === columns.length - 1 && 'rounded-r-md')}>
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <EventRow key={event.id} event={event} variant="row" />
                  ))}
                </tbody>
              </table>
            </div>
            {/* Card layout for phones. */}
            <ul className="flex flex-col gap-1.5 md:hidden">
              {events.map((event) => (
                <EventRow key={event.id} event={event} variant="card" />
              ))}
            </ul>
          </>
        )}
      </PanelCard>
    </Reveal>
  );
}
