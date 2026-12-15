// Import shared pieces.
import Reveal from '../ui/Reveal';
import AsyncState from '../ui/AsyncState';
import PanelCard from '../member-shared/PanelCard';
import AdminTableHead from '../admin-shared/AdminTableHead';
import InitialsBadge from '../admin-shared/InitialsBadge';
import { adminControlClass } from '../admin-shared/AdminField';
import MemberPicker from './MemberPicker';
import MealDayRow from './MealDayRow';
// Import texts.
import { adminNutritionText } from '../../data/admin/nutrition';

// Content of the Meals tab: the member picker until a member is chosen, then the chosen member, the days select and one row per day.
// The tab is read only.
export default function MealsPanel({ meals }) {
  // Read the texts of the tab.
  const { picker } = adminNutritionText.inbody;
  const { daysLabel, dayChoices, loadingLabel, errorMessage, empty, caption, columns } = adminNutritionText.meals;

  // Render only the picker while nobody is chosen.
  if (!meals.member) {
    return (
      <div className="flex flex-col gap-2.5 sm:gap-3">
        <MemberPicker body={meals} />
      </div>
    );
  }

  // Render the chosen member, the days select and the list of days.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div role="group" aria-label={picker.selectedLabel} className="flex items-center gap-2.5 rounded-full bg-white py-1.5 pl-2 pr-3 shadow-card">
          <InitialsBadge name={meals.member.name} className="size-7 text-[10px]" />
          <span className="min-w-0 text-[10.5px]">
            <span className="block font-bold">{meals.member.name}</span>
            {meals.member.email && <span className="block break-all text-muted">{meals.member.email}</span>}
          </span>
          <button type="button" onClick={meals.changeMember} className="rounded-full bg-alabaster px-2.5 py-1 text-[10px] font-semibold transition-colors hover:bg-gold-soft">
            {picker.changeLabel}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <label htmlFor="meals-days" className="text-[10px] font-bold uppercase tracking-wider text-gold-dark">
            {daysLabel}
          </label>
          <select id="meals-days" value={String(meals.days)} onChange={(event) => meals.setDays(Number(event.target.value))} className={`${adminControlClass} w-20`}>
            {dayChoices.map((choice) => (
              <option key={choice} value={String(choice)}>
                {choice}
              </option>
            ))}
          </select>
        </div>
      </div>
      <Reveal from="up" distance={30} duration={0.6}>
        <PanelCard className="flex flex-col gap-3">
          <AsyncState loading={meals.mealsLoading} error={meals.mealsError} onRetry={meals.reloadMeals} loadingLabel={loadingLabel} errorMessage={errorMessage}>
            <div aria-live="polite">
              {meals.meals.length === 0 ? (
                <p className="p-6 text-center text-[10.5px] text-muted sm:text-xs">{empty}</p>
              ) : (
                <>
                  {/* Table layout for tablets and desktops. */}
                  <div className="hidden md:block">
                    <table className="w-full text-left">
                      <caption className="sr-only">{caption}</caption>
                      <AdminTableHead columns={columns} />
                      <tbody>
                        {meals.meals.map((day) => (
                          <MealDayRow key={day.date} day={day} variant="row" />
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {/* Card layout for phones. */}
                  <ul className="flex flex-col gap-1.5 md:hidden">
                    {meals.meals.map((day) => (
                      <MealDayRow key={day.date} day={day} variant="card" />
                    ))}
                  </ul>
                </>
              )}
            </div>
          </AsyncState>
        </PanelCard>
      </Reveal>
    </div>
  );
}
