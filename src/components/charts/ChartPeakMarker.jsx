// Import the hook that reports the drawn width of the chart.
import { useChartWidth } from 'recharts';
// Import the helpers that size and place the label pill.
import { measurePillWidth, placePill } from '../../utils/chartLabel';
import { chartDotRadius } from '../../constants/chartTheme';

// Height of the label pill and its distance above the marker, in pixels.
const PILL_HEIGHT = 18;
const PILL_GAP = 8;

// Marker that highlights one point of a chart: a ringed dot with a dark label pill above it; the chart library supplies cx and cy.
export default function ChartPeakMarker({ cx, cy, text, align = 'center' }) {
  // The chart width keeps the pill inside the drawing.
  const chartWidth = useChartWidth();
  const width = measurePillWidth(text);
  const left = placePill({ anchorX: cx, width, chartWidth, align });
  const top = cy - PILL_HEIGHT - PILL_GAP;

  // Render the dot, the pill and its text.
  return (
    <g>
      <circle cx={cx} cy={cy} r={chartDotRadius.marker} strokeWidth="2" className="fill-white stroke-gold-dark" />
      <rect x={left} y={top} width={width} height={PILL_HEIGHT} rx={PILL_HEIGHT / 2} className="fill-charcoal" />
      <text x={left + width / 2} y={top + PILL_HEIGHT / 2 + 3.5} textAnchor="middle" className="fill-white text-[10px] font-semibold">
        {text}
      </text>
    </g>
  );
}
