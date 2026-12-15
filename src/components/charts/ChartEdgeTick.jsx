// Label of a tick on the horizontal axis; the first and the last label lean inwards so they never leave the chart, and one value can be highlighted.
export default function ChartEdgeTick({ x, y, payload, first, last, highlight, format }) {
  // The first label starts at its tick, the last label ends at its tick and every other label is centred.
  const anchor = payload.value === first ? 'start' : payload.value === last ? 'end' : 'middle';
  // The highlighted label is drawn bolder and in deep gold.
  const isHighlighted = highlight !== undefined && highlight !== null && payload.value === highlight;

  // Render the text just below the axis line.
  return (
    <text x={x} y={y} dy="0.8em" textAnchor={anchor} className={isHighlighted ? 'fill-gold-deep text-[10px] font-extrabold' : 'fill-muted text-[10px] font-semibold'}>
      {format(payload.value)}
    </text>
  );
}
