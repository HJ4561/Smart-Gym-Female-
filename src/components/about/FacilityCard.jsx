// Import icons.
import { MdPlace } from 'react-icons/md';
// Import shared pieces.
import SmartImage from '../ui/SmartImage';
// Import the text of the facilities section.
import { facilitiesZones } from '../../data/facilities';

// Photo card for one facility of the website collection (id, name, description, tag, location, imageUrl).
export default function FacilityCard({ facility }) {
  // The footer shows only the parts the facility has, and it is left out when both are empty.
  const hasFooter = Boolean(facility.tag || facility.location);
  // Render the photo, then the name, the description and the footer line.
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow hover:shadow-card-hover">
      <div className="relative h-32 overflow-hidden">
        <SmartImage src={facility.imageUrl} alt={facility.name} />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="text-sm font-bold">{facility.name}</h3>
        <p className="flex-1 text-xs leading-relaxed text-muted">{facility.description}</p>
        {hasFooter ? (
          <p className="mt-1 flex items-center justify-between gap-2 border-t border-gold-soft pt-2 text-[11px] font-bold text-gold-dark">
            {facility.tag ? <span className="min-w-0">{facility.tag}</span> : null}
            {facility.location ? (
              <span className="ml-auto flex min-w-0 items-center gap-1">
                <span className="sr-only">{facilitiesZones.locationLabel}:</span>
                {facility.location}
                <MdPlace aria-hidden="true" className="size-4 shrink-0" />
              </span>
            ) : null}
          </p>
        ) : null}
      </div>
    </article>
  );
}
