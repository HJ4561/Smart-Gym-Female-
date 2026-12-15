// Import shared pieces.
import { Link } from "react-router-dom";
import SmartImage from "../ui/SmartImage";
import Button from "../ui/Button";
import StatusPill from "../member-shared/StatusPill";
import ProgressMeter from "../member-shared/ProgressMeter";
// Import texts, helpers and constants.
import { coursesText } from "../../data/member/courses";
import { formatPrice } from "../../utils/formatPrice";
import {
  buildMemberCoursePath,
  buildCheckoutPath,
  buildMemberPlayerPath,
} from "../../constants/routes";

// Build the schedule sentence of a course from its weeks, its sessions per week and its minutes; parts that are zero are left out.
function buildSchedule(course) {
  const {
    ongoingLabel,
    weekSuffix,
    weeksSuffix,
    perWeekSuffix,
    minutesSuffix,
  } = coursesText.card;
  const parts = [];
  // Ongoing courses have no fixed length.
  parts.push(
    course.weeks > 0
      ? `${course.weeks} ${course.weeks === 1 ? weekSuffix : weeksSuffix}`
      : ongoingLabel,
  );
  if (course.sessionsPerWeek > 0)
    parts.push(`${course.sessionsPerWeek}${perWeekSuffix}`);
  if (course.minutes > 0) parts.push(`${course.minutes} ${minutesSuffix}`);
  return parts.join(" · ");
}

// One course of the marketplace: photo with badges, title, subtitle, category, schedule and the price with the action that fits the state of the member.
export default function CourseCard({
  course,
  passLabel,
  state,
  busy,
  error,
  onEnroll,
}) {
  // Read the texts and icons of the card.
  const {
    durationIcon: DurationIcon,
    featuredLabel,
    includedPrefix,
    freeLabel,
    payPrefix,
    currency,
    enrollLabel,
    enrollingLabel,
    continueLabel,
    progressSuffix,
    progressLabel,
    completedLabel,
  } = coursesText.card;
  // A course needs a payment when it is paid and the plan does not cover it, or when the server said so after the member pressed Enroll.
  const needsPayment =
    state.status === "pay" ||
    (state.status === "none" && !course.free && !course.included);
  // The price from the server answer wins when it is known, because it is the one that is charged.
  const payPrice =
    state.status === "pay" && state.price > 0 ? state.price : course.price;
  const enrolled = state.status === "enrolled";

  // Render the photo, the details and the footer.
  return (
    <article className="flex h-full min-w-0 flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-card-hover">
      {/* Photo with the level on the left and the featured mark on the right; every photo fills the same 16:9 frame, whatever its own proportions. */}
      <div className="relative aspect-[16/9] w-full shrink-0 overflow-hidden bg-cream">
        <SmartImage
          src={course.image}
          alt={course.title}
          className="absolute inset-0 size-full object-cover"
        />
        <span className="absolute left-2.5 top-2.5 rounded-full bg-charcoal/70 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur">
          {course.levelLabel}
        </span>
        {course.featured && (
          <span className="absolute right-2.5 top-2.5 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-charcoal">
            {featuredLabel}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div>
          <h3 className="line-clamp-2 text-sm font-extrabold leading-snug sm:text-base">
            {/* The title opens the course page: syllabus, coach and reviews. */}
            <Link to={buildMemberCoursePath(course.id)} className="hover:text-gold-dark hover:underline">
              {course.title}
            </Link>
          </h3>
          {course.subtitle && (
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted sm:text-xs">
              {course.subtitle}
            </p>
          )}
        </div>
        {/* Category and schedule. */}
        <div className="flex flex-wrap items-center gap-1.5">
          {course.category && (
            <StatusPill tone="neutral" className="normal-case tracking-normal">
              {course.category}
            </StatusPill>
          )}
          <span className="inline-flex min-w-0 items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[11px] text-muted">
            <DurationIcon aria-hidden="true" className="size-3.5 shrink-0" />
            <span className="truncate">{buildSchedule(course)}</span>
          </span>
        </div>
        {/* Progress of an enrolled course. */}
        {enrolled && state.completed && (
          <StatusPill
            tone="success"
            className="w-fit normal-case tracking-normal"
          >
            {completedLabel}
          </StatusPill>
        )}
        {enrolled && !state.completed && state.progress > 0 && (
          <div className="flex items-center gap-2">
            <ProgressMeter
              value={state.progress}
              label={progressLabel}
              className="flex-1"
            />
            <span className="shrink-0 text-[10px] font-bold text-muted">
              {state.progress}
              {progressSuffix}
            </span>
          </div>
        )}
        {/* Price or pass information and the action. */}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          {course.included && !needsPayment ? (
            <StatusPill tone="neutral" className="normal-case tracking-normal">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-gold"
              />
              {passLabel ? `${includedPrefix} ${passLabel}` : includedPrefix}
            </StatusPill>
          ) : (
            <p className="text-sm font-extrabold">
              {course.free && !needsPayment
                ? freeLabel
                : `${currency} ${formatPrice(payPrice)}`}
            </p>
          )}
          {enrolled && (
            <Button to={buildMemberPlayerPath(course.id)} size="sm">
              {continueLabel}
            </Button>
          )}
          {needsPayment && (
            <Button
              to={buildCheckoutPath({ purpose: "course", id: course.id })}
              size="sm"
            >
              {payPrefix} {currency} {formatPrice(payPrice)}
            </Button>
          )}
          {!enrolled && !needsPayment && (
            <Button
              type="button"
              size="sm"
              onClick={() => onEnroll(course)}
              disabled={busy}
            >
              {busy ? enrollingLabel : enrollLabel}
            </Button>
          )}
        </div>
        <Link to={buildMemberCoursePath(course.id)} className="w-fit text-[11px] font-semibold text-gold-dark hover:underline">
          {coursesText.card.detailsLabel}
        </Link>
        {error && (
          <p role="alert" className="text-[11px] font-medium text-red-700">
            {error}
          </p>
        )}
      </div>
    </article>
  );
}
