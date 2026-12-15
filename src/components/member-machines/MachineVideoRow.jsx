// Import shared pieces.
import Button from '../ui/Button';
import StatusPill from '../member-shared/StatusPill';
// Import texts, routes and helpers.
import { machineGuideText } from '../../data/member/machineGuide';
import { MEMBER_ROUTES } from '../../constants/routes';
import { formatMoney } from '../../utils/formatMoney';

// One video of a machine: tier, title, coach, length, a short description, how the member has access and the action that fits.
// The action is "Watch video" for an open video, "Buy" for a locked video with a price, and the plans that include the video otherwise.
export default function MachineVideoRow({ video }) {
  // Read the texts of the row.
  const { rowIcon: VideoIcon, watchLabel, buyLabel, includedLabel, plansLabel, minutes } = machineGuideText.videos;

  // Render the details on the left and the action on the right.
  return (
    <li className="flex flex-col gap-2 rounded-xl bg-alabaster/70 p-2.5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex min-w-0 items-start gap-2">
        {/* Thumbnail of the video, or a video icon when there is none, so the row is recognised as a video. */}
        {video.thumbnailUrl ? (
          <img src={video.thumbnailUrl} alt="" loading="lazy" className="h-12 w-20 shrink-0 rounded-lg bg-cream object-cover" />
        ) : (
          <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-lg bg-cream text-xl text-gold-dark">
            <VideoIcon />
          </span>
        )}
      <div className="flex min-w-0 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {video.tierLabel && <StatusPill tone="neutral">{video.tierLabel}</StatusPill>}
          {video.accessLabel && <StatusPill tone={video.canWatch ? 'success' : 'muted'}>{video.accessLabel}</StatusPill>}
        </div>
        <h3 className="text-xs font-extrabold leading-snug">{video.title}</h3>
        <p className="text-[10px] text-muted">{[video.coach, video.minutes > 0 ? minutes(video.minutes) : ''].filter(Boolean).join(' · ')}</p>
        {video.description && <p className="line-clamp-2 text-[11px] leading-relaxed text-muted">{video.description}</p>}
      </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
        {video.canWatch && (
          <Button href={video.url} target="_blank" rel="noopener noreferrer" variant="soft" size="xs">
            {watchLabel}
          </Button>
        )}
        {!video.canWatch && video.canBuy && (
          <Button to={video.payPath} size="xs">
            {buyLabel(formatMoney(video.price))}
          </Button>
        )}
        {!video.canWatch && !video.canBuy && (
          <>
            {video.includedIn.length > 0 && <span className="text-[11px] font-semibold">{includedLabel(video.includedIn.join(', '))}</span>}
            <Button to={MEMBER_ROUTES.MEMBERSHIP} variant="light" size="xs">
              {plansLabel}
            </Button>
          </>
        )}
      </div>
    </li>
  );
}
