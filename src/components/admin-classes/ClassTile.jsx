// Import shared pieces.
import StatusPill from "../member-shared/StatusPill";
// Import texts and helpers.
import { adminClassesText } from "../../data/admin/classes";
import { getInitials } from "../../utils/getInitials";
import { isFull } from "../../utils/classCapacity";
import { cn } from "../../utils/cn";
import { formatAdminPrice } from "../../utils/buildAdminClassModel";

// Shared look of the two small buttons of a tile.
const buttonClass =
  "inline-flex items-center gap-0.5 rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-muted transition-colors hover:text-charcoal";

// One class inside a timetable cell: name, trainer, booked spots with their state, the location and the roster button.
// The edit button appears only when the page passes an edit handler, so a read-only timetable shows the roster button alone.
export default function ClassTile({ item, onEdit, onRoster }) {
  // Read the texts and the icons of the tile.
  const { tile } = adminClassesText;
  const { editIcon: EditIcon, rosterIcon: RosterIcon } = tile;
  const full = isFull(item);

  // Pick the state of the spots: a paused class is labelled, a full class shows its waitlist when it is known, otherwise the class is open.
  const waitlistText =
    typeof item.waitlist === "number" && item.waitlist > 0
      ? ` (${item.waitlist} ${tile.waitlistSuffix})`
      : "";
  const state = item.paused
    ? { tone: "muted", text: tile.pausedLabel }
    : full
      ? { tone: "warning", text: `${tile.fullLabel}${waitlistText}` }
      : { tone: "success", text: tile.openLabel };
  // The spots text: booked and capacity, or only the capacity while the booked count is unknown; nothing without a capacity.
  const spots =
    typeof item.capacity !== "number"
      ? ""
      : typeof item.booked === "number"
        ? `${item.booked} / ${item.capacity}`
        : tile.capacityOnly(item.capacity);

  // Render the tile; paused classes are dimmed.
  return (
    <div
      className={cn(
        "flex h-full min-w-0 flex-col gap-1 rounded-2xl bg-gold-soft/60 p-2.5 text-left",
        item.paused && "opacity-60",
      )}
    >
      <p className="text-[11px] font-extrabold leading-tight">{item.name}</p>
      {item.trainerName ? (
        <p className="flex items-center gap-1 text-[10px] font-semibold">
          <span
            aria-hidden="true"
            className="grid size-4 shrink-0 place-items-center rounded-full bg-white text-[7px] font-bold text-gold-dark"
          >
            {getInitials(item.trainerName)}
          </span>
          <span className="truncate">{item.trainerName}</span>
        </p>
      ) : (
        <p className="text-[10px] font-semibold text-muted">{tile.noTrainer}</p>
      )}
      <p className="flex flex-wrap items-center gap-1 text-[10px]">
        {spots && <span className="font-extrabold">{spots}</span>}
        <StatusPill tone={state.tone} className="px-1.5 py-px text-[8px]">
          {state.text}
        </StatusPill>
        {item.isPaid && typeof item.pricePerSession === "number" && (
          <StatusPill tone="neutral" className="bg-gold px-1.5 py-px text-[8px] text-charcoal">
            {formatAdminPrice(item.pricePerSession)}
          </StatusPill>
        )}
      </p>
      {item.location && (
        <p className="text-[9px] font-bold uppercase tracking-wider text-muted">
          {item.location}
        </p>
      )}
      <div className="mt-0.5 flex flex-wrap items-center gap-1 print:hidden">
        {onEdit && (
          <button
            type="button"
            onClick={() => onEdit(item)}
            aria-label={`${tile.editLabel} ${item.name}`}
            className={buttonClass}
          >
            <EditIcon aria-hidden="true" className="size-3" />
            {tile.editLabel}
          </button>
        )}
        <button
          type="button"
          onClick={() => onRoster(item)}
          aria-label={`${tile.rosterLabel} ${item.name}`}
          className={buttonClass}
        >
          <RosterIcon aria-hidden="true" className="size-3" />
          {tile.rosterLabel}
        </button>
      </div>
    </div>
  );
}
