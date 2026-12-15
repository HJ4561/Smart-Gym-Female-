// Import shared pieces and helpers.
import SmartImage from '../ui/SmartImage';
import { getInitials } from '../../utils/getInitials';
import { cn } from '../../utils/cn';

// Round avatar with a gold ring; it shows the profile photo, or the initials when the member has none.
export default function MemberAvatar({ name, photoUrl, className }) {
  // Render the ring and the photo or initials inside it.
  return (
    <span className={cn('grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-gold-soft text-xs font-extrabold text-charcoal ring-2 ring-gold ring-offset-2 ring-offset-cream', className)}>
      {photoUrl ? <SmartImage src={photoUrl} alt={name} /> : <span aria-hidden="true">{getInitials(name)}</span>}
    </span>
  );
}
