// Colours of the charts, written as references to the theme variables of the stylesheet so a change of the palette reaches every chart.
export const chartColors = {
  // Primary brand gold used for the main lines and bars.
  gold: 'var(--color-gold)',
  // Darker gold used for highlighted bars and markers.
  goldDark: 'var(--color-gold-dark)',
  // Soft gold used for the older bars and light surfaces.
  goldSoft: 'var(--color-gold-soft)',
  // Deep charcoal used for secondary lines and labels.
  charcoal: 'var(--color-charcoal)',
  // Neutral grey used for axis labels and secondary data.
  muted: 'var(--color-muted)',
  // White used for the fill of the marker dots.
  white: 'white',
};

// Text style of the axis labels, shared by every chart so all of them read the same way.
export const chartAxisTick = { fill: chartColors.muted, fontSize: 10, fontWeight: 600 };

// Style of the horizontal grid lines and of the reference lines that draw the grid of a chart without a visible value axis.
export const chartGridLine = { stroke: chartColors.charcoal, strokeOpacity: 0.1, strokeWidth: 1 };

// Style of the vertical guide that follows the pointer on line charts.
export const chartLineCursor = { stroke: chartColors.charcoal, strokeOpacity: 0.15, strokeWidth: 1 };

// Style of the soft band that highlights the hovered column of a bar chart.
export const chartBarCursor = { fill: chartColors.goldSoft, fillOpacity: 0.35 };

// Size of the dots on the lines, in pixels.
export const chartDotRadius = { primary: 3, secondary: 2.6, marker: 4.5 };
