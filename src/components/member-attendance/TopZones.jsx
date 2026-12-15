// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import ProgressMeter from "../member-shared/ProgressMeter";
// Import the texts.
import { attendanceText } from "../../data/member/attendance";

// Card that shows where the member checks in most often: the three most visited zones with their share and their check-in count.
export default function TopZones({ zones }) {
  // Read the texts and the icon of the card.
  const {
    icon: Icon,
    title,
    description,
    checkInsSuffix,
    emptyMessage,
  } = attendanceText.zones;

  // Render the heading and one bar per zone.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex items-start gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-9 shrink-0 place-items-center rounded-xl bg-cream text-lg text-gold-dark"
          >
            <Icon />
          </span>
          <div>
            <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
            <p className="text-[11px] text-muted">{description}</p>
          </div>
        </div>
        {zones.length === 0 ? (
          <p className="p-3 text-center text-[11px] text-muted sm:text-xs">
            {emptyMessage}
          </p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {zones.map((zone) => (
              <li key={zone.id} className="flex flex-col gap-1">
                <p className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold">
                    {zone.name}{" "}
                    <span className="font-normal text-muted">
                      · {zone.percent}%
                    </span>
                  </span>
                  <span className="rounded-full bg-alabaster px-2 py-0.5 text-[10px] font-bold">
                    {zone.count} {checkInsSuffix}
                  </span>
                </p>
                <ProgressMeter value={zone.percent} label={zone.name} />
              </li>
            ))}
          </ul>
        )}
      </PanelCard>
    </Reveal>
  );
}
