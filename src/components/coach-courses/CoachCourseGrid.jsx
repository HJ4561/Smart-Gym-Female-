// Import shared pieces.
import CoachCourseCard from './CoachCourseCard';
import Button from '../ui/Button';
// Import texts.
import { coachCoursesText } from '../../data/coach/courses';

// Responsive grid of course cards (one column on phones, two from the small breakpoint, three from the extra large one) with the empty states.
// "hasCourses" tells whether the coach has any course at all; "searching" tells whether the search field holds text; "onCreate" opens the editor from the first-use state.
export default function CoachCourseGrid({ courses, hasCourses, searching = false, onCreate }) {
  // Read the texts of the grid.
  const { emptyAll, emptyTab, header, card, search } = coachCoursesText;

  // A coach without any course gets a first-use message with the create button.
  if (!hasCourses) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-6 text-center shadow-card">
        <p className="text-xs text-muted">{emptyAll}</p>
        <Button type="button" size="sm" onClick={onCreate}>
          {header.newLabel}
        </Button>
      </div>
    );
  }
  // An empty tab or an empty search only says that nothing is here.
  if (courses.length === 0) return <p className="rounded-2xl bg-white p-6 text-center text-xs text-muted shadow-card">{searching ? search.empty : emptyTab}</p>;

  // Render the cards.
  return (
    <ul aria-label={card.listLabel} className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {courses.map((course) => (
        <CoachCourseCard key={course.id} course={course} />
      ))}
    </ul>
  );
}
