// Estimated width of one character of a chart label, in pixels, at the label font size.
const CHAR_WIDTH = 5.6;
// Horizontal padding inside the label pill, in pixels.
const PILL_PADDING = 16;
// Smallest distance between the pill and the edge of the chart, in pixels.
const EDGE_MARGIN = 4;
// How far a right-aligned pill extends beyond its anchor point, in pixels, so the pointer of the pill stays near the marker.
const END_OVERHANG = 12;

// Estimate the width of a pill that has to hold the given text.
export function measurePillWidth(text) {
  return Math.ceil(String(text).length * CHAR_WIDTH + PILL_PADDING);
}

// Compute the left edge of a pill so it stays inside the chart: centred on the anchor, or ending near the anchor when align is "end".
export function placePill({ anchorX, width, chartWidth, align = 'center' }) {
  // Preferred left edge before the pill is kept inside the chart.
  const preferred = align === 'end' ? anchorX - width + END_OVERHANG : anchorX - width / 2;
  // Right-most left edge that keeps the pill inside; an unknown chart width does not limit the pill.
  const maxLeft = Number.isFinite(chartWidth) ? Math.max(chartWidth - width - EDGE_MARGIN, EDGE_MARGIN) : Infinity;
  return Math.min(Math.max(preferred, EDGE_MARGIN), maxLeft);
}
