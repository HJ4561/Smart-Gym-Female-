// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import TwoFactorPanel from "../two-factor/TwoFactorPanel";
// Import texts.
import { twoFactorText } from "../../data/member/twoFactor";
import { profileText } from "../../data/member/profile";

// Card of the profile page with the 2-step verification of the member; it shares a row with the password card.
export default function SecurityCard() {
  // Read the texts and the icon of the card.
  const { eyebrow, title, icon: Icon } = twoFactorText.panel;
  const { description } = profileText.security;

  // Render the heading and the shared panel.
  return (
    <Reveal from="up" distance={30} duration={0.6} className="h-full">
      <PanelCard
        as="section"
        aria-label={title}
        className="flex h-full flex-col gap-3"
      >
        <header className="flex items-center gap-2.5">
          <span
            aria-hidden="true"
            className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-xl text-gold-dark"
          >
            <Icon />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="text-base font-extrabold sm:text-lg">{title}</h2>
          </div>
        </header>
        <p className="text-[11px] leading-relaxed text-muted">{description}</p>
        <TwoFactorPanel />
      </PanelCard>
    </Reveal>
  );
}
