// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts.
import { adminTrainersText } from '../../data/admin/trainers';

// Five compact tiles: the trainer counts and the average rating.
export default function TrainerStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, trainers, verified, taking, hidden, rating } = adminTrainersText.stats;
  // Tiles in display order; the rating shows one decimal and a dash while nobody has been rated.
  const tiles = [
    { ...trainers, value: stats.total },
    { ...verified, value: stats.verified },
    { ...taking, value: stats.accepting },
    { ...hidden, value: stats.hidden },
    { ...rating, value: stats.rating > 0 ? stats.rating.toFixed(1) : rating.empty, tinted: true },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-5">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.06}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} tinted={tile.tinted} className={tile.tinted ? 'h-full bg-gold-soft/70' : 'h-full'} />
        </Reveal>
      ))}
    </section>
  );
}
