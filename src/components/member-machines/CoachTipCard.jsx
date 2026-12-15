// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import the texts.
import { machineGuideText } from '../../data/member/machineGuide';

// Small card with a practical tip from the coaches.
export default function CoachTipCard() {
  // Read the texts and the icon of the card.
  const { icon: Icon, title, text } = machineGuideText.tip;

  // Render the icon next to the tip.
  return (
    <Reveal from="right" distance={50} duration={0.7} delay={0.15}>
      <PanelCard tinted className="flex items-start gap-2.5">
        <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-gold-dark" />
        <div>
          <p className="text-xs font-extrabold">{title}</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-muted">{text}</p>
        </div>
      </PanelCard>
    </Reveal>
  );
}
