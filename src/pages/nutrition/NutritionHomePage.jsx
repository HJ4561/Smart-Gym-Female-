// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the panels of the home page, the hook and the texts.
import NutritionCounters from '../../components/nutrition-portal/NutritionCounters';
import ReviewPlansPanel from '../../components/nutrition-portal/ReviewPlansPanel';
import { useNutritionToday } from '../../hooks/useNutritionToday';
import { nutritionTodayText } from '../../data/nutritionPortal/today';
import { t as tr } from '../../i18n/translate';
import ClockCard from '../../components/staff-clock/ClockCard';

// Home page of the nutrition portal: the counters of the clients and the plans that wait for review.
export default function NutritionHomePage() {
  // Read the texts of the header and the states.
  const { header, loadingLabel, errorMessage } = nutritionTodayText;
  const { refreshIcon: RefreshIcon } = header;
  // Load the counters and the plans to review.
  const today = useNutritionToday();

  // Render the header, the counters and the plans.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Nutrition")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="nutrition-home-title">
        <Button type="button" variant="light" size="sm" onClick={today.refresh} icon={<RefreshIcon aria-hidden="true" className="size-4" />}>
          {header.refreshLabel}
        </Button>
      </MemberPageHeader>
      <ClockCard />
      <AsyncState loading={today.profile.loading} error={today.profile.error} onRetry={today.profile.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {today.profile.data && <NutritionCounters stats={today.profile.data.stats} />}
      </AsyncState>
      <ReviewPlansPanel plans={today.plans} />
    </div>
  );
}
