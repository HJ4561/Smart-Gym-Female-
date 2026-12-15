// Import router helpers.
import { useSearchParams } from "react-router-dom";
// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import Button from "../../components/ui/Button";
import PanelCard from "../../components/member-shared/PanelCard";
// Import the player sections.
import CourseSwitcher from "../../components/member-player/CourseSwitcher";
import PlayerHero from "../../components/member-player/PlayerHero";
import LessonVideo from "../../components/member-player/LessonVideo";
import LessonInfoCard from "../../components/member-player/LessonInfoCard";
import LessonNotes from "../../components/member-player/LessonNotes";
import CoachInfoCard from "../../components/member-player/CoachInfoCard";
import CourseProgressCard from "../../components/member-player/CourseProgressCard";
import LessonList from "../../components/member-player/LessonList";
import CourseReviewCard from "../../components/member-player/CourseReviewCard";
import TrainModuleCard from "../../components/member-player/TrainModuleCard";
// Import hooks, texts and constants.
import { useCoursePlayer } from "../../hooks/useCoursePlayer";
import { useLessonProgress } from "../../hooks/useLessonProgress";
import { usePlayerCourses } from "../../hooks/usePlayerCourses";
import { usePlayerWorkout } from "../../hooks/usePlayerWorkout";
import { countWeeks } from "../../utils/buildPlayerModel";
import { playerText } from "../../data/member/player";
import { MEMBER_ROUTES } from "../../constants/routes";
import { t as tr } from '../../i18n/translate';

// Content of the page once the course is loaded; it owns the progress through the lessons shared by the video, the list and the progress card, and the workout actions shared by the banner and the training strip.
function PlayerContent({ player, courses }) {
  // Own the finished lessons, the lesson in the player and the workout actions.
  const { course, enrollment, lessons } = player;
  const progress = useLessonProgress({
    lessons,
    enrollment,
    lessonsPerWeek: course.lessonsPerWeek,
  });
  const workout = usePlayerWorkout(course.title);
  const { header } = playerText;
  // A finished course reads as completed whatever the stored status says.
  const status = progress.percent >= 100 ? "completed" : enrollment.status;
  const totalWeeks = countWeeks(lessons, course.lessonsPerWeek);

  // Render the course switcher, the banner, the two columns and the training strip.
  return (
    <div className="flex flex-col gap-4 sm:gap-5">
      {/* Every course the member joined is listed (also when there is only one), so it is clear which ones they have. */}
      {courses.length > 0 && (
        <CourseSwitcher
          courses={courses}
          activeId={course.id}
          activePercent={progress.percent}
        />
      )}
      <PlayerHero
        title={course.title}
        description={header.description({
          week: progress.week,
          lessonNumber: progress.lessonNumber,
          total: progress.total,
          coachName: course.coachName,
        })}
        pattern={progress.selected.pattern}
        completed={status === "completed"}
        workout={workout}
      />
      <div className="grid items-start gap-2.5 lg:grid-cols-[minmax(0,1fr)_17rem] xl:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="flex min-w-0 flex-col gap-2.5">
          {/* The key re-creates the video for every lesson, so playback starts from zero. */}
          <LessonVideo
            key={progress.selected.id}
            course={course}
            lesson={progress.selected}
          />
          <LessonInfoCard
            lesson={progress.selected}
            lessonNumber={progress.lessonNumber}
            completed={progress.selectedCompleted}
            saving={progress.saving}
            saveError={progress.saveError}
            notice={progress.notice}
            hasNext={progress.hasNext}
            canUndo={progress.canUndo(progress.selected.id)}
            onComplete={progress.markComplete}
            onUndo={progress.undo}
            onNext={progress.goNext}
          />
          <LessonNotes lesson={progress.selected} category={course.category} />
          <CoachInfoCard course={course} />
        </div>
        <div className="flex min-w-0 flex-col gap-2.5">
          <CourseProgressCard
            levelLabel={course.levelLabel}
            percent={progress.percent}
            completedCount={progress.completedCount}
            total={progress.total}
            weeksRemaining={progress.weeksRemaining}
            status={status}
            week={progress.week}
            totalWeeks={totalWeeks}
          />
          <LessonList lessons={progress.items} onSelect={progress.select} />
          <CourseReviewCard courseId={course.id} />
        </div>
      </div>
      <TrainModuleCard workout={workout} />
    </div>
  );
}

// Empty state with a button to the course marketplace; used when the member has no course to show or is not enrolled.
function PlayerNotice({ notice }) {
  // Read the texts and the icon of the notice.
  const { icon: Icon, title, text, actionLabel } = notice;

  // Render the icon, the message and the button.
  return (
    <PanelCard className="flex flex-col items-center gap-2 py-10 text-center">
      <span
        aria-hidden="true"
        className="grid size-12 place-items-center rounded-full bg-gold-soft text-2xl text-gold-dark"
      >
        <Icon />
      </span>
      <p className="text-sm font-extrabold">{title}</p>
      <p className="max-w-xs text-[11px] text-muted sm:text-xs">{text}</p>
      <Button
        to={MEMBER_ROUTES.COURSES}
        variant="dark"
        size="sm"
        className="mt-1"
      >
        {actionLabel}
      </Button>
    </PanelCard>
  );
}

// Guided player page: reads the course from the address, loads it and assembles the sections only.
export default function MemberPlayerPage() {
  // The address names the course as ?course=<id>; without it the first unfinished course opens.
  const [searchParams] = useSearchParams();
  const courseId = searchParams.get("course") ?? "";
  // Load the course and its lessons.
  const { data, loading, error, reload } = useCoursePlayer(courseId);
  // Load the courses of the member for the switcher; they are loaded again whenever another course opens.
  const loadedCourseId =
    data?.status === "ready" ? data.player.course.id : null;
  const courses = usePlayerCourses(loadedCourseId);

  // Render the content that fits the result; the loading and error states are handled by the shared component.
  return (
    <>
      <Seo title={tr("Player")} noindex />
      <AsyncState
        loading={loading}
        error={error}
        onRetry={reload}
        loadingLabel={playerText.loadingLabel}
        errorMessage={playerText.errorMessage}
      >
        {data?.status === "ready" && (
          <PlayerContent
            key={data.player.course.id}
            player={data.player}
            courses={courses}
          />
        )}
        {data?.status === "empty" && <PlayerNotice notice={playerText.empty} />}
        {data?.status === "locked" && (
          <PlayerNotice notice={playerText.locked} />
        )}
      </AsyncState>
    </>
  );
}
