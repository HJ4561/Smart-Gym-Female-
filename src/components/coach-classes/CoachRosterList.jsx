// Import shared pieces.
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import texts and helpers.
import { coachClassesText } from '../../data/coach/classes';
import { adminClassesText } from '../../data/admin/classes';
import { formatSessionMoment } from '../../utils/formatSessionMoment';
import { formatDate } from '../../utils/formatDate';
import { formatAdminPrice } from '../../utils/buildAdminClassModel';

// One group of the roster (booked or waitlist); the waitlist shows the order of the list.
function RosterGroup({ title, entries, numbered = false }) {
  // Read the texts of the roster.
  const { roster } = coachClassesText;
  return (
    <section aria-label={title} className="flex flex-col gap-1.5">
      <h4 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
        {title} <span className="text-muted">({entries.length})</span>
      </h4>
      {entries.length === 0 ? (
        <p className="rounded-xl bg-alabaster/70 p-3 text-center text-[11px] text-muted">{roster.empty}</p>
      ) : (
        <ul className="flex flex-col gap-1.5">
          {entries.map((entry, index) => (
            <li key={entry.id ?? `${entry.memberId}-${index}`} className="flex flex-wrap items-center gap-2.5 rounded-xl bg-alabaster/70 p-2.5 text-[11px]">
              <InitialsBadge name={entry.name} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold">
                  {numbered && <span className="mr-1 text-muted">{roster.position(index)}</span>}
                  {entry.name}
                </p>
                <p className="break-all text-muted">{entry.email}</p>
              </div>
              {entry.since && <p className="text-muted">{formatSessionMoment(entry.since)}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

// Read-only roster of one class: the prices and dates of a paid class, the booked and waitlisted members and the paid sessions. There is no remove button.
export default function CoachRosterList({ model }) {
  // Read the texts of the paid summary.
  const { paid } = adminClassesText;
  const { item, booked, waitlist, paidSessions } = model;
  const session = formatAdminPrice(item.pricePerSession);
  const whole = formatAdminPrice(item.fullPrice);
  const offer = item.fullOffer;

  // Render the paid summary and the lists.
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {item.isPaid && (
        <div className="flex flex-col gap-0.5 text-[11px] text-muted">
          {session && <p>{paid.rosterPrices(session, whole)}</p>}
          {item.endsOn && <p>{paid.rosterDates(item.startsOn ? formatDate(item.startsOn) : '', formatDate(item.endsOn))}</p>}
          {offer && offer.sessions !== null && offer.until && <p className="font-semibold text-gold-dark">{paid.rosterOffer(offer.sessions, formatDate(offer.until))}</p>}
        </div>
      )}
      <RosterGroup title={coachClassesText.roster.booked} entries={booked} />
      <RosterGroup title={coachClassesText.roster.waitlist} entries={waitlist} numbered />
      {paidSessions.length > 0 && (
        <section aria-label={paid.sessionsTitle} className="flex flex-col gap-1.5">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{paid.sessionsTitle}</h4>
          <ul className="flex flex-col gap-1">
            {paidSessions.map((entry) => (
              <li key={entry.date} className="rounded-xl bg-alabaster/70 px-2.5 py-1.5 text-[11px]">
                {paid.sessionRow(formatDate(entry.date), entry.count)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
