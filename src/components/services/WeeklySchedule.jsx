// Import React state.
import { useState } from "react";
// Import shared pieces.
import Container from "../ui/Container";
import FilterChip from "../ui/FilterChip";
import Reveal from "../ui/Reveal";
import SectionHeading from "../shared/SectionHeading";
import ScheduleRow from "./ScheduleRow";
// Import data.
import { servicesSchedule } from "../../data/services";
// Import the shared table styles.
import { tableHeadRowClass } from '../../constants/tableStyles';
import { cn } from '../../utils/cn';
import { t as tr_ } from '../../i18n/translate';

// Interactive weekly timetable filtered by day and time of day.
export default function WeeklySchedule() {
  // Track the selected day and time window.
  const [day, setDay] = useState(servicesSchedule.defaultDay);
  const [period, setPeriod] = useState("all");
  // Find the day object to know whether it is the rest day.
  const activeDay = servicesSchedule.days.find((item) => item.id === day);
  // Keep the classes that run on the chosen day and inside the chosen time window.
  const classes = servicesSchedule.classes.filter(
    (item) =>
      item.days.includes(day) && (period === "all" || item.period === period),
  );

  // Render the heading, the filters and the timetable.
  return (
    <section
      data-guide="schedule"
      id="schedule"
      aria-labelledby="schedule-title"
      className="bg-alabaster py-6 md:py-8"
    >
      <Container>
        {/* Section introduction with a smaller headline to keep the block compact. */}
        <SectionHeading
          id="schedule-title"
          align="left"
          tag={servicesSchedule.tag}
          title={servicesSchedule.title}
          highlight={servicesSchedule.highlight}
          subtitle={servicesSchedule.subtitle}
          className="mb-3"
          titleClassName="text-xl sm:text-2xl"
        />

        {/* Day tabs followed by the time of day chips. */}
        <div className="mb-3 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
          {/* Day chips scroll sideways on narrow screens instead of wrapping. */}
          <Reveal
            from="left"
            role="group"
            aria-label={tr_("Choose a day")}
            className="scrollbar-none flex gap-1 overflow-x-auto"
          >
            {servicesSchedule.days.map((item) => (
              <FilterChip
                key={item.id}
                active={day === item.id}
                onClick={() => setDay(item.id)}
                className="px-2.5 py-1 text-[10.5px]"
              >
                {item.label}
              </FilterChip>
            ))}
          </Reveal>
          {/* Time of day chips use the same compact size as the day chips. */}
          <Reveal
            from="right"
            delay={0.15}
            role="group"
            aria-label={tr_("Choose a time of day")}
            className="scrollbar-none flex gap-1 overflow-x-auto"
          >
            {servicesSchedule.periods.map((item) => (
              <FilterChip
                key={item.id}
                active={period === item.id}
                onClick={() => setPeriod(item.id)}
                className="bg-white px-2.5 py-1 text-[10.5px]"
              >
                {item.label}
              </FilterChip>
            ))}
          </Reveal>
        </div>

        <Reveal>
          {/* Timetable panel with tighter padding and corner radius. */}
          <div
            aria-live="polite"
            className="overflow-hidden rounded-2xl bg-white p-2 shadow-card sm:p-3"
          >
            {activeDay?.rest || classes.length === 0 ? (
              <p className="p-4 text-center text-[10.5px] text-muted sm:text-xs">
                {activeDay?.rest
                  ? servicesSchedule.restMessage
                  : servicesSchedule.emptyMessage}
              </p>
            ) : (
              <>
                {/* Table layout for tablets and desktops. */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{tr_("Weekly class schedule")}</caption>
                    <thead>
                      <tr className={tableHeadRowClass}>
                        {servicesSchedule.columns.map((column, index, all) => (
                          <th
                            key={column}
                            scope="col"
                            className={cn('px-2 py-1.5', index === 0 && 'rounded-l-md pl-3', index === all.length - 1 && 'rounded-r-md pr-3')}
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {classes.map((item) => (
                        <ScheduleRow key={item.id} item={item} variant="row" />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {classes.map((item) => (
                    <ScheduleRow key={item.id} item={item} variant="card" />
                  ))}
                </ul>
              </>
            )}
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
