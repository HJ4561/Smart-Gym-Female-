// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
// Import texts.
import { adminClassesText } from '../../data/admin/classes';

// Heading of the schedule with the search and the filters of the location, the category, the level, the coach, the price and the day.
export default function TimetableToolbar({ timetable }) {
  // Read the texts of the toolbar.
  const { title, allLocationsLabel, locationFilterName, search, filters, weekdaysLong } = adminClassesText.schedule;
  // Options: the "all" option that shows how many locations exist, then one option per location of the loaded classes.
  const locationOptions = [{ value: 'all', label: `${allLocationsLabel} (${timetable.locations.length})` }, ...timetable.locations.map((location) => ({ value: location, label: location }))];

  // Options of the other filters; the first option of each one shows every class and sends no filter.
  const categoryOptions = [{ value: '', label: filters.category.all }, ...timetable.categories];
  const levelOptions = [{ value: '', label: filters.level.all }, ...timetable.levels];
  const coachOptions = [{ value: '', label: filters.coach.all }, ...timetable.coaches];
  const paidOptions = [{ value: '', label: filters.paid.all }, ...filters.paid.options];
  const dayOptions = [{ value: '', label: filters.day.all }, ...weekdaysLong.map((name, index) => ({ value: String(index), label: name }))];

  // Render the heading on the left and the controls on the right.
  return (
    <FilterToolbar
      leading={<h2 className="text-base font-extrabold leading-tight sm:text-lg">{title}</h2>}
      search={{ value: timetable.query, onChange: timetable.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[
        { id: 'location', label: locationFilterName, value: timetable.location, onChange: timetable.setLocation, options: locationOptions },
        { id: 'category', label: filters.category.name, value: timetable.category, onChange: timetable.setCategory, options: categoryOptions },
        { id: 'level', label: filters.level.name, value: timetable.level, onChange: timetable.setLevel, options: levelOptions },
        { id: 'coach', label: filters.coach.name, value: timetable.coach, onChange: timetable.setCoach, options: coachOptions },
        { id: 'paid', label: filters.paid.name, value: timetable.paid, onChange: timetable.setPaid, options: paidOptions },
        { id: 'day', label: filters.day.name, value: timetable.day, onChange: timetable.setDay, options: dayOptions },
      ]}
    />
  );
}
