// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import Button from '../../components/ui/Button';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
// Import the plans sections.
import PlanStats from '../../components/admin-plans/PlanStats';
import PlanCard from '../../components/admin-plans/PlanCard';
import NewPlanCard from '../../components/admin-plans/NewPlanCard';
import WebfrontCard from '../../components/admin-plans/WebfrontCard';
// Import hooks, the API call and texts.
import { useApiResource } from '../../hooks/useApiResource';
import { usePlanCatalog } from '../../hooks/usePlanCatalog';
import { getAdminPlans } from '../../api/adminPlans.api';
import { adminPlansText } from '../../data/admin/plans';
import { t as tr } from '../../i18n/translate';

// Header of the page; the add button is only passed once the catalog state exists.
function PlansHeader({ catalog }) {
  // Read the texts and icon of the header.
  const { header } = adminPlansText;
  const { addIcon: AddIcon } = header;

  // Render the header with its button when there is a catalog state.
  return (
    <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-plans-title">
      {catalog && (
        <Button type="button" size="sm" disabled={catalog.editingId === 'new'} onClick={() => catalog.openForm('new')} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {header.addLabel}
        </Button>
      )}
    </MemberPageHeader>
  );
}

// Header and content of the page once the plans are loaded; it owns the catalog state.
function PlansLoaded({ data }) {
  // Get the state and actions of the catalog.
  const catalog = usePlanCatalog(data.plans);

  // Render the header, the statistics, the plan cards and the webfront card.
  return (
    <>
      <PlansHeader catalog={catalog} />
      <PlanStats summary={catalog.summary} />
      <FormAlert status={catalog.notice.status} message={catalog.notice.message} />
      <div className="grid gap-3 pt-2 lg:grid-cols-2 xl:grid-cols-3">
        {/* The form of a new plan is the first card of the grid. */}
        {catalog.editingId === 'new' && <NewPlanCard saving={catalog.busyId === 'new'} fieldErrors={catalog.fieldErrors} onSubmit={catalog.create} onCancel={() => catalog.openForm('')} />}
        {catalog.plans.map((plan, index) => (
          <PlanCard key={plan.id} plan={plan} index={index} editing={catalog.editingId === plan.id} busy={catalog.busyId === plan.id} fieldErrors={catalog.fieldErrors} deleteError={catalog.deleteError} onDelete={catalog.remove} onEdit={catalog.openForm} onCancel={() => catalog.openForm('')} onSave={catalog.save} onToggleVisible={catalog.toggleVisible} />
        ))}
      </div>
      <WebfrontCard />
    </>
  );
}

// Membership plans of the public website: prices, features and visibility of every tier.
export default function AdminPlansPage() {
  // Read the texts of the states.
  const { loadingLabel, errorMessage } = adminPlansText;
  // Load the plans.
  const { data, loading, error, reload } = useApiResource(getAdminPlans);

  // Render a plain header while loading, and the full page once the data is loaded.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Membership plans")} noindex />
      {!data && <PlansHeader />}
      <AsyncState loading={loading} error={error} onRetry={reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {data && <PlansLoaded data={data} />}
      </AsyncState>
    </div>
  );
}
