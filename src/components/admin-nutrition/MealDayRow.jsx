// Import texts and helpers.
import { adminNutritionText } from '../../data/admin/nutrition';
import { formatScanDate } from '../../utils/buildScanModel';
// Import the shared table styles.
import { tableRowTopClass } from '../../constants/tableStyles';

// One day of the meals of a member, rendered as a table row on tablets and desktops and as a card with a summary line on phones.
// A daily calorie target, when given, adds the target and the share that was eaten to the calories.
export default function MealDayRow({ day, variant, targetCalories = null }) {
  // Read the texts of the row.
  const { dayLine, caloriesText, emptyValue } = adminNutritionText.meals;
  // The date is written from its calendar parts, so no time zone can shift it.
  const date = formatScanDate(day.date) || emptyValue;

  // Render a mobile card when requested.
  if (variant === 'card') {
    return (
      <li className="rounded-xl bg-alabaster/70 p-2.5 text-[10.5px] font-semibold">
        {dayLine(day, date, targetCalories)}
      </li>
    );
  }

  // Render a table row for larger screens.
  return (
    <tr className={tableRowTopClass}>
      <td className="whitespace-nowrap py-1.5 pl-3 pr-2 font-bold">{date}</td>
      <td className="px-2 py-1.5">{day.mealCount}</td>
      <td className="px-2 py-1.5">{caloriesText(day, targetCalories)}</td>
      <td className="px-2 py-1.5">{day.protein} g</td>
      <td className="px-2 py-1.5">{day.carbs} g</td>
      <td className="px-2 py-1.5">{day.fats} g</td>
      <td className="py-1.5 pl-2 pr-3">{day.waterMl} ml</td>
    </tr>
  );
}
