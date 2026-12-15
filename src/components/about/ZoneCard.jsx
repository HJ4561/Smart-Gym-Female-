// Import shared pieces.
import SmartImage from "../ui/SmartImage";

// Photo card describing one dedicated zone of the studio.
export default function ZoneCard({ zone }) {
  // Pull the icon component out of the data object so it can be rendered as JSX.
  const Icon = zone.icon;
  // Render the photo with a number badge, then the title, text and feature tag.
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-card-hover">
      <div className="relative h-32 overflow-hidden">
        <SmartImage
          src={zone.image}
          alt={zone.alt}
          className={zone.imageClass}
        />
        <span className="absolute left-2 top-2 rounded-full bg-gold px-2 py-0.5 text-[10px] font-bold">
          Zone {zone.number}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="text-sm font-bold">{zone.title}</h3>
        <p className="flex-1 text-xs leading-relaxed text-muted">{zone.text}</p>
        <p className="mt-1 flex items-center justify-between gap-2 border-t border-gold-soft pt-2 text-[11px] font-bold text-gold-dark">
          {zone.tag}
          <Icon aria-hidden="true" className="size-4" />
        </p>
      </div>
    </article>
  );
}
