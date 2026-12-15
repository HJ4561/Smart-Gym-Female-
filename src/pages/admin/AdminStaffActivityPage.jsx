// Import shared pieces.
import Seo from '../../components/layout/Seo';
import AsyncState from '../../components/ui/AsyncState';
import FilterToolbar from '../../components/ui/FilterToolbar';
import MemberPageHeader from '../../components/member-shared/MemberPageHeader';
import ListPagination from '../../components/admin-shared/ListPagination';
// Import the page sections, the hook and the texts.
import StaffActivityRow, { staffActivityGridClass } from '../../components/admin-staff-activity/StaffActivityRow';
import StaffActivityDateRange from '../../components/admin-staff-activity/StaffActivityDateRange';
import { useAdminStaffActivity } from '../../hooks/useAdminStaffActivity';
import { adminStaffActivityText } from '../../data/admin/staffActivity';
import { t as tr } from '../../i18n/translate';

// Log of every change the staff made: the search, the person, role, area and day filters behind the "Filters" button, and the list with server pages.
export default function AdminStaffActivityPage() {
  // Read the texts of the page.
  const { header, search, filters, columns, listLabel, emptyMessage, total, pagination, loadingLabel, errorMessage } = adminStaffActivityText;
  const activity = useAdminStaffActivity();

  // Render the header, the toolbar and the list.
  return (
    <div className="flex flex-col gap-2.5 sm:gap-3">
      <Seo title={tr("Staff activity")} noindex />
      <MemberPageHeader title={header.title} highlight={header.highlight} description={header.description} titleId="admin-staff-activity-title" />
      <FilterToolbar
        search={{ value: activity.query, onChange: activity.setQuery, placeholder: search.placeholder, label: search.label }}
        filters={[
          { id: 'person', label: filters.person.label, value: activity.actor, onChange: activity.setActor, options: [{ value: '', label: filters.person.allLabel }, ...activity.people] },
          { id: 'role', label: filters.role.label, value: activity.role, onChange: activity.setRole, options: filters.role.options },
          { id: 'area', label: filters.area.label, value: activity.area, onChange: activity.setArea, options: [{ value: '', label: filters.area.allLabel }, ...activity.areas] },
        ]}
        panelExtra={<StaffActivityDateRange from={activity.from} to={activity.to} rangeInvalid={activity.rangeInvalid} onFromChange={activity.setFrom} onToChange={activity.setTo} />}
        extraActiveCount={activity.dateFilterCount}
        onResetExtra={activity.clearDates}
      />
      <AsyncState loading={activity.loading} error={activity.error} onRetry={activity.reload} loadingLabel={loadingLabel} errorMessage={errorMessage}>
        {activity.items.length === 0 ? (
          <p className="rounded-2xl bg-white p-6 text-center text-[10.5px] text-muted shadow-card sm:text-xs">{emptyMessage}</p>
        ) : (
          <div className="md:overflow-hidden md:rounded-2xl md:bg-white md:shadow-card">
            <div aria-hidden="true" className={`${staffActivityGridClass} hidden bg-alabaster/70 px-3 py-2 text-[10px] font-extrabold uppercase tracking-wider text-gold-dark md:grid`}>
              <span>{columns.when}</span>
              <span>{columns.who}</span>
              <span>{columns.what}</span>
              <span>{columns.area}</span>
            </div>
            <ul aria-label={listLabel} className="flex flex-col gap-2 md:gap-0">
              {activity.items.map((entry) => (
                <StaffActivityRow key={entry.id} entry={entry} />
              ))}
            </ul>
          </div>
        )}
        {activity.pageCount > 1 ? (
          <ListPagination label={pagination.label} page={activity.page} pageCount={activity.pageCount} onPageChange={activity.setPage} summary={total(activity.total)} />
        ) : (
          <p className="text-[10px] text-muted sm:text-[11px]">{total(activity.total)}</p>
        )}
      </AsyncState>
    </div>
  );
}
