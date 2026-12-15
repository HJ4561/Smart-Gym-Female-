// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Reveal from "../../components/ui/Reveal";
import { MemberPageTitle } from "../../components/member-shared/MemberPageHeader";
import PanelCard from "../../components/member-shared/PanelCard";
// Import the nutrition sections.
import NutritionistToolbar from "../../components/member-nutrition/NutritionistToolbar";
import NutritionistCard from "../../components/member-nutrition/NutritionistCard";
import PlanCard from "../../components/member-nutrition/PlanCard";
import MyPlansCard from "../../components/member-nutrition/MyPlansCard";
import MacroTracker from "../../components/member-nutrition/MacroTracker";
import WaterCard from "../../components/member-nutrition/WaterCard";
import BodyCompositionCard from "../../components/member-nutrition/BodyCompositionCard";
// Import hooks and texts.
import { useNutrition } from "../../hooks/useNutrition";
import { useNutritionistFilters } from "../../hooks/useNutritionistFilters";
import { useNutritionTracker } from "../../hooks/useNutritionTracker";
import { useMyPlans } from "../../hooks/useMyPlans";
import { useLatestBodyScan } from "../../hooks/useLatestBodyScan";
import { nutritionText } from "../../data/member/nutrition";
import { t as tr } from '../../i18n/translate';

// List used while the directory is still loading; one shared array keeps the hooks stable between renders.
const NO_SPECIALISTS = [];

// Nutritionists page: loads the specialist directory, the tracker and the latest body scan of the member separately and assembles their sections only.
export default function MemberNutritionistsPage() {
  // Load the directory and, on its own, the plan, the summary and the meals of today; one failing never hides the other.
  const directory = useNutrition();
  const tracker = useNutritionTracker();
  // Load every plan of the member for the small list; a failure leaves the list out silently.
  const myPlans = useMyPlans();
  // Load the latest body scan; a failure stays inside its own card.
  const bodyScan = useLatestBodyScan();
  const { header, directory: directoryText } = nutritionText;
  const EyebrowIcon = header.eyebrowIcon;
  // The directory is sorted with featured specialists first: the first featured one gets the spotlight card and the others fill the grid.
  // The whole directory decides whether the page has specialists at all; the search and the filters narrow what is listed.
  const filters = useNutritionistFilters(directory.data ?? NO_SPECIALISTS);
  const specialists = filters.visible;
  // Reload the directory and, when the narrowed request failed too, the narrowed list.
  const reloadDirectory = () => {
    directory.reload();
    if (filters.error) filters.reload();
  };
  const spotlight =
    specialists.find((nutritionist) => nutritionist.featured) ?? null;
  const others = specialists.filter(
    (nutritionist) => nutritionist !== spotlight,
  );

  // Render the heading, then the two columns.
  return (
    <>
      <Seo title={tr("Nutritionists")} noindex />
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
          <MemberPageTitle
            title={header.title}
            highlight={header.highlight}
            description={header.description}
          />
        </header>
        <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_18rem] xl:grid-cols-[minmax(0,1fr)_20rem]">
          {/* Left column: the featured specialist and the specialist grid. */}
          <div className="min-w-0">
            <AsyncState
              loading={directory.loading}
              error={directory.error}
              onRetry={reloadDirectory}
              loadingLabel={nutritionText.loadingLabel}
              errorMessage={nutritionText.errorMessage}
            >
              {directory.data &&
                (directory.data.length === 0 ? (
                  <PanelCard className="p-8 text-center text-[11px] text-muted sm:text-xs">
                    {nutritionText.emptyMessage}
                  </PanelCard>
                ) : (
                  <div className="flex min-w-0 flex-col gap-3">
                    <NutritionistToolbar filters={filters} />
                    <AsyncState
                      loading={filters.loading}
                      error={filters.error}
                      onRetry={filters.reload}
                      loadingLabel={nutritionText.loadingLabel}
                      errorMessage={nutritionText.errorMessage}
                    >
                      {specialists.length === 0 ? (
                        <PanelCard className="p-8 text-center text-[11px] text-muted sm:text-xs">
                          {directoryText.noMatchMessage}
                        </PanelCard>
                      ) : (
                        <>
                          {spotlight && (
                            <Reveal from="left" distance={50} duration={0.7}>
                              <NutritionistCard nutritionist={spotlight} spotlight />
                            </Reveal>
                          )}
                          {others.length > 0 && (
                            <section
                              aria-labelledby="specialists-title"
                              className="flex min-w-0 flex-col gap-2.5"
                            >
                              <h2
                                id="specialists-title"
                                className="text-sm font-extrabold uppercase tracking-wide sm:text-base"
                              >
                                {spotlight
                                  ? directoryText.additionalTitle
                                  : directoryText.allTitle}
                              </h2>
                              <ul className="grid min-w-0 gap-2.5 sm:grid-cols-2">
                                {others.map((nutritionist, index) => (
                                  <Reveal
                                    key={nutritionist.id}
                                    as="li"
                                    from="up"
                                    distance={40}
                                    duration={0.6}
                                    delay={(index % 2) * 0.08}
                                  >
                                    <NutritionistCard nutritionist={nutritionist} />
                                  </Reveal>
                                ))}
                              </ul>
                            </section>
                          )}
                        </>
                      )}
                    </AsyncState>
                  </div>
                ))}
            </AsyncState>
          </div>
          {/* Right column: the plan, the macro tracker, the water card and the body composition card. */}
          <div className="flex min-w-0 flex-col gap-2.5">
            <AsyncState
              loading={tracker.loading}
              error={tracker.error}
              onRetry={tracker.reload}
              loadingLabel={nutritionText.loadingLabel}
              errorMessage={nutritionText.macros.errorMessage}
            >
              {tracker.data && (
                <>
                  <PlanCard plan={tracker.data.plan} />
                  <MyPlansCard plans={myPlans.plans} />
                  <MacroTracker
                    plan={tracker.data.plan}
                    summary={tracker.data.summary}
                    meals={tracker.data.meals}
                    onChanged={tracker.refresh}
                  />
                  <WaterCard
                    consumedMl={tracker.data.summary.consumed.water}
                    targetMl={tracker.data.summary.targets.water}
                    onChanged={tracker.refresh}
                  />
                </>
              )}
            </AsyncState>
            <BodyCompositionCard
              scan={bodyScan.data}
              loading={bodyScan.loading}
              error={bodyScan.error}
              onRetry={bodyScan.reload}
            />
          </div>
        </div>
      </div>
    </>
  );
}
