// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
import CourseCard from "./CourseCard";
// Import the texts.
import { coursesText } from "../../data/member/courses";

// Grid of course cards, or a friendly empty state when no course matches the filters.
export default function CourseGrid({
  courses,
  passLabel,
  getState,
  busyId,
  errors,
  onEnroll,
  onReset,
}) {
  // Read the texts and icons of the empty state.
  const {
    icon: EmptyIcon,
    title,
    description,
    resetLabel,
    resetIcon: ResetIcon,
  } = coursesText.empty;

  // Show the empty state when nothing matches.
  if (courses.length === 0) {
    return (
      <PanelCard className="flex flex-col items-center gap-2 py-10 text-center">
        <span
          aria-hidden="true"
          className="grid size-12 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark"
        >
          <EmptyIcon />
        </span>
        <p className="text-sm font-extrabold">{title}</p>
        <p className="max-w-xs text-[11px] text-muted sm:text-xs">
          {description}
        </p>
        <Button
          type="button"
          variant="dark"
          size="sm"
          onClick={onReset}
          icon={<ResetIcon aria-hidden="true" />}
          className="mt-1"
        >
          {resetLabel}
        </Button>
      </PanelCard>
    );
  }

  // Render the cards; the grid rows stretch every card to the height of the tallest one in its row, and the list is announced politely when the filters change.
  return (
    <ul
      aria-live="polite"
      className="grid gap-2.5 min-[560px]:grid-cols-2 xl:grid-cols-3"
    >
      {courses.map((course, index) => (
        <Reveal
          key={course.id}
          as="li"
          from="up"
          distance={40}
          duration={0.6}
          delay={(index % 3) * 0.08}
          className="min-w-0"
        >
          <CourseCard
            course={course}
            passLabel={passLabel}
            state={getState(course.id)}
            busy={busyId === course.id}
            error={errors[course.id]}
            onEnroll={onEnroll}
          />
        </Reveal>
      ))}
    </ul>
  );
}
