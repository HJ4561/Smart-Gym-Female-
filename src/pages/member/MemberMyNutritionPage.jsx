// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import HighlightedText from "../../components/ui/HighlightedText";
import Reveal from "../../components/ui/Reveal";
import PanelCard from "../../components/member-shared/PanelCard";
// Import the page sections.
import DailyTargetsCard from "../../components/member-my-nutrition/DailyTargetsCard";
import NutritionistMessageCard from "../../components/member-my-nutrition/NutritionistMessageCard";
// Import hooks, texts, helpers and constants.
import { useNutritionTracker } from "../../hooks/useNutritionTracker";
import { myNutritionText } from "../../data/member/myNutrition";
import { nutritionText } from "../../data/member/nutrition";
import { formatReviewDate } from "../../utils/buildNutritionModel";
import { formatMoney } from "../../utils/formatMoney";
import { MEMBER_ROUTES } from "../../constants/routes";
import { t as tr } from '../../i18n/translate';

// Phrase of the title that is emphasised: the last two words, or the last word of a two-word title.
function getHighlight(title) {
  const words = title.split(/\s+/).filter(Boolean);
  if (words.length > 2) return words.slice(-2).join(" ");
  return words.length === 2 ? words[1] : "";
}

// Notice above the cards: an unpaid plan asks for its payment and a plan that no specialist has reviewed yet explains that its targets are starter values.
function PlanNotice({ plan }) {
  // Read the texts and the icon of the notice.
  const {
    icon: NoticeIcon,
    reviewLead,
    reviewText,
    fallbackName,
    paymentLead,
    paymentText,
    payLabel,
  } = myNutritionText.notice;
  // A reviewed plan needs no notice.
  if (!plan.awaitingPayment && formatReviewDate(plan.reviewedAt)) return null;

  // Render the notice with the pay button when the plan waits for payment.
  return (
    <Reveal from="up" distance={30} duration={0.6}>
      <div
        role="status"
        className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-gold/50 bg-gold-soft/60 px-3 py-2.5 text-xs leading-relaxed sm:text-sm"
      >
        <p className="flex min-w-0 flex-1 basis-60 items-start gap-2">
          <NoticeIcon
            aria-hidden="true"
            className="mt-0.5 size-5 shrink-0 text-gold-deep"
          />
          <span>
            <strong className="font-extrabold">
              {plan.awaitingPayment ? paymentLead : reviewLead}
            </strong>{" "}
            {plan.awaitingPayment
              ? paymentText
              : reviewText(plan.nutritionistName || fallbackName)}
          </span>
        </p>
        {plan.awaitingPayment && plan.price !== null && plan.payPath && (
          <Button to={plan.payPath} size="sm">
            {payLabel(formatMoney(plan.price))}
          </Button>
        )}
      </div>
    </Reveal>
  );
}

// My nutrition page: shows the plan of the member with its daily targets, the progress of today and the message of the nutritionist.
export default function MemberMyNutritionPage() {
  // Load the plan, the summary of today and the meals; only the plan and the summary are shown here.
  const tracker = useNutritionTracker();
  const plan = tracker.data?.plan ?? null;
  const { header, empty, loadingLabel, errorMessage } = myNutritionText;
  const EyebrowIcon = header.eyebrowIcon;
  const EmptyIcon = empty.icon;
  const title = plan?.name || header.title;
  const { cycleLabel } = nutritionText.plan;

  // Render the heading, then the notice and the two columns.
  return (
    <>
      <Seo title={tr("My nutrition")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        <header className="flex min-w-0 flex-col gap-1">
          <Reveal
            as="p"
            from="left"
            distance={40}
            duration={0.6}
            className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-gold-dark"
          >
            <EyebrowIcon aria-hidden="true" className="size-3.5" />
            {header.eyebrow}
          </Reveal>
          <Reveal
            as="h1"
            from="left"
            distance={40}
            duration={0.6}
            className="text-lg font-extrabold leading-tight tracking-tight sm:text-xl"
          >
            <HighlightedText text={title} highlight={getHighlight(title)} />
          </Reveal>
          <Reveal
            as="p"
            from="up"
            distance={24}
            duration={0.6}
            delay={0.1}
            className="text-[11px] leading-snug text-muted sm:text-xs"
          >
            {plan && plan.goalLabel ? (
              <>
                {header.goalPrefix}{" "}
                <strong className="font-extrabold text-charcoal">
                  {plan.goalLabel}
                </strong>
                {plan.cycleWeeks > 0 && <> · {cycleLabel(plan.cycleWeeks)}</>}
              </>
            ) : (
              header.description
            )}
          </Reveal>
        </header>

        <AsyncState
          loading={tracker.loading}
          error={tracker.error}
          onRetry={tracker.reload}
          loadingLabel={loadingLabel}
          errorMessage={errorMessage}
        >
          {tracker.data &&
            (plan ? (
              <div className="flex min-w-0 flex-col gap-3">
                <PlanNotice plan={plan} />
                <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_19rem] xl:grid-cols-[minmax(0,1fr)_22rem]">
                  {!plan.awaitingPayment && (
                    <Reveal
                      from="up"
                      distance={40}
                      duration={0.6}
                      className="min-w-0"
                    >
                      <DailyTargetsCard
                        plan={plan}
                        consumed={tracker.data.summary.consumed}
                      />
                    </Reveal>
                  )}
                  <Reveal
                    from="up"
                    distance={40}
                    duration={0.6}
                    delay={0.08}
                    className={
                      plan.awaitingPayment ? "min-w-0 lg:col-span-2" : "min-w-0"
                    }
                  >
                    <NutritionistMessageCard plan={plan} />
                  </Reveal>
                </div>
              </div>
            ) : (
              <PanelCard className="flex flex-col items-center gap-2 border-t-4 border-gold py-8 text-center">
                <span
                  aria-hidden="true"
                  className="grid size-11 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark"
                >
                  <EmptyIcon />
                </span>
                <h2 className="text-sm font-extrabold">{empty.title}</h2>
                <p className="max-w-64 text-[11px] leading-relaxed text-muted sm:text-xs">
                  {empty.text}
                </p>
                <Button
                  to={MEMBER_ROUTES.NUTRITIONISTS}
                  size="sm"
                  className="mt-1"
                >
                  {empty.action}
                </Button>
              </PanelCard>
            ))}
        </AsyncState>
      </div>
    </>
  );
}
