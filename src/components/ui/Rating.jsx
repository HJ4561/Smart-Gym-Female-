// Import the star icon.
import { MdStar } from 'react-icons/md';

// Display a row of filled gold stars for a testimonial or review score.
export default function Rating({ value = 5 }) {
  // Render an accessible group of stars with a text alternative.
  return (
    <div role="img" aria-label={`${value} out of 5 stars`} className="flex gap-0.5 text-gold">
      {/* Create one star per rating point. */}
      {Array.from({ length: value }, (_, index) => (
        <MdStar key={index} aria-hidden="true" className="size-3.5" />
      ))}
    </div>
  );
}
