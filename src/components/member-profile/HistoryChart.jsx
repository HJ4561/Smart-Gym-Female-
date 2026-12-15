// Import the chart library pieces.
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceDot,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
// Import shared pieces.
import ChartCanvas from "../charts/ChartCanvas";
import ChartPeakMarker from "../charts/ChartPeakMarker";
import ChartTooltip from "../charts/ChartTooltip";
// Import helpers, texts and the theme.
import { niceDomain, buildTicks } from "../../utils/chartTicks";
import { profileText } from "../../data/member/profile";
import {
  chartAxisTick,
  chartColors,
  chartLineCursor,
} from "../../constants/chartTheme";

// Margins around the plot, in pixels; the top leaves room for the label of the last point and the sides are held by the two value axes.
const CHART_MARGIN = { top: 34, right: 0, bottom: 0, left: 0 };
// Width reserved for each value axis, in pixels.
const AXIS_WIDTH = 42;
// Style of the dot that follows the pointer.
const ACTIVE_DOT = {
  r: 4,
  fill: chartColors.white,
  stroke: chartColors.goldDark,
  strokeWidth: 2,
};

// Two-line chart: lean mass in gold (left axis) and body fat as a dark dashed line (right axis).
export default function HistoryChart({ points, className = "h-52 sm:h-56" }) {
  // Read the texts of the tooltip.
  const { leanSuffix, fatSuffix } = profileText.history;
  // Value ranges of both lines, rounded to clean axis ticks.
  const [leanLow, leanHigh] = niceDomain(
    Math.min(...points.map((p) => p.lean)),
    Math.max(...points.map((p) => p.lean)),
  );
  const [fatLow, fatHigh] = niceDomain(
    Math.min(...points.map((p) => p.fat)),
    Math.max(...points.map((p) => p.fat)),
  );
  // Axis ticks, four on each side.
  const leanTicks = buildTicks(leanLow, leanHigh, 4);
  const fatTicks = buildTicks(fatLow, fatHigh, 4);
  // Tooltip text of a point, also used as the text alternative of the chart for the last point.
  const describePoint = (point) =>
    `${point.label}: ${point.lean} ${leanSuffix} / ${point.fat}% ${fatSuffix}`;
  const lastIndex = points.length - 1;
  const last = points[lastIndex];
  // One row per scan; the position on the horizontal axis is the index so equal month names never collide.
  const data = points.map((point, index) => ({ ...point, index }));
  // Long ranges show only every second month name to avoid crowding; the last name is always shown.
  const labelStep = points.length > 8 ? 2 : 1;
  const labelIndexes = data
    .filter((row) => row.index % labelStep === 0 || row.index === lastIndex)
    .map((row) => row.index);
  // Lines of the tooltip of the hovered point.
  const getTooltipLines = (payload) => [describePoint(payload[0].payload)];

  // Render the grid, the lines, the dots, the axes and the tooltip.
  return (
    <ChartCanvas label={describePoint(last)} className={className}>
      <ComposedChart
        data={data}
        margin={CHART_MARGIN}
        accessibilityLayer={false}
      >
        {/* Horizontal grid lines at the ticks of the lean mass axis. */}
        <CartesianGrid
          vertical={false}
          yAxisId="lean"
          stroke={chartColors.charcoal}
          strokeOpacity={0.1}
        />
        {/* Names of the periods under the chart. */}
        <XAxis
          type="number"
          dataKey="index"
          domain={[0, Math.max(lastIndex, 1)]}
          ticks={labelIndexes}
          interval={0}
          padding={{ left: 12, right: 12 }}
          tickLine={false}
          axisLine={false}
          tick={chartAxisTick}
          tickFormatter={(index) => points[index]?.label ?? ""}
        />
        {/* Lean mass axis on the left and body fat axis on the right. */}
        <YAxis
          yAxisId="lean"
          width={AXIS_WIDTH}
          domain={[leanLow, leanHigh]}
          ticks={leanTicks}
          tickLine={false}
          axisLine={false}
          tick={chartAxisTick}
          tickFormatter={(tick) => `${tick} kg`}
        />
        <YAxis
          yAxisId="fat"
          orientation="right"
          width={AXIS_WIDTH}
          domain={[fatLow, fatHigh]}
          ticks={fatTicks}
          tickLine={false}
          axisLine={false}
          tick={chartAxisTick}
          tickFormatter={(tick) => `${tick}%`}
        />
        <Tooltip
          cursor={chartLineCursor}
          isAnimationActive={false}
          content={<ChartTooltip getLines={getTooltipLines} />}
        />
        {/* Lean mass as a filled gold line with a dot for every scan. */}
        <Area
          yAxisId="lean"
          type="monotone"
          dataKey="lean"
          stroke={chartColors.gold}
          strokeWidth={2.5}
          fill={chartColors.gold}
          fillOpacity={0.15}
          dot={{ r: 3, fill: chartColors.gold, strokeWidth: 0 }}
          activeDot={ACTIVE_DOT}
          isAnimationActive={false}
        />
        {/* Body fat as a dark dashed line with a dot for every scan. */}
        <Line
          yAxisId="fat"
          type="monotone"
          dataKey="fat"
          stroke={chartColors.charcoal}
          strokeWidth={1.8}
          strokeDasharray="4 4"
          strokeLinecap="round"
          dot={{ r: 2.6, fill: chartColors.charcoal, strokeWidth: 0 }}
          activeDot={false}
          isAnimationActive={false}
        />
        {/* Marker with the label above the last lean mass point. */}
        <ReferenceDot
          xAxisId={0}
          yAxisId="lean"
          x={lastIndex}
          y={last.lean}
          r={5}
          shape={<ChartPeakMarker text={describePoint(last)} align="end" />}
        />
      </ComposedChart>
    </ChartCanvas>
  );
}
