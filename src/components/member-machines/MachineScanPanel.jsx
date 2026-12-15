// Import shared pieces.
import Button from "../ui/Button";
import { cn } from "../../utils/cn";

// Corner marks that frame the camera view like a viewfinder.
const CORNERS = [
  "left-2.5 top-2.5 rounded-tl-sm border-l-2 border-t-2",
  "right-2.5 top-2.5 rounded-tr-sm border-r-2 border-t-2",
  "bottom-2.5 left-2.5 rounded-bl-sm border-b-2 border-l-2",
  "bottom-2.5 right-2.5 rounded-br-sm border-b-2 border-r-2",
];

// Camera view of the machine scanner: the live preview with a viewfinder, a short hint and a button that closes the camera.
// The video element is always mounted because the scanner attaches the camera stream to it; the panel is only hidden while the camera is off.
export default function MachineScanPanel({
  videoRef,
  active,
  starting,
  title,
  description,
  startingLabel,
  closeLabel,
  onClose,
}) {
  return (
    <div
      className={cn(
        "relative h-56 overflow-hidden rounded-2xl bg-charcoal sm:h-64",
        !active && "hidden",
      )}
    >
      <video
        ref={videoRef}
        muted
        playsInline
        aria-label={title}
        className="absolute inset-0 size-full object-cover"
      />
      {CORNERS.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute z-10 size-4 border-white",
            position,
          )}
        />
      ))}
      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col items-center gap-1.5 bg-linear-to-t from-charcoal/85 to-transparent p-3 pt-8 text-center text-white">
        <p className="text-xs font-extrabold">
          {starting ? startingLabel : title}
        </p>
        <p className="text-[11px] text-white/80">{description}</p>
        <Button type="button" size="xs" variant="outline" onClick={onClose}>
          {closeLabel}
        </Button>
      </div>
    </div>
  );
}
