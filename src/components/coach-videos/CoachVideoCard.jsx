// Import shared pieces.
import StatusPill from '../member-shared/StatusPill';
import CoachVideoThumbnail from './CoachVideoThumbnail';
// Import texts and helpers.
import { coachVideosText } from '../../data/coach/videos';
import { formatAdminPrice } from '../../utils/buildAdminClassModel';
import { cn } from '../../utils/cn';

// One video of the coach as a card: the still, the waiting-change bar, the title with its level, the machine, the length, the price and the number sold.
// The whole card opens the edit panel; hiding and deleting live inside that panel.
export default function CoachVideoCard({ video, onEdit }) {
  // Read the texts of the card.
  const { card } = coachVideosText;
  const price = video.price > 0 ? formatAdminPrice(video.price) : card.free;

  // Render the card as one button.
  return (
    <li>
      <button
        type="button"
        onClick={() => onEdit(video)}
        aria-label={card.editLabel(video.title)}
        className={cn('flex h-full w-full flex-col gap-2 rounded-2xl bg-white p-2.5 text-left shadow-card transition-shadow duration-200 hover:shadow-hero', !video.active && 'opacity-80')}
      >
        <CoachVideoThumbnail url={video.thumbnailUrl} title={video.title} />
        {video.pendingFields.length > 0 && <span className="rounded-md bg-gold-soft px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-gold-dark">{card.badges.change}</span>}
        <span className="flex min-w-0 flex-col gap-0.5 text-[11px]">
          <span className="flex flex-wrap items-center gap-1.5 text-xs font-extrabold">
            <span className="min-w-0 flex-1 break-words">{video.title}</span>
            <StatusPill tone="neutral" className="normal-case tracking-normal">
              {video.tierLabel}
            </StatusPill>
          </span>
          {video.approvalStatus !== 'approved' && (
            <span className="flex">
              <StatusPill tone={video.approvalStatus === 'pending' ? 'warning' : 'danger'}>{card.badges[video.approvalStatus]}</StatusPill>
            </span>
          )}
          {!video.active && (
            <span className="flex">
              <StatusPill tone="muted">{card.badges.hidden}</StatusPill>
            </span>
          )}
          <span className="text-muted">{card.machine(video.exercise, video.machineCode)}</span>
          <span className="font-semibold">{card.meta(video.minutes, video.purchases, price)}</span>
        </span>
      </button>
    </li>
  );
}
