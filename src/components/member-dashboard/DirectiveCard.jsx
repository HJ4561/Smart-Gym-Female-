// Import shared pieces.
import Button from "../ui/Button";
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import the arrow icon of the action button.
import { MdArrowForward } from "react-icons/md";
// Import texts, icons, helpers and constants.
import { dashboardText } from "../../data/member/dashboard";
import { directiveIcons, fallbackDirectiveIcon } from "../../data/member/directiveIcons";
import { resolveDirectiveLink } from "../../utils/resolveDirectiveLink";
import { MEMBER_ROUTES } from "../../constants/routes";

// One suggestion card of the day: a coloured tag with the icon, the title, the sentence below it and the action button.
// The button is left out when its link leads nowhere in the member portal or only back to the dashboard that is already open.
export default function DirectiveCard({ directive, className }) {
  // Read the label that is used when the backend sends none.
  const { defaultActionLabel } = dashboardText.directives;
  const { tag, tone, icon, title, body, footer, cta, link } = directive;
  const Icon = directiveIcons[icon] ?? fallbackDirectiveIcon;
  const target = resolveDirectiveLink(link);
  const showAction = Boolean(target) && target !== MEMBER_ROUTES.DASHBOARD;

  // Render the card with the same surface as the other dashboard cards.
  return (
    <Reveal from="left" distance={50} duration={0.7} className={className}>
      <PanelCard className="flex h-full flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          {tag ? (
            <StatusPill tone="neutral" className={tone === "accent" ? "bg-gold" : undefined}>
              {tag}
            </StatusPill>
          ) : (
            <span aria-hidden="true" />
          )}
          <Icon aria-hidden="true" className="size-4 shrink-0 text-gold-dark" />
        </div>
        <h3 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h3>
        {body && <p className="text-[11px] leading-relaxed text-muted sm:text-xs">{body}</p>}
        {(footer || showAction) && (
          <div className="mt-auto flex items-center justify-between gap-2 pt-1">
            {footer && <span className="min-w-0 truncate text-[10px] text-muted">{footer}</span>}
            {showAction && (
              <Button to={target} variant="dark" size="sm" icon={<MdArrowForward aria-hidden="true" />} className="ml-auto">
                {cta || defaultActionLabel}
              </Button>
            )}
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
