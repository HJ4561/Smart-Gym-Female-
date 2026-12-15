// Import the router link.
import { Link } from "react-router-dom";
// Import shared pieces.
import SmartImage from "../ui/SmartImage";
import PanelCard from "../member-shared/PanelCard";
// Import texts, helpers and constants.
import { myNutritionText } from "../../data/member/myNutrition";
import { formatReviewDate } from "../../utils/buildNutritionModel";
import { getInitials } from "../../utils/getInitials";
import {
  MEMBER_ROUTES,
  buildMemberNutritionistPath,
} from "../../constants/routes";

// Card with the message of the nutritionist who owns the plan: name, credentials, the notes of the review and a link to the profile where the goal can be changed.
export default function NutritionistMessageCard({ plan }) {
  // Read the texts and icons of the card.
  const {
    eyebrow,
    fallbackName,
    pending,
    reviewedPrefix,
    profileLabel,
    profileIcon: ProfileIcon,
  } = myNutritionText.message;
  const name = plan.nutritionistName || fallbackName;
  const reviewedOn = formatReviewDate(plan.reviewedAt);
  // The profile page of the specialist when the plan names one, otherwise the list of specialists.
  const profilePath =
    plan.nutritionistId !== null
      ? buildMemberNutritionistPath(plan.nutritionistId)
      : MEMBER_ROUTES.NUTRITIONISTS;

  // Render the specialist, the message and the profile link.
  return (
    <PanelCard
      as="aside"
      aria-label={eyebrow}
      className="flex flex-col gap-3 border-t-4 border-gold"
    >
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-gold-soft text-sm font-extrabold text-gold-deep">
          {plan.nutritionistAvatar ? (
            <SmartImage src={plan.nutritionistAvatar} alt={name} />
          ) : (
            <span aria-hidden="true">{getInitials(name)}</span>
          )}
        </span>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {eyebrow}
          </p>
          <p className="truncate text-sm font-extrabold sm:text-base">{name}</p>
          {plan.nutritionistCredentials && (
            <p className="truncate text-[11px] text-muted sm:text-xs">
              {plan.nutritionistCredentials}
            </p>
          )}
        </div>
      </div>

      <div className="rounded-xl bg-alabaster p-3">
        <p className="whitespace-pre-line text-xs leading-relaxed sm:text-sm">
          {plan.notes || pending(name)}
        </p>
        {reviewedOn && (
          <p className="mt-1.5 text-[10px] text-muted">
            {reviewedPrefix} {reviewedOn}
          </p>
        )}
      </div>

      <Link
        to={profilePath}
        className="inline-flex w-fit items-center gap-1 text-xs font-extrabold text-gold-deep hover:underline focus-visible:underline sm:text-sm"
      >
        {profileLabel}
        <ProfileIcon aria-hidden="true" className="size-4 rtl:rotate-180" />
      </Link>
    </PanelCard>
  );
}
