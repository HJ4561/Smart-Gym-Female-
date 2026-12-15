// Import shared pieces.
import Reveal from '../ui/Reveal';
import { shopText } from '../../data/member/shop';

// Banner at the bottom of the shop that explains how orders are prepared and collected.
export default function LockerServiceBanner() {
  // Read the texts and the icon of the banner.
  const { icon: Icon, title, text } = shopText.service;

  // Render the icon with the text.
  return (
    <Reveal from="up" distance={40} duration={0.7}>
      <aside className="flex items-start gap-3 rounded-2xl bg-alabaster p-3.5">
        <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-lg text-gold-dark">
          <Icon />
        </span>
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-deep">{title}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">{text}</p>
        </div>
      </aside>
    </Reveal>
  );
}
