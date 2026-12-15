// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import { MemberPageTitle } from "../member-shared/MemberPageHeader";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import the texts and the routes.
import { playerText } from "../../data/member/player";
import { MEMBER_ROUTES } from "../../constants/routes";

// Banner on top of the player: the state of the curriculum, the title of the course with its week and lesson line, and the button that starts a workout.
// While a workout is already in progress the button continues it in the Machine Guide instead.
export default function PlayerHero({
  title,
  description,
  pattern,
  completed,
  workout,
}) {
  // Read the texts and the icon of the banner.
  const {
    liveLabel,
    completeLabel,
    curriculumLabel,
    startLabel,
    startingLabel,
    continueLabel,
    startIcon: StartIcon,
  } = playerText.hero;

  // Render the badges and the title on the left and the action on the right.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard
        as="header"
        className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <StatusPill tone={completed ? "success" : "neutral"}>
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-current"
              />
              {completed ? completeLabel : liveLabel}
            </StatusPill>
            <span aria-hidden="true" className="text-[10px] text-muted">
              /
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {completed ? curriculumLabel : pattern || curriculumLabel}
            </span>
          </div>
          <MemberPageTitle
            title={title}
            highlight={title.split(" ").slice(-1)[0]}
            description={description}
            titleId={playerText.header.titleId}
          />
        </div>
        <div className="flex shrink-0 flex-col items-stretch gap-1.5 sm:items-end">
          {workout.hasActive ? (
            <Button
              to={MEMBER_ROUTES.MACHINE_GUIDE}
              size="sm"
              icon={<StartIcon aria-hidden="true" />}
            >
              {continueLabel}
            </Button>
          ) : (
            <Button
              type="button"
              size="sm"
              disabled={!workout.checked || workout.busy}
              onClick={workout.start}
              icon={<StartIcon aria-hidden="true" />}
            >
              {workout.busy ? startingLabel : startLabel}
            </Button>
          )}
          {/* The message of a failed start. */}
          {workout.error && (
            <p role="alert" className="text-[11px] font-medium text-red-600">
              {workout.error}
            </p>
          )}
        </div>
      </PanelCard>
    </Reveal>
  );
}
