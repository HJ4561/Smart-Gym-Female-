// Import shared pieces.
import Reveal from "../ui/Reveal";
import PanelCard from "../member-shared/PanelCard";
// Import texts and helpers.
import { trainerDetailText } from "../../data/member/trainerDetail";
import { formatReviewDate } from "../../utils/buildNutritionModel";
import { getInitials } from "../../utils/getInitials";

// Five stars with the first ones filled according to the rating.
function Stars({ rating }) {
  // Read the icons and the label of the stars.
  const {
    starIcon: StarIcon,
    emptyStarIcon: EmptyStarIcon,
    ratingLabel,
  } = trainerDetailText.reviews;
  // Render the stars as one image for assistive technology.
  return (
    <span
      role="img"
      aria-label={ratingLabel(rating)}
      className="inline-flex shrink-0 gap-0.5 text-gold"
    >
      {[1, 2, 3, 4, 5].map((value) => {
        const Icon = value <= rating ? StarIcon : EmptyStarIcon;
        return <Icon key={value} aria-hidden="true" className="size-4" />;
      })}
    </span>
  );
}

// Reviews that members wrote about the coach: name, stars, date and comment; nothing is shown while there is no review.
export default function TrainerReviewsSection({ reviews }) {
  // Read the texts and the icon of the section.
  const {
    title,
    badge,
    badgeIcon: BadgeIcon,
    memberLabel,
    datePrefix,
    anonymous,
  } = trainerDetailText.reviews;

  // A coach without reviews has no section.
  if (reviews.length === 0) return null;

  // Render the heading and the list.
  return (
    <section
      aria-labelledby="coach-reviews-title"
      className="flex flex-col gap-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
        <h2
          id="coach-reviews-title"
          className="text-sm font-extrabold uppercase tracking-wide sm:text-base"
        >
          {title}
        </h2>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
          <BadgeIcon aria-hidden="true" className="size-4" />
          {badge}
        </span>
      </div>
      <ul className="flex flex-col gap-2">
        {reviews.map((review, index) => {
          const name = review.memberName || anonymous;
          const reviewedOn = formatReviewDate(review.createdAt);
          return (
            <Reveal
              key={review.id}
              as="li"
              from="up"
              distance={24}
              duration={0.5}
              delay={Math.min(index, 3) * 0.06}
            >
              <PanelCard className="flex flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-gold-soft text-xs font-extrabold text-gold-deep"
                    >
                      {getInitials(name)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold sm:text-sm">
                        {name}
                      </p>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
                        {memberLabel}
                      </p>
                    </div>
                  </div>
                  <Stars rating={review.rating} />
                </div>
                {review.comment && (
                  <p className="whitespace-pre-line text-[11px] leading-relaxed text-muted sm:text-xs">
                    {review.comment}
                  </p>
                )}
                {reviewedOn && (
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
                    {datePrefix}: {reviewedOn}
                  </p>
                )}
              </PanelCard>
            </Reveal>
          );
        })}
      </ul>
    </section>
  );
}
