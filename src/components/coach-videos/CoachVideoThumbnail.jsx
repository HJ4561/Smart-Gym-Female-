// Import the image component and texts.
import SmartImage from '../ui/SmartImage';
import { coachVideosText } from '../../data/coach/videos';
import { cn } from '../../utils/cn';

// The still of a video in the 16:9 frame that members see, with a round play button in the middle; a video without a still shows a quiet placeholder.
// "url" is the still, "title" is its description for assistive technology.
export default function CoachVideoThumbnail({ url, title, className }) {
  // Read the icon and the texts of the frame.
  const { playIcon: PlayIcon, noImage } = coachVideosText.card;

  // Render the still or the placeholder with the play button above it.
  return (
    <div className={cn('relative aspect-video w-full overflow-hidden rounded-xl bg-charcoal/90', className)}>
      {url ? <SmartImage src={url} alt={title} className="absolute inset-0 size-full object-cover" /> : <p className="absolute inset-x-0 bottom-2 text-center text-[10.5px] font-semibold text-white/70">{noImage}</p>}
      <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid size-9 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-gold text-white shadow-card">
        <PlayIcon className="size-5" />
      </span>
    </div>
  );
}
