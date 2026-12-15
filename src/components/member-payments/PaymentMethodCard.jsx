// Import shared pieces.
import Reveal from '../ui/Reveal';
import PanelCard from '../member-shared/PanelCard';
// Import the texts.
import { paymentsText } from '../../data/member/payments';

// Card with the accepted payment methods, the recently used ones and the note that cards are never stored.
export default function PaymentMethodCard({ methods }) {
  // Read the texts and icons of the card.
  const { eyebrow, eyebrowIcon: EyebrowIcon, title, acceptedTitle, recentTitle, neverStored, neverStoredIcon: LockIcon } = paymentsText.method;

  // Render the heading, the method lists and the note.
  return (
    <Reveal from="left" distance={50} duration={0.7}>
      <PanelCard className="flex flex-col gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            <EyebrowIcon aria-hidden="true" className="size-3.5" />
            {eyebrow}
          </p>
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
        </div>

        {/* Accepted methods; the block is hidden when the backend sent none. */}
        {methods.accepted.length > 0 && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{acceptedTitle}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {methods.accepted.map((method) => (
                <li key={method.id} className="rounded-full bg-alabaster px-2.5 py-1 text-[10px] font-semibold">
                  {method.label}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Methods the member used lately; the block is hidden when there are none. */}
        {methods.recent.length > 0 && (
          <div className="border-t border-gold-soft/70 pt-3">
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">{recentTitle}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {methods.recent.map((label) => (
                <li key={label} className="rounded-full bg-gold-soft px-2.5 py-1 text-[10px] font-semibold">
                  {label}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Reassurance that the portal never keeps card details. */}
        <p className="flex items-center gap-1.5 rounded-xl bg-alabaster p-2.5 text-[10px] leading-snug text-muted">
          <LockIcon aria-hidden="true" className="size-3.5 shrink-0 text-gold-dark" />
          {neverStored}
        </p>
      </PanelCard>
    </Reveal>
  );
}
