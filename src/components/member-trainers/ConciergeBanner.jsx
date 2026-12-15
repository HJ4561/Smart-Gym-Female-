// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
// Import texts and helpers.
import { trainersText } from '../../data/member/trainers';
import { getWhatsAppLink } from '../../config/siteConfig';

// Banner at the bottom of the directory that offers help from the head concierge.
export default function ConciergeBanner() {
  // Read the texts and the icon of the banner.
  const { icon: Icon, title, text, prompt, actionLabel, message } = trainersText.concierge;

  // Render the icon with the text and the contact button.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <aside className="flex flex-col gap-3 rounded-2xl bg-alabaster p-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-2.5">
          <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-soft text-lg text-gold-dark">
            <Icon />
          </span>
          <div>
            <p className="text-xs font-extrabold sm:text-sm">{title}</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">{text}</p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          <span className="text-[11px] font-bold text-gold-deep">{prompt}</span>
          <Button href={getWhatsAppLink(message)} variant="dark" size="sm">
            {actionLabel}
          </Button>
        </div>
      </aside>
    </Reveal>
  );
}
