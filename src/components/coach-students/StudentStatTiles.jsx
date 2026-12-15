// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts and helpers.
import { coachStudentDetailText } from '../../data/coach/studentDetail';
import { formatIsoDay } from '../../utils/formatIsoDay';
import { formatKg } from '../../utils/formatKg';

// The eight number tiles of a student: visits, workouts, kilograms lifted and the last visit, then the sessions with the coach and the membership.
export default function StudentStatTiles({ insights, membership }) {
  // Read the texts and icons of the tiles.
  const { label, visits, workouts, lifted, lastVisit, completed, missed, upcoming, membership: membershipTile, noMembership, noVisit } = coachStudentDetailText.tiles;
  // The tiles in reading order; the value of a tile may be a number or a text.
  const tiles = [
    { ...visits, value: insights.visits30 },
    { ...workouts, value: insights.workouts30 },
    { ...lifted, value: formatKg(insights.tonnage30) },
    { ...lastVisit, value: formatIsoDay(insights.lastVisitAt) || noVisit },
    { ...completed, value: insights.sessionsCompleted },
    { ...missed, value: insights.sessionsMissed },
    { ...upcoming, value: insights.upcomingSessions },
    { ...membershipTile, value: membership?.name || noMembership },
  ];

  // Render the tiles; they rise into place one after another.
  return (
    <section aria-label={label} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      {tiles.map((tile, index) => (
        <Reveal key={tile.label} from="up" distance={30} duration={0.6} delay={index * 0.04}>
          <StatCard label={tile.label} icon={tile.icon} value={tile.value} className="h-full" />
        </Reveal>
      ))}
    </section>
  );
}
