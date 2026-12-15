// Import shared pieces.
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import texts and helpers.
import { nutritionistDetailText } from "../../data/member/nutritionistDetail";
import { formatPrice } from "../../utils/formatPrice";
import { t as tr } from '../../i18n/translate';

// Profile header of one specialist: portrait, name, title, credentials, booking status and specialties, followed by four figure tiles (rating, experience, clients and rate).
export default function NutritionistProfileCard({ nutritionist }) {
  // Read the texts and icons of the card.
  const {
    verifiedIcon: VerifiedIcon,
    verifiedLabel,
    featuredLabel,
    acceptingLabel,
    notAcceptingLabel,
    acceptingIcon: AcceptingIcon,
    eyebrow,
    newLabel,
    stats,
    currency,
  } = nutritionistDetailText;
  // The four tiles; a figure the backend did not record shows a dash instead of zero.
  const tiles = [
    {
      id: "rating",
      icon: stats.rating.icon,
      value:
        nutritionist.rating > 0 ? nutritionist.rating.toFixed(1) : newLabel,
      caption: stats.rating.caption(nutritionist.reviews),
    },
    {
      id: "experience",
      icon: stats.experience.icon,
      value:
        nutritionist.years > 0 ? String(nutritionist.years) : stats.emptyValue,
      caption: stats.experience.caption,
    },
    {
      id: "clients",
      icon: stats.clients.icon,
      value: String(nutritionist.clients),
      caption: stats.clients.caption,
    },
    {
      id: "rate",
      icon: stats.rate.icon,
      value:
        nutritionist.rate > 0
          ? `${currency} ${formatPrice(nutritionist.rate)}`
          : stats.emptyValue,
      caption: stats.rate.caption,
    },
  ];

  // Render the header card, then the figure tiles.
  return (
    <div className="flex flex-col gap-2.5">
      <Reveal from="left" distance={50} duration={0.7}>
        <PanelCard className="flex gap-3 border-t-4 border-gold sm:gap-4">
          <div className="aspect-square w-24 shrink-0 self-start overflow-hidden rounded-xl sm:w-36">
            <SmartImage
              src={nutritionist.photo}
              alt={`${nutritionist.name}${nutritionist.title ? ` - ${nutritionist.title}` : ""}`}
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              {eyebrow}
            </p>
            <h2 className="flex flex-wrap items-center gap-1.5 text-lg font-extrabold leading-tight sm:text-2xl">
              {nutritionist.name}
              {nutritionist.verified && (
                <VerifiedIcon
                  role="img"
                  aria-label={verifiedLabel}
                  className="size-5 text-gold"
                />
              )}
              {nutritionist.featured && (
                <StatusPill tone="dark" className="normal-case tracking-normal">
                  {featuredLabel}
                </StatusPill>
              )}
            </h2>
            {(nutritionist.title || nutritionist.credentials) && (
              <p className="flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted sm:text-xs">
                {nutritionist.title && (
                  <span className="font-bold text-gold-deep">
                    {nutritionist.title}
                  </span>
                )}
                {nutritionist.title && nutritionist.credentials && (
                  <span aria-hidden="true">·</span>
                )}
                {nutritionist.credentials && (
                  <span>{nutritionist.credentials}</span>
                )}
              </p>
            )}
            <StatusPill
              tone={nutritionist.accepting ? "success" : "muted"}
              icon={AcceptingIcon}
              className="normal-case tracking-normal"
            >
              {nutritionist.accepting ? acceptingLabel : notAcceptingLabel}
            </StatusPill>
            {nutritionist.specialties.length > 0 && (
              <ul className="flex flex-wrap gap-1">
                {nutritionist.specialties.map((specialty) => (
                  <li
                    key={specialty}
                    className="rounded-full bg-alabaster px-2 py-0.5 text-[10px] text-charcoal/80"
                  >
                    {specialty}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </PanelCard>
      </Reveal>

      {/* One tile per figure. */}
      <ul className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {tiles.map((tile, index) => (
          <Reveal
            key={tile.id}
            as="li"
            from="up"
            distance={30}
            duration={0.6}
            delay={index * 0.06}
          >
            <PanelCard className="flex items-center gap-2.5 p-3 sm:p-3">
              <span
                aria-hidden="true"
                className="grid size-9 shrink-0 place-items-center rounded-xl bg-gold-soft text-lg text-gold-dark"
              >
                <tile.icon />
              </span>
              <div className="min-w-0 leading-tight">
                <p className="truncate text-sm font-extrabold sm:text-base">
                  {tile.value}
                </p>
                <p className="truncate text-[10px] text-muted">
                  {tile.caption}
                </p>
              </div>
            </PanelCard>
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
