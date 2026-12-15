// Import the router link.
import { Link } from "react-router-dom";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";
// Import texts, helpers and constants.
import { trainerDetailText } from "../../data/member/trainerDetail";
import { formatPrice } from "../../utils/formatPrice";
import { MEMBER_ROUTES } from "../../constants/routes";

// Courses of one coach as cards: cover with the length, category, title, subtitle, price and a link to the course library; nothing is shown when the coach has no course.
export default function TrainerCoursesSection({ courses }) {
  // Read the texts and the icon of the section.
  const {
    title,
    count,
    weeks,
    currency,
    freeLabel,
    syllabusLabel,
    arrowIcon: ArrowIcon,
  } = trainerDetailText.courses;

  // A coach without courses has no section.
  if (courses.length === 0) return null;

  // Render the heading with the count and the grid of cards.
  return (
    <section
      aria-labelledby="coach-courses-title"
      className="flex flex-col gap-2.5"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
        <h2
          id="coach-courses-title"
          className="text-sm font-extrabold uppercase tracking-wide sm:text-base"
        >
          {title}
        </h2>
        <span className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
          {count(courses.length)}
        </span>
      </div>
      <ul className="grid gap-2.5 sm:grid-cols-2">
        {courses.map((course, index) => (
          <Reveal
            key={course.id}
            as="li"
            from="up"
            distance={30}
            duration={0.5}
            delay={(index % 2) * 0.08}
            className="min-w-0 [&>*]:h-full"
          >
            <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-card-hover">
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-cream">
                <SmartImage
                  src={course.image}
                  alt={course.title}
                  className="absolute inset-0 size-full object-cover"
                />
                {course.weeks > 0 && (
                  <span className="absolute right-2 top-2 rounded-full bg-charcoal/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur">
                    {weeks(course.weeks)}
                  </span>
                )}
              </div>
              <div className="flex flex-1 flex-col gap-1.5 p-3.5">
                {course.category && (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                    {course.category}
                  </p>
                )}
                <h3 className="line-clamp-2 text-sm font-extrabold leading-snug sm:text-base">
                  {course.title}
                </h3>
                {course.subtitle && (
                  <p className="line-clamp-2 text-[11px] leading-snug text-muted sm:text-xs">
                    {course.subtitle}
                  </p>
                )}
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <p className="text-sm font-extrabold sm:text-base">
                    {course.price > 0
                      ? `${currency} ${formatPrice(course.price)}`
                      : freeLabel}
                  </p>
                  <Link
                    to={MEMBER_ROUTES.COURSES}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-gold-deep hover:underline focus-visible:underline"
                  >
                    {syllabusLabel}
                    <ArrowIcon aria-hidden="true" className="size-4" />
                  </Link>
                </div>
              </div>
            </article>
          </Reveal>
        ))}
      </ul>
    </section>
  );
}
