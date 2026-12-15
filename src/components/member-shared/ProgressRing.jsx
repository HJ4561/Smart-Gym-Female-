// Import the class merging helper.
import { cn } from '../../utils/cn';

// Geometry of the ring, in SVG units.
const RING_SIZE = 120;
const RING_STROKE = 8;
const RING_RADIUS = (RING_SIZE - RING_STROKE) / 2;
const RING_LENGTH = 2 * Math.PI * RING_RADIUS;

// Circular progress indicator with a slot in the middle; progress is a number between 0 and 1.
export default function ProgressRing({ progress, label, className, smooth = false, children }) {
  // Keep the value inside the valid range.
  const safe = Math.min(1, Math.max(0, progress));
  // Part of the ring that stays empty, so the ring fills as the progress grows.
  const dashOffset = RING_LENGTH * (1 - safe);

  // Render the track, the progress arc and the centred content.
  return (
    <div role="img" aria-label={label} className={cn('relative size-32', className)}>
      <svg viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`} className="size-full -rotate-90" aria-hidden="true">
        <circle cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_RADIUS} fill="none" strokeWidth={RING_STROKE} className="stroke-gold-soft" />
        <circle
          cx={RING_SIZE / 2}
          cy={RING_SIZE / 2}
          r={RING_RADIUS}
          fill="none"
          strokeWidth={RING_STROKE}
          strokeLinecap="round"
          strokeDasharray={RING_LENGTH}
          strokeDashoffset={dashOffset}
          className={cn('stroke-gold', smooth ? 'transition-[stroke-dashoffset] duration-1000 ease-linear motion-reduce:transition-none' : 'transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none')}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-0.5">{children}</div>
    </div>
  );
}
