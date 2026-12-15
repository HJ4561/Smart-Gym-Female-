// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { coachDashboardText } from '../../data/coach/dashboard';
import { formatMoney } from '../../utils/formatMoney';

// Row of the six number tiles of the coach dashboard: upcoming sessions, active students, live courses, courses in review, rating and the earnings of the last 30 days.
export default function CoachStatTiles({ stats, earned }) {
  // Read the texts and icons of the tiles.
  const { label, upcoming, students, live, review, rating, earned: earnedText } = coachDashboardText.tiles;

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-6">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={upcoming.label} icon={upcoming.icon} value={stats.upcomingSessions} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.05}>
        <StatCard label={students.label} icon={students.icon} value={stats.activeStudents} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.1}>
        <StatCard label={live.label} icon={live.icon} value={stats.coursesPublished} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.15}>
        <StatCard label={review.label} icon={review.icon} value={stats.coursesInReview} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.2}>
        <StatCard
          label={rating.label}
          icon={rating.icon}
          value={stats.rating.toFixed(1)}
          caption={`${stats.reviews} ${rating.reviewsSuffix}`}
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.25}>
        <StatCard
          label={earnedText.label}
          icon={earnedText.icon}
          prefix={coachDashboardText.currency}
          value={formatMoney(earned)}
          caption={earnedText.caption}
          className="h-full"
        />
      </Reveal>
    </section>
  );
}
