// Import the router link.
import { Link } from "react-router-dom";
// Import shared pieces.
import SmartImage from "../ui/SmartImage";
import Button from "../ui/Button";
import RatingBadge from "../member-shared/RatingBadge";
import StatusPill from "../member-shared/StatusPill";
// Import texts, helpers and constants.
import { trainersText } from "../../data/member/trainers";
import { weekdayRange } from "../../utils/buildTrainerModel";
import { formatMoney } from "../../utils/formatMoney";
import { getInitials } from "../../utils/getInitials";
import { cn } from "../../utils/cn";
import { buildMemberTrainerPath } from "../../constants/routes";

// One coach of the directory: portrait with the availability dot, name, title, rating, experience, specialties, working days, price and the action that fits the booking status.
export default function TrainerCard({ trainer }) {
  // Read the texts and icons of the card.
  const {
    verifiedIcon: VerifiedIcon,
    verifiedLabel,
    acceptingLabel,
    notAcceptingLabel,
    newCoachLabel,
    yearsSuffix,
    weekdaysIcon: WeekdaysIcon,
    arrowIcon: ArrowIcon,
    currency,
    sessionSuffix,
    freeLabel,
    noPriceLabel,
    bookLabel,
    profileLabel,
    maxSpecialties,
  } = trainersText.card;
  // The name and the portrait open the profile; the booking action jumps to the booking panel.
  const profilePath = buildMemberTrainerPath(trainer.id);
  // Title and credentials share one line.
  const subtitle = [trainer.title, trainer.credentials]
    .filter(Boolean)
    .join(" · ");
  const shownSpecialties = trainer.specialties.slice(0, maxSpecialties);
  const hiddenSpecialties =
    trainer.specialties.length - shownSpecialties.length;
  // A coach with a price shows it; a coach who takes clients without a price is free; any other coach shows a dash.
  const priceText =
    trainer.rate > 0
      ? `${currency} ${formatMoney(trainer.rate)}`
      : trainer.accepting
        ? freeLabel
        : noPriceLabel;

  // Render the portrait and the details, then the footer.
  return (
    <article className="flex h-full min-w-0 flex-col gap-3 rounded-2xl bg-white p-3.5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex items-start gap-3">
        {/* Portrait with the availability dot; a coach without a photo shows the initials. */}
        <Link
          to={profilePath}
          aria-label={trainer.name}
          className="relative shrink-0"
        >
          <span className="grid size-20 place-items-center overflow-hidden rounded-xl bg-gold-soft text-xl font-extrabold text-gold-deep sm:size-24">
            {trainer.photo ? (
              <SmartImage src={trainer.photo} alt="" />
            ) : (
              <span aria-hidden="true">{getInitials(trainer.name)}</span>
            )}
          </span>
          <span
            role="img"
            aria-label={trainer.accepting ? acceptingLabel : notAcceptingLabel}
            className={cn(
              "absolute -bottom-1 -right-1 size-3.5 rounded-full ring-2 ring-white",
              trainer.accepting ? "bg-emerald-500" : "bg-charcoal/30",
            )}
          />
        </Link>
        <div className="min-w-0 flex-1">
          <h3 className="flex min-w-0 items-center gap-1 text-sm font-extrabold sm:text-base">
            <Link
              to={profilePath}
              className="truncate hover:underline focus-visible:underline"
            >
              {trainer.name}
            </Link>
            {trainer.verified && (
              <VerifiedIcon
                role="img"
                aria-label={verifiedLabel}
                className="size-4 shrink-0 text-gold"
              />
            )}
          </h3>
          {subtitle && (
            <p className="truncate text-[11px] text-muted sm:text-xs">
              {subtitle}
            </p>
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
            {trainer.reviews > 0 ? (
              <RatingBadge
                rating={trainer.rating}
                reviews={trainer.reviews}
                className="text-charcoal"
              />
            ) : (
              <StatusPill
                tone="neutral"
                className="normal-case tracking-normal"
              >
                {newCoachLabel}
              </StatusPill>
            )}
            {trainer.years > 0 && (
              <span className="text-[11px] text-muted">
                {trainer.years} {yearsSuffix}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Specialty tags. */}
      {trainer.specialties.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {shownSpecialties.map((specialty) => (
            <li
              key={specialty}
              className="rounded-full bg-alabaster px-2 py-0.5 text-[10px] text-charcoal/80"
            >
              {specialty}
            </li>
          ))}
          {hiddenSpecialties > 0 && (
            <li className="rounded-full bg-alabaster px-2 py-0.5 text-[10px] text-charcoal/80">
              +{hiddenSpecialties}
            </li>
          )}
        </ul>
      )}

      {/* Working days and price on the left, the action on the right. */}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 pt-1">
        <div className="min-w-0">
          <p className="flex items-center gap-1 text-[11px] text-muted">
            <WeekdaysIcon aria-hidden="true" className="size-3.5 shrink-0" />
            {trainer.accepting
              ? weekdayRange(trainer.weekdays) || noPriceLabel
              : notAcceptingLabel}
          </p>
          <p className="text-base font-extrabold leading-tight sm:text-lg">
            {priceText}
            <span className="ml-1 text-[11px] font-normal text-muted">
              {sessionSuffix}
            </span>
          </p>
        </div>
        <Button
          to={trainer.accepting ? `${profilePath}#booking` : profilePath}
          size="sm"
          icon={<ArrowIcon aria-hidden="true" className="size-4" />}
        >
          {trainer.accepting ? bookLabel : profileLabel}
        </Button>
      </div>
    </article>
  );
}
