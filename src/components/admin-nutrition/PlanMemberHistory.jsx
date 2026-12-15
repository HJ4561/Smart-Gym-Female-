// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import AdminTableHead from '../admin-shared/AdminTableHead';
import MealDayRow from './MealDayRow';
import ScanRow from './ScanRow';
// Import the API calls, the shared hook and the texts.
import { getAdminBodyScans, getAdminMemberMeals } from '../../api/adminNutrition.api';
import { useRefreshableResource } from '../../hooks/useRefreshableResource';
import { adminNutritionText } from '../../data/admin/nutrition';

// Load the meals of a member; a plan without a member sends no request.
async function loadMeals({ memberId, days, signal }) {
  if (memberId === null || memberId === undefined) return [];
  return getAdminMemberMeals({ memberId, days, signal });
}

// Load the body scans of a member; a plan without a member sends no request.
async function loadScans({ memberId, signal }) {
  if (memberId === null || memberId === undefined) return [];
  return getAdminBodyScans({ memberId, signal });
}

// One section of the history: a small heading and the loaded list, as a table on tablets and desktops and as cards on phones.
function HistorySection({ title, resource, text, renderRow }) {
  const items = resource.data ?? [];

  // Render the heading and the list inside the loading and error states.
  return (
    <section aria-label={title} className="flex flex-col gap-1.5">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">{title}</h3>
      <AsyncState loading={resource.loading} error={resource.error} onRetry={resource.reload} loadingLabel={text.loadingLabel} errorMessage={text.errorMessage}>
        {items.length === 0 ? (
          <p className="rounded-xl bg-alabaster/70 p-3 text-center text-[10.5px] text-muted">{text.empty}</p>
        ) : (
          <>
            {/* Table layout for tablets and desktops. */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left">
                <caption className="sr-only">{text.caption}</caption>
                <AdminTableHead columns={text.columns} />
                <tbody>{items.map((item) => renderRow(item, 'row'))}</tbody>
              </table>
            </div>
            {/* Card layout for phones. */}
            <ul className="flex flex-col gap-1.5 md:hidden">{items.map((item) => renderRow(item, 'card'))}</ul>
          </>
        )}
      </AsyncState>
    </section>
  );
}

// Read only history of the member of a plan: the meals of the last days against the calorie target, and the body scans.
// Both lists come from the same endpoints as the Meals and the InBody logs tabs.
export default function PlanMemberHistory({ memberId, targetCalories }) {
  // Read the texts of the two sections.
  const { history } = adminNutritionText.editor;
  const { defaultDays, ...mealsText } = adminNutritionText.meals;
  const { scans: scansText } = adminNutritionText.inbody;
  // Load the meals and the scans of the member; a plan without a member shows no history.
  const meals = useRefreshableResource(loadMeals, { memberId, days: defaultDays });
  const scans = useRefreshableResource(loadScans, { memberId });
  if (memberId === null || memberId === undefined) return null;

  // Render the two sections.
  return (
    <div className="flex flex-col gap-3 border-t border-gold/25 pt-3">
      <HistorySection title={history.mealsTitle(defaultDays)} resource={meals} text={mealsText} renderRow={(day, variant) => <MealDayRow key={`${variant}-${day.date}`} day={day} variant={variant} targetCalories={targetCalories} />} />
      <HistorySection title={history.scansTitle} resource={scans} text={scansText} renderRow={(scan, variant) => <ScanRow key={`${variant}-${scan.id}`} scan={scan} variant={variant} />} />
    </div>
  );
}
