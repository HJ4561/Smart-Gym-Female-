// Import React state.
import { useState } from "react";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import FilterChip from "../ui/FilterChip";
import Spinner from "../ui/Spinner";
import PanelCard from "../member-shared/PanelCard";
// Import the hook, the texts and the class merging helper.
import { useAttendanceHeatmap } from "../../hooks/useAttendanceHeatmap";
import { attendanceText } from "../../data/member/attendance";
import { cn } from "../../utils/cn";

// Background class of every activity level; a higher level gives a darker gold.
const levelClass = [
  "bg-alabaster",
  "bg-gold-soft",
  "bg-gold/50",
  "bg-gold",
  "bg-gold-dark",
];

// Calendar day of today as "YYYY-MM-DD" on the clock of the visitor, used to outline the current day.
function getTodayKey() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

// Calculate the figures of the summary tiles from the weeks of the year: active days, longest streak, busiest month and favourite weekday.
function buildSummary(weeks) {
  // Sessions per month and per weekday, and the running streak.
  const monthTotals = Array(12).fill(0);
  const weekdayTotals = Array(7).fill(0);
  let activeDays = 0;
  let longestStreak = 0;
  let streak = 0;
  // Walk through the days of the year in calendar order.
  weeks.forEach((week) =>
    week.forEach((day, weekdayIndex) => {
      // Days outside of the selected year are ignored.
      if (!day.inRange) return;
      if (day.sessions > 0) {
        activeDays += 1;
        streak += 1;
        longestStreak = Math.max(longestStreak, streak);
        monthTotals[Number(day.date.slice(5, 7)) - 1] += day.sessions;
        weekdayTotals[weekdayIndex] += day.sessions;
      } else {
        streak = 0;
      }
    }),
  );
  // The busiest month and weekday only exist when there is at least one session.
  const bestMonth =
    activeDays > 0 ? monthTotals.indexOf(Math.max(...monthTotals)) : null;
  const favoriteDay =
    activeDays > 0 ? weekdayTotals.indexOf(Math.max(...weekdayTotals)) : null;
  return { activeDays, longestStreak, bestMonth, favoriteDay };
}

