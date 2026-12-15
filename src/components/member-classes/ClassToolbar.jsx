// Import shared pieces.
import FilterToolbar from '../ui/FilterToolbar';
// Import the texts.
import { classesText } from '../../data/member/classes';

// Search and filters above the day chips: the level, the category and the coach; "classes" is the state of the classes hook.
// A filter is offered only when the timetable has more than one choice for it.
export default function ClassToolbar({ classes }) {
  // Read the texts of the toolbar.
  const { search, filters } = classesText;
  // One filter definition per choice list that has something to choose from.
  const definitions = [
    { id: 'level', label: filters.levelName, anyLabel: filters.anyLevelLabel, value: classes.level, onChange: classes.setLevel, choices: classes.levelOptions },
    { id: 'category', label: filters.categoryName, anyLabel: filters.anyCategoryLabel, value: classes.category, onChange: classes.setCategory, choices: classes.categoryOptions },
    { id: 'trainer', label: filters.trainerName, anyLabel: filters.anyTrainerLabel, value: classes.trainer, onChange: classes.setTrainer, choices: classes.trainerOptions },
  ];

  // Render the toolbar.
  return (
    <FilterToolbar
      look="member"
      search={{ value: classes.query, onChange: classes.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={definitions
        .filter((definition) => definition.choices.length > 0 || definition.value !== '')
        .map(({ id, label, anyLabel, value, onChange, choices }) => ({ id, label, value, onChange, options: [{ value: '', label: anyLabel }, ...choices] }))}
    />
  );
}
