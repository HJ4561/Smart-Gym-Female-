// Import the star icons.
import { MdStar, MdStarHalf, MdStarBorder } from 'react-icons/md';

// Five stars for a real score (1–5, halves allowed): filled, half and empty stars, with the score as the text alternative.
export default function Rating({ value = 0, max = 5 }) {
  const score = Math.max(0, Math.min(max, Number(value) || 0));
  const rounded = Math.round(score * 2) / 2;
  return (
    <div role="img" aria-label={`${score.toFixed(1)} out of ${max} stars`} className="flex gap-0.5 text-gold">
      {Array.from({ length: max }, (_, index) => {
        const Icon = rounded >= index + 1 ? MdStar : rounded >= index + 0.5 ? MdStarHalf : MdStarBorder;
        return <Icon key={index} aria-hidden="true" className="size-3.5" />;
      })}
    </div>
  );
}