// Year heatmap drawn with rounded squares that fit the width of the card: one column per week, one row per weekday, month names on top and a row of summary tiles; it loads the year that is selected.
export default function AttendanceHeatmap() {
  // Read the texts of the card.
  const {
    eyebrow,
    title,
    yearLabel,
    yearPrefix,
    currentYearSuffix,
    totalSuffix,
    lessLabel,
    moreLabel,
    months,
    weekdayLabels,
    weekdayNames,
    summary,
    loadingLabel,
    errorMessage,
    retryLabel,
  } = attendanceText.heatmap;
  // The current year opens first; the year before it can be chosen as well.
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const { data, loading, error, reload } = useAttendanceHeatmap(year);
  const yearChips = [
    { id: currentYear, label: `${currentYear} ${currentYearSuffix}` },
    { id: currentYear - 1, label: String(currentYear - 1) },
  ];
  // Figures of the summary tiles and the day that gets an outline.
  const figures = data ? buildSummary(data.weeks) : null;
  const todayKey = getTodayKey();
  const tiles = figures
    ? [
        {
          label: summary.activeDays,
          value: `${figures.activeDays} ${figures.activeDays === 1 ? summary.daySuffix : summary.daysSuffix}`,
        },
        {
          label: summary.longestStreak,
          value: `${figures.longestStreak} ${figures.longestStreak === 1 ? summary.daySuffix : summary.daysSuffix}`,
        },
        {
          label: summary.bestMonth,
          value:
            figures.bestMonth === null
              ? summary.none
              : months[figures.bestMonth],
        },
        {
          label: summary.favoriteDay,
          value:
            figures.favoriteDay === null
              ? summary.none
              : weekdayNames[figures.favoriteDay],
        },
      ]
    : [];
  // Month of the previous week, so a month name is printed only above the first week of a new month.
  let lastMonth = -1;

  // Render the heading with the year chips, then the body that fits the state of the request.
  return (
    <Reveal from="left" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">
              {title}
            </h2>
          </div>
          <div role="group" aria-label={yearLabel} className="flex gap-1">
            {yearChips.map((chip) => (
              <FilterChip
                key={chip.id}
                active={year === chip.id}
                onClick={() => setYear(chip.id)}
                className="px-2.5 py-1 text-[11px]"
              >
                {chip.label}
              </FilterChip>
            ))}
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center gap-2 p-10 text-xs text-muted">
            <Spinner className="size-4 text-gold" />
            {loadingLabel}
          </div>
        )}

        {!loading && error && (
          <div
            role="alert"
            className="flex flex-col items-center justify-center gap-2 p-8 text-center"
          >
            <p className="text-xs text-muted">{errorMessage}</p>
            <Button type="button" size="sm" variant="dark" onClick={reload}>
              {retryLabel}
            </Button>
          </div>
        )}

        {!loading && !error && data && (
          <>
            {/* The columns share the width of the card, so the squares grow or shrink with the space and the grid never scrolls; it sits in the middle of the free height. */}
            <div className="flex flex-1 items-center">
              <div
                role="img"
                aria-label={`${yearPrefix} ${year}: ${data.total} ${totalSuffix}`}
                className="flex min-w-0 flex-1 gap-[3px] pl-9"
              >
                {/* Weekday names; every label is placed beside its row and the empty rows stay silent. */}
                <div
                  aria-hidden="true"
                  className="flex flex-1 flex-col gap-[3px]"
                >
                  <div className="h-4" />
                  {Array.from({ length: 7 }, (_, row) => (
                    <div key={row} className="relative aspect-square w-full">
                      {weekdayLabels[row] && (
                        <span className="absolute right-full top-1/2 -translate-y-1/2 pr-2 text-[10px] font-semibold text-muted">
                          {weekdayLabels[row]}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
                {/* One column per week with the month name on top and one square per day. */}
                {data.weeks.map((week, weekIndex) => {
                  // The first day of the week that belongs to the year decides the month of the column.
                  const firstDay = week.find((day) => day.inRange);
                  const month = firstDay
                    ? Number(firstDay.date.slice(5, 7)) - 1
                    : lastMonth;
                  const showMonth = firstDay && month !== lastMonth;
                  lastMonth = month;
                  return (
                    <div
                      key={weekIndex}
                      aria-hidden="true"
                      className="flex flex-1 flex-col gap-[3px]"
                    >
                      <div className="relative h-4">
                        {showMonth && (
                          <span className="absolute left-0 top-0 text-[10px] font-bold text-gold-dark">
                            {months[month]}
                          </span>
                        )}
                      </div>
                      {week.map((day, dayIndex) =>
                        day.inRange ? (
                          <div
                            key={day.date}
                            title={`${day.date}: ${day.sessions} ${day.sessions === 1 ? "session" : "sessions"}`}
                            className={cn(
                              "aspect-square w-full rounded-[3px] ring-1 ring-inset ring-charcoal/5 transition-transform duration-150 hover:scale-125 hover:ring-gold motion-reduce:transition-none",
                              levelClass[day.level],
                              day.date === todayKey &&
                                "ring-2 ring-charcoal/60",
                            )}
                          />
                        ) : (
                          <div
                            key={`${weekIndex}-${dayIndex}`}
                            className="aspect-square w-full"
                          />
                        ),
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Summary tiles of the year in one compact row. */}
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {tiles.map((tile) => (
                <li
                  key={tile.label}
                  className="rounded-xl bg-alabaster px-3 py-1.5"
                >
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    {tile.label}
                  </p>
                  <p className="text-sm font-extrabold text-gold-deep">
                    {tile.value}
                  </p>
                </li>
              ))}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] text-muted">
              <p>
                {yearPrefix} {year} ·{" "}
                <span className="font-bold text-gold-deep">
                  {data.total} {totalSuffix}
                </span>
              </p>
              <p className="flex items-center gap-1" aria-hidden="true">
                {lessLabel}
                {[0, 1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={cn("size-3 rounded-[4px]", levelClass[level])}
                  />
                ))}
                {moreLabel}
              </p>
            </div>
          </>
        )}
      </PanelCard>
    </Reveal>
  );
}
