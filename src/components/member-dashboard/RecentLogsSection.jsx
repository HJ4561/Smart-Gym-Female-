// Import React state.
import { useState } from "react";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import FilterChip from "../ui/FilterChip";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
import MemberSectionTitle from "../member-shared/MemberSectionTitle";
import LogRow from "./LogRow";
// Import the texts.
import { dashboardText } from "../../data/member/dashboard";
// Import the shared table styles.
import { tableHeadRowClass } from "../../constants/tableStyles";
import { cn } from "../../utils/cn";
import { t as tr_ } from '../../i18n/translate';

// Table of recent sessions that can be limited to the last 7 days, the last 30 days or all time.
export default function RecentLogsSection({ logs }) {
  // Read the texts of the section.
  const {
    title,
    highlight,
    subtitle,
    ranges,
    defaultRange,
    columns,
    emptyMessage,
    pageSize,
    showMoreLabel,
  } = dashboardText.logs;
  // Track the selected period.
  const [rangeId, setRangeId] = useState(defaultRange);
  // Track how many rows are shown; a long history grows by one page at a time.
  const [shownCount, setShownCount] = useState(pageSize);
  // Find the limit of the selected period.
  const { maxDaysAgo } = ranges.find((range) => range.id === rangeId);
  // Keep only the sessions inside the selected period.
  const inRange = logs.filter((log) => log.daysAgo <= maxDaysAgo);
  const visible = inRange.slice(0, shownCount);

  // Render the title, the period chips and the table.
  return (
    <section aria-labelledby="logs-title">
      <Reveal from="up" distance={40} duration={0.7}>
        <PanelCard className="flex flex-col gap-3">
          <MemberSectionTitle
            id="logs-title"
            title={title}
            highlight={highlight}
            subtitle={subtitle}
          >
            {/* Period chips. */}
            <div
              role="group"
              aria-label={tr_("Choose a period")}
              className="scrollbar-none flex gap-1 overflow-x-auto"
            >
              {ranges.map((range) => (
                <FilterChip
                  key={range.id}
                  active={rangeId === range.id}
                  onClick={() => {
                    setRangeId(range.id);
                    setShownCount(pageSize);
                  }}
                  className="px-2.5 py-1 text-[10.5px]"
                >
                  {range.label}
                </FilterChip>
              ))}
            </div>
          </MemberSectionTitle>

          <div aria-live="polite">
            {visible.length === 0 ? (
              <p className="p-4 text-center text-[10.5px] text-muted sm:text-xs">
                {emptyMessage}
              </p>
            ) : (
              <>
                {/* Table layout for tablets and desktops. */}
                <div className="hidden overflow-x-auto md:block">
                  <table className="w-full text-left">
                    <caption className="sr-only">{tr_("Recent training logs")}</caption>
                    <thead>
                      <tr className={tableHeadRowClass}>
                        {columns.map((column, index) => (
                          <th
                            key={column}
                            scope="col"
                            className={cn(
                              "px-2 py-1.5",
                              index === 0 && "rounded-l-md pl-3",
                              index === columns.length - 1 &&
                                "rounded-r-md pr-3 text-right",
                            )}
                          >
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {visible.map((log) => (
                        <LogRow key={log.id} log={log} variant="row" />
                      ))}
                    </tbody>
                  </table>
                </div>
                {/* Card layout for phones. */}
                <ul className="flex flex-col gap-1.5 md:hidden">
                  {visible.map((log) => (
                    <LogRow key={log.id} log={log} variant="card" />
                  ))}
                </ul>
              </>
            )}
          </div>
          {/* A long history is shown one page at a time. */}
          {inRange.length > visible.length && (
            <Button
              type="button"
              size="sm"
              variant="soft"
              className="self-center"
              onClick={() => setShownCount((count) => count + pageSize)}
            >
              {showMoreLabel}
            </Button>
          )}
        </PanelCard>
      </Reveal>
    </section>
  );
}
