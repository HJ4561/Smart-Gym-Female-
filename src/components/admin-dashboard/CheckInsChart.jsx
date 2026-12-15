// Import the chart library pieces.
import { Area, ComposedChart, Line, ReferenceDot, ReferenceLine, Tooltip, XAxis, YAxis } from 'recharts';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import ChartCanvas from '../charts/ChartCanvas';
import ChartEdgeTick from '../charts/ChartEdgeTick';
import ChartPeakMarker from '../charts/ChartPeakMarker';
import ChartTooltip from '../charts/ChartTooltip';
// Import texts, theme and helpers.
import { adminDashboardText } from '../../data/admin/dashboard';
import { chartColors, chartGridLine, chartLineCursor } from '../../constants/chartTheme';
import { niceCeiling } from '../../utils/chartTicks';

// Margins around the plot, in pixels; the top leaves room for the label of the peak marker.
const CHART_MARGIN = { top: 32, right: 10, bottom: 0, left: 10 };
// First and last hour of the day, the ends of the horizontal axis.
const FIRST_HOUR = 0;
const LAST_HOUR = 23;
// Style of the dot that follows the pointer.
const ACTIVE_DOT = { r: 4, fill: chartColors.white, stroke: chartColors.goldDark, strokeWidth: 2 };

// Format an hour as a clock label such as "08:00".
const toLabel = (hour) => `${String(hour).padStart(2, '0')}:00`;

// Line chart of the check-ins per hour: today as a filled gold line against the rolling average as a dashed line.
// "peak" is the busiest hour of today, or null when nobody has checked in yet; without it no marker and no insight line are drawn.
export default function CheckInsChart({ hourly, peak }) {
  // Read the texts of the card.
  const { eyebrow, title, todayLabel, averageLabel, tooltipSuffix, axisHours, insightIcon: InsightIcon, insightPrefix, insightBadge } = adminDashboardText.chart;
  // Vertical scale: the top of the chart is a clean number above the highest value.
  const { top, ticks } = niceCeiling(Math.max(...hourly.today, ...hourly.average));
  // One row per hour with today's count and the rolling average.
  const data = hourly.today.map((count, hour) => ({ hour, today: count, average: hourly.average[hour] }));
  // Text of the marker of the busiest hour; it only exists when there is a peak.
  const tooltip = peak ? `${toLabel(peak.hour)} · ${peak.checkIns} ${tooltipSuffix}` : '';
  // Lines of the tooltip of the hovered hour.
  const getTooltipLines = (payload) => [toLabel(payload[0].payload.hour), `${todayLabel}: ${payload[0].payload.today}`, `${averageLabel}: ${payload[0].payload.average}`];

  // Render the heading, the legend, the chart and the insight line.
  return (
    <Reveal from="left" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          </div>
          <ul className="flex items-center gap-3 text-[10px] font-semibold text-muted">
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="size-2 rounded-full bg-gold" />
              {todayLabel}
            </li>
            <li className="flex items-center gap-1.5">
              <span aria-hidden="true" className="w-3.5 border-t-2 border-dashed border-gold-dark/60" />
              {averageLabel}
            </li>
          </ul>
        </div>

        <ChartCanvas label={tooltip ? `${title}. ${tooltip}` : title} className="h-44 sm:h-52">
          <ComposedChart data={data} margin={CHART_MARGIN} accessibilityLayer={false}>
            {/* The value axis is hidden; it only fixes the scale, and the grid lines are drawn below. */}
            <YAxis hide domain={[0, top]} ticks={ticks} />
            {ticks.slice(1).map((tick) => (
              <ReferenceLine key={tick} y={tick} {...chartGridLine} />
            ))}
            {/* Hour labels under the chart; the peak hour is highlighted. */}
            <XAxis
              type="number"
              dataKey="hour"
              domain={[FIRST_HOUR, LAST_HOUR]}
              ticks={axisHours}
              interval={0}
              tickLine={false}
              axisLine={false}
              tick={<ChartEdgeTick first={FIRST_HOUR} last={LAST_HOUR} highlight={peak?.hour} format={toLabel} />}
            />
            <Tooltip cursor={chartLineCursor} isAnimationActive={false} content={<ChartTooltip getLines={getTooltipLines} />} />
            {/* Today as a filled gold line and the rolling average as a dashed line. */}
            <Area type="monotone" dataKey="today" stroke={chartColors.gold} strokeWidth={2.5} fill={chartColors.gold} fillOpacity={0.15} dot={false} activeDot={ACTIVE_DOT} isAnimationActive={false} />
            <Line type="monotone" dataKey="average" stroke={chartColors.goldDark} strokeOpacity={0.5} strokeWidth={2} strokeDasharray="4 4" strokeLinecap="round" dot={false} activeDot={false} isAnimationActive={false} />
            {/* Marker at the busiest hour with its label. */}
            {peak && <ReferenceDot x={peak.hour} y={hourly.today[peak.hour]} r={4.5} shape={<ChartPeakMarker text={tooltip} />} />}
          </ComposedChart>
        </ChartCanvas>

        {/* The insight line only exists when today has check-ins. */}
        {peak && (
          <p className="mt-auto flex items-center gap-2 rounded-xl bg-alabaster p-2.5 text-[11px]">
            <InsightIcon aria-hidden="true" className="size-4 shrink-0 text-gold-dark" />
            <span className="min-w-0 flex-1 text-muted">
              {insightPrefix} <span className="font-bold text-charcoal">{toLabel(peak.hour)}</span> · {peak.checkIns} {tooltipSuffix}
            </span>
            <span className="shrink-0 rounded-full bg-gold px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-charcoal">{insightBadge}</span>
          </p>
        )}
      </PanelCard>
    </Reveal>
  );
}
