// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
import ProgressMeter from "../member-shared/ProgressMeter";
// Import the texts.
import { dashboardText } from "../../data/member/dashboard";

// Card with the live load of the gym floor: the percentage, the member count, the load word and the busiest hours.
// Every line is shown only when the live data of the facility has it.
export default function FloorLoadCard({ facility }) {
  // Read the texts and the icon of the card.
  const {
    floorEyebrow,
    floorTitle,
    floorMembersSuffix,
    floorUnavailable,
    windowPrefix,
    windowIcon: WindowIcon,
  } = dashboardText.directives;

  // Render the heading, the load and the busiest hours.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard tinted className="flex h-full flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{floorEyebrow}</p>
          {/* The load word is shown only when the backend sends one. */}
          {facility?.occupancyZone && (
            <StatusPill tone="neutral" className="bg-gold">
              {facility.occupancyZone}
            </StatusPill>
          )}
        </div>
        <div>
          <h3 className="text-base font-extrabold leading-tight sm:text-lg">{floorTitle}</h3>
          {/* The member count is shown only when the capacity is known. */}
          {facility && facility.capacity > 0 && (
            <p className="text-[11px] text-muted">
              {facility.current} of {facility.capacity} {floorMembersSuffix}
            </p>
          )}
        </div>
        {facility ? (
          <>
            <p className="flex items-baseline gap-1.5">
              <span className="text-3xl font-extrabold leading-none">{facility.occupancyPercent}%</span>
            </p>
            <ProgressMeter value={facility.occupancyPercent} label={floorEyebrow} />
            {/* The peak window row is shown only when the backend knows the busiest hours. */}
            {facility.peakHours && (
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1.5">
                  <WindowIcon aria-hidden="true" className="size-4 shrink-0 text-gold-dark" />
                  <span>
                    {windowPrefix} <span className="font-bold">{facility.peakHours}</span>
                  </span>
                </span>
              </div>
            )}
          </>
        ) : (
          <p className="mt-auto rounded-xl bg-white p-2.5 text-[11px] text-muted">{floorUnavailable}</p>
        )}
      </PanelCard>
    </Reveal>
  );
}
