// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FilterToolbar from '../../components/ui/FilterToolbar';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import ListPagination from '../../components/admin-shared/ListPagination';
// Import the page section, the hook and the texts.
import ReviewRow from '../../components/admin-reviews/ReviewRow';
import { useAdminReviews } from '../../hooks/useAdminReviews';
import { adminReviewsText } from '../../data/admin/reviews';
import { t as tr } from '../../i18n/translate';

// Reviews of courses and coaches: tabs for the two kinds with their numbers, the search with the status and rating filters behind the "Filters" button, the list with server pages and the removal of a review.
export default function AdminReviewsPage() {
  // Read the texts of the page.
  const { header, tabs, search, filters, row, emptyMessage, total, pagination, loadingLabel, errorMessage } = adminReviewsText;
  const reviews = useAdminReviews();
  // Every tab shows the number of reviews of its kind.
  const tabItems = tabs.items.map((tab) => ({ ...tab, label: `${tab.label} ${reviews.counts[tab.countKey]}` }));

  // Render the header, the toolbar and the list.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Reviews")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-reviews-title" />
      <FilterToolbar
        leading={<AdminTabs label={tabs.label} tabs={tabItems} active={reviews.type} onChange={reviews.setType} />}
        search={{ value: reviews.query, onChange: reviews.setQuery, placeholder: search.placeholder, label: search.label }}
        filters={[
          { id: 'status', label: filters.status.label, value: reviews.status, onChange: reviews.setStatus, options: filters.status.options },
          { id: 'rating', label: filters.rating.label, value: reviews.rating, onChange: reviews.setRating, options: filters.rating.options },
        ]}
      />
      <FormAlert status={reviews.notice.status} message={reviews.notice.message} />
      <AsyncState loading={reviews.loading} error={reviews.error} onRetry={reviews.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {reviews.items.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-[10.5px] text-muted shadow-card sm:text-xs">{emptyMessage}</p>
        ) : (
          <ul aria-label={row.listLabel} className="flex flex-col gap-2.5">
            {reviews.items.map((review) => (
              <ReviewRow
                key={`${review.type}-${review.id}`}
                review={review}
                asking={reviews.deleting?.type === review.type && reviews.deleting?.id === review.id}
                busy={reviews.deleteBusy}
                error={reviews.deleteError}
                onDelete={reviews.requestDelete}
                onConfirm={reviews.confirmDelete}
                onCancel={reviews.cancelDelete}
              />
            ))}
          </ul>
        )}
        {reviews.pageCount > 1 ? (
          <ListPagination label={pagination.label} page={reviews.page} pageCount={reviews.pageCount} onPageChange={reviews.setPage} summary={total(reviews.total)} />
        ) : (
          <p className="text-[10px] text-muted sm:text-[11px]">{total(reviews.total)}</p>
        )}
      </AsyncState>
    </div>
  );
}
