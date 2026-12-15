// Import shared pieces.
import AsyncState from '../ui/AsyncState';
import Button from '../ui/Button';
import FormAlert from '../ui/FormAlert';
import PanelCard from '../member-shared/PanelCard';
import AdminSearchField from '../admin-shared/AdminSearchField';
// Import the sections of the tab.
import ZatcaCompanyRow from './ZatcaCompanyRow';
import ZatcaCompanyForm from './ZatcaCompanyForm';
// Import the hook and the texts.
import { useZatcaCompanies } from '../../hooks/useZatcaCompanies';
import { adminZatcaText } from '../../data/admin/zatca';

// Companies tab: the companies that members saved for company invoices, with the search and, for an administrator, add, edit and remove.
export default function ZatcaCompaniesTab({ canEdit }) {
  // Read the texts and the icon of the tab.
  const { intro, search, addLabel, addIcon: AddIcon, listLabel, emptyMessage, errorMessage, loadingLabel } = adminZatcaText.companies;
  // Own the list, the form and the removal.
  const companies = useZatcaCompanies();
  const { list } = companies;
  const items = list.data ?? [];

  // Render the search row, the notice, the list and the form.
  return (
    <PanelCard className="flex flex-col gap-3">
      <p className="text-xs text-muted">{intro}</p>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <AdminSearchField value={companies.query} onChange={companies.setQuery} placeholder={search.placeholder} label={search.label} className="sm:max-w-sm" />
        {canEdit && (
          <Button type="button" size="sm" onClick={companies.openAdd} icon={<AddIcon aria-hidden="true" className="size-4" />} className="uppercase tracking-wide">
            {addLabel}
          </Button>
        )}
      </div>
      <FormAlert status={companies.notice.status} message={companies.notice.message} />
      <AsyncState loading={list.loading} error={list.error} empty={!list.loading && !list.error && items.length === 0} onRetry={list.reload} loadingLabel={loadingLabel} errorMessage={errorMessage} emptyMessage={emptyMessage}>
        <ul aria-label={listLabel} className="flex flex-col gap-1.5">
          {items.map((company) => (
            <ZatcaCompanyRow
              key={company.id}
              company={company}
              canEdit={canEdit}
              confirming={companies.removingId === company.id}
              busy={companies.removing}
              error={companies.removeError}
              onEdit={companies.openEdit}
              onRequestRemove={companies.requestRemove}
              onCancelRemove={companies.cancelRemove}
              onConfirmRemove={companies.confirmRemove}
            />
          ))}
        </ul>
      </AsyncState>
      {companies.form && (
        <ZatcaCompanyForm
          key={companies.form.company?.id ?? 'new'}
          company={companies.form.company}
          busy={companies.saving}
          error={companies.saveError}
          fieldErrors={companies.saveFieldErrors}
          ownerError={companies.ownerError}
          onSubmit={companies.submit}
          onClose={companies.closeForm}
        />
      )}
    </PanelCard>
  );
}
