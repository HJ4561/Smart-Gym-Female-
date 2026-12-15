// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts.
import { adminInboxText } from '../../data/admin/inbox';

// Four compact tiles: unread, read and archived messages from the counts of the backend, and the messages of the gym day.
export default function InboxStats({ summary }) {
  // Read the texts and icons of the tiles.
  const { label, unread, read, archived, today } = adminInboxText.stats;

  // Tiles in display order.
  const tiles = [
    { ...unread, value: summary.unread },
    { ...read, value: summary.read },
    { ...archived, value: summary.archived },
    { ...today, value: summary.today, tinted: true },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 xl:grid-cols-4 print:hidden">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.05}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} caption={tile.caption} tinted={tile.tinted} className="h-full" />
        </Reveal>
      ))}
    </section>
  );
}
