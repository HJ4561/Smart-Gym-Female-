// Import shared pieces.
import Button from '../ui/Button';
import FilterToolbar from '../ui/FilterToolbar';
// Import texts and helpers.
import { adminCoursesText } from '../../data/admin/adminCourses';
import { chipOptions } from '../../utils/filterOptions';

// Search, the status and trainer filters and the button that adds a course.
export default function CourseFilters({ courses }) {
  // Read the texts and icons of the toolbar.
  const { filters, filterName, search, trainerFilter, add } = adminCoursesText;
  const { icon: AddIcon } = add;
  // Options of the trainer filter: all trainers first, then the trainers of the backend.
  const trainerOptions = [{ value: '', label: trainerFilter.allLabel }, ...courses.trainers.map((item) => ({ value: String(item.id), label: item.fullName }))];

  // Render the toolbar; the add button sits on the right.
  return (
    <FilterToolbar
      search={{ value: courses.query, onChange: courses.setQuery, placeholder: search.placeholder, label: search.label }}
      filters={[
        { id: 'status', label: filterName, value: courses.chip, onChange: courses.setChip, options: chipOptions(filters) },
        { id: 'trainer', label: trainerFilter.name, value: courses.trainer, onChange: courses.setTrainer, options: trainerOptions },
      ]}
      actions={
        <Button type="button" size="sm" onClick={courses.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
          {add.label}
        </Button>
      }
    />
  );
}
