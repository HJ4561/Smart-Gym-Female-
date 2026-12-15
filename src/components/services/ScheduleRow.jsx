// Import shared pieces.
import Button from "../ui/Button";
// Import helpers and constants.
import { cn } from "../../utils/cn";
import { ANCHORS } from "../../constants/routes";
// Import the shared table styles.
import { tableRowClass } from '../../constants/tableStyles';
import { t as tr_ } from '../../i18n/translate';

// Translate the remaining capacity into a readable label and a colour style.
function getSpotsInfo(spots) {
  // A class without spots is full and offers the waitlist.
  if (spots === 0)
    return {
      label: tr_("Full • Waitlist"),
      style: "bg-amber-50 text-amber-800",
      action: tr_("Join Waitlist"),
    };
  // Three spots or fewer are shown as urgent.
  if (spots <= 3)
    return {
      label: spots === 1 ? tr_("1 spot left!") : tr_(`${spots} spots left`),
      style: "bg-red-50 text-red-700",
      action: tr_("Book Class"),
    };
  // Everything else is comfortably available.
  return {
    label: tr_(`${spots} spots left`),
    style: "bg-emerald-50 text-emerald-700",
    action: tr_("Book Class"),
  };
}

// One class of the weekly schedule, rendered as a table row on desktop and a card on mobile.
export default function ScheduleRow({ item, variant }) {
  // Compute the capacity label and action text.
  const info = getSpotsInfo(item.spots);
  // Capacity pill reused by both layouts.
  const pill = (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-bold",
        info.style,
      )}
    >
      {info.label}
    </span>
  );
  // Booking button reused by both layouts.
  const action = (
    <Button
      to={ANCHORS.BOOKING_FORM}
      data-mascot="schedule-book"
      variant={item.spots === 0 ? "soft" : "primary"}
      size="xs"
    >
      {info.action}
    </Button>
  );

  // Render a mobile card when requested.
  if (variant === "card") {
    return (
      <li className="flex flex-col gap-1 rounded-xl bg-cream/70 p-2.5">
        <p className="text-[10px] font-bold text-gold-dark">{item.time}</p>
        <p className="text-xs font-bold">{item.name}</p>
        <p className="text-[10.5px] text-muted">
          {item.coach} · {item.focus}
        </p>
        <div className="mt-0.5 flex items-center justify-between gap-2">
          {pill}
          {action}
        </div>
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowClass}>
      <td className="whitespace-nowrap py-1.5 pl-3 pr-2 font-semibold">
        {item.time}
      </td>
      <td className="px-2 py-1.5 font-bold">{item.name}</td>
      <td className="px-2 py-1.5 text-muted">{item.coach}</td>
      <td className="px-2 py-1.5 text-muted">{item.focus}</td>
      <td className="px-2 py-1.5">{pill}</td>
      <td className="py-1.5 pl-2 pr-3 text-right">{action}</td>
    </tr>
  );
}
