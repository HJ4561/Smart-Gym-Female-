// Import shared pieces.
import Reveal from "../ui/Reveal";
import StatCard from "../member-shared/StatCard";
// Import texts and helpers.
import { paymentsText } from "../../data/member/payments";
import { formatPrice } from "../../utils/formatPrice";
import { formatDate } from "../../utils/formatDate";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// Describe the time left on a membership in words, for example "6 months 1 day"; the answer is a placeholder when nothing can be said.
function describeTimeLeft(membership, texts) {
  if (!membership) return texts.noPlan;
  const { timeRemaining, daysLeft, status } = membership;
  if (
    timeRemaining?.expired === true ||
    status === "expired" ||
    (daysLeft !== null && daysLeft < 0)
  )
    return texts.expired;
  const withUnit = (count, words) =>
    `${count} ${count === 1 ? words.one : words.many}`;
  if (timeRemaining) {
    const { months, days } = timeRemaining;
    return [
      months > 0 && withUnit(months, texts.monthWords),
      (days > 0 || months === 0) && withUnit(days, texts.dayWords),
    ]
      .filter(Boolean)
      .join(" ");
  }
  return daysLeft === null ? texts.unknown : withUnit(daysLeft, texts.dayWords);
}

// Row of summary tiles: total spent, pending, locker credit, the time left on the membership and refunds.
// The numbers come from the backend summary; the membership tile appears only when the membership has been loaded (null means the member has no plan).
export default function BillingSummaryTiles({ summary, membership }) {
  // Read the texts and icons of the tiles.
  const {
    currency,
    spent,
    pending,
    credit,
    refunded,
    membership: membershipTile,
  } = paymentsText.tiles;
  const showMembership = membership !== undefined;

  // Render the tiles; they rise into place one after another.
  return (
    <section
      aria-label={tr("Billing summary")}
      className={cn(
        "grid grid-cols-2 gap-2",
        showMembership ? "lg:grid-cols-5" : "lg:grid-cols-4",
      )}
    >
      <Reveal from="up" distance={30} duration={0.6}>
        <StatCard
          label={spent.label}
          icon={spent.icon}
          prefix={currency}
          value={formatPrice(summary.totalSpent)}
          caption={spent.caption}
          tinted
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.08}>
        {/* The caption tells whether anything is waiting for payment. */}
        <StatCard
          label={pending.label}
          icon={pending.icon}
          prefix={currency}
          value={formatPrice(summary.pending)}
          caption={summary.pending > 0 ? pending.caption : pending.emptyCaption}
          className="h-full"
        />
      </Reveal>
      <Reveal from="up" distance={30} duration={0.6} delay={0.16}>
        {/* Locker credit is not open yet: the tile says tr("Coming soon") instead of a balance (the code stays for launch). */}
        <StatCard
          label={credit.label}
          icon={credit.icon}
          prefix={summary.lockerEnabled ? currency : undefined}
          value={summary.lockerEnabled ? formatPrice(summary.balance) : credit.comingSoon}
          caption={summary.lockerEnabled ? credit.caption : credit.comingSoonCaption}
          tinted
          className="h-full"
        />
      </Reveal>
      {showMembership && (
        <Reveal from="up" distance={30} duration={0.6} delay={0.24}>
          <StatCard
            label={membershipTile.label}
            icon={membershipTile.icon}
            value={describeTimeLeft(membership, membershipTile)}
            caption={
              membership?.expiryDate
                ? membershipTile.caption(formatDate(membership.expiryDate))
                : undefined
            }
            className="h-full"
          />
        </Reveal>
      )}
      {/* With five tiles the last one takes the whole row on phones. */}
      <Reveal
        from="up"
        distance={30}
        duration={0.6}
        delay={0.32}
        className={showMembership ? "col-span-2 lg:col-span-1" : undefined}
      >
        <StatCard
          label={refunded.label}
          icon={refunded.icon}
          prefix={currency}
          value={formatPrice(summary.refunded)}
          caption={refunded.caption}
          className="h-full"
        />
      </Reveal>
    </section>
  );
}
