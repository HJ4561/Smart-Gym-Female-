// Page of one course: the cover, what it is, the coach, the syllabus week by week (lesson videos open in the
// player once the member has joined), the reviews and the join / pay / continue button.
import { useCallback, useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { MdArrowBack, MdLock, MdPlayCircle, MdSchedule, MdStar } from "react-icons/md";
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import SmartImage from "../../components/ui/SmartImage";
import Rating from "../../components/ui/Rating";
import PanelCard from "../../components/member-shared/PanelCard";
import StatusPill from "../../components/member-shared/StatusPill";
import CourseReviewCard from "../../components/member-player/CourseReviewCard";
import { useApiResource } from "../../hooks/useApiResource";
import { useCourseEnrollment } from "../../hooks/useCourseEnrollment";
import { getCourseDetail } from "../../api/courses.api";
import { coursesText } from "../../data/member/courses";
import { formatPrice } from "../../utils/formatPrice";
import {
  MEMBER_ROUTES,
  buildCheckoutPath,
  buildMemberPlayerPath,
  buildMemberTrainerPath,
} from "../../constants/routes";

// The lessons grouped by week, in order.
function byWeek(lessons) {
  const weeks = new Map();
  lessons.forEach((lesson, index) => {
    const week = lesson.week || 1;
    if (!weeks.has(week)) weeks.set(week, []);
    weeks.get(week).push({ ...lesson, number: index + 1 });
  });
  return [...weeks.entries()].sort((a, b) => a[0] - b[0]);
}

function JoinPanel({ detail }) {
  const t = coursesText.detail;
  const card = coursesText.card;
  const { course } = detail;
  const { enroll, getState, busyId, errors } = useCourseEnrollment(detail.enrollments);
  const state = getState(course.id);
  const enrolled = state.status === "enrolled" || detail.enrolled;
  const needsPayment = !enrolled && (state.status === "pay" || (!course.free && !course.included));
  const payPrice = state.status === "pay" && state.price > 0 ? state.price : course.price;

  return (
    <PanelCard className="flex flex-col gap-2.5">
      <p className="text-xl font-extrabold">
        {enrolled ? t.joinedLabel
          : course.included ? card.includedPrefix
          : course.free ? card.freeLabel
          : `${card.currency} ${formatPrice(payPrice)}`}
      </p>
      {enrolled && state.progress > 0 && (
        <p className="text-[11px] text-muted">{t.progressLine(state.progress)}</p>
      )}
      {enrolled ? (
        <Button to={buildMemberPlayerPath(course.id)}>{t.openPlayerLabel}</Button>
      ) : needsPayment ? (
        <Button to={buildCheckoutPath({ purpose: "course", id: course.id })}>
          {card.payPrefix} {card.currency} {formatPrice(payPrice)}
        </Button>
      ) : (
        <Button type="button" onClick={() => enroll(course)} disabled={busyId === course.id}>
          {busyId === course.id ? card.enrollingLabel : card.enrollLabel}
        </Button>
      )}
      {errors[course.id] && <p role="alert" className="text-[11px] font-medium text-red-700">{errors[course.id]}</p>}
      <p className="text-[10px] text-muted">{enrolled ? t.joinedNote : t.joinNote}</p>
    </PanelCard>
  );
}

function CourseDetail({ detail }) {
  const t = coursesText.detail;
  const card = coursesText.card;
  const { course, coach, lessons, reviews } = detail;
  const weeks = useMemo(() => byWeek(lessons), [lessons]);
  const schedule = [
    course.weeks > 0 ? `${course.weeks} ${course.weeks === 1 ? card.weekSuffix : card.weeksSuffix}` : card.ongoingLabel,
    course.sessionsPerWeek > 0 ? `${course.sessionsPerWeek}${card.perWeekSuffix}` : null,
    course.minutes > 0 ? `${course.minutes} ${card.minutesSuffix}` : null,
  ].filter(Boolean).join(" · ");

  return (
    <div className="flex flex-col gap-3">
      <Link to={MEMBER_ROUTES.COURSES} className="inline-flex w-fit items-center gap-1 text-xs font-semibold text-gold-dark hover:underline">
        <MdArrowBack aria-hidden="true" className="size-4 rtl:rotate-180" /> {t.backLabel}
      </Link>

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_17rem]">
        <div className="flex min-w-0 flex-col gap-3">
          {/* Cover with the title over it. */}
          <div className="relative aspect-[16/7] overflow-hidden rounded-3xl bg-cream">
            <SmartImage src={course.image} alt={course.title} className="absolute inset-0 size-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/80 via-charcoal/20 to-transparent" />
            <div className="absolute inset-x-4 bottom-4 flex flex-col gap-1 text-white">
              <div className="flex flex-wrap gap-1.5">
                <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur">{course.levelLabel}</span>
                {course.category && <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[10px] font-semibold backdrop-blur">{course.category}</span>}
                {course.featured && <span className="rounded-full bg-gold px-2.5 py-0.5 text-[10px] font-bold text-charcoal">{card.featuredLabel}</span>}
              </div>
              <h1 className="text-xl font-extrabold leading-tight sm:text-2xl">{course.title}</h1>
              {course.subtitle && <p className="text-xs text-white/80 sm:text-sm">{course.subtitle}</p>}
            </div>
          </div>

          {/* Facts. */}
          <div className="flex flex-wrap items-center gap-2 text-[11px]">
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-card">
              <MdSchedule aria-hidden="true" className="size-3.5 text-gold-dark" />{schedule}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 shadow-card">
              <MdStar aria-hidden="true" className="size-3.5 text-gold" />
              {course.totalReviews > 0 ? `${course.rating.toFixed(1)} (${course.totalReviews})` : t.newLabel}
            </span>
            {course.enrolledCount > 0 && (
              <span className="rounded-full bg-white px-2.5 py-1 shadow-card">{t.enrolledLine(course.enrolledCount)}</span>
            )}
            <span className="rounded-full bg-white px-2.5 py-1 shadow-card">{t.lessonsLine(lessons.length)}</span>
          </div>

          {course.description && (
            <PanelCard className="flex flex-col gap-1.5">
              <h2 className="text-sm font-extrabold">{t.aboutTitle}</h2>
              <p className="whitespace-pre-line text-xs leading-relaxed text-charcoal/80">{course.description}</p>
            </PanelCard>
          )}

          {/* Syllabus week by week. */}
          <PanelCard className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-extrabold">{t.syllabusTitle}</h2>
              {!detail.enrolled && <span className="text-[10px] text-muted">{t.lockedNote}</span>}
            </div>
            {weeks.length === 0 ? <p className="text-xs text-muted">{t.noLessons}</p> : weeks.map(([week, items]) => (
              <section key={week} className="flex flex-col gap-1">
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-gold-dark">{t.weekLabel(week)}</h3>
                <ol className="flex flex-col divide-y divide-gold/15 rounded-2xl bg-alabaster">
                  {items.map((lesson) => (
                    <li key={lesson.id} className="flex items-start gap-2 px-3 py-2">
                      {detail.enrolled
                        ? <MdPlayCircle aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-dark" />
                        : <MdLock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-muted" />}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold">{lesson.day ? `${t.dayLabel(lesson.day)} · ` : ""}{lesson.title}</p>
                        {lesson.description && <p className="line-clamp-2 text-[11px] text-muted">{lesson.description}</p>}
                      </div>
                      {lesson.minutes > 0 && <span className="shrink-0 text-[10px] text-muted">{lesson.minutes} {card.minutesSuffix}</span>}
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </PanelCard>

          {/* Reviews. */}
          <PanelCard className="flex flex-col gap-2.5">
            <h2 className="text-sm font-extrabold">{t.reviewsTitle}</h2>
            {reviews.length === 0 ? <p className="text-xs text-muted">{t.noReviews}</p> : (
              <ul className="flex flex-col divide-y divide-gold/15">
                {reviews.map((r) => (
                  <li key={r.id} className="flex flex-col gap-1 py-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{r.name || t.memberLabel}</span>
                      <Rating value={r.rating} />
                    </div>
                    {r.comment && <p className="text-xs text-charcoal/80">{r.comment}</p>}
                  </li>
                ))}
              </ul>
            )}
          </PanelCard>
          {detail.enrolled && <CourseReviewCard courseId={course.id} />}
        </div>

        <div className="flex flex-col gap-3 lg:sticky lg:top-4 lg:self-start">
          <JoinPanel detail={detail} />
          {coach && (
            <PanelCard className="flex items-center gap-3">
              <span className="size-12 shrink-0 overflow-hidden rounded-full bg-gold-soft">
                {coach.photo ? <img src={coach.photo} alt="" className="size-full object-cover" /> : null}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{t.coachLabel}</p>
                <p className="truncate text-xs font-extrabold">{coach.name}</p>
                {coach.title && <p className="truncate text-[11px] text-muted">{coach.title}</p>}
              </div>
              <Link to={buildMemberTrainerPath(coach.id)} className="text-[11px] font-semibold text-gold-dark hover:underline">{t.coachLink}</Link>
            </PanelCard>
          )}
          {course.included && !detail.enrolled && (
            <StatusPill tone="neutral" className="w-fit normal-case tracking-normal">{t.includedNote}</StatusPill>
          )}
        </div>
      </div>
    </div>
  );
}

export default function MemberCourseDetailPage() {
  const { courseId } = useParams();
  const t = coursesText.detail;
  const fetcher = useCallback((args) => getCourseDetail({ ...args, courseId }), [courseId]);
  const { data, loading, error, reload } = useApiResource(fetcher);

  return (
    <>
      <Seo title={data?.course?.title || t.pageTitle} noindex />
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={t.loadingLabel}
        errorMessage={error?.status === 404 ? t.notFound : t.errorMessage} empty={!loading && !error && !data}
        emptyMessage={t.notFound}>
        {data && <CourseDetail detail={data} />}
      </AsyncState>
    </>
  );
}
