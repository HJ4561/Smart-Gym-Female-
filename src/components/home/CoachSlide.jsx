// Import the shared image component.
import SmartImage from "../ui/SmartImage";

// One coach on the ring: a background-free portrait that is plain content at the front and a button on the sides.
export default function CoachSlide({
  // Coach content (name, image and image description).
  coach,
  // Zero-based index of this slide inside the carousel.
  index,
  // Total number of slides, used in the accessible slide label.
  total,
  // Ring position name (-2, -1, 0, 1, 2 or "back") that the stylesheet turns into a 3D transform.
  position,
  // Whether this coach is the one at the front of the ring.
  isActive,
  // Prefix of the accessible label of the button that brings a side coach to the front.
  showLabel,
  // Callback that moves the ring so this coach comes to the front.
  onSelect,
}) {
  // Only the coach at the front needs a described image; side portraits are labelled by their button instead.
  const portrait = (
    <SmartImage
      src={coach.image}
      alt={isActive ? coach.imageAlt : ""}
      width={720}
      height={1080}
      className="object-contain object-bottom"
    />
  );

  // Render the portrait inside the slide.
  return (
    <div
      role="group"
      aria-roledescription="slide"
      aria-label={`${index + 1} / ${total}`}
      data-pos={position}
      className="coach-slide"
    >
      {isActive ? (
        <div className="coach-figure">{portrait}</div>
      ) : (
        <button
          type="button"
          onClick={() => onSelect(index)}
          aria-label={`${showLabel} ${coach.name}`}
          className="coach-figure"
        >
          {portrait}
        </button>
      )}
    </div>
  );
}
