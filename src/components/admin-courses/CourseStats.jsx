// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { adminCoursesText } from '../../data/admin/adminCourses';
import { formatMoney } from '../../utils/formatMoney';

// Six compact tiles: the course counts by status, the enrolments and the course sales.
export default function CourseStats({ stats }) {
  // Read the texts and icons of the tiles.
  const { label, currency, courses, published, draft, archived, enrolments, sales } = adminCoursesText.stats;
  // Tiles in display order; the sales tile has a currency prefix and a tinted surface.
  const tiles = [
    { ...courses, value: stats.total },
    { ...published, value: stats.published },
    { ...draft, value: stats.draft },
    { ...archived, value: stats.archived },
    { ...enrolments, value: stats.enrollments },
    { ...sales, value: formatMoney(stats.revenue), prefix: currency, tinted: true },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.06}>
          <StatCard label={tile.label} icon={tile.icon} prefix={tile.prefix} value={tile.value} tinted={tile.tinted} className={tile.tinted ? 'h-full bg-gold-soft/70' : 'h-full'} />
        </Reveal>
      ))}
    </section>
  );
}
