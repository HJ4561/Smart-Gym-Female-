// Import shared pieces.
import { Link } from 'react-router-dom';
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import StatusPill from '../member-shared/StatusPill';
// Import texts and constants.
import { coachDashboardText } from '../../data/coach/dashboard';
import { COACH_ROUTES } from '../../constants/routes';

// Build the time range of a class such as "18:00 - 19:00"; a class without an end time shows only its start, a class without times shows nothing.
function formatRange(item) {
  if (!item.startTime) return '';
  return item.endTime ? `${item.startTime} - ${item.endTime}` : item.startTime;
}

// Card with the classes the coach teaches today: name, time range, location, bookings and a "Paid" pill, and the link to the classes page.
export default function ClassesTodayCard({ classes }) {
  // Read the texts of the card.
  const { title, emptyMessage, linkLabel, bookedSuffix, paidLabel } = coachDashboardText.classes;

  // Render the heading, the rows or the empty text, and the link.
  return (
    <Reveal from="up" distance={30} duration={0.6} delay={0.08} className="h-full">
      <PanelCard as="section" aria-label={title} className="flex h-full flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
          <Link to={COACH_ROUTES.CLASSES} className="text-[10px] font-bold uppercase tracking-wide text-gold-deep underline underline-offset-4 decoration-gold-deep/60 transition-colors hover:decoration-gold-deep">
            {linkLabel}
          </Link>
        </div>
        {classes.length === 0 ? (
          <p className="py-4 text-center text-[11px] text-muted sm:text-xs">{emptyMessage}</p>
        ) : (
          <ul className="flex flex-col divide-y divide-gold-soft/50">
            {classes.map((item, index) => (
              <li key={item.id ?? index} className="flex items-center justify-between gap-2 py-2 text-[11px]">
                <div className="min-w-0">
                  <p className="truncate font-bold">{item.name}</p>
                  <p className="truncate text-muted">{[formatRange(item), item.location].filter(Boolean).join(' · ')}</p>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <span className="font-semibold">
                    {item.capacity === null ? item.booked : `${item.booked}/${item.capacity}`} {bookedSuffix}
                  </span>
                  {item.isPaid && <StatusPill tone="dark">{paidLabel}</StatusPill>}
                </div>
              </li>
            ))}
          </ul>
        )}
      </PanelCard>
    </Reveal>
  );
}
