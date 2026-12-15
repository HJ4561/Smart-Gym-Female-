// Import the chart library pieces.
import { Area, AreaChart, ReferenceDot, Tooltip, XAxis, YAxis } from 'recharts';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import ChartCanvas from '../charts/ChartCanvas';
import ChartEdgeTick from '../charts/ChartEdgeTick';
import ChartPeakMarker from '../charts/ChartPeakMarker';
import ChartTooltip from '../charts/ChartTooltip';
// Import the texts and the theme.
import { attendanceText } from '../../data/member/attendance';
import { chartColors, chartLineCursor } from '../../constants/chartTheme';

// Margins around the plot, in pixels; the top leaves room for the label of the marker.
const CHART_MARGIN = { top: 30, right: 10, bottom: 0, left: 10 };
// First and last hour of the day, the ends of the horizontal axis.
const FIRST_HOUR = 0;
const LAST_HOUR = 23;
// Style of the dot that follows the pointer.
const ACTIVE_DOT = { r: 4, fill: chartColors.white, stroke: chartColors.goldDark, strokeWidth: 2 };

// Format an hour of the day as "HH:00".
const formatHour = (hour) => `${String(hour).padStart(2, '0')}:00`;

// Line chart of the check-ins of the gym during the day, with a marker at the hour when the member usually checks in.
export default function HourlyLoadChart({ hourly }) {
  // Read the texts of the card.
  const { eyebrow, title, description, chartLabel, axisLabels, markerPrefix, peakSuffix, insightIcon: InsightIcon, insightTitle, usualPrefix, emptyUsual, quietPrefix, quietSuffix, busyPrefix } = attendanceText.hourly;
  const { curve, peakHour, campusPeakHour, quietHour } = hourly;
  // One row per hour with its load in percent.
  const data = curve.map((load, hour) => ({ hour, load }));
  // The marker only exists when the member has a usual check-in hour.
  const hasMarker = peakHour !== null;
  const tooltip = hasMarker ? `${markerPrefix} ${formatHour(peakHour)} · ${curve[peakHour]}% ${peakSuffix}` : '';
  // Lines of the tooltip of the hovered hour.
  const getTooltipLines = (payload) => [`${formatHour(payload[0].payload.hour)} · ${payload[0].payload.load}%`];
  // Find the label that the card shows for an hour of the axis.
  const labelOfHour = (hour) => axisLabels.find((axis) => axis.hour === hour)?.label ?? formatHour(hour);

  // Render the heading, the chart and the insight.
  return (
    <Reveal from="right" distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
        <div className="-mt-1.5">
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          <p className="text-[11px] text-muted">{description}</p>
        </div>

        <ChartCanvas label={hasMarker ? tooltip : chartLabel} className="h-40 sm:h-48">
          <AreaChart data={data} margin={CHART_MARGIN} accessibilityLayer={false}>
            {/* The load is always a percentage, so the value axis is fixed and hidden. */}
            <YAxis hide domain={[0, 100]} />
            {/* Hour labels under the curve. */}
            <XAxis
              type="number"
              dataKey="hour"
              domain={[FIRST_HOUR, LAST_HOUR]}
              ticks={axisLabels.map((axis) => axis.hour)}
              interval={0}
              tickLine={false}
              axisLine={false}
              tick={<ChartEdgeTick first={FIRST_HOUR} last={LAST_HOUR} format={labelOfHour} />}
            />
            <Tooltip cursor={chartLineCursor} isAnimationActive={false} content={<ChartTooltip getLines={getTooltipLines} />} />
            <Area type="monotone" dataKey="load" stroke={chartColors.gold} strokeWidth={2.5} fill={chartColors.gold} fillOpacity={0.15} dot={false} activeDot={ACTIVE_DOT} isAnimationActive={false} />
            {/* Marker at the usual check-in hour with its label. */}
            {hasMarker && <ReferenceDot x={peakHour} y={curve[peakHour]} r={4.5} shape={<ChartPeakMarker text={tooltip} />} />}
          </AreaChart>
        </ChartCanvas>

        <p className="mt-auto flex items-start gap-2 rounded-xl bg-alabaster p-3 text-[11px] leading-relaxed">
          <InsightIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-gold-dark" />
          <span>
            <span className="block font-extrabold">{insightTitle}</span>
            <span className="text-muted">
              {hasMarker ? `${usualPrefix} ${formatHour(peakHour)}.` : emptyUsual}
              {quietHour !== null && ` ${quietPrefix} ${formatHour(quietHour)} ${quietSuffix}`}
              {quietHour === null && campusPeakHour !== null && ` ${busyPrefix} ${formatHour(campusPeakHour)}.`}
            </span>
          </span>
        </p>
      </PanelCard>
    </Reveal>
  );
}
