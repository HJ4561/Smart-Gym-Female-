// Import helpers.
import { formatZatcaDateTime } from '../../utils/buildZatcaModel';

// One line of the activity list: the action in words, a short line from its detail, who did it, on which device and when.
export default function ZatcaEventRow({ event }) {
  // Join the parts that are known.
  const meta = [event.actor, event.device, formatZatcaDateTime(event.createdAt)].filter(Boolean).join(' · ');

  // Render the line.
  return (
    <li className="flex flex-col gap-0.5 rounded-xl bg-alabaster/70 p-2.5 text-[11px]">
      <p className="text-xs font-extrabold">{event.actionLabel}</p>
      {event.detailLine && <p className="break-words text-muted">{event.detailLine}</p>}
      <p className="text-[10px] text-muted">{meta}</p>
    </li>
  );
}
