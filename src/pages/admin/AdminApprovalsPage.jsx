// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FilterToolbar from '../../components/ui/FilterToolbar';
import FormAlert from '../../components/ui/FormAlert';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import AdminTabs from '../../components/admin-shared/AdminTabs';
import ListPagination from '../../components/admin-shared/ListPagination';
// Import the page sections, the hook and the texts.
import ApprovalRow from '../../components/admin-approvals/ApprovalRow';
import ApprovalDrawer from '../../components/admin-approvals/ApprovalDrawer';
import { useAdminApprovals } from '../../hooks/useAdminApprovals';
import { adminApprovalsText } from '../../data/admin/approvals';
import { t as tr } from '../../i18n/translate';

// Queue of the changes that the staff sent: tabs for the four states, the search with the type and request filters behind the "Filters" button, the list with server pages and the review drawer.
export default function AdminApprovalsPage() {
  // Read the texts of the page.
  const { header, tabs, search, filters, row, emptyMessage, total, pagination, coursesWaiting, loadingLabel, errorMessage } = adminApprovalsText;
  const approvals = useAdminApprovals();
  // The tabs show the waiting count on the first tab and the total of the open list on the active one.
  const tabItems = tabs.items.map((tab) => ({ ...tab, label: tab.id === approvals.status && !approvals.loading ? `${tab.label} ${approvals.total}` : tab.id === 'pending' && approvals.waiting > 0 ? `${tab.label} ${approvals.waiting}` : tab.label }));
  const typeOptions = [{ value: '', label: filters.type.allLabel }, ...approvals.types];

  // Render the header, the toolbar, the list and the drawer.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Approvals")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-approvals-title" />
      <FilterToolbar
        leading={<AdminTabs label={tabs.label} tabs={tabItems} active={approvals.status} onChange={approvals.setStatus} />}
        search={{ value: approvals.query, onChange: approvals.setQuery, placeholder: search.placeholder, label: search.label }}
        filters={[
          { id: 'type', label: filters.type.label, value: approvals.type, onChange: approvals.setType, options: typeOptions },
          { id: 'kind', label: filters.kind.label, value: approvals.kind, onChange: approvals.setKind, options: filters.kind.options },
        ]}
      />
      <FormAlert status={approvals.notice.status} message={approvals.notice.message} />
      {approvals.coursesWaiting > 0 && <FormAlert status="info" message={coursesWaiting(approvals.coursesWaiting)} />}
      <AsyncState loading={approvals.loading} error={approvals.error} onRetry={approvals.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {approvals.items.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-[10.5px] text-muted shadow-card sm:text-xs">{emptyMessage}</p>
        ) : (
          <ul aria-label={row.listLabel} className="flex flex-col gap-2.5">
            {approvals.items.map((approval) => (
              <ApprovalRow key={approval.id} approval={approval} onOpen={approvals.open} />
            ))}
          </ul>
        )}
        {approvals.pageCount > 1 ? (
          <ListPagination label={pagination.label} page={approvals.page} pageCount={approvals.pageCount} onPageChange={approvals.setPage} summary={total(approvals.total)} />
        ) : (
          <p className="text-[10px] text-muted sm:text-[11px]">{total(approvals.total)}</p>
        )}
      </AsyncState>
      {approvals.selected && <ApprovalDrawer key={approvals.selected.id} approval={approvals.selected} approvals={approvals} />}
    </div>
  );
}
