// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FilterToolbar from '../../components/ui/FilterToolbar';
import Reveal from '../../components/ui/Reveal';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import PanelCard from '../../components/member-shared/PanelCard';
import StatCard from '../../components/member-shared/StatCard';
import ListPagination from '../../components/admin-shared/ListPagination';
// Import the row, the hook and the texts.
import CoachReviewRow from '../../components/coach-reviews/CoachReviewRow';
import CoachReviewDateRange from '../../components/coach-reviews/CoachReviewDateRange';
import { useCoachReviews } from '../../hooks/useCoachReviews';
import { coachReviewsText } from '../../data/coach/reviews';
import { t as tr } from '../../i18n/translate';

// Reviews of the coach: the average rating, the number of reviews, the search and the rating and day filters behind the "Filters" button, and the list with browser pagination.
export default function CoachReviewsPage() {
  // Read the texts of the header, the tiles and the states.
  const { header, tiles, row, search, filters, pagination, loadingLabel, errorMessage, emptyMessage, noMatchMessage } = coachReviewsText;
  const reviews = useCoachReviews();

  // Render the header, the two tiles, the toolbar and the list.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Reviews")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="coach-reviews-title" />
      <AsyncState loading={reviews.overallLoading} error={reviews.overallError} onRetry={reviews.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {reviews.overall && (
          <>
            <section aria-label={tiles.label} className="grid max-w-md grid-cols-2 gap-2">
              <Reveal from="up" distance={30} duration={0.6}>
                <StatCard label={tiles.average.label} icon={tiles.average.icon} value={reviews.overall.rating.toFixed(1)} tinted className="h-full" />
              </Reveal>
              <Reveal from="up" distance={30} duration={0.6} delay={0.05}>
                <StatCard label={tiles.total.label} icon={tiles.total.icon} value={reviews.overall.total} className="h-full" />
              </Reveal>
            </section>
            <FilterToolbar
              search={{ value: reviews.query, onChange: reviews.setQuery, placeholder: search.placeholder, label: search.label }}
              filters={[{ id: 'rating', label: filters.rating.label, value: reviews.rating, onChange: reviews.setRating, options: filters.rating.options }]}
              panelExtra={<CoachReviewDateRange from={reviews.from} to={reviews.to} rangeInvalid={reviews.rangeInvalid} onFromChange={reviews.setFrom} onToChange={reviews.setTo} />}
              extraActiveCount={reviews.dateFilterCount}
              onResetExtra={reviews.clearDates}
            />
            <Reveal from="up" distance={30} duration={0.6}>
              <PanelCard className="flex flex-col gap-3 bg-transparent p-0 shadow-none hover:shadow-none sm:p-0">
                <AsyncState loading={reviews.loading} error={reviews.error} onRetry={reviews.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
                  {reviews.total === 0 ? (
                    <p className="rounded-2xl bg-white p-6 text-center text-[10.5px] text-muted shadow-card sm:text-xs">{reviews.filtering ? noMatchMessage : emptyMessage}</p>
                  ) : (
                    <>
                      <ul aria-label={row.listLabel} className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
                        {reviews.visible.map((review, index) => (
                          <CoachReviewRow key={review.id ?? index} review={review} />
                        ))}
                      </ul>
                      {reviews.pageCount > 1 && (
                        <ListPagination
                          variant="compact"
                          label={pagination.label}
                          page={reviews.page}
                          pageCount={reviews.pageCount}
                          onPageChange={reviews.setPage}
                          summary={
                            <>
                              {pagination.showing} <span className="font-bold text-charcoal">{reviews.visible.length}</span> {pagination.of} <span className="font-bold text-charcoal">{reviews.total}</span> {pagination.suffix}
                            </>
                          }
                        />
                      )}
                    </>
                  )}
                </AsyncState>
              </PanelCard>
            </Reveal>
          </>
        )}
      </AsyncState>
    </div>
  );
}
