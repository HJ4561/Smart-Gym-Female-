// Import the chart library pieces.
import { Bar, BarChart, CartesianGrid, Cell, Tooltip, XAxis, YAxis } from 'recharts';
// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
import ChartCanvas from '../charts/ChartCanvas';
import ChartTooltip from '../charts/ChartTooltip';
// Import texts, theme and helpers.
import { adminFinanceText } from '../../data/admin/finance';
import { chartAxisTick, chartBarCursor, chartColors } from '../../constants/chartTheme';
import { niceMoneyCeiling } from '../../utils/chartTicks';
import { formatMoney } from '../../utils/formatMoney';
import { formatNumber } from '../../utils/formatNumber';

// Margins around the plot, in pixels; the left side is wider because it holds the value labels.
const CHART_MARGIN = { top: 8, right: 4, bottom: 0, left: 0 };
// Opacity of the bars of the newer months that are not the latest one.
const RECENT_OPACITY = 0.8;

// Bar chart of the money received in each of the last twelve months; older months are pale and the latest months use the brand gold.
export default function RevenueChart({ months, currency }) {
  // Read the texts of the card.
  const { eyebrow, title, totalLabel, ariaPrefix } = adminFinanceText.chart;
  // Vertical scale: the top of the chart is a clean number above the highest month.
  const { top, ticks } = niceMoneyCeiling(Math.max(...months.map((month) => month.value), 1));
  const total = months.reduce((sum, month) => sum + month.value, 0);
  // The newer half of the months uses the gold colour.
  const firstGold = Math.floor(months.length / 2);
  // Text alternative that lists every month with its value.
  const chartLabel = `${ariaPrefix}. ${months.map((month) => `${month.label} ${formatNumber(month.value)}`).join(', ')}`;
  // Lines of the tooltip of the hovered month.
  const getTooltipLines = (payload) => [`${payload[0].payload.label}: ${currency} ${formatMoney(payload[0].payload.value)}`];

  // Render the heading, the chart and its text alternative.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard className="flex flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
          </div>
          <p className="inline-flex items-center gap-1.5 rounded-full bg-alabaster px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-muted">
            <span aria-hidden="true" className="size-2 rounded-full bg-gold" />
            {totalLabel} <span className="text-xs text-charcoal">{currency} {formatMoney(total)}</span>
          </p>
        </div>

        {/* Narrow screens scroll the chart sideways so the twelve months stay readable. */}
        <div className="overflow-x-auto">
          <ChartCanvas label={chartLabel} className="h-48 min-w-130 sm:h-56">
            <BarChart data={months} margin={CHART_MARGIN} barCategoryGap="22%" accessibilityLayer={false}>
              {/* Dashed horizontal grid; the zero line is drawn by the horizontal axis. */}
              <CartesianGrid vertical={false} strokeDasharray="3 3" stroke={chartColors.charcoal} strokeOpacity={0.15} />
              <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: chartColors.charcoal, strokeOpacity: 0.15 }} tick={chartAxisTick} interval={0} />
              <YAxis width={48} domain={[0, top]} ticks={ticks} tickLine={false} axisLine={false} tick={chartAxisTick} tickFormatter={formatNumber} />
              <Tooltip cursor={chartBarCursor} isAnimationActive={false} content={<ChartTooltip getLines={getTooltipLines} />} />
              {/* One bar per month: pale for older months, brand gold for the newer ones and full gold for the latest. */}
              <Bar dataKey="value" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {months.map((month, index) => (
                  <Cell key={`${month.label}-${index}`} fill={index >= firstGold ? chartColors.gold : chartColors.goldSoft} fillOpacity={index >= firstGold && index !== months.length - 1 ? RECENT_OPACITY : 1} />
                ))}
              </Bar>
            </BarChart>
          </ChartCanvas>
        </div>
      </PanelCard>
    </Reveal>
  );
}
