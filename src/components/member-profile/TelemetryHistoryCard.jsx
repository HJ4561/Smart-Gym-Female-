// Import React helpers.
import { useMemo, useState } from "react";
// Import shared pieces.
import Reveal from "../ui/Reveal";
import FilterChip from "../ui/FilterChip";
import PanelCard from "../member-shared/PanelCard";
import HistoryChart from "./HistoryChart";
// Import texts and helpers.
import { profileText } from "../../data/member/profile";
import {
  buildHistoryPoints,
  describeTrend,
} from "../../utils/buildScanHistory";
import { formatKg } from "../../utils/formatKg";
import { formatPrice } from "../../utils/formatPrice";
import { cn } from "../../utils/cn";

// Colour of a trend word: green when the change is good for the member, amber when it is not and grey when nothing changed.
function trendTone(trend, favourableWhen) {
  if (trend === "steady") return "text-muted";
  return trend === favourableWhen ? "text-emerald-600" : "text-amber-600";
}

// Write a monthly pace with its sign, using the typographic minus sign.
function formatSignedPace(value) {
  if (value === 0) return "0";
  return `${value > 0 ? "+" : "−"}${formatKg(Math.abs(value))}`;
}

// Write a change since the first scan with its sign and unit, using the typographic minus sign; a change of zero has no sign.
function formatChange(value, unit) {
  if (value === 0) return `0${unit}`;
  return `${value > 0 ? "+" : "−"}${formatKg(Math.abs(value))}${unit}`;
}

// One figure of the summary row: a small label, the value and a caption.
function SummaryFigure({ label, value, valueClassName, caption }) {
  return (
    <div className="min-w-0 rounded-xl bg-alabaster px-2.5 py-2">
      <dt className="text-[9px] font-bold uppercase leading-tight tracking-wider text-muted">
        {label}
      </dt>
      <dd className="mt-1">
        <span
          className={cn(
            "block break-words text-sm font-extrabold leading-tight sm:text-base",
            valueClassName,
          )}
        >
          {value}
        </span>
        <span className="mt-0.5 block text-[9px] leading-tight text-muted">
          {caption}
        </span>
      </dd>
    </div>
  );
}

// Card with the lean mass versus body fat history of the body scans, a selectable time range and a summary of the changes.
export default function TelemetryHistoryCard({
  scans,
  insight,
  changes = null,
  totalTonnageKg = 0,
}) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    subtitle,
    title,
    rangeLabel,
    ranges,
    defaultRange,
    leanLegend,
    fatLegend,
    trendWords,
    insightIcon: InsightIcon,
    insightTitle,
    insightSuffix,
    emptyMessage,
    summary,
  } = profileText.history;
  // Track the selected range.
  const [range, setRange] = useState(defaultRange);
  // Points of the chart for the selected range; at least two are needed to draw a line.
  const points = useMemo(
    () => buildHistoryPoints(scans, range),
    [scans, range],
  );
  const hasChart = points.length >= 2;
  // Direction of both values between the first and the last point of the range.
  const leanTrend = hasChart
    ? describeTrend(points[0].lean, points.at(-1).lean)
    : null;
  const fatTrend = hasChart
    ? describeTrend(points[0].fat, points.at(-1).fat)
    : null;

  // Render the heading, the range chips, the legend, the chart and the insight.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {eyebrow}
          </p>
          <p className="text-right text-[10px] text-muted">{subtitle}</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">
            {title}
          </h2>
          <div role="group" aria-label={rangeLabel} className="flex gap-1">
            {ranges.map((item) => (
              <FilterChip
                key={item}
                active={range === item}
                onClick={() => setRange(item)}
                className="px-2.5 py-1 text-[10px]"
              >
                {item}
              </FilterChip>
            ))}
          </div>
        </div>

        {/* Legend of the two lines; the trend words appear once there is a line to describe. */}
        <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px]">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-2 rounded-full bg-gold" />
            {leanLegend}
            {hasChart && (
              <>
                {" "}
                ·{" "}
                <span className={cn("font-bold", trendTone(leanTrend, "up"))}>
                  {trendWords[leanTrend]}
                </span>
              </>
            )}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-2 rounded-full bg-charcoal"
            />
            {fatLegend}
            {hasChart && (
              <>
                {" "}
                ·{" "}
                <span className={cn("font-bold", trendTone(fatTrend, "down"))}>
                  {trendWords[fatTrend]}
                </span>
              </>
            )}
          </span>
        </p>

        {/* The chart area takes the free height of the card, so a taller neighbour never leaves an empty gap. */}
        <div className="flex min-h-52 flex-1 flex-col sm:min-h-56">
          {hasChart ? (
            <HistoryChart
              points={points}
              className="h-full min-h-52 flex-1 sm:min-h-56"
            />
          ) : (
            <p className="grid flex-1 place-items-center rounded-xl bg-alabaster/70 p-4 text-center text-[11px] leading-relaxed text-muted">
              {emptyMessage}
            </p>
          )}
        </div>

        {/* Summary of the change between the first and the latest scan and of the lifetime tonnage. */}
        <dl className="grid grid-cols-3 gap-2">
          <SummaryFigure
            label={summary.leanLabel}
            value={
              changes
                ? formatChange(changes.leanMassKg, ` ${summary.kgUnit}`)
                : summary.emptyValue
            }
            valueClassName={
              changes
                ? trendTone(describeTrend(0, changes.leanMassKg), "up")
                : "text-muted"
            }
            caption={
              changes ? summary.scansCaption(scans.length) : summary.needsScans
            }
          />
          <SummaryFigure
            label={summary.fatLabel}
            value={
              changes
                ? formatChange(changes.bodyFatPercent, "%")
                : summary.emptyValue
            }
            valueClassName={
              changes
                ? trendTone(describeTrend(0, changes.bodyFatPercent), "down")
                : "text-muted"
            }
            caption={changes ? summary.netCaption : summary.needsScans}
          />
          <SummaryFigure
            label={summary.tonnageLabel}
            value={`${formatPrice(Math.round(totalTonnageKg))} ${summary.kgUnit}`}
            caption={summary.tonnageCaption}
          />
        </dl>

        {insight && (
          <p className="mt-auto flex items-start gap-2 rounded-xl bg-alabaster p-3 text-[11px] leading-relaxed">
            <InsightIcon
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-gold-dark"
            />
            <span>
              <span className="font-bold text-gold-deep">{insightTitle}</span>{" "}
              {formatSignedPace(insight.leanPerMonth)} {insightSuffix}
            </span>
          </p>
        )}
      </PanelCard>
    </Reveal>
  );
}
