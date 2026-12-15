// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
// Import texts and constants.
import { profileText } from "../../data/member/profile";
import { MEMBER_ROUTES } from "../../constants/routes";

// Card of the profile page that sends the member to the screen where the password is changed.
export default function PasswordCard() {
  // Read the texts and the icon of the card.
  const {
    eyebrow,
    icon: Icon,
    title,
    description,
    changeLabel,
  } = profileText.security.password;

  // Render the heading, the advice and the link to the change-password screen.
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
        <div>
          <Button to={MEMBER_ROUTES.CHANGE_PASSWORD} size="sm" variant="soft">
            {changeLabel} <span aria-hidden="true">→</span>
          </Button>
        </div>
      </PanelCard>
    </Reveal>
  );
}
