// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
// Import the shared table styles.
import { tableRowTopClass } from '../../constants/tableStyles';

// One platform event, rendered as a table row on tablets and desktops and as a card on phones.
export default function EventRow({ event, variant }) {
  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="flex flex-col gap-1 rounded-xl bg-alabaster/70 p-2.5 text-[10.5px]">
        <div className="flex items-center justify-between gap-2">
          <p className="font-bold text-gold-dark">
            {event.time} · {event.node}
          </p>
          {event.status && <StatusPill tone={event.tone}>{event.status}</StatusPill>}
        </div>
        <p>{event.text}</p>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowTopClass}>
      <td className="whitespace-nowrap py-1.5 pl-3 pr-2 text-muted">{event.time}</td>
      <td className="px-2 py-1.5 font-bold">{event.node}</td>
      <td className="px-2 py-1.5">{event.text}</td>
      <td className="py-1.5 pl-2 pr-3">{event.status && <StatusPill tone={event.tone}>{event.status}</StatusPill>}</td>
    </tr>
  );
}
