// Import shared pieces.
import Reveal from '../ui/Reveal';
import Button from '../ui/Button';
import PanelCard from '../member-shared/PanelCard';
// Import the hook and the texts.
import { useReferral } from '../../hooks/useReferral';
import { profileText } from '../../data/member/profile';

// Card of the profile page with the referral code of the member, the copy and share buttons, the reward and the numbers of friends and earnings.
// It renders nothing while loading and stays hidden for staff accounts or when the referral cannot be loaded.
export default function ReferralCard() {
  // Read the texts and the icon of the card.
  const { eyebrow, icon: Icon, title, description, codeLabel, rewardLine, joinedLabel, earnedLabel, earnedPrefix, copyLabel, copiedLabel, shareLabel } = profileText.referral;
  // Load the referral and get the actions.
  const { status, referral, copied, copy, share } = useReferral();
  if (status !== 'ready' || !referral) return null;

  // Render the heading, the code, the buttons, the reward and the two numbers.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard as="section" aria-label={title} className="flex flex-col gap-3">
        <header className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold-soft text-xl text-gold-dark">
            <Icon />
          </span>
          <div className="leading-tight">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{eyebrow}</p>
            <h2 className="text-base font-extrabold sm:text-lg">{title}</h2>
          </div>
        </header>
        <p className="text-[11px] leading-relaxed text-muted">{description}</p>
        <div className="grid gap-2.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
          <div className="rounded-2xl bg-alabaster px-4 py-3 text-center">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{codeLabel}</p>
            <p className="font-mono text-xl font-extrabold tracking-widest sm:text-2xl">{referral.code}</p>
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" size="sm" variant="soft" onClick={copy}>
              {copied ? copiedLabel : copyLabel}
            </Button>
            <Button type="button" size="sm" onClick={share}>
              {shareLabel}
            </Button>
          </div>
        </div>
        <p className="text-[11px] font-semibold">{rewardLine(referral.reward)}</p>
        <dl className="grid grid-cols-2 gap-2">
          <div className="rounded-xl bg-alabaster px-3 py-2">
            <dt className="text-[10px] text-muted">{joinedLabel}</dt>
            <dd className="text-sm font-extrabold">{referral.joined}</dd>
          </div>
          <div className="rounded-xl bg-alabaster px-3 py-2">
            <dt className="text-[10px] text-muted">{earnedLabel}</dt>
            <dd className="text-sm font-extrabold">
              {earnedPrefix} {referral.earned}
            </dd>
          </div>
        </dl>
      </PanelCard>
    </Reveal>
  );
}
