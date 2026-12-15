// Import shared pieces.
import StatusPill from "../member-shared/StatusPill";
// Import helpers and texts.
import { formatDate } from "../../utils/formatDate";
import { formatPrice } from "../../utils/formatPrice";
import { dashboardText } from "../../data/member/dashboard";
// Import the shared table styles.
import { tableRowClass } from "../../constants/tableStyles";

// Read the labels of the log once.
const { prLabel, statusLabels, exercisesLabel, setsLabel } = dashboardText.logs;

// Colour tone of the status pill for every known status; unknown statuses use the quiet grey tone.
const statusTones = {
  completed: "success",
  in_progress: "warning",
  other: "muted",
};

// Pill that shows the status of a workout in words.
function StatusBadge({ status }) {
  // Fall back to the grey "other" pill for a status that has no label.
  const key = statusLabels[status] ? status : "other";
  return <StatusPill tone={statusTones[key]}>{statusLabels[key]}</StatusPill>;
}

// One recent workout, rendered as a table row on tablets and desktops and as a card on phones.
export default function LogRow({ log, variant }) {
  // Convert the local calendar date into a readable date.
  const date = formatDate(log.date);
  // Exercise and set counts; a count that is unknown is left out.
  const counts = [
    log.exercises !== null && exercisesLabel(log.exercises),
    log.sets !== null && setsLabel(log.sets),
  ]
    .filter(Boolean)
    .join(" · ");
  // Small neutral pill that marks a workout with a personal record.
  const prBadge = log.isPr ? (
    <StatusPill tone="neutral">{prLabel}</StatusPill>
  ) : null;

  // Render a mobile card when requested.
  if (variant === "card") {
    return (
      <li className="flex flex-col gap-1 rounded-xl bg-cream/70 p-2.5">
        <p className="text-[10px] font-bold text-gold-dark">
          {date}
          {log.time && <span> · {log.time}</span>}
        </p>
        <p className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
          {log.name}
          {prBadge}
        </p>
        {counts && <p className="text-[10.5px] text-muted">{counts}</p>}
        <p className="text-[10.5px] text-muted">
          {log.durationMinutes} mins · {formatPrice(log.tonnageKg)} kg
        </p>
        <div className="mt-0.5">
          <StatusBadge status={log.status} />
        </div>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowClass}>
      <td className="whitespace-nowrap py-1.5 pl-3 pr-2 text-muted">
        {date}
        {log.time && <span className="block text-[10.5px]">{log.time}</span>}
      </td>
      <td className="px-2 py-1.5">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <span
            aria-hidden="true"
            className="size-1.5 shrink-0 rounded-full bg-gold"
          />
          {log.name}
          {prBadge}
        </span>
        {counts && (
          <span className="block pl-3 text-[10.5px] text-muted">{counts}</span>
        )}
      </td>
      <td className="whitespace-nowrap px-2 py-1.5 text-muted">
        {log.durationMinutes} mins
      </td>
      <td className="whitespace-nowrap px-2 py-1.5 font-semibold">
        {formatPrice(log.tonnageKg)} kg
      </td>
      <td className="py-1.5 pl-2 pr-3 text-right">
        <StatusBadge status={log.status} />
      </td>
    </tr>
  );
}
