// Import helpers.
import { getInitials } from '../../utils/getInitials';
import { cn } from '../../utils/cn';

// Round badge with the initials of a person, used in every admin list.
export default function InitialsBadge({ name, className }) {
  // The badge is decorative: the name is always written next to it.
  return (
    <span aria-hidden="true" className={cn('grid size-7 shrink-0 place-items-center rounded-full bg-gold-soft text-[10px] font-bold', className)}>
      {getInitials(name)}
    </span>
  );
}
