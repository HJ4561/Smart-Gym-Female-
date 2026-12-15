// Import shared pieces.
import Reveal from '../ui/Reveal';
import StatCard from '../member-shared/StatCard';
// Import texts.
import { notificationsText } from '../../data/member/notifications';

// Four summary cards above the feed; the unread number is the one of the bell, the others are calculated from the notifications.
export default function NotificationStats({ counts, unreadCount }) {
  // Read the texts of the cards.
  const { unread, total, action, today, sectionLabel } = notificationsText.stats;
  // A list as long as the limit of the backend may have older notifications behind it.
  const totalCaption = counts.all >= total.limit ? total.limitCaption : total.caption;

  // Render the cards; they rise into place one after another.
  return (
    <section aria-label={sectionLabel} className="grid grid-cols-2 gap-2 lg:grid-cols-4">
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard label={unread.label} icon={unread.icon} value={unreadCount} caption={unread.caption} tinted className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        <StatCard label={total.label} icon={total.icon} value={counts.all} caption={totalCaption} className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        <StatCard label={action.label} icon={action.icon} value={counts.actionRequired} caption={action.caption} danger={counts.actionRequired > 0} tinted className="h-full" />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
        <StatCard label={today.label} icon={today.icon} value={counts.today} caption={today.caption} className="h-full" />
      </Reveal>
    </section>
  );
}
