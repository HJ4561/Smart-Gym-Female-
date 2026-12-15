// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
// Import the hook and the texts.
import { useReferral } from "../../hooks/useReferral";
import { dashboardText } from "../../data/member/dashboard";

// Card of the dashboard that invites friends: the reward, the numbers of friends and earnings, the invitation link with copy and share buttons, and the code.
// It renders nothing while loading and stays hidden for staff accounts or when the referral cannot be loaded.
export default function InviteFriendCard() {
  // Read the texts and the icon of the card.
  const {
    ariaLabel,
    icon: Icon,
    eyebrow,
    description,
    joinedLabel,
    earnedLabel,
    linkLabel,
    copyLabel,
    copiedLabel,
    shareLabel,
    codeNote,
  } = dashboardText.invite;
  // Load the referral and get the actions.
  const { status, referral, copied, copyLink, share } = useReferral();
  if (status !== "ready" || !referral) return null;

  // Render the heading with the two numbers, then the link row and the code note.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard
        as="section"
        aria-label={ariaLabel}
        className="flex flex-col gap-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-2.5">
            <span
              aria-hidden="true"
              className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-lg text-gold-dark"
            >
              <Icon />
            </span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                {eyebrow}
              </p>
              <p className="mt-0.5 text-[11px] leading-relaxed text-muted sm:text-xs">
                {description(referral.reward)}
              </p>
            </div>
          </div>
          <dl className="flex shrink-0 gap-4 text-right">
            <div>
              <dd className="text-lg font-extrabold leading-none sm:text-xl">
                {referral.joined}
              </dd>
              <dt className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                {joinedLabel}
              </dt>
            </div>
            <div>
              <dd className="text-lg font-extrabold leading-none sm:text-xl">
                {referral.earned}
              </dd>
              <dt className="mt-1 text-[10px] font-bold uppercase tracking-wider text-muted">
                {earnedLabel}
              </dt>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            readOnly
            value={referral.link}
            aria-label={linkLabel}
            onFocus={(event) => event.target.select()}
            className="h-9 min-w-0 flex-1 truncate rounded-lg bg-alabaster px-3 font-mono text-[11px] text-charcoal/80 outline-none focus-visible:ring-2 focus-visible:ring-gold sm:text-xs"
          />
          <div className="grid grid-cols-2 gap-2 sm:flex">
            <Button type="button" size="md" onClick={copyLink}>
              {copied ? copiedLabel : copyLabel}
            </Button>
            <Button type="button" size="md" variant="soft" onClick={share}>
              {shareLabel}
            </Button>
          </div>
        </div>

        <p className="text-[11px] text-muted">{codeNote(referral.code)}</p>
      </PanelCard>
    </Reveal>
  );
}
