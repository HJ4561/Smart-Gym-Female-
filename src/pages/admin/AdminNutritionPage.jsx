// Import React helpers.
import { useState } from "react";
// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import FormAlert from "../../components/ui/FormAlert";
import MemberPageHeader from "../../components/member-shared/MemberPageHeader";
import AdminTabs from "../../components/admin-shared/AdminTabs";
// Import the nutrition sections.
import PlanStats from "../../components/admin-nutrition/PlanStats";
import PlanFilters from "../../components/admin-nutrition/PlanFilters";
import PlansTable from "../../components/admin-nutrition/PlansTable";
import PlanEditor from "../../components/admin-nutrition/PlanEditor";
import PlanCreateForm from "../../components/admin-nutrition/PlanCreateForm";
import NutritionistsPanel from "../../components/admin-nutrition/NutritionistsPanel";
import ScansPanel from "../../components/admin-nutrition/ScansPanel";
import MealsPanel from "../../components/admin-nutrition/MealsPanel";
// Import the hooks and the texts.
import { usePlanQueue } from "../../hooks/usePlanQueue";
import { useAdminNutritionists } from "../../hooks/useAdminNutritionists";
import { useBodyScans } from "../../hooks/useBodyScans";
import { useMemberMeals } from "../../hooks/useMemberMeals";
import { adminNutritionText } from "../../data/admin/nutrition";
import { t as tr } from '../../i18n/translate';

// Nutrition management: the statistics, the plan list with its editor, the nutritionists, the InBody logs and the daily meals of members.
export default function AdminNutritionPage() {
  // Read the texts of the header, the tabs and the states.
  const { header, tabs, loadingLabel, errorMessage } = adminNutritionText;
  const { protocolsIcon: ProtocolsIcon, assignIcon: AssignIcon, newPlanIcon: NewPlanIcon } = header;
  // Selected tab; the plans tab opens first. The page owns it because the header button and the InBody button of a plan switch it.
  const [tab, setTab] = useState("plans");
  // Get the state and actions of the plans, the nutritionists and the InBody logs.
  const queue = usePlanQueue();
  const directory = useAdminNutritionists();
  const body = useBodyScans();
  const memberMeals = useMemberMeals();

  // Open the InBody tab with the member of a plan already chosen.
  const openInbody = (plan) => {
    body.selectMember({
      id: plan.memberId,
      name: plan.memberName,
      email: plan.memberEmail,
    });
    setTab("inbody");
  };
  // Show the plans tab and open the form that creates a plan.
  const openNewPlan = () => {
    setTab("plans");
    queue.openCreate();
  };
  // Load the figures of the tiles again after a failure.
  const reloadTiles = () => {
    queue.reloadCounts();
    directory.reloadList();
  };

  // Tabs of the page; on the plans and nutritionists tabs they share one row with the search and the filters button.
  const tabList = (
    <AdminTabs
      tabs={tabs.items}
      active={tab}
      onChange={setTab}
      label={tabs.label}
    />
  );

  // Render the header, the tiles, the tabs and the panel of the selected tab.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Nutrition")} noindex />
      <MemberPageHeader
        title={header.title}
        highlight={header.highlight}
        description={header.description}
        titleId="admin-nutrition-title"
      >
        <div className="flex flex-wrap items-center gap-2">
          <Button
            to={header.protocolsTo}
            variant="light"
            size="sm"
            icon={<ProtocolsIcon aria-hidden="true" className="size-4" />}
            className="shadow-card"
          >
            {header.protocolsLabel}
          </Button>
          <Button
            type="button"
            variant="light"
            size="sm"
            onClick={() => setTab("nutritionists")}
            icon={<AssignIcon aria-hidden="true" className="size-4" />}
            className="shadow-card"
          >
            {header.assignLabel}
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={openNewPlan}
            icon={<NewPlanIcon aria-hidden="true" className="size-4" />}
          >
            {header.newPlanLabel}
          </Button>
        </div>
      </MemberPageHeader>
      <AsyncState
        loading={queue.countsLoading || directory.everyoneLoading}
        error={queue.countsError || directory.everyoneError}
        onRetry={reloadTiles}
        loadingLabel={loadingLabel}
        errorMessage={errorMessage}
      >
        {directory.summary && (
          <PlanStats counts={queue.counts} summary={directory.summary} />
        )}
      </AsyncState>
      {queue.creating && (
        <PlanCreateForm
          nutritionists={directory.everyone ?? []}
          busy={queue.createBusy}
          error={queue.createError}
          fieldErrors={queue.createFieldErrors}
          onSubmit={queue.createPlan}
          onCancel={queue.closeCreate}
        />
      )}
      {tab === "plans" && (
        <>
          <PlanFilters queue={queue} leading={tabList} />
          <div
            role="tabpanel"
            id="plans-panel"
            aria-labelledby="plans-tab"
            className="flex flex-col gap-2.5 sm:gap-3"
          >
            <FormAlert
              status={queue.notice.status}
              message={queue.notice.message}
            />
            {queue.editing && (
              <PlanEditor
                key={queue.editing.id}
                plan={queue.editing}
                busy={queue.editorBusy}
                error={queue.editorError}
                fieldErrors={queue.editorFieldErrors}
                deleteBusy={queue.deleteBusy}
                deleteError={queue.deleteError}
                onSubmit={queue.savePlan}
                onDelete={queue.deletePlan}
                onCancel={queue.closeEditor}
              />
            )}
            <PlansTable queue={queue} onInbody={openInbody} />
          </div>
        </>
      )}
      {tab === "nutritionists" && (
        <NutritionistsPanel directory={directory} leading={tabList} />
      )}
      {tab === "inbody" && (
        <>
          {tabList}
          <div role="tabpanel" id="inbody-panel" aria-labelledby="inbody-tab">
            <ScansPanel body={body} />
          </div>
        </>
      )}
      {tab === "meals" && (
        <>
          {tabList}
          <div role="tabpanel" id="meals-panel" aria-labelledby="meals-tab">
            <MealsPanel meals={memberMeals} />
          </div>
        </>
      )}
    </div>
  );
}
