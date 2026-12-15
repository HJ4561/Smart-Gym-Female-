// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
// Import the texts and the date writer.
import { nutritionClientsText } from '../../data/nutritionPortal/clients';
import { formatScanDate } from '../../utils/buildScanModel';

// Panel with the meals of a client for the last days: one block per day with its totals and the meals that were logged.
export default function ClientMealsPanel({ days }) {
  // Read the texts of the panel.
  const { title, empty, dayLine, entryLine } = nutritionClientsText.detail.meals;

  // Render the heading and the days or the empty message.
  return (
    <PanelCard className="flex flex-col gap-2.5">
      <h2 className="text-sm font-extrabold">{title}</h2>
      {days.length === 0 ? (
        <p className="text-[10.5px] text-muted sm:text-xs">{empty}</p>
      ) : (
        <ul className="flex flex-col divide-y divide-gold/15">
          {days.map((day) => (
            <li key={day.date} className="flex flex-col gap-1 py-2 text-[10.5px]">
              <p className="flex flex-wrap items-baseline gap-x-4 gap-y-0.5">
                <span className="font-bold">{formatScanDate(day.date)}</span>
                <span className="font-semibold">{dayLine(day)}</span>
              </p>
              {day.entries.map((entry, index) => (
                <p key={entry.id ?? index} className="text-muted">
                  {entryLine(entry)}
                </p>
              ))}
            </li>
          ))}
        </ul>
      )}
    </PanelCard>
  );
}
