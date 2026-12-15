// Import the router link.
import { Link } from "react-router-dom";
// Import shared pieces.
import Reveal from "../ui/Reveal";
// Import the texts, the route helper and the class merging helper.
import { playerText } from "../../data/member/player";
import { buildMemberPlayerPath } from "../../constants/routes";
import { cn } from "../../utils/cn";

// Row of cards with the courses of the member; the course in the player is highlighted and shows its live progress.
// On narrow screens the row scrolls sideways, so every card keeps a readable width.
export default function CourseSwitcher({ courses, activeId, activePercent }) {
  // Read the texts of the switcher.
  const { title, openLabel, completedLabel, doneSuffix } = playerText.courses;

  // Render the heading with the number of courses and one link card per course.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <section
        aria-labelledby="player-courses-title"
        className="flex flex-col gap-2"
      >
        <h2
          id="player-courses-title"
          className="text-xs font-extrabold uppercase tracking-wider"
        >
          {title}{" "}
          <span className="font-semibold text-muted">({courses.length})</span>
        </h2>
        <ul className="scrollbar-none -mx-1 flex snap-x snap-mandatory gap-2 overflow-x-auto px-1 pb-1">
          {courses.map((course) => {
            const active = String(course.id) === String(activeId);
            // The course in the player reports its live progress, the others the progress of the last load.
            const percent = active ? activePercent : course.percent;
            const finished = percent >= 100 || (!active && course.completed);
            return (
              <li
                key={course.id}
                className="min-w-44 flex-1 snap-start sm:max-w-xs"
              >
                <Link
                  to={buildMemberPlayerPath(course.id)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-full flex-col gap-2 rounded-2xl border p-3 text-left shadow-card transition-colors",
                    active
                      ? "border-gold bg-gold-soft"
                      : "border-transparent bg-white hover:bg-gold-soft/60",
                  )}
                >
                  <span className="truncate text-xs font-extrabold sm:text-sm">
                    {course.title}
                  </span>
                  <span className="flex items-center justify-between gap-2 text-[11px] text-muted">
                    <span>
                      {finished ? completedLabel : `${percent}% ${doneSuffix}`}
                    </span>
                    {active && (
                      <span className="font-extrabold text-gold-dark">
                        {openLabel}
                      </span>
                    )}
                  </span>
                  {/* The bar repeats the percentage visually only; the text above carries it for assistive technology. */}
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-full overflow-hidden rounded-full bg-charcoal/10"
                  >
                    <span
                      className="block h-full rounded-full bg-gold transition-[width] duration-500 motion-reduce:transition-none"
                      style={{
                        width: `${Math.min(100, Math.max(0, percent))}%`,
                      }}
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </Reveal>
  );
}
