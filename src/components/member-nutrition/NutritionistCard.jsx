// Import shared pieces.
import SmartImage from "../ui/SmartImage";
import Button from "../ui/Button";
import StatusPill from "../member-shared/StatusPill";
// Import texts, helpers and constants.
import { nutritionText } from "../../data/member/nutrition";
import { formatPrice } from "../../utils/formatPrice";
import { buildMemberNutritionistPath } from "../../constants/routes";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// One nutrition specialist: portrait, name with the verified mark, title, credentials, short biography, specialties, rating, rate and two actions.
// The spotlight layout is the large horizontal card of the featured specialist; the default layout is the compact card of the grid.
export default function NutritionistCard({ nutritionist, spotlight = false }) {
  // Read the texts and icons of the card.
  const {
    verifiedIcon: VerifiedIcon,
    verifiedLabel,
    featuredLabel,
    acceptingLabel,
    notAcceptingLabel,
    starIcon: StarIcon,
    newLabel,
    reviewsSuffix,
    yearsSuffix,
    currency,
    rateSuffix,
    maxSpecialties,
    profileLabel,
    requestLabel,
  } = nutritionText.card;
  // Both actions open the specialist page; the request action jumps to the request panel.
  const profilePath = buildMemberNutritionistPath(nutritionist.id);

  // Portrait; a tile with the brand colours stands in when the specialist has no photo.
  const portrait = (
    <div
      className={cn(
        "shrink-0 self-start overflow-hidden rounded-xl",
        spotlight ? "aspect-[3/4] w-24 sm:w-36" : "size-14 sm:size-16",
      )}
    >
      <SmartImage
        src={nutritionist.photo}
        alt={`${nutritionist.name}${nutritionist.title ? ` - ${nutritionist.title}` : ""}`}
      />
    </div>
  );

  // Name with the verified mark and the featured pill, the booking status, the title and the credentials.
  const identity = (
    <>
      <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
        <h3
          className={cn(
            "flex flex-wrap items-center gap-1 font-extrabold",
            spotlight ? "text-sm sm:text-lg" : "text-sm",
          )}
        >
          {nutritionist.name}
          {nutritionist.verified && (
            <VerifiedIcon
              role="img"
              aria-label={verifiedLabel}
              className="size-4 text-gold"
            />
          )}
          {nutritionist.featured && (
            <StatusPill
              tone="dark"
              className="ml-1 normal-case tracking-normal"
            >
              {featuredLabel}
            </StatusPill>
          )}
        </h3>
        <StatusPill
          tone={nutritionist.accepting ? "success" : "muted"}
          className="normal-case tracking-normal"
        >
          {nutritionist.accepting ? acceptingLabel : notAcceptingLabel}
        </StatusPill>
      </div>
      {nutritionist.title && (
        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-deep">
          {nutritionist.title}
        </p>
      )}
      {nutritionist.credentials && (
        <p className="text-[11px] text-muted sm:text-xs">
          {nutritionist.credentials}
        </p>
      )}
    </>
  );

  // Biography, specialty tags, rating, experience, rate and the two actions.
  const details = (
    <>
      {nutritionist.bio && (
        <p
          className={cn(
            "text-[11px] leading-relaxed text-charcoal/80 sm:text-xs",
            spotlight ? "line-clamp-3" : "line-clamp-2",
          )}
        >
          {nutritionist.bio}
        </p>
      )}
      {/* Specialty tags. */}
      {nutritionist.specialties.length > 0 && (
        <ul className="flex flex-wrap gap-1">
          {nutritionist.specialties
            .slice(0, maxSpecialties)
            .map((specialty) => (
              <li
                key={specialty}
                className="rounded-full bg-alabaster px-2 py-0.5 text-[10px] text-charcoal/80"
              >
                {specialty}
              </li>
            ))}
        </ul>
      )}
      {/* Rating, experience, rate and the two actions. */}
      <div className="mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-2 border-t border-charcoal/10 pt-2">
        <div className="flex flex-col gap-0.5 text-[11px] text-muted">
          <p className="flex flex-wrap items-center gap-x-1.5">
            <StarIcon aria-hidden="true" className="size-3.5 text-gold" />
            {nutritionist.rating > 0 ? (
              <>
                <span className="font-bold text-charcoal">
                  {nutritionist.rating.toFixed(1)}
                </span>
                <span>
                  ({nutritionist.reviews} {reviewsSuffix})
                </span>
              </>
            ) : (
              <span className="font-bold text-charcoal">{newLabel}</span>
            )}
            {nutritionist.years > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  {nutritionist.years} {yearsSuffix}
                </span>
              </>
            )}
          </p>
          {nutritionist.rate > 0 && (
            <p
              className={cn(
                "font-extrabold text-gold-dark",
                spotlight ? "text-sm" : "text-xs",
              )}
            >
              {currency} {formatPrice(nutritionist.rate)}{" "}
              <span className="text-xs font-normal text-muted">
                {rateSuffix}
              </span>
            </p>
          )}
        </div>
        <div className="flex gap-2">
          <Button to={profilePath} variant="soft" size="xs">
            {profileLabel}
          </Button>
          {nutritionist.accepting && (
            <Button to={`${profilePath}#request`} size="xs">
              {requestLabel}
            </Button>
          )}
        </div>
      </div>
    </>
  );

  // The spotlight card places the portrait beside all the content; the grid card places the portrait beside the identity only.
  return spotlight ? (
    <article className="flex min-w-0 gap-3 rounded-2xl border-t-4 border-gold bg-white p-3 shadow-card transition-shadow hover:shadow-card-hover sm:gap-4 sm:p-4">
      {portrait}
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {identity}
        {details}
      </div>
    </article>
  ) : (
    <article className="flex h-full min-w-0 flex-col gap-2.5 rounded-2xl bg-white p-3 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex min-w-0 gap-2.5">
        {portrait}
        <div className="flex min-w-0 flex-1 flex-col gap-1">{identity}</div>
      </div>
      {details}
    </article>
  );
}
