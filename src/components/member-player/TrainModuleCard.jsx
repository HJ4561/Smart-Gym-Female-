// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
// Import the texts and the routes.
import { playerText } from "../../data/member/player";
import { MEMBER_ROUTES } from "../../constants/routes";

// Strip at the bottom of the player: it explains that sets are logged in the Machine Guide and offers the Machine Guide and the logging of a workout.
// "Log workout" starts a workout named after the course; while one is already in progress it opens the Machine Guide directly.
export default function TrainModuleCard({ workout }) {
  // Read the texts and icons of the strip.
  const {
    icon: Icon,
    title,
    text,
    machineGuideLabel,
    logLabel,
    startingLabel,
    logIcon: LogIcon,
  } = playerText.training;

  // Render the icon and the text on the left and the two actions on the right; the actions stack on narrow screens.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-cream text-xl text-gold-dark"
          >
            <Icon />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">
              {text}
            </p>
          </div>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap lg:shrink-0">
          <Button to={MEMBER_ROUTES.MACHINE_GUIDE} variant="soft" size="sm">
            {machineGuideLabel}
          </Button>
          {workout.hasActive ? (
            <Button
              to={MEMBER_ROUTES.MACHINE_GUIDE}
              size="sm"
              icon={<LogIcon aria-hidden="true" />}
            >
              {logLabel}
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={!workout.checked || workout.busy}
              onClick={workout.start}
              icon={<LogIcon aria-hidden="true" />}
            >
              {workout.busy ? startingLabel : logLabel}
            </Button>
          )}
        </div>
      </PanelCard>
    </Reveal>
  );
}
