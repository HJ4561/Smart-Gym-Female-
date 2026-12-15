// Import shared pieces.
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import the icon used by the action button.
import { MdArrowForward } from "react-icons/md";
// Import texts and constants.
import { dashboardText } from "../../data/member/dashboard";
import { MEMBER_ROUTES, buildMemberPlayerPath } from "../../constants/routes";

// Card with the next module of the member's course, or an invitation to browse the courses when no module is suggested.
// It stands in for the suggestion cards while the backend sends none.
export default function NextModuleCard({ nextWorkout, className }) {
  // Read the texts and icons of the card.
  const {
    masterclassIcon: MasterIcon,
    continueLabel,
    browseLabel,
    metaIcon: MetaIcon,
    moduleMetaSuffix,
    nextWorkoutBadge,
    fallbackBadge,
    fallbackTitle,
    fallbackDescription,
  } = dashboardText.directives;

  // Render the badge, the module and the action button.
  return (
    <Reveal from="left" distance={50} duration={0.7} className={className}>
      <PanelCard className="flex h-full flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <StatusPill tone="neutral" icon={MasterIcon}>
            {nextWorkout ? nextWorkoutBadge : fallbackBadge}
          </StatusPill>
          {nextWorkout?.courseTitle && <span className="min-w-0 truncate text-[10px] text-muted">{nextWorkout.courseTitle}</span>}
        </div>
        <h3 className="text-base font-extrabold leading-tight sm:text-lg">{nextWorkout ? nextWorkout.moduleTitle : fallbackTitle}</h3>
        {/* The paragraph is left out when the module has no description. */}
        {(nextWorkout ? nextWorkout.description : fallbackDescription) && (
          <p className="text-[11px] leading-relaxed text-muted sm:text-xs">{nextWorkout ? nextWorkout.description : fallbackDescription}</p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1">
          {/* The duration line is left out when the module has no duration. */}
          {nextWorkout && nextWorkout.durationMinutes > 0 && (
            <span className="inline-flex items-center gap-1 text-[10px] text-muted">
              <MetaIcon aria-hidden="true" className="size-3.5" />
              {nextWorkout.durationMinutes} {moduleMetaSuffix}
            </span>
          )}
          <Button to={nextWorkout?.courseId != null ? buildMemberPlayerPath(nextWorkout.courseId) : MEMBER_ROUTES.COURSES} variant="dark" size="sm" icon={<MdArrowForward aria-hidden="true" />} className="ml-auto">
            {nextWorkout ? continueLabel : browseLabel}
          </Button>
        </div>
      </PanelCard>
    </Reveal>
  );
}
