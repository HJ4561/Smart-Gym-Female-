// Import the chart library pieces.
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Tooltip, XAxis, YAxis } from 'recharts';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import ChartCanvas from '../charts/ChartCanvas';
import ChartTooltip from '../charts/ChartTooltip';
// Import texts, theme and helpers.
import { adminInsightsText } from '../../data/admin/insights';
import { chartAxisTick, chartBarCursor, chartColors } from '../../constants/chartTheme';
import { niceCeiling } from '../../utils/chartTicks';

// Margins around the plot, in pixels; the top leaves room for the values written above the bars.
const CHART_MARGIN = { top: 18, right: 4, bottom: 0, left: 0 };
// Smallest height of a bar, in pixels; it is invisible but keeps an empty month in the drawing so its value of zero is still written.
const EMPTY_BAR_HEIGHT = 0.01;
// Text style of the values written above the bars.
const VALUE_LABEL = { fill: chartColors.charcoal, fontSize: 10, fontWeight: 700 };

// Bar chart of one value per month with the values written above the bars; flagged months use the highlight colour.
export default function MonthlyBarChart({ eyebrow, title, totalLabel, points, legend, barClass, flagClass, direction = 'right' }) {
  // Read the shared word that precedes the total.
  const { totalPrefix } = adminInsightsText.charts;
  // Vertical scale: the top of the chart is a clean number above the highest value.
  const { top, ticks } = niceCeiling(Math.max(...points.map((point) => point.value), 1));
  // Sum of all months.
  const total = points.reduce((sum, point) => sum + point.value, 0);
  // Lines of the tooltip of the hovered month.
  const getTooltipLines = (payload) => [`${payload[0].payload.label}: ${payload[0].payload.value}`];

  // Render the heading, the chart and the legend.
  return (
    <Reveal from={direction} distance={50} duration={0.7} className="h-full">
      <PanelCard className="flex h-full flex-col gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          </div>
          <p className="text-right">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-muted">{totalLabel}</span>
            <span className="text-base font-extrabold uppercase text-gold-deep sm:text-lg">
              {totalPrefix} {total}
            </span>
          </p>
        </div>

        <ChartCanvas label={`${title}. ${totalPrefix} ${total}`} className="h-44 sm:h-52">
          <BarChart data={points} margin={CHART_MARGIN} barCategoryGap="30%" accessibilityLayer={false}>
            {/* Horizontal grid lines at the values of the vertical axis. */}
            <CartesianGrid vertical={false} stroke={chartColors.charcoal} strokeOpacity={0.1} />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={chartAxisTick} interval={0} />
            <YAxis width={28} domain={[0, top]} ticks={ticks} allowDecimals={false} tickLine={false} axisLine={false} tick={chartAxisTick} />
            <Tooltip cursor={chartBarCursor} isAnimationActive={false} content={<ChartTooltip getLines={getTooltipLines} />} />
            {/* One bar per month; the colour classes decide the fill of normal and flagged months. */}
            <Bar dataKey="value" radius={[2, 2, 0, 0]} minPointSize={EMPTY_BAR_HEIGHT} isAnimationActive={false}>
              {points.map((point) => (
                <Cell key={point.label} className={point.flag ? flagClass : barClass} />
              ))}
              {/* The value of every month is written above its bar. */}
              <LabelList dataKey="value" position="top" offset={4} {...VALUE_LABEL} />
            </Bar>
          </BarChart>
        </ChartCanvas>

        <ul className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-gold-soft/70 pt-2.5 text-[10px] font-semibold text-muted">
          {legend.map((item) => (
            <li key={item.label} className="flex items-center gap-1.5">
              <span aria-hidden="true" className={`size-2 rounded-sm ${item.swatchClass}`} />
              {item.label}
            </li>
          ))}
        </ul>
      </PanelCard>
    </Reveal>
  );
}
