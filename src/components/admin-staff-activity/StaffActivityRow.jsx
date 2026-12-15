// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import InitialsBadge from '../admin-shared/InitialsBadge';
// Import texts and helpers.
import { adminStaffActivityText } from '../../data/admin/staffActivity';
import { describeRole } from '../../utils/buildStaffActivityModel';

// Grid shared by the heading row and the entries: stacked on phones, four columns on wide screens.
export const staffActivityGridClass = 'md:grid md:grid-cols-[9.5rem_minmax(0,12rem)_minmax(0,1fr)_9rem] md:items-center md:gap-3';

// One entry of the log: the moment, the person with the role, the action with the request method and path, and the area.
export default function StaffActivityRow({ entry }) {
  // Read the texts and the icons.
  const { methodTones, columns } = adminStaffActivityText;
  const { when: WhenIcon, area: AreaIcon } = columns.icons;

  // Render the entry as a card on phones and as a table row on wide screens.
  return (
    <li className={`${staffActivityGridClass} flex flex-col gap-1.5 rounded-2xl bg-white p-3 text-[11px] shadow-card md:rounded-none md:border-t md:border-charcoal/10 md:px-3 md:py-2.5 md:shadow-none`}>
      <span className="inline-flex items-center gap-1 text-muted">
        <WhenIcon aria-hidden="true" className="size-3.5 text-gold-deep md:hidden" />
        {entry.moment}
      </span>
      <span className="flex min-w-0 items-center gap-2">
        <InitialsBadge name={entry.actorName} className="size-7 text-[10px]" />
        <span className="flex min-w-0 flex-col">
          <span className="truncate font-bold">{entry.actorName}</span>
          {entry.actorRole && <span className="truncate text-[10px] text-muted">{describeRole(entry.actorRole)}</span>}
        </span>
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="break-words font-semibold">{entry.action}</span>
        {entry.path && (
          <span className="flex min-w-0 flex-wrap items-center gap-1 text-[10px] text-muted">
            {entry.method && <StatusPill tone={methodTones[entry.method] ?? 'muted'}>{entry.method}</StatusPill>}
            <span className="break-all font-mono">{entry.path}</span>
          </span>
        )}
      </span>
      <span className="inline-flex items-center gap-1 capitalize text-muted">
        <AreaIcon aria-hidden="true" className="size-3.5 text-gold-deep md:hidden" />
        {entry.area}
      </span>
    </li>
  );
}
