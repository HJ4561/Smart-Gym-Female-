// Import shared pieces.
import Reveal from "../ui/Reveal";
import Button from "../ui/Button";
import PanelCard from "../member-shared/PanelCard";
import StatusPill from "../member-shared/StatusPill";
// Import texts, constants and helpers.
import { membershipText } from "../../data/member/membership";
import { ROUTES } from "../../constants/routes";
import { describeDaysLeft } from "../../utils/buildMembershipModel";
import { describeSessionLimit } from "../../utils/planPricing";
import { formatDate } from "../../utils/formatDate";
import { cn } from "../../utils/cn";

// Colour of the days-left words for every tone of the status pill.
const DAYS_TONE_CLASS = {
  success: "text-emerald-700",
  warning: "text-amber-700",
  danger: "text-red-700",
  neutral: "text-muted",
};

// Card with the current plan of the member: name, status, pass number, dates, days left, visit length and features.
// A member without a membership sees the invitation to choose a plan instead.
export default function CurrentMembershipCard({ membership }) {
  // Read the texts and the icons of the card.
  const { current, noMembership } = membershipText;
  const {
    eyebrow,
    eyebrowIcon: EyebrowIcon,
    fallbackPlanName,
    passLabel,
    passIcon: PassIcon,
    startLabel,
    expiryLabel,
    dateIcon: DateIcon,
    visitLabel,
    visitIcon: VisitIcon,
    featuresTitle,
    featureIcon: FeatureIcon,
    frozenUntil,
    frozenIcon: FrozenIcon,
  } = current;

  // A member without a membership gets one card that leads to the public plans.
  if (!membership) {
    return (
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard
          as="section"
          aria-label={eyebrow}
          className="flex flex-col items-start gap-3 border-t-4 border-gold"
        >
          <h2 className="text-base font-extrabold leading-tight sm:text-lg">
            {noMembership.title}
          </h2>
          <p className="text-[11px] text-muted sm:text-xs">
            {noMembership.description}
          </p>
          <Button to={ROUTES.MEMBERSHIP} size="sm">
            {noMembership.action}
          </Button>
        </PanelCard>
      </Reveal>
    );
  }

  // Build the facts of the plan; facts without a value are left out.
  const daysWords = describeDaysLeft(membership.daysLeft);
  const facts = [
    membership.passId && {
      key: "pass",
      label: passLabel,
      icon: PassIcon,
      value: membership.passId,
    },
    membership.startDate && {
      key: "start",
      label: startLabel,
      icon: DateIcon,
      value: formatDate(membership.startDate),
    },
    membership.expiryDate && {
      key: "expiry",
      label: expiryLabel,
      icon: DateIcon,
      value: formatDate(membership.expiryDate),
      extra: daysWords,
    },
    {
      key: "visit",
      label: visitLabel,
      icon: VisitIcon,
      value: describeSessionLimit(membership.sessionLimitMinutes),
    },
  ].filter(Boolean);

  // Render the heading with the status pill, the frozen note, the facts and the features.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <PanelCard
        as="section"
        aria-label={eyebrow}
        className="@container flex flex-col gap-3 border-t-4 border-gold"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-gold-dark">
              <EyebrowIcon aria-hidden="true" className="size-3.5" />
              {eyebrow}
            </p>
            <h2 className="truncate text-base font-extrabold leading-tight sm:text-lg">
              {membership.planName || fallbackPlanName}
            </h2>
          </div>
          <StatusPill tone={membership.tone}>
            {membership.statusLabel}
          </StatusPill>
        </div>

        {/* A frozen plan says until when it is frozen, when the backend tells the date. */}
        {membership.frozen && membership.frozenUntil && (
          <p className="flex items-center gap-1.5 rounded-xl bg-alabaster px-3 py-2 text-[11px] font-semibold text-charcoal/80">
            <FrozenIcon
              aria-hidden="true"
              className="size-4 shrink-0 text-gold-dark"
            />
            {frozenUntil(formatDate(membership.frozenUntil))}
          </p>
        )}

        <dl className="grid gap-2 @xl:grid-cols-2">
          {facts.map(({ key, label, icon: Icon, value, extra }) => (
            <div
              key={key}
              className="flex min-w-0 items-start gap-2 rounded-xl bg-alabaster px-3 py-2"
            >
              <Icon
                aria-hidden="true"
                className="mt-0.5 size-4 shrink-0 text-gold-dark"
              />
              <div className="min-w-0">
                <dt className="text-[10px] font-bold uppercase tracking-wider text-muted">
                  {label}
                </dt>
                <dd className="text-xs font-extrabold">{value}</dd>
                {/* The days left, counted on the gym clock, sit under the expiry date. */}
                {extra && (
                  <dd
                    className={cn(
                      "text-[11px] font-bold",
                      DAYS_TONE_CLASS[membership.tone],
                    )}
                  >
                    {extra}
                  </dd>
                )}
              </div>
            </div>
          ))}
        </dl>

        {/* Features of the plan. */}
        {membership.features.length > 0 && (
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-muted">
              {featuresTitle}
            </p>
            <ul className="mt-1.5 grid gap-1 @xl:grid-cols-2">
              {membership.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-1.5 text-[11px] text-charcoal/80"
                >
                  <FeatureIcon
                    aria-hidden="true"
                    className="mt-0.5 size-3.5 shrink-0 text-gold-dark"
                  />
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        )}
      </PanelCard>
    </Reveal>
  );
}
