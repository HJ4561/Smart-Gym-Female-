// Width of one character of the node labels and the horizontal padding of the label, in SVG units.
const CHAR_WIDTH = 5.4;
const LABEL_PADDING = 12;

// Simple human silhouette with gold nodes and labels for the measured regions; coordinates belong to a 300 x 300 drawing.
// The view prop switches between the front and the posterior (back) silhouette.
export default function BodyFigure({ nodes, label, view = "front" }) {
  // Render the silhouette, the details of the chosen view, the scan line and the labelled nodes.
  return (
    <svg
      viewBox="0 0 300 300"
      role="img"
      aria-label={label}
      className="h-auto max-h-72 w-full"
    >
      {/* The figure is shifted right so labels on both sides stay inside the drawing. */}
      <g transform="translate(30 0)">
        <g className="fill-charcoal/75">
          <circle cx="120" cy="36" r="14" />
          <rect x="113" y="48" width="14" height="14" rx="4" />
          <path d="M 92 62 Q 120 54 148 62 L 154 128 Q 150 150 140 170 L 100 170 Q 90 150 86 128 Z" />
          <rect x="68" y="64" width="16" height="86" rx="8" />
          <rect x="156" y="64" width="16" height="86" rx="8" />
          <rect x="97" y="164" width="21" height="118" rx="10" />
          <rect x="122" y="164" width="21" height="118" rx="10" />
        </g>
        {/* Back details: the spine, the shoulder blades and the lower back curve mark the posterior view. */}
        {view === "back" && (
          <g aria-hidden="true">
            <line
              x1="120"
              y1="62"
              x2="120"
              y2="164"
              strokeWidth="1.5"
              strokeDasharray="2 3"
              strokeLinecap="round"
              className="stroke-white/50"
            />
            <ellipse
              cx="106"
              cy="90"
              rx="8"
              ry="13"
              transform="rotate(8 106 90)"
              className="fill-white/15"
            />
            <ellipse
              cx="134"
              cy="90"
              rx="8"
              ry="13"
              transform="rotate(-8 134 90)"
              className="fill-white/15"
            />
            <path
              d="M 100 150 Q 120 160 140 150"
              fill="none"
              strokeWidth="1.5"
              strokeLinecap="round"
              className="stroke-white/35"
            />
          </g>
        )}
        {/* Horizontal scan line across the body. */}
        <line
          x1="40"
          y1="128"
          x2="200"
          y2="128"
          strokeWidth="1"
          strokeDasharray="3 3"
          className="stroke-gold/70"
        />
        {nodes.map((node) => {
          // Label width grows with the text, and the label sits on the chosen side of the node.
          const width = node.label.length * CHAR_WIDTH + LABEL_PADDING;
          const x = node.side === "left" ? node.x - 10 - width : node.x + 10;
          return (
            <g key={node.id}>
              <circle
                cx={node.x}
                cy={node.y}
                r="9"
                fill="none"
                strokeWidth="1"
                strokeDasharray="2 2"
                className="stroke-gold"
              />
              <circle cx={node.x} cy={node.y} r="4" className="fill-gold" />
              <rect
                x={x}
                y={node.y - 8}
                width={width}
                height="16"
                rx="8"
                className="fill-white"
              />
              <text
                x={x + width / 2}
                y={node.y + 3}
                textAnchor="middle"
                className="fill-charcoal text-[9px] font-bold"
              >
                {node.label}
              </text>
            </g>
          );
        })}
      </g>
    </svg>
  );
}
