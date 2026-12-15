// Import shared pieces.
import Seo from "../../components/layout/Seo";
import AsyncState from "../../components/ui/AsyncState";
import MemberPageHeader, {
  MemberPageTitle,
} from "../../components/member-shared/MemberPageHeader";
// Import the marketplace sections.
import CourseToolbar from "../../components/member-courses/CourseToolbar";
import CourseGrid from "../../components/member-courses/CourseGrid";
import CourseHighlights from "../../components/member-courses/CourseHighlights";
// Import hooks and texts.
import { useCourses } from "../../hooks/useCourses";
import { useCourseCatalog } from "../../hooks/useCourseCatalog";
import { useCourseEnrollment } from "../../hooks/useCourseEnrollment";
import { coursesText } from "../../data/member/courses";
import { t as tr } from '../../i18n/translate';

// Two small information cards: how many courses exist and which membership the member has.
function CourseInfoCards({ catalog }) {
  // Read the texts and the icons of the cards.
  const { header } = coursesText;
  const CountIcon = header.countIcon;
  const PassIcon = header.membershipIcon;

  // Render the course count and the membership next to each other.
  return (
    <>
      <div className="flex shrink-0 items-center gap-2 rounded-2xl bg-white px-2.5 py-1.5 shadow-card">
        <span
          aria-hidden="true"
          className="grid size-6 place-items-center rounded-full bg-gold-soft text-sm text-gold-dark"
        >
          <CountIcon />
        </span>
        <p>
          <span className="block text-[9px] font-bold uppercase tracking-wider text-gold-dark">
            {header.countLabel}
          </span>
          <span className="text-xs font-extrabold">
            {catalog.courses.length} {header.countUnit}
          </span>
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-2 rounded-2xl bg-white px-2.5 py-1.5 shadow-card">
        <span
          aria-hidden="true"
          className="grid size-6 place-items-center rounded-full bg-gold-soft text-sm text-gold-dark"
        >
          <PassIcon />
        </span>
        <p>
          <span className="block text-[9px] font-bold uppercase tracking-wider text-gold-dark">
            {header.membershipLabel}
          </span>
          <span className="flex items-center gap-1.5 text-xs font-extrabold">
            {catalog.passLabel || header.noPlan}
            {/* The green dot only appears when the member has a plan. */}
            {catalog.passLabel && (
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-emerald-500"
              />
            )}
          </span>
        </p>
      </div>
    </>
  );
}

// Content of the page once the courses are loaded; it owns the filters and the enrollment state.
// The title, the search, the filters button and the two information cards share one row, and the filters open below it.
function CoursesContent({ catalog }) {
  // Own the filters and the enrollment state of the courses.
  const filters = useCourseCatalog(catalog.courses);
  const { enroll, getState, busyId, errors } = useCourseEnrollment(
    catalog.enrollments,
  );
  const { header } = coursesText;

  // Render the toolbar with the title and the cards, the grid and the benefit cards.
  return (
    <>
      <CourseToolbar
        leading={
          <MemberPageTitle
            title={header.title}
            highlight={header.highlight}
            description={header.description}
            className="basis-full lg:basis-0"
          />
        }
        actions={<CourseInfoCards catalog={catalog} />}
        level={filters.level}
        onLevelChange={filters.setLevel}
        category={filters.category}
        onCategoryChange={filters.setCategory}
        categories={filters.categories}
        featured={filters.featured}
        onFeaturedChange={filters.setFeatured}
        sort={filters.sort}
        onSortChange={filters.setSort}
        query={filters.query}
        onQueryChange={filters.setQuery}
      />
      <AsyncState
        loading={filters.loading}
        error={filters.error}
        onRetry={filters.reload}
        loadingLabel={coursesText.loadingLabel}
        errorMessage={coursesText.errorMessage}
      >
        <CourseGrid
          courses={filters.visible}
          passLabel={catalog.passLabel}
          getState={getState}
          busyId={busyId}
          errors={errors}
          onEnroll={enroll}
          onReset={filters.reset}
        />
      </AsyncState>
      <CourseHighlights />
    </>
  );
}

// Course marketplace page: loads the catalogue and assembles the sections only.
export default function MemberCoursesPage() {
  // Load the marketplace.
  const { data, loading, error, reload } = useCourses();
  const { header } = coursesText;

  // Render the plain header until the courses are known, then the content, which carries the header inside its toolbar.
  return (
    <>
      <Seo title={tr("Courses")} noindex />
      <div className="flex flex-col gap-4 sm:gap-5">
        {!data && (
          <MemberPageHeader
            title={header.title}
            highlight={header.highlight}
            description={header.description}
          />
        )}
        <AsyncState
          loading={loading}
          error={error}
          onRetry={reload}
          loadingLabel={coursesText.loadingLabel}
          errorMessage={coursesText.errorMessage}
        >
          {data && <CoursesContent catalog={data} />}
        </AsyncState>
      </div>
    </>
  );
}
