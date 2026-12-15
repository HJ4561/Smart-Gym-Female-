// Import shared pieces.
import Reveal from '../ui/Reveal';
import ProgressMeter from '../member-shared/ProgressMeter';
import AttendanceStatCard from './AttendanceStatCard';
// Import the texts.
import { attendanceText } from '../../data/member/attendance';

// Footer line with a left and a right text; it renders nothing when both are empty.
function FooterLine({ left, right }) {
  if (!left && !right) return null;
  return (
    <p className="flex items-center justify-between gap-2 text-[9px] leading-tight text-muted">
      <span>{left}</span>
      <span>{right}</span>
    </p>
  );
}

// Four summary cards: streak, check-ins of the month, hours under load and the best training window; every number and footer comes from the backend.
export default function AttendanceStats({ stats }) {
  // Read the texts of the cards.
  const { sectionLabel, streak, frequency, load, rhythm } = attendanceText.stats;

  // Render the cards; they rise into place one after another.
  return (
    <section aria-label={sectionLabel} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <AttendanceStatCard label={streak.label} title={streak.title} icon={streak.icon} value={stats.streak.value} unit={stats.streak.unit}>
          <ProgressMeter value={stats.streak.progress} label={streak.title} />
          {stats.streak.footer && <p className="text-[9px] leading-tight text-muted">{stats.streak.footer}</p>}
        </AttendanceStatCard>
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <AttendanceStatCard label={frequency.label} title={frequency.title} icon={frequency.icon} value={stats.month.value} unit={stats.month.unit}>
          <FooterLine left={stats.month.footer} right={stats.month.footerRight} />
        </AttendanceStatCard>
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <AttendanceStatCard label={load.label} title={load.title} icon={load.icon} value={stats.hours.value} unit={stats.hours.unit}>
          <FooterLine left={stats.hours.footer} right={stats.hours.footerRight} />
        </AttendanceStatCard>
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <AttendanceStatCard label={rhythm.label} title={rhythm.title} icon={rhythm.icon} value={stats.prime.value}>
          <FooterLine left={stats.prime.footer} right={stats.prime.footerRight} />
        </AttendanceStatCard>
      </Reveal>
    </section>
  );
}
