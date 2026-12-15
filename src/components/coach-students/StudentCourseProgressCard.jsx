// Import shared pieces.
import PanelCard from '../member-shared/PanelCard';
import ProgressMeter from '../member-shared/ProgressMeter';
// Import texts.
import { coachStudentDetailText } from '../../data/coach/studentDetail';

// Card with the progress of the student in every course of the coach: the title, the lessons done, the bar with its percent and the next lesson.
export default function StudentCourseProgressCard({ courses }) {
  // Read the texts of the card.
  const { title, lessons, progressLabel, nextLesson, untitled } = coachStudentDetailText.courses;

  // Render the heading and one block per course.
  return (
    <PanelCard as="section" aria-label={title} className="flex flex-col gap-2.5">
      <h2 className="text-sm font-extrabold sm:text-base">{title}</h2>
      <ul className="flex flex-col gap-2.5">
        {courses.map((course, index) => {
          const name = course.title || untitled;
          const next = course.nextLesson ? nextLesson(course.nextLesson.week, course.nextLesson.day, course.nextLesson.title) : '';
          return (
            <li key={course.id ?? index} className="flex flex-col gap-1.5 rounded-xl bg-alabaster/70 p-2.5 text-[11px]">
              <div className="flex items-center justify-between gap-2">
                <p className="min-w-0 text-xs font-extrabold [overflow-wrap:anywhere]">{name}</p>
                {course.totalLessons > 0 && <p className="shrink-0 text-muted">{lessons(course.completedLessons, course.totalLessons)}</p>}
              </div>
              <div className="flex items-center gap-2">
                <ProgressMeter value={course.progress} label={progressLabel(name)} className="w-full" />
                <span className="shrink-0 font-bold">{course.progress}%</span>
              </div>
              {next && <p className="text-muted [overflow-wrap:anywhere]">{next}</p>}
            </li>
          );
        })}
      </ul>
    </PanelCard>
  );
}
