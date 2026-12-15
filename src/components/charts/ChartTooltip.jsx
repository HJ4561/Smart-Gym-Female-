// Tooltip shown while the pointer rests on a chart; the lines of text come from the chart that uses it.
export default function ChartTooltip({ active, payload, label, getLines }) {
  // Nothing is shown while no data point is hovered.
  if (!active || !payload?.length) return null;
  // Ask the chart for the lines that describe the hovered point.
  const lines = getLines(payload, label);

  // Render the lines inside the dark pill used by the whole dashboard.
  return (
    <div className="rounded-xl bg-charcoal px-2.5 py-1.5 text-[10px] font-semibold leading-snug text-white shadow-card">
      {lines.map((line) => (
        <p key={line}>{line}</p>
      ))}
    </div>
  );
}
