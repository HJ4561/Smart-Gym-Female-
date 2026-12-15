// Import shared pieces.
import Reveal from "../ui/Reveal";
import SmartImage from "../ui/SmartImage";
import PanelCard from "../member-shared/PanelCard";
// Import texts and helpers.
import { trainerDetailText } from "../../data/member/trainerDetail";
import { formatMoney } from "../../utils/formatMoney";
import { getInitials } from "../../utils/getInitials";
import { cn } from "../../utils/cn";
import { t as tr } from '../../i18n/translate';

// One figure tile next to the portrait: a small label with its icon, the value with an optional suffix and a caption.
function StatTile({ label, icon: Icon, value, suffix, caption }) {
  // Render the tile.
  return (
    <li className="min-w-0 rounded-xl bg-alabaster p-2.5">
      <p className="flex items-center justify-between gap-1.5 text-[9px] font-bold uppercase tracking-wider text-muted">
        <span className="truncate">{label}</span>
        <Icon aria-hidden="true" className="size-3.5 shrink-0 text-gold-dark" />
      </p>
      <p className="mt-1 flex flex-wrap items-baseline gap-x-1 text-lg font-extrabold leading-tight sm:text-xl">
        {value}
        {suffix && (
          <span className="text-[10px] font-semibold text-muted">{suffix}</span>
        )}
      </p>
      <p className="mt-0.5 text-[9px] font-bold uppercase tracking-wider text-muted">
        {caption}
      </p>
    </li>
  );
}

// Profile of one coach: portrait with the booking status, title, name, credentials, the four figures, the pillars and the biography.
export default function TrainerProfileCard({ trainer }) {
  // Read the texts and icons of the card.
  const {
    verifiedIcon: VerifiedIcon,
    verifiedLabel,
    acceptingLabel,
    notAcceptingLabel,
    aboutTitle,
    emptyBio,
    pillarsLabel,
    coachFallback,
    stats,
  } = trainerDetailText;
  // The rating shows with two decimals; a coach without a rating shows a dash.
  const hasRating = trainer.reviews > 0 && trainer.rating > 0;

  // Render the portrait next to the figures, then the pillars and the biography.
  return (
    <Reveal from="left" distance={50} duration={0.7}>
      <PanelCard className="@container flex flex-col gap-3.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          {/* Portrait with the booking status; a coach without a photo shows the initials. */}
          <div className="flex w-full max-w-52 shrink-0 flex-col gap-2">
            <div className="relative aspect-[4/5] overflow-hidden rounded-xl bg-gold-soft">
              {trainer.photo ? (
                <SmartImage
                  src={trainer.photo}
                  alt={`${trainer.name}${trainer.title ? ` - ${trainer.title}` : ""}`}
                />
              ) : (
                <span
                  aria-hidden="true"
                  className="grid size-full place-items-center text-4xl font-extrabold text-gold-deep"
                >
                  {getInitials(trainer.name)}
                </span>
              )}
              <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-charcoal/75 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur">
                <span
                  aria-hidden="true"
                  className={cn(
                    "size-1.5 rounded-full",
                    trainer.accepting ? "bg-emerald-400" : "bg-white/50",
                  )}
                />
                {trainer.accepting ? acceptingLabel : notAcceptingLabel}
              </span>
            </div>
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                {trainer.verified && (
                  <VerifiedIcon
                    role="img"
                    aria-label={verifiedLabel}
                    className="size-3.5 shrink-0"
                  />
                )}
                <span className="truncate">
                  {trainer.title || coachFallback}
                </span>
              </p>
              <h2 className="text-xl font-extrabold leading-tight sm:text-2xl">
                {trainer.name}
              </h2>
              {trainer.credentials && (
                <p className="text-[11px] text-muted sm:text-xs">
                  {trainer.credentials}
                </p>
              )}
            </div>
          </div>

          {/* The four figures of the coach. */}
          <ul className="grid min-w-0 flex-1 grid-cols-2 gap-2 @4xl:grid-cols-4">
            <StatTile
              label={stats.rating.label}
              icon={stats.rating.icon}
              value={hasRating ? trainer.rating.toFixed(2) : "—"}
              suffix={hasRating ? stats.rating.suffix : ""}
              caption={
                trainer.reviews > 0
                  ? stats.rating.caption(trainer.reviews)
                  : stats.rating.emptyCaption
              }
            />
            <StatTile
              label={stats.experience.label}
              icon={stats.experience.icon}
              value={trainer.years > 0 ? trainer.years : "—"}
              suffix={trainer.years > 0 ? stats.experience.unit : ""}
              caption={stats.experience.caption}
            />
            <StatTile
              label={stats.students.label}
              icon={stats.students.icon}
              value={trainer.students}
              caption={stats.students.caption}
            />
            <StatTile
              label={stats.rate.label}
              icon={stats.rate.icon}
              value={
                trainer.rate > 0
                  ? `${stats.rate.currency} ${formatMoney(trainer.rate)}`
                  : stats.rate.freeLabel
              }
              caption={stats.rate.caption}
            />
          </ul>
        </div>

        {/* Pillars: the specialties of the coach. */}
        {trainer.specialties.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {pillarsLabel}
            </span>
            <ul className="flex flex-wrap gap-1">
              {trainer.specialties.map((specialty) => (
                <li
                  key={specialty}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gold-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-charcoal"
                >
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-gold"
                  />
                  {specialty}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-gold-dark">
            {aboutTitle}
          </h3>
          <p className="mt-1 whitespace-pre-line text-[11px] leading-relaxed text-muted sm:text-xs">
            {trainer.bio || emptyBio}
          </p>
        </div>
      </PanelCard>
    </Reveal>
  );
}
